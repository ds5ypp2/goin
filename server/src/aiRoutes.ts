/* AI 상담 + 금일 시장요약 API (/api/ai/...) — 모두 로그인 필수 (원안: "비로그인 시 사용 X")
   - 실제로 AI 에게 묻는 일은 ai.ts 에 맡김 (Claude, 2026-11-13 연결)
   - 저장은 store/conversations.ts, store/aiUsage.ts, store/summaries.ts

   [API]
     GET    /api/ai/usage                      → { used, limit }  오늘 질문 횟수
     GET    /api/ai/summary                    → { date, content, createdAt }  금일 시장요약 (하루 1번 생성 후 재사용)
     GET    /api/ai/conversations              → Conversation[]  내 대화 목록 (최근 순)
     POST   /api/ai/conversations {market?, content}
                                               → 201 { conversation, messages }  새 대화 + 첫 질문·답변
     GET    /api/ai/conversations/:id          → { conversation, messages }
     POST   /api/ai/conversations/:id/messages {content}
                                               → { conversation, messages: [질문, 답변], used }
     PATCH  /api/ai/conversations/:id {title}  → Conversation  제목 변경
     DELETE /api/ai/conversations/:id          → 204

   [오류]  400 입력 오류 / 401 비로그인 / 404 없는 대화(남의 대화 포함) / 429 오늘 횟수 초과 / 502 시세·AI 실패 */

import { Router, type Request, type Response } from "express"
import { requireLogin } from "./auth.ts"
import { askAi, writeMarketSummary } from "./ai.ts"
import { getCoinDetail, getKrwCoins, isKrwMarket } from "./upbit.ts"
import { todayKst } from "./db.ts"
import {
  addMessage,
  createConversation,
  deleteConversation,
  deleteMessage,
  findConversation,
  listConversations,
  listMessages,
  recentMessages,
  renameConversation,
  type Conversation,
} from "./store/conversations.ts"
import { addTodayUsage, getTodayUsage } from "./store/aiUsage.ts"
import { getSummary, saveSummary } from "./store/summaries.ts"

// ===== 사용자 결정 값 (2026-11-12) — 바꾸려면 여기만 =====
export const AI_DAILY_LIMIT = 20 // 회원당 하루 질문 횟수
export const AI_CONTEXT_MESSAGES = 20 // AI 에게 보내는 최근 메시지 수 (DB 에는 전부 저장)
const MAX_QUESTION_LENGTH = 1000 // 질문 글자 수 제한
const MAX_TITLE_LENGTH = 50 // 제목 글자 수 제한 (DB 컬럼 VARCHAR(50) 과 같게)

export const aiRouter = Router()
aiRouter.use(requireLogin)

// 주소의 :id 를 숫자로 (이상한 값이면 null → 404)
function parseId(raw: string | undefined): number | null {
  const id = Number(raw)
  return Number.isInteger(id) && id > 0 ? id : null
}

// 질문 글자 검사. 문제가 있으면 400 응답을 보내고 null
function readQuestion(req: Request, res: Response): string | null {
  const content = typeof req.body?.content === "string" ? req.body.content.trim() : ""
  if (!content) {
    res.status(400).json({ message: "질문을 입력해 주세요." })
    return null
  }
  if (content.length > MAX_QUESTION_LENGTH) {
    res.status(400).json({ message: `질문은 ${MAX_QUESTION_LENGTH}자 이내로 입력해 주세요.` })
    return null
  }
  return content
}

// 오늘 횟수를 다 썼으면 429 응답을 보내고 false
async function checkLimit(userId: number, res: Response): Promise<boolean> {
  if ((await getTodayUsage(userId)) >= AI_DAILY_LIMIT) {
    res.status(429).json({ message: `오늘 질문 횟수(${AI_DAILY_LIMIT}번)를 모두 사용했어요. 내일 다시 이용해 주세요.` })
    return false
  }
  return true
}

// AI 답변을 받지 못했을 때 던지는 오류 (라우트가 이것을 보고 502 응답)
class AiFailedError extends Error {}
const AI_FAILED_MESSAGE = "AI 답변을 받지 못했어요. 잠시 후 다시 시도해 주세요. (질문 횟수는 차감되지 않았어요)"

/* 질문 저장 → AI 답변 받기 → 답변 저장 → 횟수 +1
   - AI 에게는 최근 AI_CONTEXT_MESSAGES 개만 보냄 (방금 질문 포함)
   - 대화에 코인이 연결돼 있으면 그 코인의 지금 시세도 함께 넘김 (AI 는 실시간 시세를 모르기 때문)
   - AI 가 실패하면(네트워크·한도 초과 등) 방금 저장한 질문을 지우고 AiFailedError → 횟수도 안 늘어남
     (화면은 실패하면 입력했던 질문을 입력창에 되돌려 주므로 그대로 다시 보내면 됨) */
