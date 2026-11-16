/* 코인 목록을 가져오는 "커스텀 훅"
   - 훅 = use 로 시작하는 함수. 컴포넌트 안에서 상태(useState)·효과(useEffect)를 묶어 재사용하는 방법
   - 코인 목록 페이지와 메인(상·하위 3개)에서 같이 사용 예정
   - 처음 한 번 가져오고, 이후 REFRESH_MS 마다 다시 가져옴(폴링) */

import { useEffect, useState } from "react"
import type { Coin } from "../types/coin"
import { apiUrl } from "../utils/api"

const REFRESH_MS = 5000

export function useCoins() {
  const [coins, setCoins] = useState<Coin[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    // 페이지를 떠나면 진행 중인 요청을 취소하기 위한 장치
    const controller = new AbortController()

    async function load() {
      try {
        const res = await fetch(apiUrl("/api/coins"), { signal: controller.signal })
        if (!res.ok) throw new Error()
        setCoins(await res.json())
        setError(null)
      } catch {
        if (controller.signal.aborted) return // 페이지를 떠나서 취소된 경우는 오류 아님
        setError("시세 정보를 불러오지 못했습니다. 서버가 켜져 있는지 확인해 주세요.")
      } finally {
        // 취소된 요청은 "불러오기 끝"이 아님 → 그대로 두어야 다음 요청이 올 때까지 로딩 화면 유지
        // (개발 모드 StrictMode 는 effect 를 두 번 실행하며 첫 요청을 취소함. 이걸 끝으로 치면
        //  시세가 오기 전에 "검색 결과 없음"이 잠깐 보였음)
        if (!controller.signal.aborted) setLoading(false)
      }
    }

    load()
    const timer = setInterval(load, REFRESH_MS)

    // 정리(clean-up) 함수: 컴포넌트가 화면에서 사라질 때 실행 → 타이머·요청 정리
    return () => {
      clearInterval(timer)
      controller.abort()
    }
  }, [])

  return { coins, loading, error }
}
