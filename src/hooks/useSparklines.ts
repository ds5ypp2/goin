/* 여러 코인의 "최근 24시간 시세 흐름"을 가져오는 커스텀 훅 (메인 상·하위 카드의 작은 그래프용)
   - GET /api/coins/sparklines?markets=KRW-BTC,KRW-ETH → { "KRW-BTC": [가격 24개], ... }
   - 코인 목록이 바뀔 때(상·하위 순위 변동) 다시 가져오고, 그 외에는 1분마다 갱신
     (1시간 단위 그래프라 5초마다 가져올 필요 없음. 서버도 1분 캐시)
   - useCoinDetail 과 같은 방식: 결과에 "어느 코인 목록의 결과인지(key)"를 같이 저장
     → 목록이 바뀌면 effect 안에서 상태를 비우지 않아도 "아직 없음"으로 계산됨

   사용 예)  const sparklines = useSparklines(["KRW-BTC", "KRW-ETH"])
             sparklines["KRW-BTC"]  → [가격 24개] 또는 undefined(아직 없음·실패) */

import { useEffect, useState } from "react"
import type { Sparklines } from "../types/coin"
import { api } from "../utils/api"

const REFRESH_MS = 60 * 1000

export function useSparklines(markets: string[]): Sparklines {
  // 순서만 바뀐 같은 목록은 같은 key → 다시 요청하지 않음 (sort 전에 복사)
  const key = [...markets].sort().join(",")
  const [result, setResult] = useState<{ key: string; data: Sparklines } | null>(null)

  useEffect(() => {
    if (!key) return // 코인이 없으면(불러오는 중·조건에 맞는 코인 없음) 요청 안 함
    const controller = new AbortController()

    function load() {
      api<Sparklines>(`/api/coins/sparklines?markets=${key}`, { signal: controller.signal })
        .then((data) => setResult({ key, data }))
        .catch(() => {
          // 그래프는 보조 정보 → 실패해도 안내 없이 빈칸으로 둠 (다음 갱신 때 다시 시도)
        })
    }

    load()
    const timer = setInterval(load, REFRESH_MS)
    return () => {
      clearInterval(timer)
      controller.abort()
    }
  }, [key])

  return result?.key === key ? result.data : {}
}
