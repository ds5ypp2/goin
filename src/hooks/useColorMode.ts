/* 화면 모드(밝게 / 어둡게) 전환 훅 — 상단 바의 달/해 아이콘(Header.tsx)에서 사용
   - 실제 색 바꾸기는 CSS 가 함: <html data-theme="dark"> 이면 tokens.css 의 다크 값이 적용됨
     → 이 훅은 "html 태그의 data-theme 값을 바꾸고, 선택을 브라우저에 저장"만 담당
   - 처음 값은 index.html 의 작은 스크립트가 이미 정해 둠 (저장된 선택 → 없으면 컴퓨터 설정)
     → 여기서는 그 값을 읽기만 하면 됨 (화면이 그려진 뒤에 바꾸면 흰 화면이 번쩍이므로)
   - 저장: localStorage "goin.theme" = "light" | "dark" (같은 브라우저에서만 유지, 로그인과 무관)

   사용 예)  const { mode, toggle } = useColorMode() */

import { useState } from "react"

export type ColorMode = "light" | "dark"
const STORAGE_KEY = "goin.theme" // index.html 스크립트와 같은 이름

function readMode(): ColorMode {
  return document.documentElement.dataset.theme === "dark" ? "dark" : "light"
}

export function useColorMode() {
  const [mode, setMode] = useState<ColorMode>(readMode)

  // 버튼을 눌렀을 때: html 속성 바꾸기(→ CSS 변수가 바뀌어 화면 전체 색 변경) + 저장 + 상태 갱신(→ 아이콘 변경)
  function toggle() {
    const next: ColorMode = mode === "dark" ? "light" : "dark"
    document.documentElement.dataset.theme = next
    try {
      localStorage.setItem(STORAGE_KEY, next)
    } catch {
      // 저장이 막힌 브라우저(사생활 보호 모드 등)에서도 전환 자체는 동작
    }
    setMode(next)
  }

  return { mode, toggle }
}
