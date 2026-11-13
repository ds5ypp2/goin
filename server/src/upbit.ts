/* 업비트 공개 API에서 원화(KRW) 코인 목록 + 시세를 가져와 화면용 형태로 바꿔 주는 파일
   - 업비트 API는 키가 필요 없음
   - 여러 사용자가 동시에 요청해도 업비트에는 가끔만 요청하도록 "캐시"(잠깐 저장해 두기)를 둠
     (업비트는 IP당 초당 요청 수 제한이 있음)
     · 마켓 이름 목록: 거의 안 바뀜 → 1시간 캐시
     · 시세(목록 전체): 3초 캐시
     · 시세(상세 1개): 코인별로 3초 캐시 */

const UPBIT = "https://api.upbit.com/v1"
const PRICE_CACHE_MS = 3000
const MARKET_CACHE_MS = 60 * 60 * 1000

// ---------- 업비트 원본 데이터 모양 (우리가 쓰는 필드만) ----------

type UpbitMarket = {
  market: string // 예: "KRW-BTC"
  korean_name: string
  english_name: string
}

type UpbitTicker = {
  market: string
  trade_price: number // 현재가
  change: "RISE" | "EVEN" | "FALL" // 전일 대비 상승/보합/하락
  signed_change_price: number // 등락 금액 (하락이면 음수)
  signed_change_rate: number // 등락률 (0.05 = 5%, 하락이면 음수)
  acc_trade_price_24h: number // 24시간 거래대금(원)
  acc_trade_volume_24h: number // 24시간 거래량(코인 개수)
  opening_price: number // 시가 (오늘 0시 KST 첫 가격)
  high_price: number // 오늘 고가
  low_price: number // 오늘 저가
  prev_closing_price: number // 전일 종가
  highest_52_week_price: number
  lowest_52_week_price: number
}

// ---------- 프론트엔드에 보내 줄 모양 (이름을 짧고 알기 쉽게 바꿈) ----------

export type Coin = {
  market: string
  koreanName: string
  englishName: string
  price: number
  change: "RISE" | "EVEN" | "FALL"
  changePrice: number
  changeRate: number
  tradePrice24h: number
  tradeVolume24h: number
}

// 상세 화면용: 목록 정보 + 고가·저가 등 추가 정보
export type CoinDetail = Coin & {
  openingPrice: number
  highPrice: number
  lowPrice: number
  prevClosingPrice: number
  high52w: number
  low52w: number
}

// ---------- 공통 도구 ----------

async function getJson<T>(url: string): Promise<T> {
  const res = await fetch(url, { headers: { accept: "application/json" } })
  if (!res.ok) throw new Error(`업비트 요청 실패: ${res.status} ${url}`)
  return (await res.json()) as T
}

// 업비트 원본 → 목록용 Coin
function toCoin(m: UpbitMarket, t: UpbitTicker): Coin {
  return {
    market: m.market,
    koreanName: m.korean_name,
    englishName: m.english_name,
    price: t.trade_price,
    change: t.change,
    changePrice: t.signed_change_price,
    changeRate: t.signed_change_rate,
    tradePrice24h: t.acc_trade_price_24h,
    tradeVolume24h: t.acc_trade_volume_24h,
  }
}

// ---------- 마켓 이름 목록 (KRW 마켓만) ----------

let marketCache: { time: number; data: UpbitMarket[] } | null = null

async function getKrwMarkets(): Promise<UpbitMarket[]> {
  if (marketCache && Date.now() - marketCache.time < MARKET_CACHE_MS) return marketCache.data

  const data = (await getJson<UpbitMarket[]>(`${UPBIT}/market/all`)).filter((m) =>
    m.market.startsWith("KRW-"),
  )
  marketCache = { time: Date.now(), data }
  return data
}

// 마켓 코드 형식: "KRW-" + 영문 대문자/숫자 (이상한 값이 업비트 주소·저장소에 섞이는 것 방지)
export const MARKET_PATTERN = /^KRW-[A-Z0-9]+$/

