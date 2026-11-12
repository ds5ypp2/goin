/* 회원 저장소 — "회원을 찾고 만드는 일"만 담당 (DB: goin_users)
   - 2026-11-12: 임시 JSON 파일 → MariaDB(goin DB) 로 전환 완료
   - 함수 이름·매개변수·돌려주는 모양은 JSON 시절과 같음 → 이 파일을 쓰는 auth.ts 는 그대로

   [SQL 안전 규칙] 사용자 입력은 절대 SQL 글자에 직접 이어 붙이지 않고 "?" 자리 표시로 넘김
     → db.query("... WHERE email = ?", [email])  : mysql2 가 값을 안전하게 처리 (SQL 인젝션 방지) */

import type { ResultSetHeader, RowDataPacket } from "mysql2/promise"
import { db, TABLES } from "../db.ts"

// 저장되는 회원 한 명의 모양 (DB 컬럼과 같음)
export type UserRow = {
  id: number
  email: string // 로그인 아이디
  nickname: string
  password_hash: string // 암호화된 비밀번호 (원래 비밀번호는 저장하지 않음)
  created_at: string
}

// 화면(프론트)에 보내도 되는 정보만 (비밀번호 해시는 절대 보내지 않음)
export type PublicUser = { id: number; email: string; nickname: string }

export function toPublicUser(u: UserRow): PublicUser {
  return { id: u.id, email: u.email, nickname: u.nickname }
}

const COLUMNS = "id, email, nickname, password_hash, created_at"

export async function findUserByEmail(email: string): Promise<UserRow | undefined> {
  const [rows] = await db.query<RowDataPacket[]>(`SELECT ${COLUMNS} FROM ${TABLES.users} WHERE email = ?`, [email])
  return rows[0] as UserRow | undefined
}

export async function findUserById(id: number): Promise<UserRow | undefined> {
  const [rows] = await db.query<RowDataPacket[]>(`SELECT ${COLUMNS} FROM ${TABLES.users} WHERE id = ?`, [id])
  return rows[0] as UserRow | undefined
}

// 이미 같은 이메일이 있으면 null (email UNIQUE 제약 → DB 가 중복을 막아 주고 오류 코드 ER_DUP_ENTRY 를 줌)
export async function createUser(input: {
  email: string
  nickname: string
  password_hash: string
}): Promise<UserRow | null> {
  try {
    const [result] = await db.query<ResultSetHeader>(
      `INSERT INTO ${TABLES.users} (email, nickname, password_hash) VALUES (?, ?, ?)`,
      [input.email, input.nickname, input.password_hash],
    )
    // insertId = 방금 AUTO_INCREMENT 로 만들어진 회원 번호
    return (await findUserById(result.insertId)) ?? null
  } catch (err) {
    if ((err as { code?: string }).code === "ER_DUP_ENTRY") return null
    throw err // 그 밖의 오류는 서버 오류 처리기(500)로
  }
}
