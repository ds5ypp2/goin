/* 로그인한 회원 "나"의 데이터 API — 선호 코인, 설정
   - 모두 로그인 필수 (requireLogin): 비로그인 → 401
   - 누구의 데이터인지는 요청 내용이 아니라 **세션(req.session.userId)** 으로 정함
     → 남의 회원번호를 넣어 보내도 남의 데이터를 볼 수 없음
   - 저장은 store/favorites.ts, store/settings.ts 에 맡김 (지금은 임시 JSON, 나중에 MySQL)

   [API]
     GET    /api/favorites           → ["KRW-BTC", ...] (추가한 순서)
     PUT    /api/favorites/:market   → 추가 후 전체 목록  (이미 있어도 그대로 성공)
     DELETE /api/favorites/:market   → 삭제 후 전체 목록  (없어도 그대로 성공)
     GET    /api/settings            → { minTradePrice: number | null }
     PUT    /api/settings  { minTradePrice } → 저장 후 { minTradePrice } */

import { Router } from "express"
import { requireLogin } from "./auth.ts"
import { isKrwMarket } from "./upbit.ts"
import { addFavorite, listFavorites, removeFavorite } from "./store/favorites.ts"
import { getSettings, saveSettings } from "./store/settings.ts"

// 최소 거래대금으로 허용하는 값 (화면 선택지와 같음: 전체 / 1억 / 10억 / 100억)
const MIN_TRADE_OPTIONS = [0, 100_000_000, 1_000_000_000, 10_000_000_000]

/* ---------- 선호 코인 ---------- */

export const favoritesRouter = Router()
favoritesRouter.use(requireLogin) // 이 라우터의 모든 주소에 로그인 검사 적용

favoritesRouter.get("/", async (req, res) => {
  res.json(await listFavorites(req.session.userId!)) // "!" = requireLogin 을 통과했으니 값이 반드시 있음
})

favoritesRouter.put("/:market", async (req, res) => {
  const market = req.params.market.toUpperCase()
  // 실제로 있는 원화 마켓만 저장 (아무 글자나 저장되는 것 방지)
  if (!(await isKrwMarket(market))) {
    res.status(400).json({ message: "존재하지 않는 코인입니다." })
    return
  }
  await addFavorite(req.session.userId!, market)
  res.json(await listFavorites(req.session.userId!))
})

favoritesRouter.delete("/:market", async (req, res) => {
  await removeFavorite(req.session.userId!, req.params.market.toUpperCase())
  res.json(await listFavorites(req.session.userId!))
})

/* ---------- 설정 ---------- */

export const settingsRouter = Router()
settingsRouter.use(requireLogin)

settingsRouter.get("/", async (req, res) => {
  res.json(await getSettings(req.session.userId!))
})

settingsRouter.put("/", async (req, res) => {
  const value = Number(req.body?.minTradePrice)
  if (!MIN_TRADE_OPTIONS.includes(value)) {
    res.status(400).json({ message: "허용되지 않는 최소 거래대금입니다." })
    return
  }
  await saveSettings(req.session.userId!, value)
  res.json({ minTradePrice: value })
})
