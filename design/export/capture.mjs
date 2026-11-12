// 디자인 단계용 캡처 도구 (2026-11-12). 프론트(5173)·서버(4000)를 켠 뒤:
//   node design/export/capture.mjs design/export   → 화면 56장을 HTML 3개로 다시 만듦
//   node design/export/shot.mjs <html> <폴더> <화면id,...>  → 특정 화면을 PNG 로 확인
// goin 화면 캡처: 화면 없는 Edge 를 CDP 로 조종 → 각 화면·상태의 DOM + CSS 를 떠서
// Figma(html_to_figma)용 자체 완결 HTML 3개(밝게 PC / 어둡게 PC / 모바일)로 묶는다.
// 회원 데이터 API 는 전부 가짜 응답(DB 접근 없음). 공개 시세 API(/api/coins...)만 실제 서버 사용.
import { spawn } from "node:child_process"
import { mkdirSync, writeFileSync, rmSync } from "node:fs"
import { join } from "node:path"

const OUT = process.argv[2]
const FRONT = "http://localhost:5173"
const API = "http://localhost:4000"
const EDGE = "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"
const PORT = 9333
const profile = join(process.env.TEMP, "goin-capture-profile")
mkdirSync(OUT, { recursive: true })

// ---------- 가짜 데이터 ----------
const USER = { id: 1, email: "demo@goin.dev", nickname: "테스트" }
const FAVS = ["KRW-BTC", "KRW-ETH", "KRW-XRP", "KRW-SOL", "KRW-DOGE", "KRW-ADA", "KRW-TRX", "KRW-AVAX"]
const CONVS = [
  { id: 3, market: "KRW-BTC", title: "비트코인에 대하여", createdAt: "2026-11-12 14:02:11", updatedAt: "2026-11-12 14:20:45" },
  { id: 2, market: null, title: "거래대금과 거래량은 어떻게 달라요?", createdAt: "2026-11-11 21:10:03", updatedAt: "2026-11-11 21:12:40" },
  { id: 1, market: "KRW-ETH", title: "이더리움에 대하여", createdAt: "2026-11-10 09:31:22", updatedAt: "2026-11-10 09:40:05" },
]
const MSGS = [
  { id: 11, role: "user", content: "비트코인에 대하여 오늘 움직임이 큰 편인가요?", createdAt: "2026-11-12 14:02:11" },
  {
    id: 12,
    role: "assistant",
    content:
      "오늘 비트코인은 전일 대비 소폭 움직이고 있어요. 고가와 저가의 차이(일중 변동폭)는 평소 수준이며, 24시간 거래대금도 꾸준한 편입니다.\n\n변동이 큰지 판단할 때는 등락률뿐 아니라 고가·저가 차이와 거래대금을 함께 보는 것이 도움이 돼요. 이 답변은 참고용이며 투자 권유가 아닙니다.",
    createdAt: "2026-11-12 14:02:13",
  },
  { id: 13, role: "user", content: "52주 최고가는 무슨 뜻이에요?", createdAt: "2026-11-12 14:20:40" },
  {
    id: 14,
    role: "assistant",
    content: "최근 1년(52주) 동안 거래된 가격 중 가장 높았던 가격이에요. 지금 가격이 1년 범위에서 어느 위치에 있는지 가늠할 때 참고합니다.",
    createdAt: "2026-11-12 14:20:45",
  },
]
const SUMMARY = {
  date: "2026-11-12",
  content:
    "오늘 원화 마켓은 거래대금 10억 원 이상 코인 중 하락 코인이 조금 더 많은 흐름입니다. 비트코인은 전일 대비 소폭 움직이고 있으며, 일부 중소형 코인에서 큰 폭의 등락이 나타났습니다. 이 요약은 시세 숫자를 정리한 것으로 투자 권유가 아닙니다.",
  createdAt: "2026-11-12 09:00:02",
}

const json = (body, status = 200) => ({ status, body })
const HOLD = "HOLD" // 응답을 안 줌 → "불러오는 중" 상태 유지

// 로그인 상태 기본 가짜 응답. 값: 객체(json) | HOLD | "PASS"(실제 서버) | 함수(async → json)
function loggedIn(extra = {}) {
  return {
    "GET /api/auth/me": json(USER),
    "GET /api/favorites": json(FAVS),
    "GET /api/settings": json({ minTradePrice: 1_000_000_000 }),
    "GET /api/ai/summary": json(SUMMARY),
    "GET /api/ai/conversations": json(CONVS),
    "GET /api/ai/usage": json({ used: 4, limit: 20 }),
    "GET /api/ai/conversations/3": json({ conversation: CONVS[0], messages: MSGS }),
    ...extra,
  }
}
const loggedOut = (extra = {}) => ({ "GET /api/auth/me": json(null), ...extra })

