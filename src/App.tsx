import { lazy, Suspense } from "react"
import { Route, Routes } from "react-router-dom"

import RootLayout from "./layouts/RootLayout"
import Home from "./pages/Home"
import Coin from "./pages/Coin"

/*로그인 상태공유 */
import RequireAuth from "./components/RequireAuth"

/* 페이지 나누어 불러오기 (React.lazy, 2026-11-13)
   - 처음 접속에 꼭 필요한 메인(Home)·코인 목록(Coin)은 바로 불러옴
   - 나머지 페이지는 그 주소로 처음 갈 때 따로 받아 옴 → 첫 화면 파일이 가벼워짐
   - 받는 동안에는 RootLayout 의 <Suspense> 가 빈 자리를 보여 줌 (상단 바·푸터는 그대로) */
const CoinDetail = lazy(() => import("./pages/CoinDetail"))
const Login = lazy(() => import("./pages/Login"))
const AiChat = lazy(() => import("./pages/AiChat"))
const NotFound = lazy(() => import("./pages/NotFound"))

function App() {
  return (
    <Routes>
      {/* 상단 바가 있는 페이지들 */}
      <Route element={<RootLayout />}>
        <Route index element={<Home />} />
        <Route path="coin" element={<Coin/>} />
        {/* 상세는 목록(coin) "안"이 아니라 "옆"에 둠 → 목록 화면 속에 끼워지지 않고 따로 표시됨 */}
        <Route path="coin/:market" element={<CoinDetail/>} />
        <Route element={<RequireAuth />}>
          {/* /ai(?market=…) = 새 대화, /ai/대화번호 = 저장된 대화. 같은 페이지가 주소를 읽어 내용을 바꿈 */}
          <Route path="ai" element={<AiChat />} />
          <Route path="ai/:id" element={<AiChat />} />
        </Route>
        {/* 로그인도 상단 바 포함 (사용자 결정) */}
        <Route path="login" element={<Login />} />
      </Route>

      {/* 상단 바가 없는 페이지: 오류화면만 (레이아웃 밖이라 Suspense 를 따로 둠) */}
      <Route
        path="*"
        element={
          <Suspense fallback={null}>
            <NotFound />
          </Suspense>
        }
      />
    </Routes>
  )
}

export default App
