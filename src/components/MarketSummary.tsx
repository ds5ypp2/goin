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

  if (error) return <p className="summary-box summary-muted">{error}</p>
  if (!summary) return <p className="summary-box summary-muted">불러오는 중…</p>

  return (
    <div className="summary-box">
      <p className="summary-text">{summary.content}</p>
      <p className="summary-date">{summary.date} 기준 · 하루 1번 작성 · 투자 권유가 아닙니다</p>
    </div>
  )
}

export default MarketSummary
