/* 코인 목록 페이지 (/coin)
   - 현재가 / 일일 등락(▲▼) / 거래대금 표시
   - 검색창: 한글 이름, 영어 이름, 마켓 코드로 검색
   - 정렬: 표의 제목(헤더)을 누르면 정렬, 한 번 더 누르면 방향 반대로
   - 줄을 누르면 상세 페이지(/coin/:market)로 이동
   - 선호관리: 맨 앞 ☆/★ 버튼으로 추가·삭제 (비로그인 → 로그인 페이지), "★ 선호만 보기" 체크(로그인 시)
     /coin?fav=1 로 들어오면 처음부터 "선호만 보기"가 켜진 상태 (메인 "선호 코인 전체 보기" 링크용) */

import { useMemo, useState, type MouseEvent } from "react"
import { useNavigate, useSearchParams } from "react-router-dom"
import { Tooltip } from "@mui/material" // MUI
import { useCoins } from "../hooks/useCoins"
import { useAuth } from "../hooks/useAuth"
import { useFavorites } from "../hooks/useFavorites"
import type { Coin as CoinData } from "../types/coin"
import {
  changeMark,
  formatChangePrice,
  formatPrice,
  formatRate,
  formatTradePrice,
} from "../utils/format"
import Amount from "../components/Amount"
import UnitGuide from "../components/UnitGuide"
import "./Coin.css"

type SortKey = "name" | "price" | "changeRate" | "tradePrice24h"

// 표 제목 목록: 정렬 기준과 화면 글자를 짝지어 둠 (단위는 각 금액 옆에 <Amount>로 표시)
const COLUMNS: { key: SortKey; label: string }[] = [
  { key: "name", label: "코인명" },
  { key: "price", label: "현재가" },
  { key: "changeRate", label: "전일대비" },
  { key: "tradePrice24h", label: "거래대금(24H)" },
]