// 코인 시세를 실제로 가져와서 바꿔 주는 응답 (예: 거래대금을 낮춰 "조건에 맞는 코인 없음" 만들기)
const coinsModified = (fn) => async () => {
  const coins = await (await fetch(`${API}/api/coins`)).json()
  return json(coins.map(fn))
}

// 페이지 안에서 실행할 도우미 (React 입력창 값 채우기 / 클릭)
const FILL = `window.__fill = (el, val) => {
  const proto = el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype
  Object.getOwnPropertyDescriptor(proto, "value").set.call(el, val)
  el.dispatchEvent(new Event("input", { bubbles: true }))
}`
const trimRows = `document.querySelectorAll(".coin-row").forEach((r, i) => { if (i >= 12) r.remove() })`

// ---------- 화면·상태 목록 ----------
// wait: 준비됐는지 확인하는 JS 식 / act: 준비 후 실행할 JS (배열이면 차례로, 각 단계 뒤 대기식) / hover: 마우스 올릴 요소
const SHOTS = {
  home_out: { name: "메인 · 로그아웃 (자세히 + 전원 Tooltip)", url: "/", mocks: loggedOut(), wait: `!!document.querySelector(".movers-item")`, hover: ".header-power" },
  home_in: { name: "메인 · 로그인 (간단히 + 선호 6개/전체 보기 + AI 요약)", url: "/", mocks: loggedIn(), wait: `!!document.querySelector(".fav-item") && !!document.querySelector(".summary-text")` },
  home_empty: {
    name: "메인 · 로그인 · 빈 상태 (조건에 맞는 코인 없음 + 선호 0개 + 요약 불러오는 중)",
    url: "/",
    mocks: loggedIn({
      "GET /api/favorites": json([]),
      "GET /api/settings": json({ minTradePrice: 10_000_000_000 }),
      "GET /api/coins": coinsModified((c) => ({ ...c, tradePrice24h: Math.min(c.tradePrice24h, 5_000_000_000) })),
      "GET /api/ai/summary": HOLD,
    }),
    wait: `document.body.innerText.includes("아직 선호 코인이 없어요") && document.body.innerText.includes("조건에 맞는 코인이 없어요")`,
  },
  coin_out: { name: "코인 목록 · 로그아웃", url: "/coin", mocks: loggedOut(), wait: `!!document.querySelector(".coin-row")`, act: trimRows },
  coin_in: { name: "코인 목록 · 로그인 (☆/★ + 선호만 보기 체크)", url: "/coin", mocks: loggedIn(), wait: `document.querySelectorAll(".coin-star.is-on").length > 0`, act: trimRows },
  coin_fav: { name: "코인 목록 · 선호만 보기 켜짐 (/coin?fav=1)", url: "/coin?fav=1", mocks: loggedIn(), wait: `document.querySelectorAll(".coin-row").length === 8`, act: trimRows },
  coin_search: {
    name: "코인 목록 · 검색 결과 없음",
    url: "/coin",
    mocks: loggedOut(),
    wait: `!!document.querySelector(".coin-row")`,
    act: [[`__fill(document.querySelector(".coin-search input"), "없는코인")`, `document.body.innerText.includes("코인이 없어요")`]],
  },
  coin_loading: { name: "코인 목록 · 불러오는 중", url: "/coin", mocks: loggedOut({ "GET /api/coins": HOLD }), wait: `!!document.querySelector(".coin-sk-row")` },
  coin_error: {
    name: "코인 목록 · 오류",
    url: "/coin",
    mocks: loggedOut({ "GET /api/coins": json({ message: "시세 정보를 가져오지 못했습니다." }, 502) }),
    wait: `!!document.querySelector(".state-icon.is-error")`,
  },
  detail: { name: "코인 상세 · 비트코인 (로그인, ★ 켜짐)", url: "/coin/KRW-BTC", mocks: loggedIn(), wait: `!!document.querySelector(".detail-price") && !!document.querySelector(".detail-fav.is-on")` },
  detail_404: { name: "코인 상세 · 없는 코인", url: "/coin/KRW-NOPE", mocks: loggedOut(), wait: `document.body.innerText.includes("존재하지 않는 코인이에요")` },
  login_joined: {
    name: "로그인 · 회원가입 완료 안내 (아이디 미리 채움)",
    url: "/login?tab=signup",
    mocks: loggedOut({ "POST /api/auth/signup": json({ id: 9, email: "new@goin.dev", nickname: "새회원" }, 201) }),
    wait: `!!document.querySelector("#panel-signup")`,
    act: [
      [
        `{ const f = document.querySelectorAll("#panel-signup input"); __fill(f[0], "new@goin.dev"); __fill(f[1], "새회원"); __fill(f[2], "12345678"); __fill(f[3], "12345678") }`,
        `document.querySelector("#panel-signup input").value === "new@goin.dev"`,
      ],
      [`document.querySelector("form .btn.is-primary").click()`, `!!document.querySelector(".note.is-ok")`],
    ],
  },
  signup_error: {
    name: "회원가입 · 입력 오류",
    url: "/login?tab=signup",
    mocks: loggedOut(),
    wait: `!!document.querySelector("#panel-signup")`,
    act: [
      [`{ const f = document.querySelectorAll("#panel-signup input"); __fill(f[0], "new@goin.dev"); __fill(f[1], "새회원"); __fill(f[2], "1234") }`, `document.querySelectorAll("#panel-signup input")[2].value === "1234"`],
      [`document.querySelector("form .btn.is-primary").click()`, `!!document.querySelector(".note.is-error")`],
    ],
  },
  ai_new: { name: "AI 상담 · 새 일반 대화 (/ai)", url: "/ai", mocks: loggedIn(), wait: `!!document.querySelector(".ai-conv-item") && !!document.querySelector(".chat-intro")` },
  ai_choice: { name: "AI 상담 · 코인 대화 선택 (새 대화 / 이어가기)", url: "/ai?market=KRW-BTC", mocks: loggedIn(), wait: `!!document.querySelector(".chat-choice")` },
  ai_coin_new: {
    name: "AI 상담 · 코인 새 대화 (입력창에 '○○에 대하여')",
    url: "/ai?market=KRW-SOL",
    mocks: loggedIn(),
    wait: `!!document.querySelector(".ai-conv-item") && (document.querySelector(".chat-input textarea")?.value || "").length > 0`,
  },
  ai_pending: {
    name: "AI 상담 · 저장된 대화 + 답변 작성 중",
    url: "/ai/3",
    mocks: loggedIn({ "POST /api/ai/conversations/3/messages": HOLD }),
    wait: `document.querySelectorAll(".chat-msg").length === 4 && !!document.querySelector(".ai-conv-item")`,
    act: [
      [`__fill(document.querySelector(".chat-input textarea"), "그럼 지금 가격은 1년 범위에서 어디쯤이에요?")`, `!document.querySelector(".chat-send").disabled`],
      [`document.querySelector(".chat-send").click()`, `!!document.querySelector(".is-pending")`],
    ],
  },
  ai_quota: {
    name: "AI 상담 · 하루 횟수 초과 + 제목 변경 중",
    url: "/ai/3",
    mocks: loggedIn({ "GET /api/ai/usage": json({ used: 20, limit: 20 }) }),
    wait: `!!document.querySelector(".ai-usage.is-full") && document.querySelectorAll(".chat-msg").length === 4`,
    act: [[`[...document.querySelectorAll(".chat-actions button")][0].click()`, `!!document.querySelector(".chat-title-form")`]],
  },
  ai_delete: {
    name: "AI 상담 · 삭제 확인 창 (MUI Dialog)",
    url: "/ai/3",
    mocks: loggedIn(),
    wait: `document.querySelectorAll(".chat-msg").length === 4 && !!document.querySelector(".ai-conv-item")`,
    act: [[`document.querySelector(".chat-actions .is-danger-text").click()`, `!!document.querySelector(".MuiDialog-paper")`]],
  },
  notfound: { name: "404 오류 화면", url: "/abc", mocks: loggedOut(), wait: `!!document.querySelector(".notfound")` },
}

