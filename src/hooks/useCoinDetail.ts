/* 코인 1개의 상세 정보를 가져오는 커스텀 훅 (useCoins 와 같은 구조)
   - market 이 바뀌면(다른 코인 상세로 이동) 처음부터 다시 가져옴
   - 404(없는 코인)는 notFound 로 따로 알려 줌 → 화면에서 "없는 코인" 안내

   [포인트] 결과를 저장할 때 "어느 market 의 결과인지"를 같이 저장함.
   다른 코인으로 이동하면 저장된 market 과 현재 market 이 달라지므로
   effect 안에서 상태를 비우지 않아도 "아직 불러오는 중"으로 계산됨 (React 권장 방식) */

import { useEffect, useState } from "react"
import type { CoinDetail } from "../types/coin"
import { apiUrl } from "../utils/api"

const REFRESH_MS = 5000

type Result = {
  market: string
  coin: CoinDetail | null
  notFound: boolean
  error: string | null
}

export function useCoinDetail(market: string) {
  const [result, setResult] = useState<Result | null>(null)

  useEffect(() => {
    const controller = new AbortController()

    async function load() {
      try {
        const res = await fetch(apiUrl(`/api/coins/${market}`), { signal: controller.signal })
        // 400(형식 오류)·404(없는 코인)는 다시 시도해도 같으므로 폴링 중단
        if (res.status === 400 || res.status === 404) {
          clearInterval(timer)
          setResult({ market, coin: null, notFound: true, error: null })
          return
        }
        if (!res.ok) throw new Error()
        setResult({ market, coin: await res.json(), notFound: false, error: null })
      } catch {
        if (controller.signal.aborted) return
        // 오류가 나도 직전에 받은 시세는 그대로 보여 줌
        setResult((prev) => ({
          market,
          coin: prev?.market === market ? prev.coin : null,
          notFound: false,
          error: "시세 정보를 불러오지 못했습니다. 서버가 켜져 있는지 확인해 주세요.",
        }))
      }
    }

    const timer = setInterval(load, REFRESH_MS)
    load()

    return () => {
      clearInterval(timer)
      controller.abort()
    }
  }, [market]) // 의존성 배열에 market → market 이 바뀔 때마다 효과를 다시 실행

  // 저장된 결과가 지금 market 의 것일 때만 사용
  const current = result?.market === market ? result : null

  return {
    coin: current?.coin ?? null,
    loading: current === null,
    error: current?.error ?? null,
    notFound: current?.notFound ?? false,
  }
}
