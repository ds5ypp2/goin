/* 코인 상세의 큰 시세 차트 데이터 — GET /api/coins/:market/candles?range=1d|1w|1m
   - 코인이나 기간이 바뀌면 다시 가져오고, 그 외에는 1분마다 갱신
   - useCoinDetail 과 같은 방식: 결과에 "어느 코인·기간의 결과인지(key)"를 같이 저장
     → 기간 버튼을 누르면 effect 안에서 상태를 비우지 않아도 "불러오는 중"으로 계산됨

   사용 예)  const { points, loading, error } = useCandles("KRW-BTC", "1w") */

import { useEffect, useState } from "react"
import type { ChartRange, SparkPoint } from "../types/coin"
import { api } from "../utils/api"

const REFRESH_MS = 60 * 1000

type Result = { key: string; points: SparkPoint[] | null; error: string | null }

export function useCandles(market: string, range: ChartRange) {
  const key = `${market}:${range}`
  const [result, setResult] = useState<Result | null>(null)

  useEffect(() => {
    const controller = new AbortController()

    function load() {
      api<SparkPoint[]>(`/api/coins/${market}/candles?range=${range}`, { signal: controller.signal })
        .then((points) => setResult({ key, points, error: null }))
        .catch((err) => {
          if (controller.signal.aborted) return
          // 실패해도 직전에 받은 같은 기간의 그래프는 그대로 둠
          setResult((prev) => ({ key, points: prev?.key === key ? prev.points : null, error: (err as Error).message }))
        })
    }

    load()
    const timer = setInterval(load, REFRESH_MS)
    return () => {
      clearInterval(timer)
      controller.abort()
    }
  }, [key, market, range])

  const current = result?.key === key ? result : null
  return {
    points: current?.points ?? null,
    loading: current === null,
    error: current?.points ? null : (current?.error ?? null), // 보여 줄 그래프가 있으면 오류 안내는 숨김
  }
}
