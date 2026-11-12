/* 숫자를 화면에 보기 좋게 바꾸는 함수 모음 (목록·상세·메인에서 같이 사용) */

/* 단위 표시 글자 — 화면의 단위는 전부 여기서 가져다 씀 (바꾸려면 여기만 수정)
   - 단위 안내(UnitGuide), 금액 컴포넌트(Amount)에서 사용 */
export const UNIT = {
  price: "KRW", // 현재가·등락 금액·고가/저가 등 가격
  rate: "%", // 등락률
  compact: "K=천 · M=백만 · B=십억 · T=조", // 거래대금 축약 단위 설명
}

/* 가격 옆에 "KRW"를 하나하나 붙일지 여부 (사용자 결정: false)
   - false: 가격 옆 KRW 생략, 화면 위 단위 안내(UnitGuide) 한 줄로 설명
   - true : 모든 가격 옆에 작게 KRW 표시 (Amount 컴포넌트가 이 값을 보고 판단)
   ※ 거래량처럼 KRW가 아닌 단위(예: XRP)는 이 설정과 상관없이 항상 표시 */
export const SHOW_PRICE_UNIT = false

// 현재가: 100원 이상은 정수, 그보다 작은 코인은 소수점까지 (예: 0.0123)
export function formatPrice(n: number) {
  return n.toLocaleString("ko-KR", { maximumFractionDigits: n >= 100 ? 0 : 4 })
}

// 등락률: 0.0523 → "5.23%", -0.0113 → "1.13%"
// 항상 changeMark(▲/▼) 옆에 붙여 쓰므로 부호(+/-)는 빼고 숫자만 (리디자인: "▲ 5.23%")
export function formatRate(rate: number) {
  return `${Math.abs(rate * 100).toFixed(2)}%`
}

// 등락 금액: 부호를 붙여서 표시
export function formatChangePrice(n: number) {
  const sign = n > 0 ? "+" : ""
  return sign + formatPrice(n)
}

/* 거래대금 등 큰 금액: 영어 축약 단위 (K = 천, M = 백만, B = 십억, T = 조)
   예) 75,255,739,393 → "75.3B" / 546,000,000 → "546M"
   ※ 단위 표시를 바꾸고 싶으면 이 함수만 수정하면 목록·상세·메인 전체에 반영됨
     - 소수점 자리: maximumFractionDigits
     - "₩" 등을 붙이려면: return 줄에서 앞뒤에 문자 추가 */
const compactFormatter = new Intl.NumberFormat("en", {
  notation: "compact", // 큰 수를 K/M/B/T 로 줄여 주는 브라우저 기본 기능
  maximumFractionDigits: 1,
})

export function formatTradePrice(n: number) {
  return compactFormatter.format(n)
}

// 상승 ▲ / 하락 ▼ / 보합 기호
export function changeMark(change: "RISE" | "EVEN" | "FALL") {
  if (change === "RISE") return "▲"
  if (change === "FALL") return "▼"
  return "-"
}
