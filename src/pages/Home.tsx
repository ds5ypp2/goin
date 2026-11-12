/* 메인 페이지 (/) — 시장판 요약
   - 로그인 창은 두지 않음 (로그인은 상단 바 전원 아이콘으로 통합, 설계 결정 1번)
   - 로그아웃 상태: 등락률 상·하위 3개를 "자세히"
   - 로그인 상태:   등락률 상·하위 3개를 "간단히" + 선호 코인 + AI 금일 시장요약
   - 페이지 제목 줄(오늘의 시장)은 TopMovers 가 그림: 오른쪽의 최소 거래대금 선택이 TopMovers 안에 있어서 */

import TopMovers from "../components/TopMovers"
import FavoriteCoins from "../components/FavoriteCoins"
import MarketSummary from "../components/MarketSummary"
import { useAuth } from "../hooks/useAuth"
import "./Home.css"

function Home() {
  const { user } = useAuth()

  return (
    <div className="page home-page">
      {/* !!user : 값을 true/false 로 바꿈. 로그인 상태면 compact(간단히) */}
      <TopMovers compact={!!user} />

      {user && (
        <>
          {/* 선호 코인 결과 간단히 표시 */}
          <FavoriteCoins />

          {/* AI 금일 시장요약 (서버가 하루 1번 만들어 DB 에 저장 후 재사용) */}
          <MarketSummary />
        </>
      )}
    </div>
  )
}

export default Home
