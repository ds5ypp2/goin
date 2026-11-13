/* 스파크라인의 "그래프 그림" 부분 — MUI X Charts 의 SparkLineChart (사용자 결정 2026-11-13)
   - 이 파일은 Sparkline.tsx 가 React.lazy 로 "필요할 때만" 불러옴
     → 차트 패키지(용량이 큼)가 첫 화면 파일에 섞이지 않고 따로 받아짐 (코드 분할)
   - 선 + 연한 면 채우기, 마우스를 올리면 그 시각·가격 말풍선 (MUI 가 처리)
   - 색: change(RISE/FALL/EVEN) → tokens.css 의 --color-rise(빨강) / --color-fall(파랑) / 보조 글자색
   - 말풍선 모양은 src/styles/muiTheme.ts 의 MuiChartsTooltip */

import { SparkLineChart } from "@mui/x-charts/SparkLineChart" // MUI
import { lineClasses } from "@mui/x-charts/LineChart" // MUI (선·면 모양을 바꿀 때 쓰는 클래스 이름 모음)
import type { SparkPoint } from "../types/coin"
import { formatPrice } from "../utils/format"

type SparklineChartProps = {
  points: SparkPoint[]
  change: "RISE" | "EVEN" | "FALL"
}

// 상승 빨강 / 하락 파랑 / 보합 회색 (값은 tokens.css 에만)
const COLOR = {
  RISE: "var(--color-rise)",
  FALL: "var(--color-fall)",
  EVEN: "var(--color-text-secondary)",
}

// "2026-11-13T14:00:00" → "11-13 14:00" (말풍선에 보일 시각)
const formatTime = (time: string) => time.slice(5, 16).replace("T", " ")

// 세로축 범위: 최저가~최고가에 10% 여유. 24시간 내내 같은 가격이면 가격의 1% 를 여유로 (가운데 수평선)
function yRange(points: SparkPoint[]) {
  const prices = points.map((p) => p.price)
  const min = Math.min(...prices)
  const max = Math.max(...prices)
  const pad = (max - min) * 0.1 || max * 0.01
  return { min: min - pad, max: max + pad }
}

function SparklineChart({ points, change }: SparklineChartProps) {
  return (
    <SparkLineChart
      data={points.map((p) => p.price)}
      // 가로축 = 시각 (화면에는 축을 안 그리고, 말풍선 제목으로만 사용)
      xAxis={{ scaleType: "point", data: points.map((p) => p.time), valueFormatter: (t: string) => formatTime(t) }}
      valueFormatter={(v) => (v === null ? "" : formatPrice(v))} // 말풍선 가격 = 다른 화면과 같은 형식
      // 세로축 = 24시간 최저가~최고가 (+ 위아래 10% 여유). 기본값(0원부터)이면 변화가 눌려서 평평하게 보임
      yAxis={yRange(points)}
      color={COLOR[change]}
      area // 선 아래 면 채우기
      baseline="min" // 면을 그래프 맨 아래(최저가 쪽)까지 채움
      curve="linear"
      showTooltip
      showHighlight // 마우스 위치의 점 강조
      margin={{ top: 4, bottom: 4, left: 0, right: 0 }}
      sx={{
        [`& .${lineClasses.line}`]: { strokeWidth: "var(--sparkline-stroke)" },
        [`& .${lineClasses.area}`]: { opacity: "var(--sparkline-area-opacity)" },
      }}
    />
  )
}

export default SparklineChart
