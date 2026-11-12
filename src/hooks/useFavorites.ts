/* 선호 코인 꺼내 쓰기
   사용: const { markets, isFavorite, toggleFavorite } = useFavorites()
   - FavoritesProvider 안쪽(= 앱 전체)에서만 사용 가능 */

import { useContext } from "react"
import { FavoritesContext } from "../contexts/favoritesContext"

export function useFavorites() {
  const value = useContext(FavoritesContext)
  if (!value) throw new Error("useFavorites 는 <FavoritesProvider> 안에서만 사용할 수 있습니다.")
  return value
}
