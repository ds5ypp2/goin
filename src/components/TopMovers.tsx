/* 등락률 상·하위 3개 (메인 화면용)
   - 데이터는 코인 목록과 같은 useCoins() 를 재사용 (서버 캐시 덕분에 요청이 늘어도 업비트 부담 없음)
   - compact props 로 표시 수준 전환 (설계 결정 4번)
       compact = false (로그아웃 상태, 자세히): 순위, 이름, 현재가, 등락률 / 등락 금액(▲▼), 거래대금
       compact = true  (로그인 상태, 간단히): 이름 + 등락률(▲▼)만
   - 각 코인을 누르면 상세 페이지로 이동
   - 📝 보류: 작은 시세 그래프(스파크라인)는 디자인을 보고 나중에 결정 */

import { Link } from "react-router-dom"
import { useCoins } from "../hooks/useCoins"
import { MIN_TRADE_OPTIONS, useMinTradePrice } from "../hooks/useMinTradePrice"
import type { Coin } from "../types/coin"
import {
  changeMark,
  formatChangePrice,
  formatPrice,
  formatRate,
  formatTradePrice,
} from "../utils/format"
import Amount from "./Amount"
import "./TopMovers.css"

type TopMoversProps = {
  compact?: boolean // "?" = 안 넘겨도 되는 props. 안 넘기면 false(자세히)
}

const COUNT = 3

function TopMovers({ compact = false }: TopMoversProps) {
  const { coins, loading, error } = useCoins()
  // 최소 거래대금 설정 (브라우저 저장, 기본 10억) — 6단계 이후 DB 저장 여부 재질문 예정
  const { minTradePrice, setMinTradePrice } = useMinTradePrice()

  // 1) 거래대금이 기준 이상인 코인만 남김
  // 2) 등락률 내림차순 정렬 → 앞 3개 = 상위, 뒤 3개(뒤집어서) = 하위
  //    filter 가 새 배열을 만들므로 sort 해도 원본 coins 는 그대로
  const sorted = coins
    .filter((c) => c.tradePrice24h >= minTradePrice)
    .sort((a, b) => b.changeRate - a.changeRate)
  const top = sorted.slice(0, COUNT)
  const bottom = sorted.slice(-COUNT).reverse() // 가장 많이 떨어진 코인이 1위

  if (loading) return <p className="movers-message">불러오는 중…</p>
  if (error) return <p className="movers-message movers-error">{error}</p>

  return (
    <>
      <div className="movers-filter">
        <label>
          최소 거래대금{" "}
          <select value={minTradePrice} onChange={(e) => setMinTradePrice(Number(e.target.value))}>
            {MIN_TRADE_OPTIONS.map((v) => (
              <option key={v} value={v}>
                {v === 0 ? "전체" : `${formatTradePrice(v)}+`}
              </option>
            ))}
          </select>
        </label>
        <span className="movers-count">대상 {sorted.length}개</span>
      </div>

      {sorted.length === 0 ? (
        <p className="movers-message">조건에 맞는 코인이 없습니다. 최소 거래대금을 낮춰 보세요.</p>
      ) : (
        <div className={`movers ${compact ? "is-compact" : ""}`}>
          <MoverCard title="등락률 상위" coins={top} compact={compact} />
          <MoverCard title="등락률 하위" coins={bottom} compact={compact} />
        </div>
      )}
    </>
  )
}

// 카드 하나 (상위 / 하위). 같은 모양이 두 번 나오므로 작은 컴포넌트로 분리
function MoverCard({ title, coins, compact }: { title: string; coins: Coin[]; compact: boolean }) {
  return (
    <section className="movers-card">
      <h2 className="movers-title">
        {title} {COUNT}
      </h2>
      <ol className="movers-list">
        {coins.map((c, i) => (
          <li key={c.market}>
            <Link to={`/coin/${c.market}`} className="movers-item">
              {!compact && <span className="movers-rank">{i + 1}</span>}

              <span className="movers-name">
                {c.koreanName}
                {!compact && <small className="movers-code">{c.market.replace("KRW-", "")}</small>}
              </span>

              {!compact && <span className={`movers-price ${c.change}`}>
                  <Amount>{formatPrice(c.price)}</Amount>
                </span>}

              <span className={`movers-rate ${c.change}`}>
                {changeMark(c.change)} {formatRate(c.changeRate)}
                {!compact && (
                  <small>
                    <Amount>{formatChangePrice(c.changePrice)}</Amount>
                  </small>
                )}
              </span>

              {!compact && (
                <span className="movers-trade">
                  <Amount>{formatTradePrice(c.tradePrice24h)}</Amount>
                  <small>거래대금</small>
                </span>
              )}
            </Link>
          </li>
        ))}
      </ol>
    </section>
  )
}

export default TopMovers