function Coin() {
  const { coins, loading, error } = useCoins()
  const { user } = useAuth()
  const { markets: favoriteMarkets, isFavorite, toggleFavorite } = useFavorites()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()

  const [search, setSearch] = useState("")
  const [sortKey, setSortKey] = useState<SortKey>("tradePrice24h") // 기본: 거래대금 많은 순
  const [sortDesc, setSortDesc] = useState(true) // true = 내림차순(큰 값 먼저)
  // 처음 값만 주소에서 읽음 (?fav=1 이면 켜진 상태로 시작). 이후에는 체크 상자로 자유롭게 변경
  const [onlyFavorites, setOnlyFavorites] = useState(() => searchParams.get("fav") === "1")

  // 비로그인이면 "선호만 보기"는 꺼진 것으로 취급
  const showOnlyFavorites = !!user && onlyFavorites

  // useMemo: 재료(coins·검색어·정렬·선호)가 바뀔 때만 다시 계산
  const visibleCoins = useMemo(() => {
    const keyword = search.trim().toLowerCase()
    const filtered = coins.filter(
      (c) =>
        (!showOnlyFavorites || favoriteMarkets.includes(c.market)) &&
        (c.koreanName.includes(keyword) ||
          c.englishName.toLowerCase().includes(keyword) ||
          c.market.toLowerCase().includes(keyword)),
    )

    const compare = (a: CoinData, b: CoinData) =>
      sortKey === "name" ? a.koreanName.localeCompare(b.koreanName, "ko") : a[sortKey] - b[sortKey]

    // sort는 원본 배열을 바꾸므로 filter 결과(새 배열)에만 사용
    return filtered.sort((a, b) => (sortDesc ? compare(b, a) : compare(a, b)))
  }, [coins, search, sortKey, sortDesc, showOnlyFavorites, favoriteMarkets])

  function handleSort(key: SortKey) {
    if (key === sortKey) {
      setSortDesc(!sortDesc) // 같은 제목을 다시 누르면 방향만 반대로
    } else {
      setSortKey(key)
      setSortDesc(key !== "name") // 이름은 가나다순(오름차순), 숫자는 큰 값부터
    }
  }

  function handleStar(e: MouseEvent, market: string) {
    // 별을 눌렀을 때 줄(tr)의 onClick(상세 이동)까지 실행되지 않게 막음 ("이벤트 전파 중지")
    e.stopPropagation()
    if (!user) {
      navigate("/login", { state: { from: { pathname: "/coin" } } })
      return
    }
    toggleFavorite(market)
  }

  // 결과가 없을 때 안내 문구 (상황별)
  const emptyMessage = showOnlyFavorites
    ? favoriteMarkets.length === 0
      ? "선호 코인이 없습니다. 목록의 ☆를 눌러 추가해 보세요."
      : `"${search}"에 해당하는 선호 코인이 없습니다.`
    : `"${search}"에 해당하는 코인이 없습니다.`

  return (
    <section className="coin-page">
      <div className="coin-toolbar">
        <h1 className="coin-title">코인 목록</h1>
        <div className="coin-controls">
          {user && (
            <label className="coin-only-fav">
              <input type="checkbox" checked={onlyFavorites} onChange={(e) => setOnlyFavorites(e.target.checked)} />
              ★ 선호만 보기 ({favoriteMarkets.length})
            </label>
          )}
          <input
            className="coin-search"
            type="search"
            placeholder="코인명 / 심볼 검색 (예: 비트코인, BTC)"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <UnitGuide />

      {error && <p className="coin-message coin-error">{error}</p>}
      {loading && <p className="coin-message">불러오는 중…</p>}

      {!loading && !error && visibleCoins.length > 0 && (
        <table className="coin-table">
          <thead>
            <tr>
              {/* 선호 열: 정렬 없음. 글자는 화면 낭독기용 */}
              <th className="coin-fav-col">
                <span className="coin-fav-head" aria-label="선호">
                  ★
                </span>
              </th>
              {COLUMNS.map((col) => (
                <th key={col.key}>
                  <button type="button" className="coin-sort" onClick={() => handleSort(col.key)}>
                    {col.label}
                    {/* 현재 정렬 기준인 제목에만 방향 표시 */}
                    {sortKey === col.key && <span className="coin-sort-mark">{sortDesc ? "▼" : "▲"}</span>}
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {visibleCoins.map((c) => {
              const fav = isFavorite(c.market)
              return (
                <tr key={c.market} className="coin-row" onClick={() => navigate(`/coin/${c.market}`)}>
                  <td className="coin-fav-col">
                    {/* MUI Tooltip: 마우스를 올리면 설명 말풍선 (상단 바 전원 아이콘과 같은 모양) */}
                    <Tooltip title={user ? (fav ? "선호 코인에서 빼기" : "선호 코인에 추가") : "로그인 후 사용할 수 있습니다"}>
                      <button
                        type="button"
                        className={`coin-star ${fav ? "is-on" : ""}`}
                        aria-pressed={fav}
                        aria-label={`${c.koreanName} ${fav ? "선호 코인에서 빼기" : "선호 코인에 추가"}`}
                        onClick={(e) => handleStar(e, c.market)}
                      >
                        {fav ? "★" : "☆"}
                      </button>
                    </Tooltip>
                  </td>
                  <td>
                    <div className="coin-name">{c.koreanName}</div>
                    <div className="coin-code">{c.market.replace("KRW-", "")}/KRW</div>
                  </td>
                  {/* change 값(RISE/FALL/EVEN)을 클래스명으로 써서 색을 바꿈 */}
                  <td className={`coin-num ${c.change}`}>
                    <Amount>{formatPrice(c.price)}</Amount>
                  </td>
                  <td className={`coin-num ${c.change}`}>
                    <div>
                      {changeMark(c.change)} {formatRate(c.changeRate)}
                    </div>
                    <div className="coin-sub">
                      <Amount>{formatChangePrice(c.changePrice)}</Amount>
                    </div>
                  </td>
                  <td className="coin-num">
                    <Amount>{formatTradePrice(c.tradePrice24h)}</Amount>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      )}

      {!loading && !error && visibleCoins.length === 0 && <p className="coin-message">{emptyMessage}</p>}
    </section>
  )
}

export default Coin
