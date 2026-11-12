/* 단위 안내 (코인 목록·메인·상세에서 숫자 위에 표시) — 둥근 칩 여러 개
   - 각 가격 옆에는 KRW를 붙이지 않으므로(SHOW_PRICE_UNIT = false) 여기서 단위·뜻을 한 번에 설명
   - 단위 글자는 utils/format.ts 의 UNIT 에서 가져옴 → 단위를 바꾸면 안내도 자동으로 바뀜 */

import { UNIT } from "../utils/format"
import "./UnitGuide.css"

function UnitGuide() {
  return (
    <ul className="unit-guide" aria-label="단위 안내">
      <li>
        가격 단위 <b>{UNIT.price}</b>
      </li>
      <li>
        현재가 = 코인 <b>1개</b> 가격
      </li>
      <li>
        전일 대비 = 등락률(<b>{UNIT.rate}</b>) · 등락 금액
      </li>
      <li>
        거래대금 = 24시간 거래 <b>총액</b>
      </li>
      <li className="num">{UNIT.compact}</li>
    </ul>
  )
}

export default UnitGuide
