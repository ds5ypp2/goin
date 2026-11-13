/* 알림 보관함에 값 채우기 + 화면 아래 알림 표시 (main.tsx 에서 앱 전체를 감쌈)
   - MUI Snackbar: 화면 아래 가운데에 잠깐 떴다가 4초 뒤 자동으로 사라짐 (✕ 로 바로 닫기 가능)
   - 알림이 연달아 오면 마지막 것만 보여 줌 (key 가 바뀌면 새 알림으로 다시 나타남)
   - 모양(색·모서리·글자)은 src/styles/muiTheme.ts 의 MuiSnackbarContent (값은 tokens.css 변수)
     오류 = 왼쪽 빨간 아이콘(ErrorOutlineRounded), 성공 = 청록 아이콘(CheckCircleOutlineRounded) (아이콘 색은 NotifyProvider.css) */

import { useCallback, useState, type ReactNode } from "react"
import { IconButton, Snackbar } from "@mui/material" // MUI
import CloseIcon from "@mui/icons-material/Close" // MUI
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutlineRounded" // MUI
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutlineRounded" // MUI
import { NotifyContext, type NotifyKind } from "./notifyContext"
import "./NotifyProvider.css"

type Shown = { id: number; message: string; kind: NotifyKind }

function NotifyProvider({ children }: { children: ReactNode }) {
  const [shown, setShown] = useState<Shown | null>(null)
  const [open, setOpen] = useState(false)

  // useCallback: 이 함수를 매번 새로 만들지 않음 → 이 함수를 쓰는 컴포넌트가 쓸데없이 다시 그려지지 않게
  const notify = useCallback((message: string, kind: NotifyKind = "error") => {
    setShown({ id: Date.now(), message, kind })
    setOpen(true)
  }, [])

  function close(_e?: unknown, reason?: string) {
    if (reason === "clickaway") return // 화면 다른 곳을 클릭했다고 바로 닫히지는 않게
    setOpen(false)
  }

  return (
    <NotifyContext.Provider value={notify}>
      {children}
      <Snackbar
        key={shown?.id}
        open={open}
        autoHideDuration={4000}
        onClose={close}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
        message={
          <span className={`notify-message is-${shown?.kind ?? "error"}`}>
            {shown?.kind === "success" ? <CheckCircleOutlineIcon fontSize="small" /> : <ErrorOutlineIcon fontSize="small" />}
            {shown?.message}
          </span>
        }
        action={
          <IconButton size="small" aria-label="알림 닫기" color="inherit" onClick={() => close()}>
            <CloseIcon fontSize="small" />
          </IconButton>
        }
        // 화면 낭독기가 알림 내용을 바로 읽도록 (오류는 즉시, 성공은 순서대로)
        slotProps={{ content: { role: shown?.kind === "success" ? "status" : "alert" } }}
      />
    </NotifyContext.Provider>
  )
}

export default NotifyProvider