async function answer(userId: number, conversation: Conversation, question: string) {
  const userMessage = await addMessage(conversation.id, "user", question)
  const history = await recentMessages(conversation.id, AI_CONTEXT_MESSAGES)
  const coin = conversation.market ? await getCoinDetail(conversation.market) : null
  let reply: string
  try {
    reply = await askAi(
      history.map((m) => ({ role: m.role, content: m.content })),
      coin,
    )
  } catch (err) {
    console.error("AI 호출 실패:", err) // 원인은 서버 터미널에만 (화면에는 일반 안내)
    await deleteMessage(userMessage.id)
    throw new AiFailedError()
  }
  const aiMessage = await addMessage(conversation.id, "assistant", reply)
  await addTodayUsage(userId)
  return [userMessage, aiMessage]
}

aiRouter.get("/usage", async (req, res) => {
  res.json({ used: await getTodayUsage(req.session.userId!), limit: AI_DAILY_LIMIT })
})

// 금일 시장요약: 오늘(한국 날짜) 것이 있으면 그대로, 없으면 지금 만들어 저장
aiRouter.get("/summary", async (_req, res) => {
  const date = todayKst()
  let summary = await getSummary(date)
  if (!summary) {
    try {
      await saveSummary(date, await writeMarketSummary(await getKrwCoins()))
    } catch (err) {
      console.error(err)
      res.status(502).json({ message: "시장요약을 만들지 못했습니다." })
      return
    }
    summary = await getSummary(date)
  }
  res.json(summary)
})

aiRouter.get("/conversations", async (req, res) => {
  res.json(await listConversations(req.session.userId!))
})

// 새 대화: 첫 질문을 보낼 때 대화를 만듦 (빈 대화가 쌓이지 않게)
// 제목: 코인 대화 = "비트코인에 대하여" / 일반 대화 = 첫 질문 앞부분
aiRouter.post("/conversations", async (req, res) => {
  const userId = req.session.userId!
  const question = readQuestion(req, res)
  if (question === null) return

  let market: string | null = null
  let title = question.length > 30 ? `${question.slice(0, 30)}…` : question
  if (req.body?.market) {
    market = String(req.body.market).toUpperCase()
    if (!(await isKrwMarket(market))) {
      res.status(400).json({ message: "존재하지 않는 코인입니다." })
      return
    }
    const coin = await getCoinDetail(market)
    title = `${coin?.koreanName ?? market}에 대하여`
  }

  if (!(await checkLimit(userId, res))) return

  const id = await createConversation(userId, market, title.slice(0, MAX_TITLE_LENGTH))
  try {
    const messages = await answer(userId, (await findConversation(userId, id))!, question)
    res.status(201).json({ conversation: await findConversation(userId, id), messages })
  } catch (err) {
    if (!(err instanceof AiFailedError)) throw err
    await deleteConversation(userId, id) // 첫 답변을 못 받은 새 대화는 남기지 않음 (빈 대화가 목록에 쌓이지 않게)
    res.status(502).json({ message: AI_FAILED_MESSAGE })
  }
})

aiRouter.get("/conversations/:id", async (req, res) => {
  const id = parseId(req.params.id)
  const conversation = id ? await findConversation(req.session.userId!, id) : undefined
  if (!conversation) {
    res.status(404).json({ message: "대화를 찾을 수 없습니다. 오래되어 지워졌을 수 있어요." })
    return
  }
  res.json({ conversation, messages: await listMessages(conversation.id) })
})

aiRouter.post("/conversations/:id/messages", async (req, res) => {
  const userId = req.session.userId!
  const id = parseId(req.params.id)
  const conversation = id ? await findConversation(userId, id) : undefined
  if (!conversation) {
    res.status(404).json({ message: "대화를 찾을 수 없습니다. 오래되어 지워졌을 수 있어요." })
    return
  }
  const question = readQuestion(req, res)
  if (question === null) return
  if (!(await checkLimit(userId, res))) return

  try {
    const messages = await answer(userId, conversation, question)
    res.json({
      conversation: await findConversation(userId, conversation.id),
      messages,
      used: await getTodayUsage(userId),
    })
  } catch (err) {
    if (!(err instanceof AiFailedError)) throw err
    res.status(502).json({ message: AI_FAILED_MESSAGE })
  }
})

aiRouter.patch("/conversations/:id", async (req, res) => {
  const userId = req.session.userId!
  const id = parseId(req.params.id)
  const title = typeof req.body?.title === "string" ? req.body.title.trim() : ""
  if (!title || title.length > MAX_TITLE_LENGTH) {
    res.status(400).json({ message: `제목은 1~${MAX_TITLE_LENGTH}자로 입력해 주세요.` })
    return
  }
  if (!id || !(await renameConversation(userId, id, title))) {
    res.status(404).json({ message: "대화를 찾을 수 없습니다." })
    return
  }
  res.json(await findConversation(userId, id))
})

aiRouter.delete("/conversations/:id", async (req, res) => {
  const id = parseId(req.params.id)
  if (!id || !(await deleteConversation(req.session.userId!, id))) {
    res.status(404).json({ message: "대화를 찾을 수 없습니다." })
    return
  }
  res.status(204).end()
})