// 실제로 있는 원화 마켓인지 확인 (선호 코인 저장 전 검사 등에 사용)
export async function isKrwMarket(market: string): Promise<boolean> {
  if (!MARKET_PATTERN.test(market)) return false
  return (await getKrwMarkets()).some((m) => m.market === market)
}

// ---------- 목록: 원화 코인 전체 ----------

let listCache: { time: number; data: Coin[] } | null = null

export async function getKrwCoins(): Promise<Coin[]> {
  if (listCache && Date.now() - listCache.time < PRICE_CACHE_MS) return listCache.data

  // 1) 원화 마켓 이름 목록
  const markets = await getKrwMarkets()

  // 2) 그 마켓들의 시세를 한 번에 요청
  const codes = markets.map((m) => m.market).join(",")
  const tickers = await getJson<UpbitTicker[]>(`${UPBIT}/ticker?markets=${codes}`)

  // 3) 이름 + 시세를 market 코드 기준으로 합치기
  const tickerByMarket = new Map(tickers.map((t) => [t.market, t]))
  const data: Coin[] = []
  for (const m of markets) {
    const t = tickerByMarket.get(m.market)
    if (t) data.push(toCoin(m, t))
  }

  listCache = { time: Date.now(), data }
  return data
}

// ---------- 상세: 코인 1개 ----------

const detailCache = new Map<string, { time: number; data: CoinDetail }>()

// 없는 마켓이면 null 을 돌려줌 → 서버가 404 응답
export async function getCoinDetail(market: string): Promise<CoinDetail | null> {
  const cached = detailCache.get(market)
  if (cached && Date.now() - cached.time < PRICE_CACHE_MS) return cached.data

  // 우리 목록(KRW 마켓)에 있는 코드인지 먼저 확인
  const m = (await getKrwMarkets()).find((x) => x.market === market)
  if (!m) return null

  const [t] = await getJson<UpbitTicker[]>(`${UPBIT}/ticker?markets=${market}`)
  if (!t) return null

  const data: CoinDetail = {
    ...toCoin(m, t),
    openingPrice: t.opening_price,
    highPrice: t.high_price,
    lowPrice: t.low_price,
    prevClosingPrice: t.prev_closing_price,
    high52w: t.highest_52_week_price,
    low52w: t.lowest_52_week_price,
  }
  detailCache.set(market, { time: Date.now(), data })
  return data
}

// ---------- 스파크라인: 최근 24시간 시세 흐름 (메인 상·하위 카드의 작은 그래프) ----------
// 업비트 "캔들"(일정 시간마다 시작가·최고가·최저가·마지막 가격을 묶은 것) API 를 사용
//   GET /v1/candles/minutes/60?market=KRW-BTC&count=24  → 1시간짜리 캔들 24개 = 최근 24시간
//   ※ 캔들 API 는 한 번에 코인 1개만 됨 → 코인별로 요청하고 1분 캐시
//   그래프는 "흐름"만 보여 주면 되므로 1분 늦어도 괜찮음 → 업비트 요청 수를 크게 줄임

type UpbitCandle = {
  candle_date_time_kst: string // 캔들 시작 시각 (한국 시간)
  trade_price: number // 그 1시간의 마지막 가격 (종가)
}

// 그래프 점 하나 = 1시간 캔들의 시작 시각(한국 시간) + 그 1시간의 마지막 가격
// (시각은 그래프에 마우스를 올렸을 때 "11-13 14:00"처럼 보여 주는 데 사용)
export type SparkPoint = { time: string; price: number }

export const SPARK_POINTS = 24 // 점 개수 = 1시간 × 24 = 최근 24시간
export const SPARK_MAX_MARKETS = 10 // 한 번에 요청할 수 있는 코인 수 (메인은 6개)
const SPARK_CACHE_MS = 60 * 1000

