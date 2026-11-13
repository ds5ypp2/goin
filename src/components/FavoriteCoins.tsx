/* 메인 "선호 코인" 구역 — 로그인 시에만 표시 (원안: 선호 코인 결과 간단히 표시)
   - 선호 목록(useFavorites) + 시세(useCoins)를 market 코드로 짝지어 표시
   - 칸 하나: ★ 이름 / 현재가 / 등락률 알약. 누르면 상세로 이동
   - 선호 코인이 없으면 코인 목록으로 안내
   - 메인에는 최대 HOME_LIMIT 개만. 순서는 제목 옆 버튼으로 전환 (사용자 결정 2026-11-13)
       "최근 추가 순" = 가장 최근에 추가한 것부터 6개
       "등락률 순"   = 선호 코인 전체 중 등락률 높은 것부터 6개
     고른 순서는 브라우저에 기억(localStorage "goin.favSort"), 로그인과 무관
     더 있으면 "전체 n개 보기 →" = /coin?fav=1 (선호만 보기 켜진 목록) */

import { useState } from "react"
import { Link } from "react-router-dom"
import { useCoins } from "../hooks/useCoins"
import { useFavorites } from "../hooks/useFavorites"
import { changeMark, formatPrice, formatRate } from "../utils/format"
import Amount from "./Amount"
import Icon from "./Icon"
import "./FavoriteCoins.css"

// 메인에 보여 줄 최대 개수 (3열 × 2줄). 개수를 바꾸려면 이 숫자만 수정
const HOME_LIMIT = 6

type SortMode = "recent" | "rate"
const SORT_OPTIONS: { value: SortMode; label: string }[] = [
  { value: "recent", label: "최근 추가 순" },
  { value: "rate", label: "등락률 순" },
]
const SORT_KEY = "goin.favSort" // 브라우저 저장 이름표

function readSort(): SortMode {
  try {
    return localStorage.getItem(SORT_KEY) === "rate" ? "rate" : "recent"
  } catch {
    return "recent" // 저장소를 못 쓰는 브라우저(사생활 보호 모드 등)
  }
}

function FavoriteCoins() {
  const { markets } = useFavorites()
  const { coins, loading } = useCoins()
  const [sort, setSort] = useState<SortMode>(readSort) // 함수를 넘기면 처음 한 번만 실행

  function changeSort(next: SortMode) {
    setSort(next)
    try {
      localStorage.setItem(SORT_KEY, next)
    } catch {
      // 저장 실패해도 화면 전환은 그대로 동작
    }
  }

  // 선호한 순서를 유지하면서 시세 찾기 (시세에 없는 코인 = 상장 폐지 등은 건너뜀)
  const byMarket = new Map(coins.map((c) => [c.market, c]))
  const list = markets.flatMap((m) => {
    const c = byMarket.get(m)
    return c ? [c] : [] // flatMap: 없으면 빈 배열 → 결과에서 빠짐
  })
  // 서버 목록은 "추가한 순서"(오래된 것 → 최근)
  //   최근 추가 순: 뒤집어서 최근 것부터 → 앞 6개
  //   등락률 순:   등락률 큰 것부터 정렬 → 앞 6개
  // (reverse·sort 는 원래 배열을 바꾸므로 [...list] 로 복사본을 만들어서 사용)
  const ordered = sort === "recent" ? [...list].reverse() : [...list].sort((a, b) => b.changeRate - a.changeRate)
  const shown = ordered.slice(0, HOME_LIMIT)

  // 제목 줄 오른쪽 글: "8개 중 6개" / "3개"
  const countText = markets.length > HOME_LIMIT ? `${markets.length}개 중 ${HOME_LIMIT}개` : `${markets.length}개`

  return (
    <section>
      {/* 제목 줄: 왼쪽 = 제목 + 개수 한 묶음, 오른쪽 = 순서 전환 버튼 */}
      <div className="section-head fav-head">
        <div className="fav-head-left">
          <h2 className="title-md">선호 코인</h2>
          <span className="text-sub num">{countText}</span>
        </div>
        {/* 순서 전환 버튼 (선호 코인이 2개 이상일 때만 의미 있음) */}
        {markets.length > 1 && (
          <div className="seg" role="group" aria-label="선호 코인 순서">
            {SORT_OPTIONS.map((o) => (
              <button
                key={o.value}
                type="button"
                className={`seg-btn ${sort === o.value ? "is-on" : ""}`}
                aria-pressed={sort === o.value} // 눌린 상태를 화면 낭독기에 알림
                onClick={() => changeSort(o.value)}
              >
                {o.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {markets.length === 0 ? (
        <div className="card state">
          <div className="state-icon">
            <Icon name="star" size={22} />
          </div>
          <h3 className="title-sm">아직 선호 코인이 없어요</h3>
          <p>코인 목록에서 ☆를 눌러 추가하면 여기에서 바로 볼 수 있어요.</p>
          <Link to="/coin" className="btn is-secondary is-small">
            코인 목록으로 가기
          </Link>
        </div>
      ) : (
        <div className="card">
          <ul className="fav-grid" aria-busy={loading}>
            {loading
              ? // 불러오는 중: 칸 모양 그대로 회색 상자
                markets.slice(0, HOME_LIMIT).map((m) => (
                  <li key={m} className="fav-item">
                    <span className="sk" style={{ width: "50%" }} />
                    <span className="sk" style={{ width: "70%", height: 18 }} />
                    <span className="sk" style={{ width: 64 }} />
                  </li>
                ))
              : shown.map((c) => (
                  <li key={c.market}>
                    <Link to={`/coin/${c.market}`} className="fav-item">
                      <span className="fav-name">
                        <span className="fav-star">
                          <Icon name="star-filled" size={14} />
                        </span>
                        {c.koreanName}
                      </span>
                      <span className="fav-price num">
                        <Amount>{formatPrice(c.price)}</Amount>
                      </span>
                      <span>
                        <span className={`pill num ${c.change}`}>
                          {changeMark(c.change)} {formatRate(c.changeRate)}
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
          </ul>
          {list.length > HOME_LIMIT && (
            <div className="card-foot">
              <Link to="/coin?fav=1" className="link-more">
                전체 {list.length}개 보기
                <Icon name="arrow-right" size={14} />
              </Link>
            </div>
          )}
        </div>
      )}
    </section>
  )
}

export default FavoriteCoins
