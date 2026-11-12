/* AI 상담 대화창 (AiChat 페이지 오른쪽) — 대화 하나를 보여 주고 질문을 보냄
   부모가 key 를 바꿔 주므로, 다른 대화로 이동하면 이 컴포넌트는 새로 만들어짐 (상태 자동 초기화)

   경우 3가지
     1) conversationId 있음        → 저장된 대화 불러오기, 이어서 질문
     2) 새 대화 + market 있음       → 코인 이름을 가져와 입력창에 "비트코인에 대하여 " 만 채움 (자동 전송 X)
                                      그 코인의 기존 대화가 있으면 먼저 "새 대화로 시작 / 이어가기" 선택 화면
     3) 새 대화 + market 없음       → 일반 상담
   새 대화에서 첫 질문을 보내면 서버가 대화를 저장 → 주소를 /ai/대화번호 로 "교체"(replace)
     → ?market= 이 사라져 새로고침해도 대화가 또 생기지 않음, 뒤로가기도 꼬이지 않음

   MUI: 삭제 확인 창만 ConfirmDialog(MUI Dialog) 사용. 나머지는 전부 CSS (ChatPanel.css) */

import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react"
import { Link, useNavigate } from "react-router-dom"
import { api, ApiError } from "../utils/api"
import ConfirmDialog from "./ConfirmDialog"
import type { ChatMessage, Conversation } from "../types/ai"
import type { CoinDetail } from "../types/coin"
import "./ChatPanel.css"

type Props = {
  conversationId: number | null
  market: string | null
  conversations: Conversation[] // 기존 대화 찾기용 (부모가 가진 목록)
  limitReached: boolean // 오늘 질문 횟수를 다 썼는지
  onChanged: () => void // 목록·횟수 새로고침 요청
}

type Loaded = { conversation: Conversation; messages: ChatMessage[] }

