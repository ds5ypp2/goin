/* 코인 상세 페이지 (/coin/:market, 예: /coin/KRW-BTC)
   - 상단 바(레이아웃) 안에 있는 페이지. "← 목록으로" 링크도 함께 둠 (목록으로 바로 돌아가기 편하게)
   - 현재가 / 등락(▲▼) / 거래량·거래대금 / 오늘 시가·고가·저가 / 52주 최고·최저
   - 선호표시(☆/★): 로그인 상태면 누를 때마다 추가/삭제 (useFavorites → 서버 저장)
                    비로그인이면 로그인 페이지로 이동 (로그인 후 이 페이지로 복귀)
   - AI상담 버튼: /ai?market=KRW-BTC 로 이동 → AI 상담 화면이 어떤 코인 얘기인지 알 수 있게
   - 투자 책임 고지는 공통 푸터(Footer.tsx)에 있음 */

import { Link, useNavigate, useParams } from "react-router-dom"
import { Tooltip } from "@mui/material" // MUI
import { useCoinDetail } from "../hooks/useCoinDetail"
import { useAuth } from "../hooks/useAuth"
import { useFavorites } from "../hooks/useFavorites"
import {
  changeMark,
  formatChangePrice,
  formatPrice,
  formatRate,
  formatTradePrice,
} from "../utils/format"
import Amount from "../components/Amount"
import UnitGuide from "../components/UnitGuide"
import "./CoinDetail.css"

function CoinDetail() {
  // useParams: 주소의 ":market" 자리 값을 꺼냄. 라우트가 맞아야 이 페이지가 열리므로 항상 값이 있음
  const { market = "" } = useParams()
  const { coin, loading, error, notFound } = useCoinDetail(market)
  const navigate = useNavigate()

  const { user } = useAuth()
  const { isFavorite: checkFavorite, toggleFavorite } = useFavorites()
  const isFavorite = coin ? checkFavorite(coin.market) : false

  function handleFavorite() {
    if (!user) {
      // 로그인 후 이 페이지로 돌아오도록 현재 위치를 함께 넘김 (RequireAuth 와 같은 방식)
      navigate("/login", { state: { from: { pathname: `/coin/${market}` } } })
      return
    }
    // 주소의 market 은 소문자일 수도 있으므로 서버가 돌려준 정확한 코드(coin.market) 사용
    if (coin) toggleFavorite(coin.market)
  }

  return (
    <section className="detail-page">
      <Link to="/coin" className="detail-back">
        ← 목록으로
      </Link>

      {loading && <p className="detail-message">불러오는 중…</p>}
      {error && <p className="detail-message detail-error">{error}</p>}
      {notFound && <p className="detail-message">존재하지 않는 코인입니다. ({market})</p>}

      {coin && (
        <>
          <header className="detail-head">
            <div>
              <h1 className="detail-name">{coin.koreanName}</h1>
              <p className="detail-code">
                {coin.englishName} · {coin.market.replace("KRW-", "")}/KRW
              </p>
            </div>

            <div className="detail-actions">
              {/* MUI Tooltip: 마우스를 올리면 설명 말풍선 */}
              <Tooltip title={user ? (isFavorite ? "선호 코인에서 빼기" : "선호 코인에 추가") : "로그인 후 사용할 수 있습니다"}>
                <button
                  type="button"
                  className={`detail-fav ${isFavorite ? "is-on" : ""}`}
                  aria-label={isFavorite ? "선호 코인에서 빼기" : "선호 코인에 추가"}
                  aria-pressed={isFavorite} // 켜짐/꺼짐 버튼이라는 것을 화면 낭독기에 알림
                  onClick={handleFavorite}
                >
                  {isFavorite ? "★" : "☆"}
                </button>
              </Tooltip>
              <Link to={`/ai?market=${coin.market}`} className="detail-ai">
                AI상담
              </Link>
            </div>
          </header>

          {/* 현재가 + 등락: 상승 빨강 / 하락 파랑 (Coin.css 와 같은 규칙) */}
          <div className={`detail-price ${coin.change}`}>
            <strong className="detail-price-now">
              <Amount>{formatPrice(coin.price)}</Amount>
            </strong>
            <span className="detail-change">
              {changeMark(coin.change)} {formatRate(coin.changeRate)} (
              <Amount>{formatChangePrice(coin.changePrice)}</Amount>)
            </span>
          </div>

          {/* 단위 안내 (K/M/B 뜻 등). 각 금액 옆에도 단위가 붙어 있음 */}
          <UnitGuide />

          {/* dl/dt/dd = "이름: 값" 목록을 나타내는 HTML 태그 */}
          <dl className="detail-stats">
            <div>
              <dt>거래대금(24H)</dt>
              <dd>
                <Amount>{formatTradePrice(coin.tradePrice24h)}</Amount>
              </dd>
            </div>
            <div>
              <dt>거래량(24H)</dt>
              <dd>
                {/* 거래량은 돈이 아니라 코인 개수 → 단위 = 코인 심볼 (예: XRP) */}
                <Amount unit={coin.market.replace("KRW-", "")}>
                  {coin.tradeVolume24h.toLocaleString("ko-KR", { maximumFractionDigits: 3 })}
                </Amount>
              </dd>
            </div>
            <div>
              <dt>전일 종가</dt>
              <dd>
                <Amount>{formatPrice(coin.prevClosingPrice)}</Amount>
              </dd>
            </div>
            <div>
              <dt>오늘 시가</dt>
              <dd>
                <Amount>{formatPrice(coin.openingPrice)}</Amount>
              </dd>
            </div>
            <div>
              <dt>오늘 고가</dt>
              <dd className="RISE">
                <Amount>{formatPrice(coin.highPrice)}</Amount>
              </dd>
            </div>
            <div>
              <dt>오늘 저가</dt>
              <dd className="FALL">
                <Amount>{formatPrice(coin.lowPrice)}</Amount>
              </dd>
            </div>
            <div>
              <dt>
                52주 최고
                <small className="detail-help">최근 1년(52주) 동안 가장 높았던 가격</small>
              </dt>
              <dd className="RISE">
                <Amount>{formatPrice(coin.high52w)}</Amount>
              </dd>
            </div>
            <div>
              <dt>
                52주 최저
                <small className="detail-help">최근 1년(52주) 동안 가장 낮았던 가격</small>
              </dt>
              <dd className="FALL">
                <Amount>{formatPrice(coin.low52w)}</Amount>
              </dd>
            </div>
          </dl>

          <p className="detail-notice">시세는 5초마다 갱신됩니다.</p>
        </>
      )}
    </section>
  )
}

export default CoinDetail
