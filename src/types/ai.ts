/* AI 상담 데이터 모양 — server/src/store/conversations.ts, aiRoutes.ts 와 모양을 맞출 것 */

export type Conversation = {
  id: number
  market: string | null // null = 일반 상담
  title: string
  createdAt: string // "2026-11-12 14:30:00"
  updatedAt: string
}

export type ChatMessage = {
  id: number
  role: "user" | "assistant"
  content: string
  createdAt: string
}

export type AiUsage = { used: number; limit: number }

export type MarketSummary = { date: string; content: string; createdAt: string }
