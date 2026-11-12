/* 로그인 검사 "문지기" (부모 라우트) — App.tsx 에서 /ai 를 감쌈
   - 로그인했으면 <Outlet /> 자리에 자식 페이지(AI 상담)를 보여 줌
   - 로그인 안 했으면 /login 으로 보냄
       replace         : 뒤로가기 했을 때 다시 /ai → /login 으로 튕기는 무한 반복 방지
       state.from      : 로그인 후 원래 가려던 주소(?market=... 포함)로 돌아오기 위해 */

import { Navigate, Outlet, useLocation } from "react-router-dom"
import { useAuth } from "../hooks/useAuth"

function RequireAuth() {
  const { user, checking } = useAuth()
  const location = useLocation()

  // 처음 접속 시 로그인 확인이 끝나기 전에는 판단 보류 (확인 전에 튕겨 내지 않도록)
  if (checking) return <p style={{ padding: 24, textAlign: "center" }}>로그인 상태 확인 중…</p>

  if (!user) return <Navigate to="/login" replace state={{ from: location }} />
  return <Outlet />
}

export default RequireAuth
