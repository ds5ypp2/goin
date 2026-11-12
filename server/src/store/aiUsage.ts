/* 회원별 하루 AI 질문 횟수 (goin_ai_usage, 한국 날짜 기준)
   - 대화를 지워도 횟수는 줄지 않음 (메시지 수가 아니라 따로 셈) */

import type { RowDataPacket } from "mysql2/promise"
import { db, TABLES, todayKst } from "../db.ts"

export async function getTodayUsage(userId: number): Promise<number> {
  const [rows] = await db.query<RowDataPacket[]>(
    `SELECT count FROM ${TABLES.aiUsage} WHERE user_id = ? AND usage_date = ?`,
    [userId, todayKst()],
  )
  return rows[0] ? Number(rows[0].count) : 0
}

// 오늘 횟수 +1 (오늘 첫 질문이면 1 로 새 줄 추가)
export async function addTodayUsage(userId: number): Promise<void> {
  await db.query(
    `INSERT INTO ${TABLES.aiUsage} (user_id, usage_date, count) VALUES (?, ?, 1)
     ON DUPLICATE KEY UPDATE count = count + 1`,
    [userId, todayKst()],
  )
}