const DESKTOP = ["home_out", "home_in", "home_empty", "coin_out", "coin_in", "coin_fav", "coin_search", "coin_loading", "coin_error", "detail", "detail_404", "login_joined", "signup_error", "ai_new", "ai_choice", "ai_coin_new", "ai_pending", "ai_quota", "ai_delete", "notfound"]
const MOBILE = ["home_out", "home_in", "coin_in", "detail", "login_joined", "ai_choice", "ai_pending", "notfound"]

const DOCS = [
  { file: "goin-desktop-light.html", title: "goin 화면 — PC 밝게", width: 1280, height: 900, items: DESKTOP.map((k) => [k, "light"]) },
  { file: "goin-desktop-dark.html", title: "goin 화면 — PC 어둡게", width: 1280, height: 900, items: DESKTOP.map((k) => [k, "dark"]) },
  { file: "goin-mobile.html", title: "goin 화면 — 모바일 390px (밝게·어둡게)", width: 390, height: 844, items: [...MOBILE.map((k) => [k, "light"]), ...MOBILE.map((k) => [k, "dark"])] },
]

// ---------- CDP ----------
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
try { rmSync(profile, { recursive: true, force: true }) } catch {}
const edge = spawn(EDGE, ["--headless=new", `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`, "--no-first-run", "--disable-gpu", "about:blank"], { stdio: "ignore" })

