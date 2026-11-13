/* 상단 바 코인 검색 (자동완성) — 어느 화면에서든 코인을 찾아 상세로 이동 (사용자 요청 2026-11-13)
   - MUI Autocomplete: 입력하면 후보 목록이 펼쳐지고, ↑↓ 로 고르고 Enter(또는 클릭)로 이동
       · 후보 목록·키보드 이동·화면 낭독기 연결은 MUI 가 처리, 입력창 모양은 HeaderSearch.css (코인 목록 검색창과 같은 모양)
       · 후보 목록 모양(배경·글자·선택 줄)은 src/styles/muiTheme.ts 의 MuiAutocomplete
   - 검색 대상: 한글 이름 / 영어 이름 / 심볼 (예: 비트, bitcoin, BTC). 후보는 최대 8개, 거래대금 많은 순
   - 코인 목록은 검색창을 처음 눌렀을 때 한 번 받아 둠 (5초마다 받지 않음, 1분 지나면 다시 받음)
     → 상단 바는 모든 화면에 있으므로, 검색을 안 쓰는 화면에서 요청이 늘지 않게
   - 좁은 화면(640px 이하)에서는 숨김 (코인 목록 화면의 검색창 사용) */

import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { Autocomplete } from "@mui/material" // MUI
import type { Coin } from "../types/coin"
import { api } from "../utils/api"
import { changeMark, formatRate } from "../utils/format"
import Icon from "./Icon"
import "./HeaderSearch.css"

const MAX_OPTIONS = 8
const LIST_TTL_MS = 60 * 1000

// 검색어와 얼마나 잘 맞는지 등급 (작을수록 위에 표시)
//   0 = 심볼이 정확히 같음 (eth → 이더리움 ETH)
//   1 = 심볼·한글 이름·영어 이름이 검색어로 "시작" (비트 → 비트코인)
//   2 = 중간에 포함 (eth → 테더 Tether)
const NO_MATCH = 3
function matchRank(c: Coin, keyword: string): number {
  const symbol = c.market.replace("KRW-", "").toLowerCase()
  const names = [symbol, c.koreanName.toLowerCase(), c.englishName.toLowerCase()]
  if (symbol === keyword) return 0
  if (names.some((n) => n.startsWith(keyword))) return 1
  if (names.some((n) => n.includes(keyword))) return 2
  return NO_MATCH
}

function HeaderSearch() {
  const navigate = useNavigate()
  const [coins, setCoins] = useState<Coin[]>([])
  const [loadedAt, setLoadedAt] = useState(0)
  const [loading, setLoading] = useState(false)
  const [text, setText] = useState("") // 입력창 글자

  // 검색창을 누르거나 글자를 입력할 때: 목록이 없거나 1분 지났으면 받아 옴
  function loadIfNeeded() {
    if (loading || Date.now() - loadedAt < LIST_TTL_MS) return
    setLoading(true)
    api<Coin[]>("/api/coins")
      .then((list) => {
        // 거래대금 많은 순으로 정렬해 두면, 같은 글자로 걸린 후보 중 많이 거래되는 코인이 위로
        setCoins([...list].sort((a, b) => b.tradePrice24h - a.tradePrice24h))
        setLoadedAt(Date.now())
      })
      .catch(() => {
        // 실패하면 후보 없이 "검색 결과가 없어요" (다음에 누를 때 다시 시도)
      })
      .finally(() => setLoading(false))
  }

  // 후보 거르기: 한글 이름·영어 이름·심볼 중 하나라도 입력 글자를 포함
  function filterOptions(options: Coin[], state: { inputValue: string }) {
    const keyword = state.inputValue.trim().toLowerCase()
    if (!keyword) return []
    return options
      .map((c) => ({ c, rank: matchRank(c, keyword) }))
      .filter((x) => x.rank < NO_MATCH)
      // 등급이 낮을수록(더 정확히 맞을수록) 위로. 같은 등급이면 원래 순서(거래대금 많은 순) 유지
      .sort((a, b) => a.rank - b.rank)
      .slice(0, MAX_OPTIONS)
      .map((x) => x.c)
  }

  return (
    <Autocomplete<Coin>
      className="header-search"
      options={coins}
      value={null} // 고른 뒤 입력창을 비우기 위해 항상 "선택 없음"
      inputValue={text}
      onInputChange={(_e, value, reason) => {
        if (reason !== "reset") setText(value) // 고른 뒤 MUI 가 이름으로 채우려는 것(reset)은 무시
        if (value) loadIfNeeded()
      }}
      onOpen={loadIfNeeded}
      onChange={(_e, coin) => {
        if (!coin) return
        setText("")
        navigate(`/coin/${coin.market}`)
      }}
      filterOptions={filterOptions}
      getOptionLabel={(c) => c.koreanName}
      isOptionEqualToValue={(a, b) => a.market === b.market}
      open={text.trim().length > 0} // 글자를 입력했을 때만 목록 펼침
      autoHighlight // 첫 후보가 미리 선택됨 → Enter 만 눌러도 이동
      loading={loading}
      loadingText="불러오는 중…"
      noOptionsText="검색 결과가 없어요"
      popupIcon={null} // 오른쪽 ▼ 버튼 없음
      clearIcon={null}
      // 입력창은 MUI TextField 대신 우리 CSS 모양 그대로 (MUI 가 주는 ref·속성만 연결)
      renderInput={(params) => (
        <div ref={params.slotProps.input.ref} className="header-search-box">
          <Icon name="search" size={16} />
          <input {...params.slotProps.htmlInput} type="search" placeholder="코인 검색 (예: 비트, BTC)" aria-label="코인 검색" />
        </div>
      )}
      renderOption={(props, c) => {
        const { key, ...rest } = props // React 의 key 는 따로 넘겨야 함
        return (
          <li key={key} {...rest} className={`${rest.className ?? ""} header-search-option`}>
            <span className="header-search-name">
              {c.koreanName}
              <small className="num">{c.market.replace("KRW-", "")}</small>
            </span>
            <span className={`pill num ${c.change}`}>
              {changeMark(c.change)} {formatRate(c.changeRate)}
            </span>
          </li>
        )
      }}
    />
  )
}

export default HeaderSearch
