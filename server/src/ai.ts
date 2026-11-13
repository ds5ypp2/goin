/* AI 담당 파일 — "AI 에게 묻고 답을 받는 일"만 여기서 함
   ✅ 진짜 AI = Anthropic Claude (사용자 결정 2026-11-13: OpenAI 대신 Claude, 결제 완료)
     - askAi()            : 대화 기록 + 코인 시세 → Claude 의 답변 글
     - writeMarketSummary(): 업비트 시세 통계 → Claude 가 쓴 금일 시장요약 글 (하루 1번)
     함수 이름·매개변수·돌려주는 값(글자)은 가짜 AI 시절과 같음 → aiRoutes.ts 와 화면은 그대로

   [설정 — server/.env]
     ANTHROPIC_API_KEY = Claude API 키 (서버에만! 브라우저 코드·git 에 절대 넣지 않음)
     AI_MODEL          = (선택) 쓸 모델. 없으면 claude-sonnet-5-5
     → 키가 없으면(예: 다른 컴퓨터에서 .env 를 아직 안 옮김) 예전 "테스트 답변"으로 동작 (서버가 죽지 않게)

   [요청 설정]
     - effort "low": 생각 깊이·말 길이를 줄여 빠르고 저렴하게 (용어 설명·시세 해설에는 충분)
     - fallbacks "default": Claude 가 안전 정책으로 답을 거절하면 Anthropic 서버가 다른 모델로 자동 재시도 (베타 기능)
     - 실패(네트워크·한도 초과 등)하면 오류를 던짐 → aiRoutes.ts 가 질문을 되돌리고 502 응답 */

import Anthropic from "@anthropic-ai/sdk"
import type { Coin, CoinDetail } from "./upbit.ts"

// 기본 모델: Claude Sonnet 5.5 (사용자 결정 2026-11-13: 비용 때문에 Opus 5.5 → Sonnet 5.5, 가격 절반)
//   100만 토큰당 입력 $2 / 출력 $10. 더 아끼려면 .env 에 AI_MODEL=claude-haiku-5-5 (입력 $0.10 / 출력 $0.50)
export const AI_MODEL = process.env.AI_MODEL || "claude-sonnet-5-5"
const HAS_KEY = !!process.env.ANTHROPIC_API_KEY

// 키가 있을 때만 만듦. new Anthropic() 은 ANTHROPIC_API_KEY 환경 변수를 알아서 읽음
const client = HAS_KEY ? new Anthropic() : null

if (!HAS_KEY) console.warn("⚠️ ANTHROPIC_API_KEY 가 없어 AI 상담은 테스트 답변으로 동작합니다. (server/.env 확인)")

// AI 에게 매번 붙일 기본 규칙 (시스템 프롬프트). "투자 권유 금지"를 서버가 강제하는 곳
//   화면이 글자를 그대로 보여 주므로(마크다운을 꾸며 주지 않음) 표·제목 기호 없이 쓰도록 요청
export const SYSTEM_PROMPT = [
  "너는 한국 코인 시세 서비스 goin 의 안내 도우미다.",
  "코인의 개념, 용어, 시세 숫자의 뜻을 쉽고 정확하게 한국어로 설명한다. 사용자는 코인 초보일 수 있다.",
  "특정 코인의 매수·매도·보유를 권하거나 가격을 예측해 투자를 유도하지 않는다.",
  "투자 판단을 요구받으면 판단 기준과 위험 요소만 설명하고, 결정은 사용자 책임임을 알린다.",
  "아래에 제공된 시세 정보 밖의 최신 사실(뉴스, 오늘 일어난 일 등)은 모른다고 말한다.",
  "답변은 보통 3~8문장으로 간결하게 쓴다. 화면이 글자를 그대로 보여 주므로 마크다운 기호(#, **, 표)는 쓰지 말고, 필요하면 줄바꿈과 '-' 목록만 쓴다.",
].join("\n")

export type AiTurn = { role: "user" | "assistant"; content: string }

const won = (n: number) => `${n.toLocaleString("ko-KR")}원`
const pct = (r: number) => `${r > 0 ? "+" : ""}${(r * 100).toFixed(2)}%`
const compact = (n: number) =>
  new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }).format(n)

// 코인 시세를 AI 가 읽기 좋은 한 덩어리 글로 (AI 는 실시간 시세를 모르므로 서버가 알려 줌)
export function describeCoin(c: CoinDetail): string {
  return [
    `${c.koreanName}(${c.market})`,
    `현재가 ${won(c.price)}, 전일 대비 ${pct(c.changeRate)} (${won(c.changePrice)})`,
    `오늘 고가 ${won(c.highPrice)} / 저가 ${won(c.lowPrice)}, 24시간 거래대금 ${compact(c.tradePrice24h)} KRW`,
    `52주 최고 ${won(c.high52w)} / 최저 ${won(c.low52w)}`,
  ].join("\n")
}

/* Claude 에게 한 번 묻고 답 글자를 돌려줌 (askAi·writeMarketSummary 공통)
   - system  : 기본 규칙 + 이번 요청에만 쓰는 참고 정보(시세 등)
   - messages: 대화 기록 (첫 메시지는 반드시 user) */