let targets
for (let i = 0; i < 50; i++) {
  try {
    targets = await (await fetch(`http://127.0.0.1:${PORT}/json`)).json()
    if (targets.some((t) => t.type === "page")) break
  } catch {}
  await sleep(200)
}
const page = targets.find((t) => t.type === "page")
const ws = new WebSocket(page.webSocketDebuggerUrl)
await new Promise((r) => ws.addEventListener("open", r))
let seq = 0
const pending = new Map()
const listeners = []
ws.addEventListener("message", (ev) => {
  const msg = JSON.parse(ev.data)
  if (msg.id && pending.has(msg.id)) {
    const { resolve, reject } = pending.get(msg.id)
    pending.delete(msg.id)
    if (msg.error) reject(new Error(JSON.stringify(msg.error)))
    else resolve(msg.result)
  } else if (msg.method) listeners.forEach((l) => l(msg))
})
const send = (method, params = {}) =>
  new Promise((resolve, reject) => {
    const id = ++seq
    pending.set(id, { resolve, reject })
    ws.send(JSON.stringify({ id, method, params }))
  })
const evaluate = async (expression) => {
  const r = await send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true })
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text)
  return r.result.value
}
const waitFor = async (expr, label, ms = 15000) => {
  const end = Date.now() + ms
  while (Date.now() < end) {
    try {
      if (await evaluate(`(() => { try { return !!(${expr}) } catch { return false } })()`)) return
    } catch {}
    await sleep(150)
  }
  throw new Error(`대기 시간 초과: ${label} :: ${expr}`)
}

// API 가로채기
let currentMocks = {}
await send("Fetch.enable", { patterns: [{ urlPattern: "*/api/*", requestStage: "Request" }] })
listeners.push(async (msg) => {
  if (msg.method !== "Fetch.requestPaused") return
  const { requestId, request } = msg.params
  const path = new URL(request.url).pathname
  const key = `${request.method} ${path}`
  let mock = currentMocks[key]
  try {
    if (mock === undefined || mock === "PASS") return void (await send("Fetch.continueRequest", { requestId }))
    if (mock === HOLD) return
    if (typeof mock === "function") mock = await mock()
    await send("Fetch.fulfillRequest", {
      requestId,
      responseCode: mock.status,
      responseHeaders: [{ name: "Content-Type", value: "application/json; charset=utf-8" }],
      body: Buffer.from(JSON.stringify(mock.body)).toString("base64"),
    })
  } catch {
    /* 페이지 이동으로 요청이 이미 취소된 경우 */
  }
})

await send("Page.enable")
await send("Runtime.enable")
await send("Page.navigate", { url: `${FRONT}/__start` })
await sleep(1500)

const CAPTURE = `(() => {
  // 스크롤 위치는 HTML 에 남지 않음 → 스크롤된 만큼 첫 자식을 위로 당겨 같은 장면으로
  document.querySelectorAll("body *").forEach((el) => {
    if (el.scrollTop > 0 && el.firstElementChild) {
      const mt = parseFloat(getComputedStyle(el.firstElementChild).marginTop) || 0
      el.firstElementChild.style.marginTop = (mt - el.scrollTop) + "px"
    }
  })
  document.querySelectorAll("input").forEach((i) => {
    if (i.type === "checkbox") i.checked ? i.setAttribute("checked", "") : i.removeAttribute("checked")
    else i.setAttribute("value", i.value)
  })
  document.querySelectorAll("textarea").forEach((t) => (t.textContent = t.value))
  document.querySelectorAll("select").forEach((s) => [...s.options].forEach((o) => (o.selected ? o.setAttribute("selected", "") : o.removeAttribute("selected"))))
  const rules = []
  for (const sh of document.styleSheets) { try { for (const r of sh.cssRules) rules.push(r.cssText) } catch {} }
  const body = document.body.cloneNode(true)
  body.querySelectorAll("script").forEach((s) => s.remove())
  return { rules, html: body.innerHTML }
})()`

