/* 로그인 관련 API (회원가입 / 로그인 / 로그아웃 / 내 정보)
   - 저장은 store/users.ts 에 맡김 → 저장소가 JSON 파일이든 MySQL 이든 이 파일은 그대로
   - 로그인 상태 유지 = 세션(express-session)
       로그인 성공 → 서버가 req.session.userId 에 회원 번호를 기억
                  → 브라우저에는 "goin.sid" 쿠키(세션 번호표)만 저장됨
       다음 요청부터 브라우저가 쿠키를 자동으로 보내면 서버가 누구인지 알아봄

   [API]
     POST /api/auth/signup  { email, nickname, password }  → 201 회원 정보 / 400 형식 오류 / 409 이미 가입된 아이디
     POST /api/auth/login   { email, password }            → 200 회원 정보 / 400 / 401 아이디·비밀번호 틀림
     POST /api/auth/logout                                 → 204
     GET  /api/auth/me                                     → 200 회원 정보 또는 null(비로그인) */

import { Router, type RequestHandler } from "express"
import bcrypt from "bcryptjs"
import { createUser, findUserByEmail, findUserById, toPublicUser } from "./store/users.ts"

// 세션에 무엇을 저장하는지 TypeScript 에 알려 줌 (타입 정보만, 실행에는 영향 없음)
declare module "express-session" {
  interface SessionData {
    userId: number
  }
}

// 입력 검사 규칙 — 화면(Login.tsx)과 같은 규칙. 화면 검사는 우회할 수 있으므로 서버에서 다시 검사
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PASSWORD_MIN = 8
const BCRYPT_ROUNDS = 10 // 암호화 강도 (높을수록 안전하지만 느림)

/* 로그인 필수 검사 (미들웨어 = 라우트 함수 "앞"에서 먼저 실행되는 함수)
   - 로그인했으면 next() → 다음 함수(실제 처리)로 넘어감
   - 안 했으면 401 응답하고 끝 (프론트의 RequireAuth 와 같은 역할을 서버에서)
   사용: router.use(requireLogin) 또는 router.get("/", requireLogin, (req, res) => ...) */
export const requireLogin: RequestHandler = (req, res, next) => {
  if (!req.session.userId) {
    res.status(401).json({ message: "로그인이 필요합니다." })
    return
  }
  next()
}

export const authRouter = Router()

authRouter.post("/signup", async (req, res) => {
  const email = String(req.body?.email ?? "").trim().toLowerCase()
  const nickname = String(req.body?.nickname ?? "").trim()
  const password = String(req.body?.password ?? "")

  if (!EMAIL_PATTERN.test(email)) {
    res.status(400).json({ message: "아이디(이메일) 형식을 확인해 주세요." })
    return
  }
  if (nickname.length < 2 || nickname.length > 20) {
    res.status(400).json({ message: "닉네임은 2~20자로 입력해 주세요." })
    return
  }
  if (password.length < PASSWORD_MIN) {
    res.status(400).json({ message: `비밀번호는 ${PASSWORD_MIN}자 이상이어야 합니다.` })
    return
  }

  // 비밀번호는 그대로 저장하지 않고 "해시"(되돌릴 수 없는 암호화 값)로 저장
  const password_hash = await bcrypt.hash(password, BCRYPT_ROUNDS)
  const user = await createUser({ email, nickname, password_hash })
  if (!user) {
    res.status(409).json({ message: "이미 가입된 아이디(이메일)입니다." })
    return
  }
  res.status(201).json(toPublicUser(user))
})

authRouter.post("/login", async (req, res) => {
  const email = String(req.body?.email ?? "").trim().toLowerCase()
  const password = String(req.body?.password ?? "")

  if (!email || !password) {
    res.status(400).json({ message: "아이디(이메일)와 비밀번호를 입력해 주세요." })
    return
  }

  const user = await findUserByEmail(email)
  // 아이디가 없는지 / 비밀번호가 틀렸는지 구분해서 알려 주지 않음 (가입 여부를 캐내는 것 방지)
  if (!user || !(await bcrypt.compare(password, user.password_hash))) {
    res.status(401).json({ message: "아이디 또는 비밀번호가 올바르지 않습니다." })
    return
  }

  // 로그인 직전에 세션 번호를 새로 발급 (예전 번호를 훔친 사람이 그대로 쓰는 것 방지)
  req.session.regenerate((err) => {
    if (err) {
      res.status(500).json({ message: "로그인 처리 중 문제가 생겼습니다." })
      return
    }
    req.session.userId = user.id
    res.json(toPublicUser(user))
  })
})

authRouter.post("/logout", (req, res) => {
  req.session.destroy(() => {
    res.clearCookie("goin.sid")
    res.status(204).end()
  })
})

authRouter.get("/me", async (req, res) => {
  const id = req.session.userId
  const user = id ? await findUserById(id) : undefined
  res.json(user ? toPublicUser(user) : null)
})
