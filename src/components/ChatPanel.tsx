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
import { useNotify } from "../hooks/useNotify"
import ConfirmDialog from "./ConfirmDialog"
import Icon from "./Icon"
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
  const notify = useNotify() // 실패 안내를 화면 아래 알림(MUI Snackbar)으로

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
      notify((err as Error).message)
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
      notify((err as Error).message)
    }
  }

  // ---------- 화면 ----------

  if (loadError) {
    return (
      <section className="card chat">
        <div className="state chat-fill" role="alert">
          <div className="state-icon is-error">
            <Icon name="alert" size={22} />
          </div>
          <p>{loadError}</p>
          <Link to="/ai" className="btn is-secondary is-small">
            새 대화 시작하기
          </Link>
        </div>
      </section>
    )
  }
  if (conversationId && !loaded) {
    return (
      <section className="card chat" aria-busy="true" aria-label="대화를 불러오는 중">
        <div className="chat-head">
          <span className="sk" style={{ width: 200, height: 18 }} />
        </div>
        <div className="chat-body">
          <span className="sk chat-sk is-user" />
          <span className="sk chat-sk" />
          <span className="sk chat-sk is-user" />
        </div>
      </section>
    )
  }

  if (showChoice) {
    const name = coinName ?? market
    return (
      <section className="card chat">
        <div className="chat-body is-center">
          <div className="chat-choice">
            <div>
              <h2 className="title-sm">{name} 대화가 이미 있어요</h2>
              <p className="text-sub">이어서 물어보거나, 새 대화로 시작할 수 있어요.</p>
            </div>
            <div className="chat-choice-grid">
              {existing.map((c) => (
                <Link key={c.id} to={`/ai/${c.id}`} className="chat-option">
                  <b>이어가기</b>
                  <span className="num">
                    ‘{c.title}’ · {c.updatedAt.slice(5, 16)}
                  </span>
                </Link>
              ))}
              <button type="button" className="chat-option" onClick={() => setStartNew(true)}>
                <b>새 대화로 시작</b>
                <span>입력창에 ‘{name}에 대하여’가 채워져요</span>
              </button>
            </div>
          </div>
        </div>
      </section>
    )
  }

  const conversation = loaded?.conversation
  const messages = loaded?.messages ?? []
  const chatMarket = conversation?.market ?? market

  return (
    <section className="card chat" aria-label="대화">
      <header className="chat-head">
        {editingTitle !== null ? (
          <form className="chat-title-form" onSubmit={saveTitle}>
            <input
              className="chat-title-input"
              value={editingTitle}
              onChange={(e) => setEditingTitle(e.target.value)}
              maxLength={50}
              aria-label="대화 제목"
              autoFocus
            />
            <button type="submit" className="btn is-primary is-small">
              저장
            </button>
            <button type="button" className="btn is-ghost is-small" onClick={() => setEditingTitle(null)}>
              취소
            </button>
          </form>
        ) : (
          <>
            {/* 새 대화일 때는 "새 대화" 대신 안내 문구를 제목 자리에 (왼쪽 "＋ 새 대화" 버튼과 헷갈리지 않게) */}
            <h1 className="chat-title">
              {conversation?.title ?? (market ? `${coinName ?? market}에 대해 물어보세요` : "무엇이든 물어보세요")}
              <span className="chat-mark num">{chatMarket ?? "일반 상담"}</span>
            </h1>
            <span className="chat-actions">
              {chatMarket && (
                <Link to={`/coin/${chatMarket}`} className="btn is-ghost is-small">
                  시세 보기
                </Link>
              )}
              {conversation && (
                <>
                  <button
                    type="button"
                    className="btn is-secondary is-small"
                    onClick={() => setEditingTitle(conversation.title)}
                  >
                    제목 변경
                  </button>
                  <button
                    type="button"
                    className="btn is-secondary is-small is-danger-text"
                    onClick={() => setConfirmDelete(true)}
                  >
                    삭제
                  </button>
                </>
              )}
            </span>
          </>
        )}
      </header>

      {/* 삭제 확인 창 (MUI Dialog — 브라우저 기본 confirm() 대신) */}
      <ConfirmDialog
        open={confirmDelete}
        title="이 대화를 삭제할까요?"
        message={`‘${conversation?.title ?? ""}’ 대화가 삭제되며, 삭제한 뒤에는 되돌릴 수 없어요.`}
        confirmLabel="삭제"
        danger
        onConfirm={remove}
        onClose={() => setConfirmDelete(false)}
      />

      <div className={`chat-body ${messages.length === 0 && !sending ? "is-center" : ""}`}>
        {messages.length === 0 && !sending && (
          <>
            <div className="state-icon is-primary">
              <Icon name="chat" size={22} />
            </div>
            <p className="text-sub chat-intro">
              {market
                ? `입력창에 ‘${coinName ?? market}에 대하여’를 채워 두었어요. 이어서 궁금한 점을 적어 주세요.`
                : "시세 용어, 등락 이유, 코인 정보를 쉽게 풀어 드려요. 특정 코인은 코인 상세 화면의 AI상담 버튼으로 시작할 수 있어요."}
            </p>
          </>
        )}
        {messages.map((m) => (
          <p key={m.id} className={`chat-msg is-${m.role}`}>
            {m.content}
          </p>
        ))}
        {sending && (
          <>
            <p className="chat-msg is-user">{sending}</p>
            <div className="chat-msg is-assistant is-pending" role="status">
              <span className="chat-dots" aria-hidden="true">
                <i />
                <i />
                <i />
              </span>
              답변을 작성하고 있어요…
            </div>
          </>
        )}
        <div ref={endRef} />
      </div>

      <form className="chat-input" onSubmit={send}>
        {sendError && (
          <p className="note is-error" role="alert">
            <Icon name="alert" />
            <span>{sendError}</span>
          </p>
        )}
        {limitReached && (
          <p className="note is-error" role="alert">
            <Icon name="clock" />
            <span>
              오늘 질문 횟수를 모두 사용했어요. <b>내일</b> 다시 물어볼 수 있어요.
            </span>
          </p>
        )}
        <div className={`chat-input-box ${draft ? "has-value" : ""}`}>
          <textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder={
              limitReached ? "오늘은 더 질문할 수 없어요" : sending ? "답변이 끝나면 입력할 수 있어요" : "궁금한 점을 입력하세요"
            }
            maxLength={1000}
            rows={2}
            disabled={limitReached}
            aria-label="질문 입력"
          />
          <button
            type="submit"
            className="chat-send"
            aria-label="보내기"
            disabled={!draft.trim() || !!sending || limitReached}
          >
            <Icon name="arrow-up" />
          </button>
        </div>
        <p className="text-fine">Enter로 보내기 · Shift+Enter로 줄바꿈</p>
      </form>
    </section>
  )
}

export default ChatPanel
