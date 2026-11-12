// 묶은 HTML 의 특정 화면(.screen id)만 PNG 로 찍어서 확인
// 사용: node shot.mjs <html 파일> <출력 폴더> <id1,id2,...>
import { spawn } from "node:child_process"
import { writeFileSync, rmSync } from "node:fs"
import { join } from "node:path"
import { pathToFileURL } from "node:url"

const [file, out, ids] = process.argv.slice(2)
const EDGE = "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"
const PORT = 9334
const profile = join(process.env.TEMP, "goin-shot-profile-" + process.pid)
try { rmSync(profile, { recursive: true, force: true }) } catch {}
const edge = spawn(EDGE, ["--headless=new", `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`, "--disable-gpu", "about:blank"], { stdio: "ignore" })
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
let targets
for (let i = 0; i < 50; i++) {
  try {
    targets = await (await fetch(`http://127.0.0.1:${PORT}/json`)).json()
    if (targets.some((t) => t.type === "page")) break
  } catch {}
  await sleep(200)
}
const ws = new WebSocket(targets.find((t) => t.type === "page").webSocketDebuggerUrl)
await new Promise((r) => ws.addEventListener("open", r))
let seq = 0
const pending = new Map()
ws.addEventListener("message", (ev) => {
  const m = JSON.parse(ev.data)
  if (m.id && pending.has(m.id)) {
    pending.get(m.id)(m.result)
    pending.delete(m.id)
  }
})
const send = (method, params = {}) => new Promise((r) => { const id = ++seq; pending.set(id, r); ws.send(JSON.stringify({ id, method, params })) })
await send("Page.enable")
await send("Emulation.setDeviceMetricsOverride", { width: 1500, height: 1000, deviceScaleFactor: 1, mobile: false })
await send("Page.navigate", { url: pathToFileURL(file).href })
await sleep(1500)
for (const id of ids.split(",")) {
  const r = await send("Runtime.evaluate", { expression: `(() => { const b = document.getElementById(${JSON.stringify(id)}).getBoundingClientRect(); return { x: b.x + scrollX, y: b.y + scrollY, width: b.width, height: b.height } })()`, returnByValue: true })
  const clip = { ...r.result.value, scale: 1 }
  const shot = await send("Page.captureScreenshot", { format: "png", clip, captureBeyondViewport: true })
  writeFileSync(join(out, `${id}.png`), Buffer.from(shot.data, "base64"))
  console.log(id, Math.round(clip.width), "x", Math.round(clip.height))
}
ws.close()
edge.kill()
process.exit(0)
