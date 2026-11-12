/* 선호 코인 저장소 — "회원별 선호 코인 목록 읽기·추가·삭제"만 담당 (DB: goin_favorites)
   - 2026-11-12: 임시 JSON 파일 → MariaDB(goin DB) 로 전환 완료
   - 함수 이름·매개변수·돌려주는 모양은 JSON 시절과 같음 → me.ts 는 그대로 */

import type { RowDataPacket } from "mysql2/promise"
import { db, TABLES } from "../db.ts"

// 추가한 순서대로 마켓 코드 목록 (같은 초에 추가했으면 마켓 코드 순)
export async function listFavorites(userId: number): Promise<string[]> {
  const [rows] = await db.query<RowDataPacket[]>(
    `SELECT market FROM ${TABLES.favorites} WHERE user_id = ? ORDER BY created_at, market`,
    [userId],
  )
  return rows.map((r) => r.market as string)
}

// 이미 있으면 그대로: (user_id, market) 이 기본키라 중복 불가 + INSERT IGNORE 가 중복이면 조용히 건너뜀
export async function addFavorite(userId: number, market: string): Promise<void> {
  await db.query(`INSERT IGNORE INTO ${TABLES.favorites} (user_id, market) VALUES (?, ?)`, [userId, market])
}

// 없으면 아무 일도 안 일어남 (지울 줄이 0개)
export async function removeFavorite(userId: number, market: string): Promise<void> {
  await db.query(`DELETE FROM ${TABLES.favorites} WHERE user_id = ? AND market = ?`, [userId, market])
}
