/* 서버 API 요청 도우미 — fetch + JSON 변환 + 오류 메시지 꺼내기를 한 번에
   - 성공: 응답 JSON 을 돌려줌 (204 = 내용 없음 → undefined)
   - 실패: 서버가 보낸 { message } 를 담은 ApiError 를 던짐 → 화면에서 err.message 로 안내
     err.status 로 상황 구분 가능 (예: 404 없는 대화, 429 오늘 횟수 초과)

   사용 예)
     const list = await api<Conversation[]>("/api/ai/conversations")
     await api("/api/ai/conversations/3", { method: "PATCH", body: { title: "새 제목" } }) */

/* 서버 주소 만들기 — 배포 폴더(기준 주소)를 앞에 붙임 (2026-11-13, KANU 와 같은 배포 방식)
   - 개발 중: 기준 주소 "/" → apiUrl("/api/coins") = "/api/coins" (지금까지와 같음, Vite proxy 가 서버로 전달)
   - 배포 빌드(npm run build = vite build --base=/goin/): 기준 주소 "/goin/" → "/goin/api/coins"
     → 웹 서버의 .htaccess 가 /goin/api/... 를 proxy.php 로, proxy.php 가 NAS 의 Express 서버로 전달
   - import.meta.env.BASE_URL = Vite 가 빌드할 때 --base 값으로 채워 주는 글자
   ⚠️ 서버 요청은 항상 api() 또는 apiUrl() 을 거칠 것 ("/api/..." 를 fetch 에 바로 쓰면 배포 후 웹 서버 맨 위로 가서 404) */
export function apiUrl(path: string): string {
  // 앞의 "/" 하나를 떼고 붙임: "/goin/" + "api/coins" (그대로 붙이면 "/goin//api/coins")
  return import.meta.env.BASE_URL + path.replace(/^\//, "")
}

export class ApiError extends Error {
  status: number
  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

type Options = { method?: string; body?: unknown; signal?: AbortSignal }

export async function api<T = unknown>(url: string, options: Options = {}): Promise<T> {
  const hasBody = options.body !== undefined
  const res = await fetch(apiUrl(url), {
    method: options.method ?? "GET",
    headers: hasBody ? { "Content-Type": "application/json" } : undefined,
    body: hasBody ? JSON.stringify(options.body) : undefined,
    signal: options.signal,
  })
  if (!res.ok) {
    const data = await res.json().catch(() => null) // 오류 응답이 JSON 이 아닐 수도 있음
    throw new ApiError(res.status, data?.message ?? "요청을 처리하지 못했습니다. 서버가 켜져 있는지 확인해 주세요.")
  }
  if (res.status === 204) return undefined as T
  return (await res.json()) as T
}
