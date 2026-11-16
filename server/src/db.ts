/* DB(MariaDB) 연결 — 서버 전체가 함께 쓰는 "연결 풀"
   - 접속 정보는 server/.env (DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME) — git 에 올라가지 않음
   - 연결 풀(pool): 미리 몇 개의 연결을 열어 두고 요청마다 빌려 쓰고 돌려줌
     → 요청마다 새로 접속하는 것보다 빠르고, 동시에 여러 요청을 처리할 수 있음
   - 표 이름은 TABLES 한 곳에 모아 둠 (설계: 모든 표 이름 앞에 goin_ — docs/DATABASE_DB 설계와 HeidiSQL 실행 방법.md) */

import mysql from "mysql2/promise"

// .env 에 꼭 있어야 하는 값 확인 (빠졌으면 서버 시작 때 바로 알려 줌)
for (const key of ["DB_HOST", "DB_USER", "DB_PASSWORD", "DB_NAME"]) {
  if (!process.env[key]) {
    throw new Error(`server/.env 에 ${key} 가 없습니다. server/.env.example 을 참고해서 채워 주세요.`)
  }
}

export const db = mysql.createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT ?? 3306),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  dateStrings: true, // 날짜를 JS Date 대신 "2026-11-12 10:00:00" 글자로 받음 (시간대 변환 혼란 방지)
  connectionLimit: 10, // 동시에 빌려줄 수 있는 연결 수
})

// 표 이름 모음 — SQL 에 직접 쓰지 말고 TABLES.users 처럼 사용 (이름을 바꿀 일이 생기면 여기만 수정)
export const TABLES = {
  users: "goin_users",
  sessions: "goin_sessions",
  favorites: "goin_favorites",
  settings: "goin_user_settings",
  // 7단계 AI 상담 (database/schema/002_goin_ai.sql)
  conversations: "goin_conversations",
  messages: "goin_messages",
  aiUsage: "goin_ai_usage",
  summaries: "goin_market_summaries",
} as const

// 오늘의 "한국 날짜" 글자 (예: "2026-11-12") — 하루 횟수·시장요약을 한국 자정 기준으로 나누기 위해
// DB 서버의 시간대 설정과 상관없이 같은 결과가 나오도록 서버에서 직접 계산 (UTC + 9시간)
export function todayKst(): string {
  return new Date(Date.now() + 9 * 60 * 60 * 1000).toISOString().slice(0, 10)
}
