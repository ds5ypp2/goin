/* 코인 상세 큰 시세 차트의 "그림" 부분 — MUI X Charts 의 LineChart (사용자 요청 2026-11-13)
   - CoinChart.tsx 가 React.lazy 로 "필요할 때만" 불러옴 (차트 패키지를 첫 화면 파일에서 분리)
   - 가로축 = 시각(1일 3시간마다 "6시"·자정은 "11/13", 1주 매일 "11/7", 1개월 7일마다). 단위 이름은 CoinChart.tsx
   - 세로축 = 가격(오른쪽, K/M 축약), 가로 보조선, 선 아래 연한 면 채우기
   - 마우스를 올리면 세로 안내선 + 그 시각·가격 말풍선 (말풍선 모양은 muiTheme.ts 의 MuiChartsTooltip)
   - 축 글자·선 색은 아래 sx 에서 tokens.css 변수로 (MUI 기본값은 밝은 화면용 검정 계열이라 다크 모드에서 안 보임) */

import { LineChart, lineClasses } from "@mui/x-charts/LineChart" // MUI
import { axisClasses } from "@mui/x-charts/ChartsAxis" // MUI (축 모양 클래스 이름)
import { chartsGridClasses } from "@mui/x-charts/ChartsGrid" // MUI (보조선 클래스 이름)
import type { ChartRange, SparkPoint } from "../types/coin"
import { formatPrice } from "../utils/format"

type CoinChartViewProps = {
  points: SparkPoint[]
  range: ChartRange
  color: string // 선 색 (CoinChart.tsx 가 기간 등락에 따라 --color-rise / --color-fall)
}

// ---------- 가로축(시간) 글자 ----------
// 시각 글자 "2026-11-13T14:10:00"(한국 시간)을 조각으로 나눔 → 숫자로 바꾸면 앞의 0이 빠짐 ("07" → 7)
function parts(time: string) {
  return {
    year: Number(time.slice(0, 4)),
    month: Number(time.slice(5, 7)),
    day: Number(time.slice(8, 10)),
    hour: Number(time.slice(11, 13)),
    minute: time.slice(14, 16), // 분은 "05"처럼 두 자리 그대로
  }
}

// 축 글자를 "어느 점"에 찍을지 — 점 순서가 아니라 "시간" 기준이라 간격이 고르게 됨
//   1일   = 3시간마다 정각 (0시·3시·6시 …)
//   1주   = 매일 0시 (7개)
//   1개월 = 마지막 날부터 거꾸로 7일마다 (오늘 날짜가 항상 보이게)
//   (왼쪽 끝에 너무 붙은 눈금은 제외)
function isTick(time: string, index: number, range: ChartRange, count: number) {
  // 그래프 왼쪽 끝(앞 6%)에 붙은 눈금은 건너뜀: 글자 절반이 그래프 밖이라 MUI 가 "1…"처럼 자르거나 지움
  if (index < count * 0.06) return false
  const { hour, minute } = parts(time)
  if (range === "1d") return minute === "00" && hour % 3 === 0
  if (range === "1w") return minute === "00" && hour === 0
  return (count - 1 - index) % 7 === 0
}

// 축 글자 (짧게, 단위 포함)
//   1일: "6시", "12시" … 자정(0시)에는 날짜가 바뀌므로 "11/13" / 1주·1개월: "11/7"
function axisLabel(time: string, range: ChartRange) {
  const { month, day, hour } = parts(time)
  if (range === "1d" && hour !== 0) return `${hour}시`
  return `${month}/${day}`
}

// 말풍선 글자 (자세히): 1일·1주 "11월 13일 14:10" / 1개월 "2026년 11월 13일"
function tooltipLabel(time: string, range: ChartRange) {
  const { year, month, day, hour, minute } = parts(time)
  if (range === "1m") return `${year}년 ${month}월 ${day}일`
  return `${month}월 ${day}일 ${hour}:${minute}`
}


