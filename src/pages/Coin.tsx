/* 코인 목록 페이지 (/coin)
   - 현재가 / 일일 등락(▲▼) / 거래대금 표시
   - 검색창: 한글 이름, 영어 이름, 마켓 코드로 검색
   - 정렬: 표의 제목(헤더)을 누르면 정렬, 한 번 더 누르면 방향 반대로
   - 줄을 누르면 상세 페이지(/coin/:market)로 이동
   - 선호관리: 맨 앞 ☆/★ 버튼으로 추가·삭제 (비로그인 → 로그인 페이지), "★ 선호만 보기" 체크(로그인 시)
     /coin?fav=1 로 들어오면 처음부터 "선호만 보기"가 켜진 상태 (메인 "선호 코인 전체 보기" 링크용)
   - 페이지 나누기: 50개씩 (MUI Pagination, 2026-11-13). 검색어·정렬·선호만 보기를 바꾸면 1페이지로 */

import { useMemo, useRef, useState, type MouseEvent } from "react"
import { useNavigate, useSearchParams } from "react-router-dom"
import { Pagination, Tooltip } from "@mui/material" // MUI (Pagination = 아래 페이지 번호)
import { useCoins } from "../hooks/useCoins"
import { useAuth } from "../hooks/useAuth"
import { useFavorites } from "../hooks/useFavorites"
import type { Coin as CoinData } from "../types/coin"
import { changeMark, formatChangePrice, formatPrice, formatRate, formatTradePrice } from "../utils/format"
import Amount from "../components/Amount"
import UnitGuide from "../components/UnitGuide"
import Icon from "../components/Icon"
import "./Coin.css"

const PAGE_SIZE = 50 // 한 페이지에 보여 줄 코인 수

type SortKey = "name" | "price" | "changeRate" | "tradePrice24h"

// 표 제목 목록: 정렬 기준과 화면 글자를 짝지어 둠
const COLUMNS: { key: SortKey; label: string }[] = [
  { key: "name", label: "코인" },
  { key: "price", label: "현재가" },
  { key: "changeRate", label: "전일 대비" },
  { key: "tradePrice24h", label: "거래대금(24h)" },
]

