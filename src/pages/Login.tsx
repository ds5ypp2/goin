/* 로그인 / 회원가입 페이지 (/login)
   - 상단 바 포함 (레이아웃 안, 사용자 결정)
   - 탭으로 "로그인 / 회원가입" 구분 (설계 결정 3번). 탭만 MUI, 나머지는 CSS
   - 주소로 탭 지정 가능: /login?tab=signup → 회원가입 탭이 열림 (useSearchParams)
   - 실제 처리: useAuth() 의 login / signup → 서버 /api/auth/... (지금은 서버가 JSON 파일에 임시 저장)
   - 로그인 성공 후 돌아갈 곳: location.state.from (RequireAuth·상단 바·상세 ☆ 버튼이 넘겨줌), 없으면 메인
   - 회원가입 성공 → 로그인 탭으로 바꾸고 아이디를 미리 채워 둠 (자동 로그인은 하지 않음) */

import { useState, type FormEvent } from "react"
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from "react-router-dom"
import { Tab, Tabs } from "@mui/material" // MUI
import { useAuth } from "../hooks/useAuth"
import Icon from "../components/Icon"
import "./Login.css"

type TabValue = "login" | "signup"

// 입력 검사 규칙 (서버 auth.ts 에서도 같은 규칙으로 한 번 더 검사 — 화면 검사는 우회 가능하므로)
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PASSWORD_MIN = 8

function Login() {
  const { user } = useAuth()
  const [searchParams, setSearchParams] = useSearchParams()
  const tab: TabValue = searchParams.get("tab") === "signup" ? "signup" : "login"
  const location = useLocation()

  // 로그인 후 돌아갈 주소 (?market= 같은 쿼리도 포함)
  const fromLoc = location.state?.from
  const from: string = fromLoc ? `${fromLoc.pathname ?? "/"}${fromLoc.search ?? ""}` : "/"

  // 회원가입 직후 로그인 탭에 보여 줄 안내 + 미리 채울 아이디
  const [joined, setJoined] = useState<string | null>(null)

  function changeTab(next: TabValue) {
    // replace: 탭을 바꿀 때마다 뒤로가기 기록이 쌓이지 않게 / state 는 그대로 유지(돌아갈 주소)
    setSearchParams(next === "signup" ? { tab: "signup" } : {}, { replace: true, state: location.state })
  }

  // 이미 로그인한 사람이 /login 에 오면 돌아갈 곳으로 보냄
  if (user) return <Navigate to={from} replace />

  return (
    <div className="login-page">
      <div className="card login-card">
        {/* 제목은 탭이 대신 보여 주므로 화면 낭독기용으로만 */}
        <h1 className="sr-only">{tab === "login" ? "로그인" : "회원가입"}</h1>

        {/* MUI Tabs: 선택된 탭 표시·키보드 이동(←→)·화면 낭독기 지원을 MUI가 처리 */}
        <Tabs value={tab} onChange={(_e, v: TabValue) => changeTab(v)} variant="fullWidth" className="login-tabs">
          <Tab label="로그인" value="login" id="tab-login" aria-controls="panel-login" />
          <Tab label="회원가입" value="signup" id="tab-signup" aria-controls="panel-signup" />
        </Tabs>

        {tab === "login" ? (
          // key: 가입 직후 아이디가 바뀌면 폼을 새로 만들어 미리 채운 값이 들어가게 함
          <LoginForm key={joined ?? ""} from={from} initialEmail={joined ?? ""} joined={!!joined} />
        ) : (
          <SignupForm
            onDone={(email) => {
              setJoined(email)
              changeTab("login")
            }}
          />
        )}

        <p className="login-home">
          <Link to="/">메인으로</Link>
        </p>
      </div>
    </div>
  )
}

/* ---------- 로그인 폼 ---------- */

