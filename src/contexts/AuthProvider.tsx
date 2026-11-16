/* 로그인 상태 공유 (Context Provider)
   - main.tsx 에서 앱 전체를 <AuthProvider> 로 감쌈 → 어느 컴포넌트에서든 useAuth() 로 꺼내 씀
     (Header 전원 아이콘, RequireAuth 문지기, Home·CoinDetail 등 — props 로 내려줄 필요 없음)
   - 처음 접속 시 GET /api/auth/me 로 "이미 로그인돼 있는지" 확인 (세션 쿠키가 남아 있으면 로그인 유지)
   - login / signup / logout 은 서버 API 를 부르고, 성공하면 user 상태를 바꿈
     → user 가 바뀌면 그 값을 쓰는 모든 화면이 자동으로 다시 그려짐 */

import { useEffect, useState, type ReactNode } from "react"
import { AuthContext, type User } from "./authContext"
import { apiUrl } from "../utils/api"

// 서버에 JSON 을 보내고, 실패하면 서버가 준 안내 문구로 오류를 던짐 → 화면에서 catch 해서 표시
async function postJson<T>(url: string, body?: unknown): Promise<T> {
  const res = await fetch(apiUrl(url), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  if (!res.ok) {
    const data = await res.json().catch(() => null)
    throw new Error(data?.message ?? "서버에 연결할 수 없습니다. 서버가 켜져 있는지 확인해 주세요.")
  }
  return res.status === 204 ? (undefined as T) : ((await res.json()) as T)
}

function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [checking, setChecking] = useState(true)

  // 처음 한 번: 로그인 상태 확인
  useEffect(() => {
    fetch(apiUrl("/api/auth/me"))
      .then((res) => (res.ok ? res.json() : null))
      .then((me: User | null) => setUser(me))
      .catch(() => setUser(null)) // 서버가 꺼져 있으면 비로그인으로 취급
      .finally(() => setChecking(false))
  }, [])

  async function login(email: string, password: string) {
    setUser(await postJson<User>("/api/auth/login", { email, password }))
  }

  // 가입만 하고 자동 로그인은 하지 않음 → 로그인 탭으로 이동해서 로그인
  async function signup(email: string, nickname: string, password: string) {
    await postJson<User>("/api/auth/signup", { email, nickname, password })
  }

  async function logout() {
    await postJson<void>("/api/auth/logout").catch(() => {}) // 서버 실패해도 화면은 로그아웃
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, checking, login, signup, logout }}>{children}</AuthContext.Provider>
  )
}

export default AuthProvider
