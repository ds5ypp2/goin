import { Route, Routes } from "react-router-dom"

import RootLayout from "./layouts/RootLayout"
import Home from "./pages/Home"
import Coin from "./pages/Coin"
import CoinDetail from "./pages/CoinDetail"
import Login from "./pages/Login"

/*로그인 상태공유 */
import RequireAuth from "./components/RequireAuth"
import AiChat from "./pages/AiChat"

import NotFound from "./pages/NotFound"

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

      {/* 상단 바가 없는 페이지: 오류화면만 */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}

export default App
