/* 확인 창 (브라우저 기본 confirm() 대신) — 예: AI 대화 삭제
   - MUI Dialog 가 처리해 주는 것: 화면 가운데 띄우기, 뒤 배경 어둡게, Esc·배경 클릭으로 닫기,
     창이 열린 동안 키보드 포커스를 창 안에 가두기(접근성), 닫으면 원래 버튼으로 포커스 복귀
   - 창 테두리·배경색은 muiTheme.ts(MuiDialog), 안쪽 글자·버튼 모양은 ConfirmDialog.css

   사용 예)
     <ConfirmDialog open={open} title="대화 삭제" message="삭제할까요?" confirmLabel="삭제" danger
                    onConfirm={...} onClose={() => setOpen(false)} /> */

import { Dialog } from "@mui/material" // MUI
import "./ConfirmDialog.css"

type Props = {
  open: boolean
  title: string
  message: string
  confirmLabel?: string // 확인 버튼 글자 (기본 "확인")
  danger?: boolean // true 면 확인 버튼을 위험(빨강) 모양으로
  onConfirm: () => void
  onClose: () => void // 취소·Esc·배경 클릭
}

function ConfirmDialog({ open, title, message, confirmLabel = "확인", danger, onConfirm, onClose }: Props) {
  return (
    <Dialog open={open} onClose={onClose} aria-labelledby="confirm-title" aria-describedby="confirm-message">
      <div className="confirm">
        <h2 id="confirm-title" className="title-sm">
          {title}
        </h2>
        <p id="confirm-message" className="confirm-message">
          {message}
        </p>
        <div className="confirm-actions">
          {/* autoFocus: 창이 열리면 "취소"에 먼저 포커스 → Enter 를 잘못 눌러도 삭제되지 않음 */}
          <button type="button" className="btn is-secondary is-small" onClick={onClose} autoFocus>
            취소
          </button>
          <button type="button" className={`btn is-small ${danger ? "is-danger" : "is-primary"}`} onClick={onConfirm}>
            {confirmLabel}
          </button>
        </div>
      </div>
    </Dialog>
  )
}

export default ConfirmDialog