// 불러오는 중 회색 상자의 폭 (줄마다 조금씩 다르게 해서 자연스럽게)
const SKELETON_WIDTHS = ["38%", "52%", "30%", "46%", "34%", "58%", "42%", "36%"]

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

  // ---------- 페이지 나누기 ----------
  // "어떤 조건(검색·정렬·선호만 보기)일 때의 페이지인지"를 함께 저장
  //   → 조건이 바뀌면 저장된 조건과 달라지므로 자동으로 1페이지 (effect 로 page 를 되돌리지 않아도 됨)
  const filterKey = [search, sortKey, sortDesc, showOnlyFavorites].join("|")
  const [pageState, setPageState] = useState({ key: filterKey, page: 1 })
  const totalPages = Math.max(1, Math.ceil(visibleCoins.length / PAGE_SIZE))
  // 선호를 빼서 개수가 줄면 마지막 페이지보다 뒤가 될 수 있음 → 마지막 페이지로
  const page = Math.min(pageState.key === filterKey ? pageState.page : 1, totalPages)
  const pageCoins = visibleCoins.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
  const listRef = useRef<HTMLElement>(null)

  function changePage(next: number) {
    setPageState({ key: filterKey, page: next })
    // 아래쪽 페이지 번호를 눌렀으므로 표 맨 위로 스크롤
    listRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })
  }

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

  const listTitle = showOnlyFavorites ? "선호 코인" : "전체 코인"
  const countText = loading ? "불러오는 중" : error ? "—" : `${visibleCoins.length}개`

  // 결과가 없을 때 안내 (상황별)
  const noFavorites = showOnlyFavorites && favoriteMarkets.length === 0
  const emptyTitle = noFavorites
    ? "아직 선호 코인이 없어요"
    : `‘${search}’에 해당하는 ${showOnlyFavorites ? "선호 " : ""}코인이 없어요`
  const emptyText = noFavorites
    ? "목록의 ☆를 눌러 선호 코인을 추가해 보세요."
    : "코인 이름이나 심볼(예: BTC)의 철자를 확인해 주세요."

  return (
    <div className="page coin-page">
      <section className="page-head">
        <div>
          <p className="eyebrow">원화(KRW) 마켓</p>
          <h1 className="page-title">코인 목록</h1>
          <div className="page-meta">
            <span>표 제목을 누르면 정렬</span>
            <span className="live">5초마다 갱신</span>
          </div>
        </div>

        <div className="coin-controls">
          <label className={`coin-search ${search ? "has-value" : ""}`}>
            <Icon name="search" size={16} />
            <span className="sr-only">코인 검색</span>
            <input
              type="search"
              placeholder="코인명 또는 심볼 검색"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </label>
          {user && (
            <label className={`coin-only-fav ${onlyFavorites ? "is-on" : ""}`}>
              <input type="checkbox" checked={onlyFavorites} onChange={(e) => setOnlyFavorites(e.target.checked)} />
              <span className="coin-only-fav-star">
                <Icon name="star-filled" size={14} />
              </span>
              선호만 보기 <span className="num">({favoriteMarkets.length})</span>
            </label>
          )}
        </div>
      </section>

      <UnitGuide />

      <section className="card" ref={listRef}>
        <div className="card-head">
          <h2 className="title-md">{listTitle}</h2>
          <span className="text-sub num">{countText}</span>
        </div>

        {loading && (
          // 불러오는 중: 표 줄 모양 회색 상자
          <div aria-busy="true" aria-label="코인 목록을 불러오는 중">
            {SKELETON_WIDTHS.map((w, i) => (
              <div key={i} className="coin-sk-row">
                <span>
                  <span className="sk" style={{ width: w }} />
                  <span className="sk is-small" style={{ width: 64 }} />
                </span>
                <span className="sk" />
                <span className="sk" />
              </div>
            ))}
            <p className="text-fine coin-sk-note">업비트에서 시세를 불러오고 있어요.</p>
          </div>
        )}

        {error && (
          <div className="state" role="alert">
            <div className="state-icon is-error">
              <Icon name="alert" size={22} />
            </div>
            <h3 className="title-sm">시세를 불러오지 못했어요</h3>
            <p>{error}</p>
            <button type="button" className="btn is-primary is-small" onClick={() => window.location.reload()}>
              다시 시도
            </button>
          </div>
        )}

        {!loading && !error && visibleCoins.length > 0 && (
          <div className="coin-table-wrap">
            <table className="coin-table">
              <thead>
                <tr>
                  {/* 선호 열: 정렬 없음 */}
                  <th className="coin-fav-col">선호</th>
                  {COLUMNS.map((col) => (
                    <th
                      key={col.key}
                      className={col.key === "tradePrice24h" ? "coin-hide-m" : undefined}
                      aria-sort={sortKey === col.key ? (sortDesc ? "descending" : "ascending") : undefined}
                    >
                      <button
                        type="button"
                        className={`coin-sort ${sortKey === col.key ? "is-on" : ""}`}
                        onClick={() => handleSort(col.key)}
                      >
                        {col.label}
                        {/* 현재 정렬 기준인 제목에만 방향 표시 */}
                        {sortKey === col.key && <span aria-hidden="true">{sortDesc ? "▼" : "▲"}</span>}
                      </button>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {pageCoins.map((c) => {
                  const fav = isFavorite(c.market)
                  return (
                    <tr key={c.market} className="coin-row" onClick={() => navigate(`/coin/${c.market}`)}>
                      <td className="coin-fav-col">
                        {/* MUI Tooltip: 마우스를 올리면 설명 말풍선 (상단 바 전원 아이콘과 같은 모양) */}
                        <Tooltip
                          title={user ? (fav ? "선호 코인에서 빼기" : "선호 코인에 추가") : "로그인 후 사용할 수 있습니다"}
                        >
                          <button
                            type="button"
                            className={`coin-star ${fav ? "is-on" : ""}`}
                            aria-pressed={fav}
                            aria-label={`${c.koreanName} ${fav ? "선호 코인에서 빼기" : "선호 코인에 추가"}`}
                            onClick={(e) => handleStar(e, c.market)}
                          >
                            <Icon name={fav ? "star-filled" : "star"} />
                          </button>
                        </Tooltip>
                      </td>
                      <td className="coin-name-col">
                        <div className="coin-name">{c.koreanName}</div>
                        <div className="coin-code num">{c.market}</div>
                      </td>
                      {/* change 값(RISE/FALL/EVEN)을 클래스명으로 써서 색을 바꿈 */}
                      <td className={`coin-num num ${c.change}`}>
                        <Amount>{formatPrice(c.price)}</Amount>
                      </td>
                      <td className="coin-num">
                        <div className="coin-change">
                          <span className={`pill num ${c.change}`}>
                            {changeMark(c.change)} {formatRate(c.changeRate)}
                          </span>
                          <span className={`coin-sub num ${c.change}`}>
                            <Amount>{formatChangePrice(c.changePrice)}</Amount>
                          </span>
                        </div>
                      </td>
                      <td className="coin-num num coin-hide-m">
                        <Amount>{formatTradePrice(c.tradePrice24h)}</Amount>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* 페이지 번호 (MUI Pagination). 한 페이지로 다 들어가면 숨김 */}
        {!loading && !error && totalPages > 1 && (
          <div className="card-foot coin-pages">
            <span className="text-sub num">
              {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, visibleCoins.length)} / {visibleCoins.length}개
            </span>
            <Pagination
              count={totalPages}
              page={page}
              onChange={(_e, next) => changePage(next)}
              shape="rounded"
              siblingCount={1}
              aria-label="코인 목록 페이지"
            />
          </div>
        )}

        {!loading && !error && visibleCoins.length === 0 && (
          <div className="state">
            <div className="state-icon">
              <Icon name={noFavorites ? "star" : "search"} size={22} />
            </div>
            <h3 className="title-sm">{emptyTitle}</h3>
            <p>{emptyText}</p>
            {search && (
              <button type="button" className="btn is-secondary is-small" onClick={() => setSearch("")}>
                검색어 지우기
              </button>
            )}
          </div>
        )}
      </section>
    </div>
  )
}

export default Coin