async function shoot(key, theme, width, height) {
  const s = SHOTS[key]
  currentMocks = s.mocks
  await send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: width < 500 })
  await evaluate(`localStorage.setItem("goin.theme", "${theme}"); localStorage.setItem("goin.minTradePrice", "1000000000"); true`)
  await send("Page.navigate", { url: FRONT + s.url })
  await sleep(400)
  await waitFor(s.wait, s.name)
  await evaluate(FILL)
  if (s.act) {
    const steps = Array.isArray(s.act) ? s.act : [[s.act, "true"]]
    for (const [code, after] of steps) {
      await evaluate(`(() => { ${code} ; return true })()`)
      await waitFor(after, `${s.name} 단계`)
      await sleep(250)
    }
  }
  if (s.hover) {
    const box = await evaluate(`(() => { const r = document.querySelector(${JSON.stringify(s.hover)}).getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 } })()`)
    await send("Input.dispatchMouseEvent", { type: "mouseMoved", x: box.x, y: box.y })
    await waitFor(`!!document.querySelector(".MuiTooltip-tooltip")`, "Tooltip")
  }
  await sleep(500)
  // 포커스 표시 없애기 (자동 포커스된 입력창 등) — 제목 변경 입력창은 그대로 둠
  if (!s.keepFocus) await evaluate(`document.activeElement?.blur?.(); true`)
  await sleep(150)
  const cap = await evaluate(CAPTURE)
  console.log(`✓ ${theme} ${width}px ${s.name}`)
  return cap
}

// ---------- CSS 변환: 화면 여러 장을 한 문서에 담기 ----------
// :root → .screen (변수를 화면 상자마다), 다크 → .screen.theme-dark, body → .screen
// @media (폭) → @container (화면 상자 폭 기준), 100vh → 화면 높이 변수
function transformRule(css) {
  return css
    .replace(/:root\[data-theme="dark"\]/g, ".screen.theme-dark")
    .replace(/:root/g, ".screen")
    .replace(/(^|[\s,}])(html|body)(?=\s*[,{])/g, "$1.screen")
    .replace(/@media\s*(\((?:max|min)-width[^{]*)\{/g, "@container $1{")
    .replace(/(\d+(?:\.\d+)?)vh/g, (_m, n) => `calc(var(--screen-h) * ${Number(n) / 100})`)
}

const esc = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;")

for (const doc of DOCS) {
  const seen = new Set()
  const rules = []
  const screens = []
  for (const [key, theme] of doc.items) {
    const cap = await shoot(key, theme, doc.width, doc.height)
    for (const r of cap.rules) {
      if (seen.has(r)) continue
      seen.add(r)
      rules.push(r)
    }
    const label = `${SHOTS[key].name} — ${theme === "dark" ? "어둡게" : "밝게"} · ${doc.width}px`
    screens.push(
      `<section class="screen theme-${theme}" id="${key}-${theme}-${doc.width}" aria-label="${esc(label)}" data-name="${esc(label)}">${cap.html}</section>`,
    )
  }
  const html = `<!doctype html>
<html lang="ko"><head><meta charset="utf-8"><title>${esc(doc.title)}</title>
<style>
${rules.map(transformRule).join("\n")}
/* --- 캡처용 틀 --- */
html, body { margin: 0; padding: 0; background: #e5e7eb; }
.screen-board { display: flex; flex-direction: column; gap: 80px; padding: 80px; align-items: flex-start; }
.screen { width: ${doc.width}px; --screen-h: ${doc.height}px; min-height: ${doc.height}px; container-type: inline-size; position: relative; overflow: hidden; transform: translateZ(0); }
</style></head>
<body><div class="screen-board">
${screens.join("\n")}
</div></body></html>`
  writeFileSync(join(OUT, doc.file), html)
  console.log(`→ ${doc.file} (${(html.length / 1024).toFixed(0)} KB, 화면 ${screens.length}개)`)
}

ws.close()
edge.kill()
process.exit(0)
