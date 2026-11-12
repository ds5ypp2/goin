/* 선호 코인 공용 보관함(Context) 정의 — 로그인 보관함(authContext.ts)과 같은 구조
   - 코인 목록 ★, 상세 ☆, 메인 "선호 코인" 세 곳이 같은 목록을 함께 씀
     → 한 곳에서 바꾸면 다른 화면에도 바로 반영
   - 실제 값 채우기: FavoritesProvider.tsx / 꺼내 쓰기: hooks/useFavorites.ts */

import { createContext } from "react"

export type FavoritesValue = {
  markets: string[] // 선호 코인 마켓 코드 목록 (추가한 순서). 비로그인이면 빈 배열
  isFavorite: (market: string) => boolean
  toggleFavorite: (market: string) => Promise<void> // 있으면 빼고 없으면 추가
}

export const FavoritesContext = createContext<FavoritesValue | null>(null)
