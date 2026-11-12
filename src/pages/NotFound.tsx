/* 404 오류 화면 — 없는 주소로 들어왔을 때 (App.tsx 의 path="*")
   - 상단 바·푸터 없는 페이지 (사용자 결정: 오류화면은 레이아웃 밖)
   - 큰 "404" + 문장 한 줄 + 메인으로 돌아가는 버튼 하나 (사용자 결정, 리디자인) */

import { Link } from "react-router-dom"
import "./NotFound.css"

function NotFound() {
  return (
    <main className="notfound">
      <p className="notfound-code" aria-hidden="true">
        404
      </p>
      <h1 className="title-md">요청하신 페이지를 찾을 수 없습니다.</h1>
      <Link to="/" className="btn is-primary">
        메인으로 돌아가기
      </Link>
    </main>
  )
}

export default NotFound
