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
