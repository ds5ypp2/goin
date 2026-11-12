/* AI 상담 페이지 — 로그인 필수 (App.tsx 에서 RequireAuth 안쪽)
   주소 3가지, 페이지는 하나 (설계 결정 7·8번)
     /ai                  일반 상담 새 대화
     /ai?market=KRW-BTC   코인 상세의 [AI상담] 버튼 → 그 코인 대화 (기존 대화가 있으면 "새 대화 / 이어가기" 선택)
     /ai/대화번호          저장된 대화 보기·이어서 질문 (첫 질문을 보내면 이 주소로 바뀜)

   화면 구성
     - 맨 위: 경고 "기록이 오래되거나 많은 경우 지워질 수 있어요" + 투자 책임 고지 + 오늘 질문 횟수
     - 왼쪽: 내 대화 목록 (최근 순) + [＋ 새 대화]
     - 오른쪽: ChatPanel (대화 내용·입력창·제목 변경·삭제)

   [포인트] <ChatPanel key=...> — key 가 바뀌면 React 가 컴포넌트를 "새로" 만듦
     → 다른 대화로 이동할 때 입력 중이던 글·메시지 목록을 effect 로 비우지 않아도 자동으로 초기화됨
   지금 AI 는 서버의 "가짜 AI"(server/src/ai.ts). 진짜 AI 로 바꿔도 이 화면은 그대로 */

import { useCallback, useEffect, useState } from "react"
import { Link, NavLink, useParams, useSearchParams } from "react-router-dom"
import ChatPanel from "../components/ChatPanel"
import { api } from "../utils/api"
import type { AiUsage, Conversation } from "../types/ai"
import Icon from "../components/Icon"
import "./AiChat.css"

// 왼쪽 목록에 필요한 두 가지를 동시에 요청 (Promise.all: 둘 다 올 때까지 기다림)
function loadSideData(signal?: AbortSignal) {
  return Promise.all([
    api<Conversation[]>("/api/ai/conversations", { signal }),
    api<AiUsage>("/api/ai/usage", { signal }),
  ])
}

function AiChat() {
  const { id } = useParams()
  const [searchParams] = useSearchParams()
  const conversationId = id ? Number(id) : null
  // 저장된 대화를 볼 때는 ?market= 무시
  const market = conversationId ? null : (searchParams.get("market")?.toUpperCase() ?? null)

  const [conversations, setConversations] = useState<Conversation[] | null>(null)
  const [usage, setUsage] = useState<AiUsage | null>(null)
  const [listError, setListError] = useState<string | null>(null)

  // 받은 결과를 상태에 넣기 / 실패 안내
  const apply = useCallback(([list, todayUsage]: [Conversation[], AiUsage]) => {
    setConversations(list)
    setUsage(todayUsage)
    setListError(null)
  }, [])
  const fail = useCallback((err: unknown) => setListError((err as Error).message), [])

  // 대화 목록 + 오늘 횟수 다시 불러오기 (질문·제목 변경·삭제 후 ChatPanel 이 호출)
  const refresh = useCallback(() => {
    loadSideData().then(apply, fail)
  }, [apply, fail])

  // 처음 한 번 불러오기. setState 는 응답이 온 "다음"(then)에만 → effect 안에서 바로 setState 하지 않음
  useEffect(() => {
    const controller = new AbortController()
    loadSideData(controller.signal).then(apply, (err) => {
      if (!controller.signal.aborted) fail(err)
    })
    return () => controller.abort()
  }, [apply, fail])

  const limitReached = !!usage && usage.used >= usage.limit

  return (
    <div className="page ai-page">
      <div className="note is-warning" role="note">
        <Icon name="alert" />
        <span>
          기록이 오래되거나 많은 경우 지워질 수 있어요. (회원당 최근 대화 20개까지 보관)
          <br />
          AI 답변은 참고용이며 <b>투자 권유가 아닙니다.</b> 투자 판단의 책임은 본인에게 있습니다.
        </span>
      </div>

      <div className="ai-layout">
        <aside className="card ai-side" aria-label="대화 목록">
          <div className="ai-side-top">
            <Link to="/ai" className="btn is-primary is-small is-full">
              <Icon name="plus" size={16} />새 대화
            </Link>
            {usage && (
              <div className={`ai-usage ${limitReached ? "is-full" : ""}`}>
                <div className="ai-usage-text">
                  <span>오늘 질문</span>
                  <span className="num">
                    <b>{usage.used}</b> / {usage.limit}
                  </span>
                </div>
                {/* 사용량 막대: 다 쓰면 빨강 */}
                <div className="ai-usage-bar">
                  <i style={{ width: `${Math.min(100, (usage.used / usage.limit) * 100)}%` }} />
                </div>
              </div>
            )}
          </div>

          {listError && <p className="ai-side-msg ai-error">{listError}</p>}
          {!conversations && !listError && <p className="ai-side-msg">불러오는 중…</p>}
          {conversations?.length === 0 && <p className="ai-side-msg">아직 대화가 없어요.</p>}

          <ul className="ai-conv-list">
            {conversations?.map((c) => (
              <li key={c.id}>
                {/* NavLink: 지금 보고 있는 대화면 active 클래스가 자동으로 붙음 */}
                <NavLink to={`/ai/${c.id}`} className="ai-conv-item">
                  <span className="ai-conv-title">{c.title}</span>
                  <span className="ai-conv-meta num">
                    {c.market ?? "일반 상담"} · {c.updatedAt.slice(5, 16)}
                  </span>
                </NavLink>
              </li>
            ))}
          </ul>
        </aside>

        <ChatPanel
          key={conversationId ?? `new-${market ?? ""}`}
          conversationId={conversationId}
          market={market}
          conversations={conversations ?? []}
          limitReached={limitReached}
          onChanged={refresh}
        />
      </div>
    </div>
  )
}

export default AiChat
