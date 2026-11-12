/* AI 담당 파일 — "AI 에게 묻고 답을 받는 일"만 여기서 함
   ⚠️ 지금은 **가짜 AI** (사용자 결정, 2026-11-12: OpenAI 결제 수단 준비 전이라 키 확인이 어려움)
     - askAi()            : 질문 + 코인 시세를 받아 "테스트 답변" 글을 만들어 돌려줌
     - writeMarketSummary(): 업비트 시세로 계산한 "테스트 요약" 글을 돌려줌 (이 부분은 실제 숫자라 그대로 써도 쓸 만함)

   [진짜 AI(OpenAI)로 바꾸는 방법 — 이 파일만 수정]
     1) server 폴더에서 OpenAI 공식 패키지 설치
     2) server/.env 의 OPENAI_API_KEY 확인 (키는 서버에만! 브라우저 코드에 절대 넣지 않음)
     3) askAi() 안쪽을 "SYSTEM_PROMPT + 코인 정보 + history 를 OpenAI 에 보내고 답 글자를 돌려주는" 코드로 교체
        (모델은 AI_MODEL 상수. 사용자가 고를 예정: gpt-6.1-terra 추천)
     4) writeMarketSummary() 도 같은 방식으로 교체 (하루 1번만 불리므로 비용 거의 없음)
     함수 이름·매개변수·돌려주는 값(글자)은 그대로 둘 것 → aiRoutes.ts 와 화면은 고칠 필요 없음 */

import type { Coin, CoinDetail } from "./upbit.ts"

export const AI_MODEL = "gpt-6.1-terra" // 진짜 AI 연결 시 사용할 모델 (지금은 쓰이지 않음)

// 진짜 AI 에게 매번 붙일 기본 규칙 (시스템 프롬프트). "투자 권유 금지"를 서버가 강제하는 곳
export const SYSTEM_PROMPT = [
  "너는 한국 코인 시세 서비스 goin 의 안내 도우미다.",
  "코인의 개념, 용어, 시세 숫자의 뜻을 쉽고 정확하게 한국어로 설명한다.",
  "특정 코인의 매수·매도·보유를 권하거나 가격을 예측해 투자를 유도하지 않는다.",
  "투자 판단을 요구받으면 판단 기준과 위험 요소만 설명하고, 결정은 사용자 책임임을 알린다.",
  "제공된 시세 정보 밖의 최신 사실은 모른다고 말한다.",
].join("\n")

export type AiTurn = { role: "user" | "assistant"; content: string }

const won = (n: number) => `${n.toLocaleString("ko-KR")}원`
const pct = (r: number) => `${r > 0 ? "+" : ""}${(r * 100).toFixed(2)}%`
const compact = (n: number) =>
  new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }).format(n)

// 코인 시세를 AI 가 읽기 좋은 한 덩어리 글로 (진짜 AI 연결 때도 그대로 사용)
export function describeCoin(c: CoinDetail): string {
  return [
    `${c.koreanName}(${c.market})`,
    `현재가 ${won(c.price)}, 전일 대비 ${pct(c.changeRate)} (${won(c.changePrice)})`,
    `오늘 고가 ${won(c.highPrice)} / 저가 ${won(c.lowPrice)}, 24시간 거래대금 ${compact(c.tradePrice24h)} KRW`,
    `52주 최고 ${won(c.high52w)} / 최저 ${won(c.low52w)}`,
  ].join("\n")
}

/* 질문에 답하기
   - history: 이 대화의 최근 메시지들 (마지막이 방금 사용자가 보낸 질문). 오래된 것부터
   - coin   : 대화에 연결된 코인의 현재 시세 (일반 상담이면 null) */
export async function askAi(history: AiTurn[], coin: CoinDetail | null): Promise<string> {
  const question = history.at(-1)?.content ?? ""
  return [
    "🧪 [테스트 답변] 아직 실제 AI가 연결되지 않아 미리 만든 답변을 보여 드려요.",
    "",
    `질문: "${question.length > 100 ? `${question.slice(0, 100)}…` : question}"`,
    coin ? `\n참고한 시세\n${describeCoin(coin)}` : "",
    "",
    `이 대화에서 AI가 기억하는 메시지: ${history.length}개`,
    "실제 AI(OpenAI)가 연결되면 이 자리에 AI의 설명이 표시됩니다.",
  ]
    .filter((line, i, arr) => !(line === "" && arr[i - 1] === "")) // 빈 줄 두 번 연속 방지
    .join("\n")
}

/* 금일 시장요약 쓰기 (하루 1번) — 거래대금 10억 이상 코인만 대상 (메인 상·하위 3개 기본값과 같은 기준) */
export async function writeMarketSummary(coins: Coin[]): Promise<string> {
  const active = coins.filter((c) => c.tradePrice24h >= 1_000_000_000)
  const rise = active.filter((c) => c.change === "RISE").length
  const fall = active.filter((c) => c.change === "FALL").length
  const sorted = [...active].sort((a, b) => b.changeRate - a.changeRate)
  const top = sorted[0]
  const bottom = sorted.at(-1)
  const btc = coins.find((c) => c.market === "KRW-BTC")

  return [
    "🧪 [테스트 요약] 실제 AI 연결 전이라 시세 숫자로 자동 작성한 요약이에요.",
    "",
    `거래대금 10억 원 이상 코인 ${active.length}개 중 상승 ${rise}개, 하락 ${fall}개입니다.`,
    btc ? `비트코인은 현재 ${won(btc.price)}이며, 전일 대비 ${pct(btc.changeRate)}입니다.` : "",
    top ? `가장 많이 오른 코인은 ${top.koreanName}(${pct(top.changeRate)}),` : "",
    bottom ? `가장 많이 내린 코인은 ${bottom.koreanName}(${pct(bottom.changeRate)})입니다.` : "",
  ]
    .filter((line, i) => line !== "" || i === 1)
    .join("\n")
}
