/* 코인 상세의 큰 시세 차트 카드 (사용자 요청 2026-11-13)
   - 제목 줄: "시세 흐름" + 기간 등락(▲▼ %) / 오른쪽 [1일 | 1주 | 1개월] 버튼
   - 그림은 CoinChartView.tsx (MUI LineChart) 를 React.lazy 로 나중에 불러옴 → 첫 화면 파일 용량 그대로
   - 데이터는 useCandles (코인·기간이 바뀔 때 + 1분마다)
   - 색: 선택한 기간의 처음 가격보다 지금이 높으면 빨강, 낮으면 파랑 (전일 대비가 아니라 "이 기간" 기준)
   - 고른 기간은 브라우저에 기억 (localStorage "goin.chartRange") */

import { lazy, Suspense, useState } from "react"
import { useCandles } from "../hooks/useCandles"
import type { ChartRange } from "../types/coin"
import { changeMark, formatRate } from "../utils/format"
import Icon from "./Icon"
import "./CoinChart.css"

const CoinChartView = lazy(() => import("./CoinChartView"))

const RANGES: { value: ChartRange; label: string; desc: string }[] = [
  { value: "1d", label: "1일", desc: "최근 24시간 · 10분 단위" },
  { value: "1w", label: "1주", desc: "최근 7일 · 1시간 단위" },
  { value: "1m", label: "1개월", desc: "최근 30일 · 하루 단위" },
]
const RANGE_KEY = "goin.chartRange"

// 그래프 아래 가로축 단위 안내 (축 글자 "6시", "11/7" 의 뜻)
const AXIS_NAME: Record<ChartRange, string> = {
  "1d": "가로축: 시각 (한국 시간, 0시에는 날짜 월/일)",
  "1w": "가로축: 날짜 (월/일, 매일 0시)",
  "1m": "가로축: 날짜 (월/일, 7일 간격)",
}

function readRange(): ChartRange {
  try {
    const saved = localStorage.getItem(RANGE_KEY)
    return RANGES.some((r) => r.value === saved) ? (saved as ChartRange) : "1d"
  } catch {
    return "1d"
  }
}

function CoinChart({ market }: { market: string }) {
  const [range, setRange] = useState<ChartRange>(readRange)
  const { points, loading, error } = useCandles(market, range)

  function changeRange(next: ChartRange) {
    setRange(next)
    try {
      localStorage.setItem(RANGE_KEY, next)
    } catch {
      // 저장 실패해도 화면 전환은 그대로 동작
    }
  }

  // 이 기간의 등락: (지금 - 처음) / 처음
  const first = points?.[0]?.price
  const last = points?.at(-1)?.price
  const periodRate = first && last ? (last - first) / first : null
  const change = periodRate === null || periodRate === 0 ? "EVEN" : periodRate > 0 ? "RISE" : "FALL"
  const color = change === "RISE" ? "var(--color-rise)" : change === "FALL" ? "var(--color-fall)" : "var(--color-text-secondary)"

  const empty = <div className="sk chart-sk" aria-hidden="true" />

  return (
    <section className="card coin-chart">
      <div className="card-head coin-chart-head">
        <div className="coin-chart-title">
          <h2 className="title-sm">시세 흐름</h2>
          {periodRate !== null && (
            <span className={`pill num ${change}`}>
              {changeMark(change)} {formatRate(periodRate)}
            </span>
          )}
          <span className="text-sub">{RANGES.find((r) => r.value === range)?.desc}</span>
        </div>
        <div className="seg" role="group" aria-label="차트 기간">
          {RANGES.map((r) => (
            <button
              key={r.value}
              type="button"
              className={`seg-btn ${range === r.value ? "is-on" : ""}`}
              aria-pressed={range === r.value}
              onClick={() => changeRange(r.value)}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      <div className="coin-chart-body" role="img" aria-label={`${RANGES.find((r) => r.value === range)?.label} 시세 흐름 그래프`}>
        {loading ? (
          empty
        ) : error || !points || points.length < 2 ? (
          <div className="coin-chart-msg">
            <Icon name="alert" size={18} />
            <span>{error ?? "그래프를 그릴 시세가 부족해요."}</span>
          </div>
        ) : (
          <Suspense fallback={empty}>
            <CoinChartView points={points} range={range} color={color} />
          </Suspense>
        )}
      </div>
      <p className="coin-chart-axis text-fine">{AXIS_NAME[range]} · 세로축: 가격 (KRW, K/M/B 축약)</p>
    </section>
  )
}

export default CoinChart
