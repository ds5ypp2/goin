/* 404 오류 화면 — 없는 주소로 들어왔을 때 (App.tsx 의 path="*")
   - 상단 바·푸터 없는 페이지 (사용자 결정: 오류화면은 레이아웃 밖)
   - 간단한 문장 + 메인으로 돌아가는 링크만 표시 (사용자 결정) */

import { Link } from "react-router-dom"
import "./NotFound.css"

function NotFound() {
  return (
    <main className="notfound">
      <p className="notfound-text">요청하신 페이지를 찾을 수 없습니다.</p>
      <Link to="/" className="notfound-link">
        메인으로 돌아가기
      </Link>
    </main>
  )
}

export default NotFound
