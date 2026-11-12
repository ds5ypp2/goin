/* 회원 설정 저장소 — 지금은 "메인 상·하위 최소 거래대금" 하나 (DB: goin_user_settings)
   - 2026-11-12: 임시 JSON 파일 → MariaDB(goin DB) 로 전환 완료 */

import type { RowDataPacket } from "mysql2/promise"
import { db, TABLES } from "../db.ts"

export type Settings = { minTradePrice: number | null } // null = 아직 저장한 적 없음

export async function getSettings(userId: number): Promise<Settings> {
  const [rows] = await db.query<RowDataPacket[]>(
    `SELECT min_trade_price FROM ${TABLES.settings} WHERE user_id = ?`,
    [userId],
  )
  // BIGINT 는 mysql2 가 글자로 줄 수 있어서 Number 로 변환
  return { minTradePrice: rows[0] ? Number(rows[0].min_trade_price) : null }
}

// 있으면 수정, 없으면 새로 추가 ("upsert")
// ON DUPLICATE KEY UPDATE: user_id(기본키)가 이미 있으면 INSERT 대신 값만 바꿈. updated_at 은 표 설정으로 자동 갱신
export async function saveSettings(userId: number, minTradePrice: number): Promise<void> {
  await db.query(
    `INSERT INTO ${TABLES.settings} (user_id, min_trade_price) VALUES (?, ?)
     ON DUPLICATE KEY UPDATE min_trade_price = VALUES(min_trade_price)`,
    [userId, minTradePrice],
  )
}
