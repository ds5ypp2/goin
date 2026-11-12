/* 로그인 상태를 여러 컴포넌트가 함께 쓰는 "공용 보관함"(Context) 정의
   - 보관함 안에 무엇이 들어 있는지(타입)와 보관함 자체(createContext)만 여기 둠
   - 실제로 값을 채우는 곳: AuthProvider.tsx / 꺼내 쓰는 곳: hooks/useAuth.ts
   (컴포넌트 파일과 나눈 이유: 개발 중 화면 자동 새로고침(Fast Refresh)이 잘 동작하게 하는 React 규칙) */

import { createContext } from "react"

// 서버 GET /api/auth/me 가 돌려주는 회원 정보 (server/src/store/users.ts 의 PublicUser 와 같은 모양)
export type User = {
  id: number
  email: string // 로그인 아이디
  nickname: string
}

export type AuthValue = {
  user: User | null // 로그인 안 했으면 null
  checking: boolean // 처음 접속 시 "로그인 상태 확인 중"이면 true
  login: (email: string, password: string) => Promise<void>
  signup: (email: string, nickname: string, password: string) => Promise<void>
  logout: () => Promise<void>
}

// AuthProvider 밖에서 쓰면 null → useAuth 가 오류로 알려 줌
export const AuthContext = createContext<AuthValue | null>(null)
