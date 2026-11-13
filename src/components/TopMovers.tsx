/* 등락률 상·하위 3개 (메인 화면용) + 메인 페이지 제목 줄
   - 데이터는 코인 목록과 같은 useCoins() 를 재사용 (서버 캐시 덕분에 요청이 늘어도 업비트 부담 없음)
   - compact props 로 표시 수준 전환 (설계 결정 4번)
       compact = false (로그아웃 상태, 자세히): 순위, 이름·코드, 현재가, 등락률 / 등락 금액(▲▼), 거래대금
       compact = true  (로그인 상태, 간단히): 순위, 이름 + 등락률(▲▼)만
   - 각 코인을 누르면 상세 페이지로 이동
   - 페이지 제목 줄("오늘의 시장")도 여기서 그림: 오른쪽 최소 거래대금 선택이 이 컴포넌트의 상태라서
   - 스파크라인(최근 24시간 선 그래프): 자세히·간단히 모두 각 줄의 이름·등락률 "아래"에 넓게 (사용자 결정 2026-11-13)
     데이터는 useSparklines (1분마다 갱신), 그림은 Sparkline.tsx (MUI SparkLineChart, 마우스를 올리면 시각·가격) */

import { Link } from "react-router-dom"
import { useCoins } from "../hooks/useCoins"
import { useSparklines } from "../hooks/useSparklines"
import { MIN_TRADE_OPTIONS, useMinTradePrice } from "../hooks/useMinTradePrice"
import type { Coin, Sparklines } from "../types/coin"
import { changeMark, formatChangePrice, formatPrice, formatRate, formatTradePrice } from "../utils/format"
import Amount from "./Amount"
import Icon from "./Icon"
import Sparkline from "./Sparkline"
import UnitGuide from "./UnitGuide"
import "./TopMovers.css"

type TopMoversProps = {
  compact?: boolean // "?" = 안 넘겨도 되는 props. 안 넘기면 false(자세히)
}

const COUNT = 3

function TopMovers({ compact = false }: TopMoversProps) {
  const { coins, loading, error } = useCoins()
  // 최소 거래대금 설정 (로그인 시 회원별 저장, 아니면 브라우저 저장)
  const { minTradePrice, setMinTradePrice } = useMinTradePrice()

  // 1) 거래대금이 기준 이상인 코인만 남김
  // 2) 등락률 내림차순 정렬 → 앞 3개 = 상위, 뒤 3개(뒤집어서) = 하위
  //    filter 가 새 배열을 만들므로 sort 해도 원본 coins 는 그대로
  const sorted = coins
    .filter((c) => c.tradePrice24h >= minTradePrice)
    .sort((a, b) => b.changeRate - a.changeRate)
  const top = sorted.slice(0, COUNT)
  const bottom = sorted.slice(-COUNT).reverse() // 가장 많이 떨어진 코인이 1위

  // 화면에 나온 6개 코인의 24시간 흐름 (순위가 바뀌면 자동으로 다시 가져옴)
  const sparklines = useSparklines([...top, ...bottom].map((c) => c.market))

  return (
    <div className="movers-wrap">
      <section className="page-head">
        <div>
          <p className="eyebrow">원화(KRW) 마켓</p>
          <h1 className="page-title">오늘의 시장</h1>
          <div className="page-meta">
            <span>전일 대비</span>
            <span className="live">5초마다 갱신</span>
          </div>
        </div>

        <div className="movers-filter">
          <label htmlFor="min-trade" className="text-sub">
            최소 거래대금
          </label>
          <select
            id="min-trade"
            className="select-box num"
            value={minTradePrice}
            onChange={(e) => setMinTradePrice(Number(e.target.value))}
          >
            {MIN_TRADE_OPTIONS.map((v) => (
              <option key={v} value={v}>
                {v === 0 ? "전체" : `${formatTradePrice(v)} 이상`}
              </option>
            ))}
          </select>
          {!loading && !error && (
            <span className="text-sub">
              대상 <b className="num">{sorted.length}</b>개
            </span>
          )}
        </div>
      </section>

      <UnitGuide />

      {error ? (
        <div className="card state" role="alert">
          <div className="state-icon is-error">
            <Icon name="alert" size={22} />
          </div>
          <h2 className="title-sm">시세를 불러오지 못했어요</h2>
          <p>{error}</p>
        </div>
      ) : (
        <div className="movers">
          <MoverCard title="등락률 상위" coins={top} compact={compact} loading={loading} sparklines={sparklines} />
          <MoverCard title="등락률 하위" coins={bottom} compact={compact} loading={loading} sparklines={sparklines} />
        </div>
      )}
    </div>
  )
}

type MoverCardProps = { title: string; coins: Coin[]; compact: boolean; loading: boolean; sparklines: Sparklines }

// 카드 하나 (상위 / 하위). 같은 모양이 두 번 나오므로 작은 컴포넌트로 분리
function MoverCard({ title, coins, compact, loading, sparklines }: MoverCardProps) {
  return (
    <section className="card">
      <div className="card-head">
        <h2 className="title-md">
          {title} {COUNT}
        </h2>
        <span className="text-sub">전일 대비</span>
      </div>

      {loading ? (
        // 불러오는 중: 회색 상자 3줄
        <div className="movers-list" aria-busy="true" aria-label="불러오는 중">
          {[60, 45, 52].map((w) => (
            <div key={w} className="movers-sk">
              <span className="sk" style={{ width: `${w}%` }} />
              <span className="sk" style={{ width: 64 }} />
            </div>
          ))}
        </div>
      ) : coins.length === 0 ? (
        <div className="state">
          <div className="state-icon">
            <Icon name="filter" size={22} />
          </div>
          <h3 className="title-sm">조건에 맞는 코인이 없어요</h3>
          <p>최소 거래대금을 낮추면 더 많은 코인이 표시됩니다.</p>
        </div>
      ) : (
        <ol className={`movers-list ${compact ? "is-compact" : ""}`}>
          {coins.map((c, i) => (
            <li key={c.market}>
              <Link to={`/coin/${c.market}`} className="movers-item">
                <span className="movers-rank num">{i + 1}</span>

                <span className="movers-name" title={c.koreanName}>
                  {c.koreanName}
                  {!compact && <small className="movers-code num">{c.market.replace("KRW-", "")}</small>}
                </span>

                {!compact && (
                  <span className={`movers-price num ${c.change}`}>
                    <Amount>{formatPrice(c.price)}</Amount>
                  </span>
                )}

                <span className="movers-rate">
                  <span className={`pill num ${c.change}`}>
                    {changeMark(c.change)} {formatRate(c.changeRate)}
                  </span>
                  {!compact && (
                    <small className={`num ${c.change}`}>
                      <Amount>{formatChangePrice(c.changePrice)}</Amount>
                    </small>
                  )}
                </span>

                {!compact && (
                  <span className="movers-trade num">
                    <Amount>{formatTradePrice(c.tradePrice24h)}</Amount>
                    <small>거래대금</small>
                  </span>
                )}

                {/* 둘째 줄: 최근 24시간 흐름 (색 = 전일 대비 상승 빨강 / 하락 파랑). CSS 로 이름 칸부터 끝까지 넓게 */}
                <Sparkline points={sparklines[c.market]} change={c.change} />
              </Link>
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}

export default TopMovers
