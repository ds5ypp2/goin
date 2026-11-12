/*따로 분리하는 이유, 헤더에 바로 넣어도 되는데, 로그인, 오류화면 등 상단바를 제외한 페이지 */
/* 구조: 상단 바(Header) / 페이지 내용(Outlet) / 하단 바(Footer)
   내용이 짧아도 푸터가 화면 맨 아래에 붙도록 RootLayout.css 에서 세로 배치 */

import { Outlet } from "react-router-dom"
import Header from "../components/Header"
import Footer from "../components/Footer"
import "./RootLayout.css"

function RootLayout() {
  return (
    <div className="layout">
      <Header />
      <main className="layout-main">
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}

export default RootLayout
