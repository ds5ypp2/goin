/* 코인 상세 페이지 (/coin/:market, 예: /coin/KRW-BTC)
   - 상단 바(레이아웃) 안에 있는 페이지. "← 코인 목록" 링크도 함께 둠 (목록으로 바로 돌아가기 편하게)
   - 현재가(가장 큰 숫자) / 등락(▲▼) / 전일 종가·오늘 시가·고가·저가 / 거래대금·거래량 / 52주 최저·최고(위치 막대)
   - 선호표시(☆/★): 로그인 상태면 누를 때마다 추가/삭제 (useFavorites → 서버 저장)
                    비로그인이면 로그인 페이지로 이동 (로그인 후 이 페이지로 복귀)
   - AI상담 버튼: /ai?market=KRW-BTC 로 이동 → AI 상담 화면이 어떤 코인 얘기인지 알 수 있게
   - 투자 책임 고지는 공통 푸터(Footer.tsx)에 있음 */

import { Link, useNavigate, useParams } from "react-router-dom"
import { Tooltip } from "@mui/material" // MUI
import { useCoinDetail } from "../hooks/useCoinDetail"
import { useAuth } from "../hooks/useAuth"
import { useFavorites } from "../hooks/useFavorites"
import { changeMark, formatChangePrice, formatPrice, formatRate, formatTradePrice } from "../utils/format"
import Amount from "../components/Amount"
import UnitGuide from "../components/UnitGuide"
import Icon from "../components/Icon"
import CoinChart from "../components/CoinChart"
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

  // 52주 범위 안에서 현재가 위치 (0~100%). 범위가 0이면(값 이상) 가운데
  const range52 = coin ? coin.high52w - coin.low52w : 0
  const position52 = coin && range52 > 0 ? Math.min(100, Math.max(0, ((coin.price - coin.low52w) / range52) * 100)) : 50
  const symbol = coin ? coin.market.replace("KRW-", "") : ""

  return (
    <div className="page narrow detail-page">
      <Link to="/coin" className="link-more is-back">
        <Icon name="arrow-left" size={14} />
        코인 목록
      </Link>

      {loading && (
        // 불러오는 중: 이름·가격 자리 회색 상자
        <div className="detail-loading" aria-busy="true" aria-label="불러오는 중">
          <span className="sk" style={{ width: 160, height: 24 }} />
          <span className="sk" style={{ width: 280, height: 40 }} />
          <span className="sk" style={{ width: "100%", height: 72 }} />
        </div>
      )}

      {error && (
        <section className="card state" role="alert">
          <div className="state-icon is-error">
            <Icon name="alert" size={22} />
          </div>
          <h1 className="title-sm">시세를 불러오지 못했어요</h1>
          <p>{error}</p>
        </section>
      )}

      {notFound && (
        <section className="card state detail-missing">
          <div className="state-icon">
            <Icon name="search-minus" size={22} />
          </div>
          <h1 className="title-md">존재하지 않는 코인이에요</h1>
          <p>
            <span className="num">{market}</span>는 업비트 원화 마켓에 없는 코인입니다. 주소를 확인하거나 목록에서 다시
            찾아 주세요.
          </p>
          <Link to="/coin" className="btn is-secondary is-small">
            코인 목록으로 가기
          </Link>
        </section>
      )}

      {coin && (
        <>
          {/* 이름 + 선호 버튼, 현재가 + 등락 */}
          <section className="detail-head">
            <div className="detail-name-row">
              <span className="detail-coin num" aria-hidden="true">
                {symbol.slice(0, 4)}
              </span>
              <div>
                <h1 className="detail-name">{coin.koreanName}</h1>
                <span className="detail-code num">
                  {coin.englishName} · {coin.market}
                </span>
              </div>
              {/* MUI Tooltip: 마우스를 올리면 설명 말풍선 */}
              <Tooltip
                title={user ? (isFavorite ? "선호 코인에서 빼기" : "선호 코인에 추가") : "로그인 후 사용할 수 있습니다"}
              >
                <button
                  type="button"
                  className={`detail-fav ${isFavorite ? "is-on" : ""}`}
                  aria-label={`${coin.koreanName} ${isFavorite ? "선호 코인에서 빼기" : "선호 코인에 추가"}`}
                  aria-pressed={isFavorite} // 켜짐/꺼짐 버튼이라는 것을 화면 낭독기에 알림
                  onClick={handleFavorite}
                >
                  <Icon name={isFavorite ? "star-filled" : "star"} size={22} />
                </button>
              </Tooltip>
            </div>

            <div>
              {/* 현재가: 상승 빨강 / 하락 파랑 */}
              <p className={`detail-price num ${coin.change}`}>
                <Amount>{formatPrice(coin.price)}</Amount>
              </p>
              <div className="page-meta">
                <span className={`pill num ${coin.change}`}>
                  {changeMark(coin.change)} {formatRate(coin.changeRate)}
                </span>
                <span className={`num ${coin.change}`}>
                  <Amount>{formatChangePrice(coin.changePrice)}</Amount>
                </span>
                <span>전일 대비</span>
                <span className="live">5초마다 갱신</span>
              </div>
            </div>
          </section>

          {/* 큰 시세 차트: [1일 | 1주 | 1개월] (MUI LineChart, 나중에 불러오기) */}
          <CoinChart market={coin.market} />

          <UnitGuide />

          {/* 숫자 칸 격자. dl/dt/dd = "이름: 값" 목록을 나타내는 HTML 태그 */}
          <section className="card">
            <dl className="detail-stats">
              <div>
                <dt>전일 종가</dt>
                <dd className="num">
                  <Amount>{formatPrice(coin.prevClosingPrice)}</Amount>
                </dd>
              </div>
              <div>
                <dt>오늘 시가</dt>
                <dd className="num">
                  <Amount>{formatPrice(coin.openingPrice)}</Amount>
                </dd>
              </div>
              <div>
                <dt>오늘 고가</dt>
                <dd className="num RISE">
                  <Amount>{formatPrice(coin.highPrice)}</Amount>
                </dd>
              </div>
              <div>
                <dt>오늘 저가</dt>
                <dd className="num FALL">
                  <Amount>{formatPrice(coin.lowPrice)}</Amount>
                </dd>
              </div>
              <div>
                <dt>거래대금(24h)</dt>
                <dd className="num">
                  <Amount>{formatTradePrice(coin.tradePrice24h)}</Amount>
                </dd>
              </div>
              <div>
                <dt>거래량(24h)</dt>
                <dd className="num">
                  {/* 거래량은 돈이 아니라 코인 개수 → 단위 = 코인 심볼 (예: XRP) */}
                  <Amount unit={symbol}>
                    {coin.tradeVolume24h.toLocaleString("ko-KR", { maximumFractionDigits: 3 })}
                  </Amount>
                </dd>
              </div>
            </dl>
          </section>

          {/* 52주 최저 · 최고 + 현재가 위치 막대 */}
          <section className="card detail-range">
            <div className="section-head detail-range-head">
              <h2 className="title-sm">52주 최저 · 최고</h2>
              <span className="text-sub">현재가 위치</span>
            </div>
            <div
              className="detail-track"
              role="img"
              aria-label={`52주 범위에서 아래쪽으로부터 약 ${Math.round(position52)}% 위치`}
            >
              <i style={{ left: `${position52}%` }} />
            </div>
            <div className="detail-range-labels num">
              <span className="FALL">
                최저 <Amount>{formatPrice(coin.low52w)}</Amount>
              </span>
              <span className="RISE">
                최고 <Amount>{formatPrice(coin.high52w)}</Amount>
              </span>
            </div>
            <p className="text-fine">최근 52주(약 1년) 동안 거래된 가격 중 가장 낮은 가격과 가장 높은 가격이에요.</p>
          </section>

          {/* AI상담으로 이어지는 카드 */}
          <section className="card detail-cta">
            <div>
              <h2 className="title-sm">{coin.koreanName}에 대해 더 알고 싶다면</h2>
              <p className="text-sub">AI상담에서 시세 흐름과 용어를 물어볼 수 있어요.</p>
            </div>
            <Link to={`/ai?market=${coin.market}`} className="btn is-primary">
              AI상담
              <Icon name="arrow-right" size={16} />
            </Link>
          </section>
        </>
      )}
    </div>
  )
}

export default CoinDetail
