import { Route, Routes } from "react-router-dom"

import RootLayout from "./Layouts/RootLayout"
import Home from "./pages/Home"
import Coin from "./pages/Coin"
import CoinDetail from "./pages/CoinDetail"
import Login from "./pages/Login"

/*로그인 상태공유 */
import RequireAuth from "./components/RequireAuth"
import Aichat from "./pages/AiChat"

import NotFound from "./pages/NotFound"

function App() {
  return (
    <Routes>
      <Route element={<RootLayout />}>
        <Route index element={<Home />} />
        <Route path="coin" element={<Coin/>} />
        <Route element={<RequireAuth />}>
          <Route path="ai" element={<Aichat />} />
        </Route>
      </Route>
        <Route path="coin/:market" element={<CoinDetail/>} />
        <Route path="login" element={<Login />} />
        <Route path="*" element={<NotFound />} />
    </Routes>
  )
}

export default App