async function callClaude(system: string, messages: Anthropic.Beta.BetaMessageParam[]): Promise<string> {
  const response = await client!.beta.messages.create({
    model: AI_MODEL,
    max_tokens: 16000, // 최대치일 뿐 실제로 쓴 만큼만 비용 (너무 작으면 답이 중간에 잘림)
    output_config: { effort: "low" },
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    system,
    messages,
  })

  // 다른 모델로 넘겨도 끝내 거절된 경우 (예: 위험한 요청)
  if (response.stop_reason === "refusal") {
    return "죄송해요, 이 질문에는 답변하기 어려워요. 코인 용어나 시세의 의미처럼 다른 질문을 해 주세요."
  }

  // 답은 여러 조각(content block)으로 올 수 있음 → 글자 조각만 이어 붙임 (생각 조각 등은 건너뜀)
  const text = response.content
    .flatMap((block) => (block.type === "text" ? [block.text] : []))
    .join("")
    .trim()
  if (!text) throw new Error(`AI 답변이 비어 있음 (stop_reason: ${response.stop_reason})`)
  return text
}

/* 질문에 답하기
   - history: 이 대화의 최근 메시지들 (마지막이 방금 사용자가 보낸 질문). 오래된 것부터
   - coin   : 대화에 연결된 코인의 현재 시세 (일반 상담이면 null) */
export async function askAi(history: AiTurn[], coin: CoinDetail | null): Promise<string> {
  if (!client) return fakeAnswer(history, coin)

  // 최근 N개만 잘라 오면 맨 앞이 AI 답변일 수 있음 → Claude 는 첫 메시지가 user 여야 해서 앞쪽 assistant 는 버림
  const firstUser = history.findIndex((m) => m.role === "user")
  const messages = history.slice(firstUser).map((m) => ({ role: m.role, content: m.content }))

  const system = coin
    ? `${SYSTEM_PROMPT}\n\n[이 대화의 코인 — 지금 시세 (업비트, 서버가 방금 조회)]\n${describeCoin(coin)}`
    : SYSTEM_PROMPT

  return callClaude(system, messages)
}

/* 금일 시장요약 쓰기 (하루 1번) — 거래대금 10억 이상 코인만 대상 (메인 상·하위 3개 기본값과 같은 기준)
   숫자는 서버가 정확히 계산해서 넘기고, Claude 는 그 숫자로 읽기 쉬운 글만 씀 (숫자를 지어내지 않게) */
export async function writeMarketSummary(coins: Coin[]): Promise<string> {
  const active = coins.filter((c) => c.tradePrice24h >= 1_000_000_000)
  const rise = active.filter((c) => c.change === "RISE").length
  const fall = active.filter((c) => c.change === "FALL").length
  const sorted = [...active].sort((a, b) => b.changeRate - a.changeRate)
  const btc = coins.find((c) => c.market === "KRW-BTC")
  const eth = coins.find((c) => c.market === "KRW-ETH")
  const line = (c: Coin) => `${c.koreanName} ${pct(c.changeRate)} (거래대금 ${compact(c.tradePrice24h)})`

  const stats = [
    `거래대금 10억 원 이상 코인 ${active.length}개 중 상승 ${rise}개, 하락 ${fall}개, 보합 ${active.length - rise - fall}개`,
    btc ? `비트코인: 현재가 ${won(btc.price)}, 전일 대비 ${pct(btc.changeRate)}` : "",
    eth ? `이더리움: 현재가 ${won(eth.price)}, 전일 대비 ${pct(eth.changeRate)}` : "",
    `상승률 상위: ${sorted.slice(0, 5).map(line).join(", ")}`,
    `하락률 상위: ${sorted.slice(-5).reverse().map(line).join(", ")}`,
  ]
    .filter(Boolean)
    .join("\n")

  if (!client) return `🧪 [테스트 요약] 실제 AI 연결 전이라 시세 숫자로 자동 작성한 요약이에요.\n\n${stats}`

  return callClaude(SYSTEM_PROMPT, [
    {
      role: "user",
      content: `아래 업비트 원화 마켓 통계로 오늘의 시장 흐름을 3~4문장으로 요약해 줘. 통계에 있는 숫자만 쓰고, 이유나 전망은 지어내지 말고, 투자 권유 표현은 쓰지 마.\n\n${stats}`,
    },
  ])
}

// 키가 없을 때의 테스트 답변 (예전 가짜 AI)
function fakeAnswer(history: AiTurn[], coin: CoinDetail | null): string {
  const question = history.at(-1)?.content ?? ""
  return [
    "🧪 [테스트 답변] server/.env 에 ANTHROPIC_API_KEY 가 없어 미리 만든 답변을 보여 드려요.",
    `질문: "${question.length > 100 ? `${question.slice(0, 100)}…` : question}"`,
    coin ? `\n참고한 시세\n${describeCoin(coin)}` : "",
  ]
    .filter(Boolean)
    .join("\n")
}