// 캐시에 "결과"가 아니라 "진행 중인 요청(Promise)"을 저장
// → 같은 코인을 동시에 여러 사람이 요청해도 업비트에는 한 번만 물어봄
const sparkCache = new Map<string, { time: number; promise: Promise<SparkPoint[]> }>()

function getSparkline(market: string): Promise<SparkPoint[]> {
  const cached = sparkCache.get(market)
  if (cached && Date.now() - cached.time < SPARK_CACHE_MS) return cached.promise

  const promise = fetchCandles(`minutes/60`, market, SPARK_POINTS)
  promise.catch(() => sparkCache.delete(market)) // 실패한 요청은 캐시에 남기지 않음
  sparkCache.set(market, { time: Date.now(), promise })
  return promise
}

// 업비트 캔들 요청 공통: kind = "minutes/60"(1시간) / "minutes/10"(10분) / "days"(하루) 등
// 업비트는 최근 것부터 줌 → 뒤집어서 "옛날 → 지금" 순서 (그래프 왼쪽 → 오른쪽)
async function fetchCandles(kind: string, market: string, count: number): Promise<SparkPoint[]> {
  const candles = await getJson<UpbitCandle[]>(`${UPBIT}/candles/${kind}?market=${market}&count=${count}`)
  return candles.map((c) => ({ time: c.candle_date_time_kst, price: c.trade_price })).reverse()
}

// 여러 코인의 스파크라인 → { "KRW-BTC": [{ time, price } 24개], ... }
// 없는 코인·업비트 실패한 코인은 결과에서 빠짐 (화면은 그 칸만 비워 둠)
export async function getSparklines(markets: string[]): Promise<Record<string, SparkPoint[]>> {
  const known = new Set((await getKrwMarkets()).map((m) => m.market))
  const result: Record<string, SparkPoint[]> = {}
  // 한 개씩 차례로 요청 (동시에 많이 보내면 업비트 초당 요청 제한에 걸릴 수 있음. 캐시된 건 바로 끝남)
  for (const market of markets) {
    if (!known.has(market)) continue
    try {
      result[market] = await getSparkline(market)
    } catch (err) {
      console.error(err)
    }
  }
  return result
}

// ---------- 코인 상세의 큰 시세 차트: 기간별 (1일 / 1주 / 1개월) ----------
// 기간마다 캔들 크기·개수를 다르게 → 어느 기간이든 점 100~170개 정도라 그래프가 너무 빽빽하거나 듬성하지 않음
//   1일   = 10분 캔들 × 144 (24시간)
//   1주   = 1시간 캔들 × 168 (7일)
//   1개월 = 하루 캔들 × 30
// 캐시는 기간이 길수록 길게 (1개월 그래프는 1분마다 새로 받을 필요가 없음)

export const CHART_RANGES = {
  "1d": { kind: "minutes/10", count: 144, cacheMs: 60 * 1000 },
  "1w": { kind: "minutes/60", count: 168, cacheMs: 5 * 60 * 1000 },
  "1m": { kind: "days", count: 30, cacheMs: 10 * 60 * 1000 },
} as const
export type ChartRange = keyof typeof CHART_RANGES // "1d" | "1w" | "1m"

export function isChartRange(value: unknown): value is ChartRange {
  return typeof value === "string" && value in CHART_RANGES
}

// 키 = "KRW-BTC:1d" 처럼 코인 + 기간. 스파크라인과 같은 Promise 캐시 방식
const chartCache = new Map<string, { time: number; promise: Promise<SparkPoint[]> }>()

// 없는 코인이면 null → 서버가 404
export async function getCandles(market: string, range: ChartRange): Promise<SparkPoint[] | null> {
  if (!(await isKrwMarket(market))) return null

  const { kind, count, cacheMs } = CHART_RANGES[range]
  const key = `${market}:${range}`
  const cached = chartCache.get(key)
  if (cached && Date.now() - cached.time < cacheMs) return cached.promise

  const promise = fetchCandles(kind, market, count)
  promise.catch(() => chartCache.delete(key))
  chartCache.set(key, { time: Date.now(), promise })
  return promise
}
