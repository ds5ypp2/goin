/* 알림(잠깐 떴다 사라지는 안내) 공용 보관함(Context) 정의 — 로그인·선호 보관함과 같은 구조
   - 브라우저 기본 alert() 대신 화면 아래에 MUI Snackbar 로 표시 (사용자 결정 2026-11-13)
   - 실제 표시: NotifyProvider.tsx / 꺼내 쓰기: hooks/useNotify.ts

   사용 예)  const notify = useNotify()
             notify("선호 코인을 저장하지 못했습니다.")             // 기본 = 오류 알림
             notify("제목을 바꿨어요.", "success")                  // 성공 알림 */

import { createContext } from "react"

export type NotifyKind = "error" | "success"
export type Notify = (message: string, kind?: NotifyKind) => void

export const NotifyContext = createContext<Notify | null>(null)
