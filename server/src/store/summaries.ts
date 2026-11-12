/* AI 금일 시장요약 저장소 (goin_market_summaries) — 한국 날짜당 1줄 */

import type { RowDataPacket } from "mysql2/promise"
import { db, TABLES } from "../db.ts"

export type MarketSummary = { date: string; content: string; createdAt: string }

export async function getSummary(date: string): Promise<MarketSummary | undefined> {
  const [rows] = await db.query<RowDataPacket[]>(
    `SELECT summary_date AS date, content, created_at AS createdAt FROM ${TABLES.summaries} WHERE summary_date = ?`,
    [date],
  )
  return rows[0] as MarketSummary | undefined
}

// 같은 날짜가 이미 있으면(동시에 두 요청이 만든 경우) 먼저 저장된 것을 유지
export async function saveSummary(date: string, content: string): Promise<void> {
  await db.query(`INSERT IGNORE INTO ${TABLES.summaries} (summary_date, content) VALUES (?, ?)`, [date, content])
}
