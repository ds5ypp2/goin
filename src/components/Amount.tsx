/* 금액(숫자) 표시 + 단위 컴포넌트
   - 사용: <Amount>{formatPrice(c.price)}</Amount>            → 1,427        (가격, KRW 생략)
           <Amount unit="XRP">{거래량}</Amount>               → 67,162,395 XRP (KRW가 아닌 단위는 항상 표시)
   - 가격의 KRW 표시 여부는 format.ts 의 SHOW_PRICE_UNIT 한 곳에서 결정 (현재 false = 생략)
     → 다시 보이게 하려면 SHOW_PRICE_UNIT 만 true 로 바꾸면 전체 적용
   - 화면에 금액을 표시할 때는 항상 이 컴포넌트로 감쌀 것 (단위 정책을 한 곳에서 바꿀 수 있게) */

import type { ReactNode } from "react"
import { SHOW_PRICE_UNIT, UNIT } from "../utils/format"
import "./Amount.css"

type AmountProps = {
  children: ReactNode // 태그 사이에 넣은 내용 (이미 형식을 맞춘 숫자 글자)
  unit?: string // KRW가 아닌 단위를 쓸 때만 넘김 (예: 코인 심볼)
}

function Amount({ children, unit }: AmountProps) {
  // 단위를 직접 넘겼으면 그것, 아니면 설정에 따라 KRW 또는 표시 안 함
  const shownUnit = unit ?? (SHOW_PRICE_UNIT ? UNIT.price : null)

  return (
    <span className="amount">
      {children}
      {shownUnit && <span className="amount-unit">{shownUnit}</span>}
    </span>
  )
}

export default Amount
