/* 로그인 정보 꺼내 쓰기
   사용: const { user, login, logout } = useAuth()
   - AuthProvider 안쪽(= 앱 전체)에서만 사용 가능 */

import { useContext } from "react"
import { AuthContext } from "../contexts/authContext"

export function useAuth() {
  const value = useContext(AuthContext)
  if (!value) throw new Error("useAuth 는 <AuthProvider> 안에서만 사용할 수 있습니다.")
  return value
}
