/* 메인 페이지 (/) — 시장판 요약
   - 로그인 창은 두지 않음 (로그인은 상단 바 전원 아이콘으로 통합, 설계 결정 1번)
   - 로그아웃 상태: 등락률 상·하위 3개를 "자세히"
   - 로그인 상태:   등락률 상·하위 3개를 "간단히" + 선호 코인 + AI 금일 시장요약
       → 선호 코인(FavoriteCoins), AI 시장요약(MarketSummary, 지금은 가짜 AI 테스트 요약) */

import TopMovers from "../components/TopMovers"
import FavoriteCoins from "../components/FavoriteCoins"
import MarketSummary from "../components/MarketSummary"
import { useAuth } from "../hooks/useAuth"
import UnitGuide from "../components/UnitGuide"
import "./Home.css"

function Home() {
  const { user } = useAuth()

  return (
    <div className="home-page">
      <section className="home-section">
        <h1 className="home-title">오늘의 시장</h1>
        <p className="home-sub">원화(KRW) 마켓 · 전일 대비 · 5초마다 갱신</p>
        <UnitGuide />
        {/* !!user : 값을 true/false 로 바꿈. 로그인 상태면 compact(간단히) */}
        <TopMovers compact={!!user} />
      </section>

      {user && (
        <>
          {/* 선호 코인 결과 간단히 표시 */}
          <section className="home-section">
            <h2 className="home-heading">선호 코인</h2>
            <FavoriteCoins />
          </section>

          {/* AI 금일 시장요약 (서버가 하루 1번 만들어 DB 에 저장 후 재사용) */}
          <section className="home-section">
            <h2 className="home-heading">AI 금일 시장요약</h2>
            <MarketSummary />
          </section>
        </>
      )}
    </div>
  )
}

export default Home