function LoginForm({ from, initialEmail, joined }: { from: string; initialEmail: string; joined: boolean }) {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState(initialEmail)
  const [password, setPassword] = useState("")
  const [message, setMessage] = useState<string | null>(null)
  const [sending, setSending] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault() // form 기본 동작(페이지 새로고침) 막기
    if (!EMAIL_PATTERN.test(email)) return setMessage("아이디(이메일) 형식을 확인해 주세요.")
    if (!password) return setMessage("비밀번호를 입력해 주세요.")

    setSending(true)
    try {
      await login(email, password)
      navigate(from, { replace: true }) // 로그인 성공 → 원래 보던 곳으로
    } catch (err) {
      setMessage((err as Error).message) // 서버가 준 안내 문구 (예: 아이디 또는 비밀번호가 올바르지 않습니다)
      setSending(false)
    }
  }

  return (
    <form id="panel-login" role="tabpanel" aria-labelledby="tab-login" className="login-form" onSubmit={handleSubmit} noValidate>
      {joined && !message && (
        <p className="note is-ok" role="status">
          <Icon name="check" />
          <span>
            <b>회원가입이 완료되었어요.</b> 방금 만든 아이디를 채워 두었으니 비밀번호만 입력해 주세요.
          </span>
        </p>
      )}

      <label className="login-field">
        아이디(이메일)
        <input
          type="email"
          autoComplete="email"
          className={initialEmail && email === initialEmail ? "is-filled" : undefined}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </label>
      <label className="login-field">
        비밀번호
        <input
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      </label>

      {message && (
        <p className="note is-error" role="alert">
          <Icon name="alert" />
          <span>{message}</span>
        </p>
      )}

      <button type="submit" className="btn is-primary is-full" disabled={sending}>
        {sending ? "로그인 중…" : "로그인"}
      </button>
    </form>
  )
}

/* ---------- 회원가입 폼 ---------- */

function SignupForm({ onDone }: { onDone: (email: string) => void }) {
  const { signup } = useAuth()
  const [email, setEmail] = useState("")
  const [nickname, setNickname] = useState("")
  const [password, setPassword] = useState("")
  const [passwordCheck, setPasswordCheck] = useState("")
  const [message, setMessage] = useState<string | null>(null)
  const [sending, setSending] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!EMAIL_PATTERN.test(email)) return setMessage("아이디(이메일) 형식을 확인해 주세요.")
    if (nickname.trim().length < 2 || nickname.trim().length > 20)
      return setMessage("닉네임은 2~20자로 입력해 주세요.")
    if (password.length < PASSWORD_MIN) return setMessage(`비밀번호는 ${PASSWORD_MIN}자 이상이어야 합니다.`)
    if (password !== passwordCheck) return setMessage("비밀번호 확인이 일치하지 않습니다.")

    setSending(true)
    try {
      await signup(email, nickname.trim(), password)
      onDone(email.trim().toLowerCase()) // 로그인 탭으로 + 아이디 미리 채우기
    } catch (err) {
      setMessage((err as Error).message) // 예: 이미 가입된 아이디(이메일)입니다
      setSending(false)
    }
  }

  return (
    <form id="panel-signup" role="tabpanel" aria-labelledby="tab-signup" className="login-form" onSubmit={handleSubmit} noValidate>
      <label className="login-field">
        아이디(이메일)
        <input type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
      </label>
      <label className="login-field">
        닉네임 <small>(2~20자)</small>
        <input type="text" autoComplete="nickname" value={nickname} onChange={(e) => setNickname(e.target.value)} />
      </label>
      <label className="login-field">
        비밀번호 <small>({PASSWORD_MIN}자 이상)</small>
        <input
          type="password"
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      </label>
      <label className="login-field">
        비밀번호 확인
        <input
          type="password"
          autoComplete="new-password"
          value={passwordCheck}
          onChange={(e) => setPasswordCheck(e.target.value)}
        />
      </label>

      {message && (
        <p className="note is-error" role="alert">
          <Icon name="alert" />
          <span>{message}</span>
        </p>
      )}

      <button type="submit" className="btn is-primary is-full" disabled={sending}>
        {sending ? "가입 중…" : "회원가입"}
      </button>
    </form>
  )
}

export default Login
