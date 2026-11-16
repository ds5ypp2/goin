/* 선호 코인 공유 (Context Provider) — main.tsx 에서 AuthProvider 안쪽에 둠 (로그인 정보가 필요하므로)
   - 로그인하면 서버(GET /api/favorites)에서 목록을 가져옴, 로그아웃하면 빈 목록
   - toggleFavorite: 화면을 먼저 바꾸고(빠른 반응) 서버에 저장. 실패하면 원래대로 되돌림
     ("낙관적 업데이트" — 대부분 성공한다고 보고 먼저 반영하는 방식)

   [포인트] 목록을 저장할 때 "누구의 목록인지(userId)"를 같이 저장.
   로그아웃·다른 계정 로그인 시 effect 안에서 비우지 않아도, userId 가 다르면 빈 목록으로 계산됨 */

import { useEffect, useState, type ReactNode } from "react"
import { FavoritesContext } from "./favoritesContext"
import { useAuth } from "../hooks/useAuth"
import { useNotify } from "../hooks/useNotify"
import { apiUrl } from "../utils/api"

type Saved = { userId: number; markets: string[] }

function FavoritesProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  const notify = useNotify() // 실패 안내를 화면 아래 알림(MUI Snackbar)으로
  const [saved, setSaved] = useState<Saved | null>(null)

  // 로그인한 회원이 바뀔 때마다 서버에서 목록 가져오기
  useEffect(() => {
    if (!user) return
    const controller = new AbortController()
    fetch(apiUrl("/api/favorites"), { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : []))
      .then((markets: string[]) => setSaved({ userId: user.id, markets }))
      .catch(() => {}) // 취소·서버 꺼짐 → 무시 (빈 목록으로 보임)
    return () => controller.abort()
  }, [user])

  // 지금 로그인한 회원의 목록일 때만 사용
  const markets = user && saved?.userId === user.id ? saved.markets : []

  function isFavorite(market: string) {
    return markets.includes(market)
  }

  async function toggleFavorite(market: string) {
    if (!user) return
    const before = markets
    const adding = !before.includes(market)

    // 1) 화면 먼저 반영
    setSaved({ userId: user.id, markets: adding ? [...before, market] : before.filter((m) => m !== market) })

    // 2) 서버에 저장 → 서버가 돌려준 최신 목록으로 맞춤
    try {
      const res = await fetch(apiUrl(`/api/favorites/${market}`), { method: adding ? "PUT" : "DELETE" })
      if (!res.ok) throw new Error()
      setSaved({ userId: user.id, markets: await res.json() })
    } catch {
      setSaved({ userId: user.id, markets: before }) // 실패 → 되돌리기
      notify("선호 코인을 저장하지 못했습니다. 잠시 후 다시 시도해 주세요.")
    }
  }

  return (
    <FavoritesContext.Provider value={{ markets, isFavorite, toggleFavorite }}>{children}</FavoritesContext.Provider>
  )
}

export default FavoritesProvider
