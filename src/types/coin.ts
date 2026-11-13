/* 백엔드 GET /api/coins 가 돌려주는 코인 한 개의 모양
   ※ server/src/upbit.ts 의 Coin 타입과 같은 모양을 유지할 것 */

export type Coin = {
  market: string // 업비트 마켓 코드, 예: "KRW-BTC"
  koreanName: string
  englishName: string
  price: number // 현재가
  change: "RISE" | "EVEN" | "FALL" // 전일 대비 상승/보합/하락
  changePrice: number // 등락 금액 (하락이면 음수)
  changeRate: number // 등락률 (0.05 = 5%, 하락이면 음수)
  tradePrice24h: number // 24시간 거래대금(원)
  tradeVolume24h: number // 24시간 거래량(코인 개수)
}

/* 백엔드 GET /api/coins/:market 이 돌려주는 상세 정보 = Coin + 추가 정보
   ("&" 는 두 타입을 합친다는 뜻) */
export type CoinDetail = Coin & {
  openingPrice: number // 시가 (오늘 0시 첫 가격)
  highPrice: number // 오늘 고가
  lowPrice: number // 오늘 저가
  prevClosingPrice: number // 전일 종가
  high52w: number // 52주 최고가
  low52w: number // 52주 최저가
}

/* 백엔드 GET /api/coins/sparklines?markets=... 가 돌려주는 모양
   { "KRW-BTC": [{ time: "2026-11-13T14:00:00", price: 96300000 }, ... 24개, 옛날 → 지금], ... }  (실패한 코인은 빠짐)
   time = 1시간 캔들 시작 시각(한국 시간), price = 그 1시간의 마지막 가격
   Record<키, 값> = "키가 글자인 객체"
   ※ server/src/upbit.ts 의 SparkPoint 와 같은 모양을 유지할 것 */
export type SparkPoint = { time: string; price: number }
export type Sparklines = Record<string, SparkPoint[]>

/* 코인 상세 큰 차트의 기간 (서버 server/src/upbit.ts 의 CHART_RANGES 와 같은 값)
   1d = 1일(10분 단위) / 1w = 1주(1시간 단위) / 1m = 1개월(하루 단위)
   GET /api/coins/:market/candles?range=1d → SparkPoint[] (옛날 → 지금) */
export type ChartRange = "1d" | "1w" | "1m"
