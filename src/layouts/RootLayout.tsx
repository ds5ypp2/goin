/*따로 분리하는 이유, 헤더에 바로 넣어도 되는데, 로그인, 오류화면 등 상단바를 제외한 페이지 */

import { Outlet } from "react-router-dom"
import Header from "../components/Header"

function RootLayout() {
  return (
    <>  
        <Header />
        <main>
          <Outlet />
        </main>
    </>
    )
}

export default RootLayout