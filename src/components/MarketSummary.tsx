/* 메인 "AI 금일 시장요약" 구역 — 로그인 시에만 표시 (Home.tsx)
   - GET /api/ai/summary : 서버가 하루(한국 날짜) 1번 만들어 DB 에 저장해 두고 그날은 재사용
   - 지금은 가짜 AI 라 "[테스트 요약]" (업비트 시세 숫자로 자동 작성) */

import { useEffect, useState } from "react"
import { api } from "../utils/api"
import type { MarketSummary as Summary } from "../types/ai"
import "./MarketSummary.css"

function MarketSummary() {
  const [summary, setSummary] = useState<Summary | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    api<Summary>("/api/ai/summary", { signal: controller.signal })
      .then(setSummary)
      .catch((err) => {
        if (!controller.signal.aborted) setError((err as Error).message)
      })
    return () => controller.abort()
  }, [])

  return (
    <section>
      <div className="section-head">
        <h2 className="title-md">AI 금일 시장요약</h2>
        <span className="tag">{summary ? "AI 작성" : error ? "오류" : "불러오는 중"}</span>
      </div>

      <div className="card summary-box" aria-busy={!summary && !error}>
        {error ? (
          <p className="summary-error">{error}</p>
        ) : !summary ? (
          // 불러오는 중: 글 줄 모양 회색 상자
          <>
            <span className="sk" style={{ width: "92%" }} />
            <span className="sk" style={{ width: "100%" }} />
            <span className="sk" style={{ width: "84%" }} />
            <span className="sk" style={{ width: "40%" }} />
            <p className="text-fine">오늘의 요약을 준비하고 있어요.</p>
          </>
        ) : (
          <>
            <p className="summary-text">{summary.content}</p>
            <p className="text-fine">
              <span className="num">{summary.date}</span> 기준 · 하루 1회 작성 · 투자 권유가 아닙니다
            </p>
          </>
        )}
      </div>
    </section>
  )
}

export default MarketSummary