function ChatPanel({ conversationId, market, conversations, limitReached, onChanged }: Props) {
  const navigate = useNavigate()

  const [loaded, setLoaded] = useState<Loaded | null>(null) // 저장된 대화 (경우 1)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [coinName, setCoinName] = useState<string | null>(null) // 경우 2: 코인 한글 이름
  const [draft, setDraft] = useState("") // 입력창 글자
  const [sending, setSending] = useState<string | null>(null) // 보내는 중인 질문 (답을 기다리는 동안 화면에 먼저 표시)
  const [sendError, setSendError] = useState<string | null>(null)
  const [startNew, setStartNew] = useState(false) // 선택 화면에서 "새 대화로 시작"을 눌렀는지
  const [editingTitle, setEditingTitle] = useState<string | null>(null) // 제목 변경 중이면 입력 값
  const [confirmDelete, setConfirmDelete] = useState(false) // 삭제 확인 창 열림 여부
  const endRef = useRef<HTMLDivElement>(null)

  // 경우 1: 저장된 대화 불러오기
  useEffect(() => {
    if (!conversationId) return
    const controller = new AbortController()
    api<Loaded>(`/api/ai/conversations/${conversationId}`, { signal: controller.signal })
      .then(setLoaded)
      .catch((err) => {
        if (!controller.signal.aborted) setLoadError((err as Error).message)
      })
    return () => controller.abort()
  }, [conversationId])

  // 경우 2: 코인 이름 가져와서 입력창에 "○○에 대하여 " 채우기 (이미 뭔가 입력했으면 건드리지 않음)
  useEffect(() => {
    if (conversationId || !market) return
    const controller = new AbortController()
    api<CoinDetail>(`/api/coins/${market}`, { signal: controller.signal })
      .then((coin) => {
        setCoinName(coin.koreanName)
        setDraft((d) => d || `${coin.koreanName}에 대하여 `)
      })
      .catch((err) => {
        if (!controller.signal.aborted) setLoadError(err instanceof ApiError && err.status === 404 ? "존재하지 않는 코인입니다." : (err as Error).message)
      })
    return () => controller.abort()
  }, [conversationId, market])

  // 메시지가 늘어나면 맨 아래로 스크롤
  const messageCount = (loaded?.messages.length ?? 0) + (sending ? 1 : 0)
  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" })
  }, [messageCount])

  // 이 코인의 기존 대화들 (경우 2 선택 화면용)
  const existing = market ? conversations.filter((c) => c.market === market) : []
  const showChoice = !conversationId && existing.length > 0 && !startNew

  async function send(e?: FormEvent) {
    e?.preventDefault()
    const question = draft.trim()
    if (!question || sending || limitReached) return

    setSending(question)
    setSendError(null)
    setDraft("")
    try {
      if (conversationId && loaded) {
        // 이어서 질문
        const res = await api<{ conversation: Conversation; messages: ChatMessage[] }>(
          `/api/ai/conversations/${conversationId}/messages`,
          { method: "POST", body: { content: question } },
        )
        setLoaded({ conversation: res.conversation, messages: [...loaded.messages, ...res.messages] })
        onChanged()
      } else {
        // 새 대화: 저장 후 /ai/대화번호 로 주소 교체 (부모 key 가 바뀌어 이 컴포넌트가 새로 만들어지고 대화를 불러옴)
        const res = await api<{ conversation: Conversation }>("/api/ai/conversations", {
          method: "POST",
          body: { content: question, market },
        })
        onChanged()
        navigate(`/ai/${res.conversation.id}`, { replace: true })
        return
      }
    } catch (err) {
      setSendError((err as Error).message)
      setDraft(question) // 실패하면 입력했던 글을 되돌려 줌
      if (err instanceof ApiError && err.status === 429) onChanged() // 횟수 표시 갱신
    }
    setSending(null)
  }

  // Enter = 보내기, Shift+Enter = 줄바꿈. 한글 입력 중(조합 중) Enter 는 무시 (마지막 글자가 두 번 보내지는 문제 방지)
  function onKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault()
      send()
    }
  }

  async function saveTitle(e: FormEvent) {
    e.preventDefault()
    if (!loaded || editingTitle === null) return
    try {
      const conversation = await api<Conversation>(`/api/ai/conversations/${loaded.conversation.id}`, {
        method: "PATCH",
        body: { title: editingTitle },
      })
      setLoaded({ ...loaded, conversation })
      setEditingTitle(null)
      onChanged()
    } catch (err) {
      alert((err as Error).message)
    }
  }

  // 삭제 확인 창(ConfirmDialog)에서 "삭제"를 눌렀을 때
  async function remove() {
    setConfirmDelete(false)
    if (!loaded) return
    try {
      await api(`/api/ai/conversations/${loaded.conversation.id}`, { method: "DELETE" })
      onChanged()
      navigate("/ai", { replace: true })
    } catch (err) {
      alert((err as Error).message)
    }
  }

  // ---------- 화면 ----------

  if (loadError) {
    return (
      <section className="chat">
        <p className="chat-center">{loadError}</p>
        <p className="chat-center">
          <Link to="/ai">새 대화 시작하기</Link>
        </p>
      </section>
    )
  }
  if (conversationId && !loaded) {
    return (
      <section className="chat">
        <p className="chat-center">불러오는 중…</p>
      </section>
    )
  }

  if (showChoice) {
    return (
      <section className="chat">
        <div className="chat-choice">
          <p className="chat-choice-title">{coinName ?? market} 대화가 이미 있어요</p>
          <button type="button" className="chat-btn is-primary" onClick={() => setStartNew(true)}>
            새 대화로 시작
          </button>
          <p className="chat-choice-sub">또는 기존 대화 이어가기</p>
          <ul className="chat-choice-list">
            {existing.map((c) => (
              <li key={c.id}>
                <Link to={`/ai/${c.id}`}>
                  {c.title} <span>· {c.updatedAt.slice(5, 16)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    )
  }

  const conversation = loaded?.conversation
  const messages = loaded?.messages ?? []

  return (
    <section className="chat">
      <header className="chat-head">
        {editingTitle !== null ? (
          <form className="chat-title-form" onSubmit={saveTitle}>
            <input
              value={editingTitle}
              onChange={(e) => setEditingTitle(e.target.value)}
              maxLength={50}
              aria-label="대화 제목"
              autoFocus
            />
            <button type="submit" className="chat-btn is-primary">
              저장
            </button>
            <button type="button" className="chat-btn" onClick={() => setEditingTitle(null)}>
              취소
            </button>
          </form>
        ) : (
          <>
            <h1 className="chat-title">
              {conversation?.title ?? (market ? `${coinName ?? market} 새 대화` : "새 대화")}
            </h1>
            {(conversation?.market ?? market) && (
              <Link to={`/coin/${conversation?.market ?? market}`} className="chat-coin-link">
                {conversation?.market ?? market} 시세 보기
              </Link>
            )}
            {conversation && (
              <span className="chat-actions">
                <button type="button" className="chat-btn" onClick={() => setEditingTitle(conversation.title)}>
                  제목 변경
                </button>
                <button type="button" className="chat-btn is-danger" onClick={() => setConfirmDelete(true)}>
                  삭제
                </button>
              </span>
            )}
          </>
        )}
      </header>

      {/* 삭제 확인 창 (MUI Dialog — 브라우저 기본 confirm() 대신) */}
      <ConfirmDialog
        open={confirmDelete}
        title="대화 삭제"
        message={`"${conversation?.title ?? ""}" 대화를 삭제할까요? 삭제하면 되돌릴 수 없어요.`}
        confirmLabel="삭제"
        danger
        onConfirm={remove}
        onClose={() => setConfirmDelete(false)}
      />

      <div className="chat-body">
        {messages.length === 0 && !sending && (
          <p className="chat-center">
            {market
              ? "입력창의 문장에 이어서 궁금한 점을 적고 보내 보세요."
              : "코인에 대해 궁금한 점을 물어보세요. 예) 거래대금이 뭐예요?"}
          </p>
        )}
        {messages.map((m) => (
          <div key={m.id} className={`chat-msg is-${m.role}`}>
            <p>{m.content}</p>
          </div>
        ))}
        {sending && (
          <>
            <div className="chat-msg is-user">
              <p>{sending}</p>
            </div>
            <div className="chat-msg is-assistant is-pending">
              <p>답변을 작성하고 있어요…</p>
            </div>
          </>
        )}
        <div ref={endRef} />
      </div>

      <form className="chat-input" onSubmit={send}>
        {sendError && <p className="chat-error">{sendError}</p>}
        {limitReached && <p className="chat-error">오늘 질문 횟수를 모두 사용했어요. 내일 다시 이용해 주세요.</p>}
        <div className="chat-input-row">
          <textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder="질문을 입력하세요 (Enter 보내기, Shift+Enter 줄바꿈)"
            maxLength={1000}
            rows={2}
            disabled={limitReached}
            aria-label="질문 입력"
          />
          <button type="submit" className="chat-btn is-primary" disabled={!draft.trim() || !!sending || limitReached}>
            보내기
          </button>
        </div>
      </form>
    </section>
  )
}

export default ChatPanel
