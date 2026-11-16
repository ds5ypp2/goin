/* 메인 "등락률 상·하위"의 최소 거래대금 설정
   - 거래가 적은 코인은 가격이 쉽게 튀어서 시장 분위기와 상관없이 상·하위에 오르므로 걸러 내는 용도
   - 기본값: 10억 원 이상 (사용자 결정)
   - 저장 위치 (사용자 결정: 작업 영향이 작으면 로그인 사용자는 회원별 저장)
       비로그인 → 브라우저(localStorage)        : 이 브라우저에서만 유지
       로그인   → 서버(/api/settings, 회원별)    : 어느 기기에서 로그인해도 같은 값
                  (+ 브라우저에도 같이 저장 → 로그아웃해도 마지막 값 유지)
       로그인했는데 서버에 저장된 값이 없으면(처음) → 브라우저 값을 그대로 사용
   - 서버 저장은 지금 임시 JSON(goin_user_settings), DB 옮길 때 서버 store/settings.ts 만 다시 작성 */

import { useEffect, useState } from "react"
import { useAuth } from "./useAuth"
import { apiUrl } from "../utils/api"

const STORAGE_KEY = "goin.minTradePrice" // 브라우저 저장 이름표 (다른 값과 겹치지 않게 앞에 goin.)

// 선택지 (원 단위). 화면 글자는 formatTradePrice 로 만들어서 K/M/B 단위와 통일
// ※ 서버 server/src/me.ts 의 MIN_TRADE_OPTIONS 와 같은 값 유지
export const MIN_TRADE_OPTIONS = [0, 100_000_000, 1_000_000_000, 10_000_000_000]
export const DEFAULT_MIN_TRADE = 1_000_000_000 // 10억 (1B)

// 브라우저 저장값 읽기. 시크릿 창 등에서 localStorage 를 못 쓰면 오류가 날 수 있어 try/catch
function readLocal(): number {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    const saved = Number(raw)
    return raw !== null && MIN_TRADE_OPTIONS.includes(saved) ? saved : DEFAULT_MIN_TRADE
  } catch {
    return DEFAULT_MIN_TRADE
  }
}

function writeLocal(value: number) {
  try {
    localStorage.setItem(STORAGE_KEY, String(value))
  } catch {
    // 저장 실패(시크릿 창 등)해도 화면 동작에는 문제 없음 → 이번 방문 동안만 유지
  }
}

// 서버 값은 "누구의 값인지(userId)"와 함께 저장 → 로그아웃·계정 변경 시 자동으로 무시됨
type ServerValue = { userId: number; value: number | null }

export function useMinTradePrice() {
  const { user } = useAuth()
  const [local, setLocal] = useState(readLocal) // useState(함수) → 처음 한 번만 읽음
  const [server, setServer] = useState<ServerValue | null>(null)

  // 로그인한 회원이 바뀌면 서버에서 설정 가져오기
  useEffect(() => {
    if (!user) return
    const controller = new AbortController()
    fetch(apiUrl("/api/settings"), { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { minTradePrice: number | null } | null) => {
        if (data) setServer({ userId: user.id, value: data.minTradePrice })
      })
      .catch(() => {}) // 취소·서버 꺼짐 → 브라우저 값 사용
    return () => controller.abort()
  }, [user])

  // 로그인 + 서버에 저장된 값이 있으면 서버 값, 아니면 브라우저 값
  const serverValue = user && server?.userId === user.id ? server.value : null
  const minTradePrice = serverValue ?? local

  function setMinTradePrice(value: number) {
    setLocal(value)
    writeLocal(value)
    if (user) {
      setServer({ userId: user.id, value })
      fetch(apiUrl("/api/settings"), {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ minTradePrice: value }),
      }).catch(() => {}) // 실패해도 화면·브라우저에는 이미 반영됨 (다음 로그인 때 서버 값으로 돌아갈 수 있음)
    }
  }

  return { minTradePrice, setMinTradePrice }
}
