/* goin 백엔드 서버 (Express)
   - 프론트엔드(Vite, 5173)는 "/api/..." 로 요청 → vite.config.ts 의 proxy 가 이 서버(4000)로 넘겨줌
   - 앞으로 AI 상담 / 시장요약처럼 "비밀 키"가 필요한 기능도 이 서버에 추가 예정

   [라우트 = "이 주소로 요청이 오면 이 함수를 실행"]
     GET /api/health          서버 동작 확인
     GET /api/coins           원화 코인 전체 목록 + 시세
     GET /api/coins/sparklines?markets=KRW-BTC,KRW-ETH   최근 24시간 시세 흐름 (메인 작은 그래프)
     GET /api/coins/:market   코인 1개 상세 (예: /api/coins/KRW-BTC)
     GET /api/coins/:market/candles?range=1d|1w|1m   코인 상세의 큰 시세 차트 (기간별)
     /api/auth/...            회원가입·로그인·로그아웃·내 정보 (auth.ts)
     /api/favorites/...       선호 코인 (me.ts, 로그인 필수)
     /api/settings            회원 설정: 최소 거래대금 (me.ts, 로그인 필수)
     /api/ai/...              AI 상담 대화·금일 시장요약 (aiRoutes.ts, 로그인 필수, 지금은 가짜 AI) */

import express, { type ErrorRequestHandler } from "express"
import session from "express-session"
import MySQLStoreFactory from "express-mysql-session"
import { db, TABLES } from "./db.ts"
import { getCandles, getCoinDetail, getKrwCoins, getSparklines, isChartRange, MARKET_PATTERN, SPARK_MAX_MARKETS } from "./upbit.ts"
import { authRouter } from "./auth.ts"
import { favoritesRouter, settingsRouter } from "./me.ts"
import { aiRouter } from "./aiRoutes.ts"

const app = express()
const PORT = Number(process.env.PORT ?? 4000)

// 요청 본문(JSON)을 읽어서 req.body 에 넣어 줌 (회원가입·로그인 정보 받기용)
app.use(express.json())

// 세션(로그인 상태 유지)
// - secret: 세션 쿠키 위조 방지용 비밀 값. .env 의 SESSION_SECRET 사용 (없으면 개발용 임시 값 + 경고)
// - 세션 저장 위치: DB 의 goin_sessions 표 (express-mysql-session) → 서버를 껐다 켜도 로그인 유지
//   표는 database/schema/001_goin_core.sql 로 미리 만듦 (createDatabaseTable: false)
const MySQLStore = MySQLStoreFactory(session)
const sessionStore = new MySQLStore(
  {
    createDatabaseTable: false,
    schema: { tableName: TABLES.sessions },
    expiration: 24 * 60 * 60 * 1000, // 하루 동안 요청이 없으면 만료
    clearExpired: true, // 만료된 세션은 주기적으로 자동 삭제
  },
  // 위에서 만든 연결 풀(db.ts)을 같이 씀. 타입 정의는 콜백형 풀을 가정하지만 실제로는 promise 풀도 동작
  db as unknown as ConstructorParameters<typeof MySQLStore>[1],
)

if (!process.env.SESSION_SECRET) {
  console.warn("[경고] SESSION_SECRET 이 없어 개발용 임시 값을 사용합니다. server/.env 에 설정하세요.")
}
app.use(
  session({
    name: "goin.sid", // 브라우저에 저장될 쿠키 이름
    secret: process.env.SESSION_SECRET ?? "goin-dev-only-secret",
    resave: false, // 바뀐 게 없으면 다시 저장하지 않음
    saveUninitialized: false, // 로그인 전에는 세션을 만들지 않음
    store: sessionStore,
    cookie: {
      httpOnly: true, // 화면의 자바스크립트가 쿠키를 읽지 못하게 (해킹 방지)
      sameSite: "lax", // 다른 사이트에서 보낸 요청에는 쿠키를 붙이지 않음
      maxAge: 24 * 60 * 60 * 1000, // 하루 동안 유지
    },
  }),
)

app.use("/api/auth", authRouter)
app.use("/api/favorites", favoritesRouter) // 로그인 필수
app.use("/api/settings", settingsRouter) // 로그인 필수
app.use("/api/ai", aiRouter) // 로그인 필수

// 서버가 살아 있는지 확인용
app.get("/api/health", (_req, res) => {
  res.json({ ok: true })
})

