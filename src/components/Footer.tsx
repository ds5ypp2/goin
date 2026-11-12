/* 하단 바(푸터): 모든 페이지 공통 고지 문구
   - RootLayout 에 들어 있으므로 상단 바가 있는 페이지에는 모두 표시됨
   - 페이지마다 따로 쓰던 "투자 판단의 책임" 문구를 여기로 모음
   - AI 상담 화면의 추가 경고("기록이 오래되거나 많은 경우 지워질 수 있어요")는 AI 화면에 따로 표시 */

import "./Footer.css"

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-inner">
        <p>
          본 서비스는 투자 권유를 하지 않으며, <strong>투자 판단의 책임은 본인에게 있습니다.</strong>
        </p>
        <p>시세 정보: 업비트(Upbit) 공개 API · 원화(KRW) 마켓 기준</p>
        <p>© goin</p>
      </div>
    </footer>
  )
}

export default Footer
