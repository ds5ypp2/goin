/* 메인 "선호 코인" 구역 — 로그인 시에만 표시 (원안: 선호 코인 결과 간단히 표시)
   - 선호 목록(useFavorites) + 시세(useCoins)를 market 코드로 짝지어 표시
   - 한 줄: 이름 / 현재가 / 등락률(▲▼). 누르면 상세로 이동
   - 선호 코인이 없으면 코인 목록으로 안내
   - 메인에는 최대 HOME_LIMIT 개만 (추가한 순서 앞에서부터). 더 있으면 "전체 n개 보기 →" = /coin?fav=1 (선호만 보기 켜진 목록) */

import { Link } from "react-router-dom"
import { useCoins } from "../hooks/useCoins"
import { useFavorites } from "../hooks/useFavorites"
import { changeMark, formatPrice, formatRate } from "../utils/format"
import Amount from "./Amount"
import "./FavoriteCoins.css"

// 메인에 보여 줄 최대 개수 (2열 × 3줄). 개수를 바꾸려면 이 숫자만 수정
const HOME_LIMIT = 6

function FavoriteCoins() {
  const { markets } = useFavorites()
  const { coins, loading } = useCoins()

  if (markets.length === 0) {
    return (
      <p className="fav-empty">
        선호 코인이 없습니다. <Link to="/coin">코인 목록</Link>에서 ☆를 눌러 추가해 보세요.
      </p>
    )
  }
  if (loading) return <p className="fav-empty">불러오는 중…</p>

  // 선호한 순서를 유지하면서 시세 찾기 (시세에 없는 코인 = 상장 폐지 등은 건너뜀)
  const byMarket = new Map(coins.map((c) => [c.market, c]))
  const list = markets.flatMap((m) => {
    const c = byMarket.get(m)
    return c ? [c] : [] // flatMap: 없으면 빈 배열 → 결과에서 빠짐
  })

  const shown = list.slice(0, HOME_LIMIT) // 앞에서부터 HOME_LIMIT 개만

  return (
    <div className="fav-box">
      <ul className="fav-list">
        {shown.map((c) => (
          <li key={c.market}>
            <Link to={`/coin/${c.market}`} className="fav-item">
              <span className="fav-name">
                <span className="fav-star">★</span> {c.koreanName}
              </span>
              <span className={`fav-price ${c.change}`}>
                <Amount>{formatPrice(c.price)}</Amount>
              </span>
              <span className={`fav-rate ${c.change}`}>
                {changeMark(c.change)} {formatRate(c.changeRate)}
              </span>
            </Link>
          </li>
        ))}
      </ul>
      {list.length > HOME_LIMIT && (
        <Link to="/coin?fav=1" className="fav-more">
          전체 {list.length}개 보기 →
        </Link>
      )}
    </div>
  )
}

export default FavoriteCoins