// 세로축 글자: 영어 축약(K/M/B) + 유효숫자 4자리 (예: 2.725M, 95.34M, 9.231)
//   거래대금 형식(소수 1자리)을 쓰면 가격 차이가 작은 코인은 "2.7M, 2.7M, 2.7M"처럼 같은 글자가 반복됨
const axisPrice = new Intl.NumberFormat("en", { notation: "compact", maximumSignificantDigits: 4 })

// 세로축 범위: 기간 최저~최고가에 8% 여유 (0원부터 시작하면 변화가 눌려 평평해 보임)
function yRange(prices: number[]) {
  const min = Math.min(...prices)
  const max = Math.max(...prices)
  const pad = (max - min) * 0.08 || max * 0.01
  return { min: min - pad, max: max + pad }
}

function CoinChartView({ points, range, color }: CoinChartViewProps) {
  const prices = points.map((p) => p.price)
  const times = points.map((p) => p.time)

  return (
    <LineChart
      height={undefined} // 높이는 부모 상자(CoinChart.css 의 --chart-height)를 따름
      xAxis={[
        {
          scaleType: "point",
          data: times,
          valueFormatter: (t: string, ctx) => (ctx.location === "tooltip" ? tooltipLabel(t, range) : axisLabel(t, range)),
          // 축 글자는 위 isTick 이 고른 점에만 (시간 기준으로 고르게)
          tickInterval: (value: string, index: number) => isTick(value, index, range, times.length),
          // 고른 눈금의 글자는 항상 표시 (기본값 "auto" 는 MUI 가 겹친다고 판단한 글자를 숨기는데, 한글 글자 폭을 잘못 재서 전부 숨겨졌음)
          tickLabelInterval: () => true,
          // ※ MUI 는 "축 높이 - 눈금선 길이" 안에 글자가 안 들어가면 글자를 빈칸으로 지움
          //   → 눈금선을 끄고(disableTicks) 축 높이에 여유(30px)를 줌. 한글 글꼴은 영어보다 키가 커서 기본 높이로는 부족했음
          disableTicks: true,
          height: 30,
          // 축 아래 단위 이름은 MUI label 대신 CoinChart.tsx 에서 일반 글자로 표시 (label 도 글자 공간을 줄임)
        },
      ]}
      yAxis={[
        {
          position: "right",
          ...yRange(prices),
          valueFormatter: (v: number) => axisPrice.format(v), // 축 글자는 짧게 (95.34M)
          tickNumber: 4,
          disableLine: true,
          disableTicks: true,
          width: 56,
        },
      ]}
      series={[
        {
          data: prices,
          color,
          area: true,
          baseline: "min", // 면을 그래프 맨 아래까지 채움
          showMark: false, // 점 동그라미 숨김 (선만)
          curve: "linear",
          valueFormatter: (v) => (v === null ? "" : formatPrice(v)), // 말풍선 가격 = 전체 숫자 (96,300,000)
        },
      ]}
      grid={{ horizontal: true }}
      hideLegend
      margin={{ top: 8, bottom: 0, left: 0, right: 0 }}
      sx={{
        [`& .${lineClasses.line}`]: { strokeWidth: "var(--sparkline-stroke)" },
        [`& .${lineClasses.area}`]: { opacity: "var(--sparkline-area-opacity)" },
        // 축 글자에는 MUI 기본 글자색이 더 강하게 붙어 있음 → 축 클래스를 앞에 붙여 우선순위를 올림
        [`& .${axisClasses.root} .${axisClasses.tickLabel}`]: {
          fill: "var(--color-text-secondary)",
          fontFamily: "var(--font-family-mono)",
          fontSize: "var(--font-size-xs)",
        },
        [`& .${axisClasses.root} .${axisClasses.line}`]: { stroke: "var(--color-border)" },
        [`& .${chartsGridClasses.line}`]: { stroke: "var(--color-border-light)" },
      }}
    />
  )
}

export default CoinChartView
