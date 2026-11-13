/* 스파크라인 = 최근 24시간 시세 흐름을 보여 주는 선 그래프 (메인 상·하위 카드의 각 줄 아래)
   - 사용: <Sparkline points={[{ time, price } 24개]} change="RISE" />
   - 이 파일은 "상자 + 불러오기"만 담당, 실제 그림은 SparklineChart.tsx (MUI SparkLineChart)
   - 크기: 가로는 부모 폭을 꽉 채움, 세로는 tokens.css 의 --sparkline-height (Sparkline.css)
   - points 가 없으면(불러오는 중·실패) 같은 크기의 회색 상자 → 줄 높이가 흔들리지 않게

   [포인트] React.lazy — 코드 분할(나중에 불러오기)
     import SparklineChart from "./SparklineChart"  ← 이렇게 쓰면 차트 패키지(약 300KB)가 첫 화면 파일에 합쳐짐
     lazy(() => import("./SparklineChart"))         ← 그래프가 처음 화면에 나올 때 따로 받아 옴
       → 코인 목록·로그인 같은 다른 화면은 차트 패키지를 받지 않아 가볍게 열림
     <Suspense fallback={...}> = 받아 오는 동안 대신 보여 줄 것 (여기서는 같은 크기의 회색 상자) */

import { lazy, Suspense } from "react"
import type { SparkPoint } from "../types/coin"
import "./Sparkline.css"

const SparklineChart = lazy(() => import("./SparklineChart"))

type SparklineProps = {
  points?: SparkPoint[]
  change: "RISE" | "EVEN" | "FALL"
}

function Sparkline({ points, change }: SparklineProps) {
  const empty = <div className="sparkline is-empty" aria-hidden="true" />
  if (!points || points.length < 2) return empty

  return (
    <div className="sparkline" role="img" aria-label="최근 24시간 시세 흐름 (마우스를 올리면 시각별 가격)">
      <Suspense fallback={empty}>
        <SparklineChart points={points} change={change} />
      </Suspense>
    </div>
  )
}

export default Sparkline
