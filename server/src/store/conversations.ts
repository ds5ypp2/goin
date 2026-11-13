/* AI 상담 대화 저장소 — 대화방(goin_conversations) + 메시지(goin_messages)
   - "누구의 대화인지"는 항상 userId 를 함께 받아 WHERE user_id = ? 로 확인
     → 남의 대화 번호를 넣어도 찾을 수 없음 (없는 것처럼 null)
   - 보관 정책(사용자 결정): 회원당 최근 대화 MAX_CONVERSATIONS 개만 → 새 대화를 만들 때 넘치는 오래된 대화 삭제
     (메시지는 외래키 ON DELETE CASCADE 로 함께 삭제) */

import type { ResultSetHeader, RowDataPacket } from "mysql2/promise"
import { db, TABLES } from "../db.ts"

export const MAX_CONVERSATIONS = 20

export type Conversation = {
  id: number
  market: string | null // null = 일반 상담
  title: string
  createdAt: string
  updatedAt: string
}

export type ChatMessage = {
  id: number
  role: "user" | "assistant"
  content: string
  createdAt: string
}

const CONV_COLUMNS = "id, market, title, created_at AS createdAt, updated_at AS updatedAt"
const MSG_COLUMNS = "id, role, content, created_at AS createdAt"

// 내 대화 목록 (최근에 대화한 순)
export async function listConversations(userId: number): Promise<Conversation[]> {
  const [rows] = await db.query<RowDataPacket[]>(
    `SELECT ${CONV_COLUMNS} FROM ${TABLES.conversations} WHERE user_id = ? ORDER BY updated_at DESC, id DESC`,
    [userId],
  )
  return rows as Conversation[]
}

// 내 대화 하나 (남의 대화거나 없으면 undefined)
export async function findConversation(userId: number, id: number): Promise<Conversation | undefined> {
  const [rows] = await db.query<RowDataPacket[]>(
    `SELECT ${CONV_COLUMNS} FROM ${TABLES.conversations} WHERE id = ? AND user_id = ?`,
    [id, userId],
  )
  return rows[0] as Conversation | undefined
}

// 새 대화 만들기 + 보관 개수 넘친 오래된 대화 정리
export async function createConversation(userId: number, market: string | null, title: string): Promise<number> {
  const [result] = await db.query<ResultSetHeader>(
    `INSERT INTO ${TABLES.conversations} (user_id, market, title) VALUES (?, ?, ?)`,
    [userId, market, title],
  )
  await pruneConversations(userId)
  return result.insertId
}

// 최근 MAX_CONVERSATIONS 개를 뺀 나머지(오래된 것) 삭제
// MariaDB 는 "DELETE ... WHERE id IN (같은 표 SELECT ... LIMIT)" 을 못 해서, 지울 번호를 먼저 구한 뒤 삭제
async function pruneConversations(userId: number): Promise<void> {
  const [rows] = await db.query<RowDataPacket[]>(
    `SELECT id FROM ${TABLES.conversations} WHERE user_id = ?
     ORDER BY updated_at DESC, id DESC LIMIT 1000 OFFSET ?`,
    [userId, MAX_CONVERSATIONS],
  )
  const oldIds = rows.map((r) => r.id as number)
  if (oldIds.length === 0) return
  await db.query(`DELETE FROM ${TABLES.conversations} WHERE user_id = ? AND id IN (?)`, [userId, oldIds])
}

export async function renameConversation(userId: number, id: number, title: string): Promise<boolean> {
  const [result] = await db.query<ResultSetHeader>(
    `UPDATE ${TABLES.conversations} SET title = ? WHERE id = ? AND user_id = ?`,
    [title, id, userId],
  )
  return result.affectedRows > 0 // 0 = 내 대화가 아님(또는 없음)
}

export async function deleteConversation(userId: number, id: number): Promise<boolean> {
  const [result] = await db.query<ResultSetHeader>(
    `DELETE FROM ${TABLES.conversations} WHERE id = ? AND user_id = ?`,
    [id, userId],
  )
  return result.affectedRows > 0
}

// 대화의 메시지 전체 (오래된 것부터). 호출 전에 findConversation 으로 "내 대화"인지 확인할 것
export async function listMessages(conversationId: number): Promise<ChatMessage[]> {
  const [rows] = await db.query<RowDataPacket[]>(
    `SELECT ${MSG_COLUMNS} FROM ${TABLES.messages} WHERE conversation_id = ? ORDER BY id`,
    [conversationId],
  )
  return rows as ChatMessage[]
}

// AI 에게 보낼 최근 메시지 n 개 (오래된 것부터 정렬해서 돌려줌)
export async function recentMessages(conversationId: number, n: number): Promise<ChatMessage[]> {
  const [rows] = await db.query<RowDataPacket[]>(
    `SELECT ${MSG_COLUMNS} FROM ${TABLES.messages} WHERE conversation_id = ? ORDER BY id DESC LIMIT ?`,
    [conversationId, n],
  )
  return (rows as ChatMessage[]).reverse()
}

// 메시지 하나 지우기 — AI 답변을 받지 못했을 때, 먼저 저장해 둔 질문을 되돌리는 데 사용
export async function deleteMessage(messageId: number): Promise<void> {
  await db.query(`DELETE FROM ${TABLES.messages} WHERE id = ?`, [messageId])
}

// 메시지 추가 + 대화의 "마지막 대화 시각" 갱신 (목록 정렬용)
export async function addMessage(
  conversationId: number,
  role: ChatMessage["role"],
  content: string,
): Promise<ChatMessage> {
  const [result] = await db.query<ResultSetHeader>(
    `INSERT INTO ${TABLES.messages} (conversation_id, role, content) VALUES (?, ?, ?)`,
    [conversationId, role, content],
  )
  await db.query(`UPDATE ${TABLES.conversations} SET updated_at = CURRENT_TIMESTAMP WHERE id = ?`, [conversationId])
  const [rows] = await db.query<RowDataPacket[]>(`SELECT ${MSG_COLUMNS} FROM ${TABLES.messages} WHERE id = ?`, [
    result.insertId,
  ])
  return rows[0] as ChatMessage
}