// 원화 코인 전체 목록 + 시세
app.get("/api/coins", async (_req, res) => {
  try {
    res.json(await getKrwCoins())
  } catch (err) {
    console.error(err)
    res.status(502).json({ message: "시세 정보를 가져오지 못했습니다." })
  }
})

// 최근 24시간 시세 흐름 (메인 상·하위 카드의 스파크라인)
//   GET /api/coins/sparklines?markets=KRW-BTC,KRW-ETH  →  { "KRW-BTC": [{ time, price } 24개], ... }
// ※ 아래 "/api/coins/:market" 보다 "먼저" 적어야 함
//   (순서가 반대면 Express 가 "sparklines" 를 코인 코드(:market)로 착각해서 상세 라우트로 보냄)
app.get("/api/coins/sparklines", async (req, res) => {
  // ?markets= 값: 쉼표로 나눔 → 앞뒤 공백 제거·대문자 → 빈 값 제거 → 중복 제거
  const raw = typeof req.query.markets === "string" ? req.query.markets : ""
  const markets = [...new Set(raw.split(",").map((m) => m.trim().toUpperCase()).filter(Boolean))]

  if (markets.length === 0 || markets.length > SPARK_MAX_MARKETS || !markets.every((m) => MARKET_PATTERN.test(m))) {
    res.status(400).json({ message: `markets 에 원화 마켓 코드를 1~${SPARK_MAX_MARKETS}개 넣어 주세요.` })
    return
  }

  try {
    res.json(await getSparklines(markets))
  } catch (err) {
    console.error(err)
    res.status(502).json({ message: "시세 정보를 가져오지 못했습니다." })
  }
})

// 코인 상세의 큰 시세 차트: 기간별 가격 흐름
//   GET /api/coins/KRW-BTC/candles?range=1d  →  [{ time, price }, ...] (옛날 → 지금)
//   range: 1d(1일, 10분 단위) / 1w(1주, 1시간 단위) / 1m(1개월, 하루 단위). 없으면 1d
// (주소 끝이 "/candles"라서 아래 "/api/coins/:market" 과 겹치지 않음 → 순서 상관없음)
app.get("/api/coins/:market/candles", async (req, res) => {
  const market = req.params.market.toUpperCase()
  const range = req.query.range ?? "1d"

  if (!MARKET_PATTERN.test(market) || !isChartRange(range)) {
    res.status(400).json({ message: "잘못된 마켓 코드 또는 기간입니다. (기간: 1d, 1w, 1m)" })
    return
  }

  try {
    const points = await getCandles(market, range)
    if (!points) {
      res.status(404).json({ message: "존재하지 않는 코인입니다." })
      return
    }
    res.json(points)
  } catch (err) {
    console.error(err)
    res.status(502).json({ message: "시세 정보를 가져오지 못했습니다." })
  }
})

// 코인 1개 상세. ":market" 자리에 온 값은 req.params.market 으로 꺼냄 (프론트의 useParams 와 같은 개념)
app.get("/api/coins/:market", async (req, res) => {
  const market = req.params.market.toUpperCase()

  if (!MARKET_PATTERN.test(market)) {
    res.status(400).json({ message: "잘못된 마켓 코드입니다." })
    return
  }

  try {
    const coin = await getCoinDetail(market)
    if (!coin) {
      res.status(404).json({ message: "존재하지 않는 코인입니다." })
      return
    }
    res.json(coin)
  } catch (err) {
    console.error(err)
    res.status(502).json({ message: "시세 정보를 가져오지 못했습니다." })
  }
})

// 오류 처리기: 위에서 처리하지 못한 오류를 JSON 으로 응답 (맨 마지막에 둬야 함)
// - 요청 JSON 이 깨진 경우 → 400, 그 밖의 예상 못 한 오류 → 500 (자세한 원인은 서버 터미널에만)
const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err?.type === "entity.parse.failed") {
    res.status(400).json({ message: "요청 형식이 올바르지 않습니다." })
    return
  }
  console.error(err)
  res.status(500).json({ message: "서버에 문제가 생겼습니다. 잠시 후 다시 시도해 주세요." })
}
app.use(errorHandler)

// 서버 시작 + DB 연결 확인 (실패해도 서버는 켜짐 → 시세 기능은 동작, 로그인·선호는 500)
app.listen(PORT, async () => {
  console.log(`goin server: http://localhost:${PORT}`)
  try {
    await db.query("SELECT 1")
    console.log(`DB 연결 성공 (${process.env.DB_NAME})`)
  } catch (err) {
    console.error("DB 연결 실패:", (err as Error).message)
  }
})
