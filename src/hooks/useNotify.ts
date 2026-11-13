/* 알림 띄우기 꺼내 쓰기
   사용: const notify = useNotify();  notify("저장하지 못했습니다.")
   - NotifyProvider 안쪽(= 앱 전체)에서만 사용 가능 */

import { useContext } from "react"
import { NotifyContext } from "../contexts/notifyContext"

export function useNotify() {
  const notify = useContext(NotifyContext)
  if (!notify) throw new Error("useNotify 는 <NotifyProvider> 안에서만 사용할 수 있습니다.")
  return notify
}
