/* 상단 바: 로고 / 코인 / AI상담 / 코인 검색(HeaderSearch, MUI Autocomplete) / 화면 모드(달·해 아이콘) / 로그인 on/off(전원 아이콘)
   - 디자인은 Header.css 로 작업, MUI는 꼭 필요한 부분만 사용
     · MUI 사용: PowerSettingsNewIcon(전원 아이콘), DarkModeOutlined·LightModeOutlined(달·해 아이콘), Tooltip(마우스 오버 설명)
   - NavLink는 현재 페이지 메뉴에 자동으로 "active" 클래스를 붙여 줌 → CSS의 .active로 강조 */

import { Link, NavLink, useLocation } from "react-router-dom"
import { Tooltip } from "@mui/material" // MUI
import PowerSettingsNewIcon from "@mui/icons-material/PowerSettingsNew" // MUI
import DarkModeOutlinedIcon from "@mui/icons-material/DarkModeOutlined" // MUI
import LightModeOutlinedIcon from "@mui/icons-material/LightModeOutlined" // MUI
import { useAuth } from "../hooks/useAuth"
import { useColorMode } from "../hooks/useColorMode"
import HeaderSearch from "./HeaderSearch"
import "./Header.css"

function Header() {
  const { user, logout } = useAuth()
  const location = useLocation()
  const { mode, toggle } = useColorMode()

  // 아이콘 = "누르면 바뀔 모드" (전원 아이콘과 같은 원칙): 지금 밝음 → 달(어둡게), 지금 어두움 → 해(밝게)
  const modeLabel = mode === "dark" ? "밝은 화면으로" : "어두운 화면으로"

  // 색 = "누르면 일어날 일" : 로그아웃 상태 → 초록(켜기=로그인), 로그인 상태 → 빨강(끄기=로그아웃)
  const powerLabel = user ? "로그아웃" : "로그인"

  // 로그인 페이지로 갈 때 지금 보던 주소를 함께 넘김 → 로그인 후 이 페이지로 돌아옴
  // (이미 로그인 페이지에 있으면 원래 받아 둔 주소를 그대로 유지)
  const loginState = location.pathname === "/login" ? location.state : { from: location }

  return (
    <header className="header">
      <div className="header-inner">
        <Link to="/" className="header-logo">
          <i className="header-logo-mark" aria-hidden="true" />
          goin
        </Link>

        <nav className="header-nav">
          <NavLink to="/coin" className="header-link">
            코인
          </NavLink>
          <NavLink to="/ai" className="header-link">
            AI상담
          </NavLink>
        </nav>

        {/* 코인 검색: 어느 화면에서든 코인 이름·심볼로 찾아 상세로 이동 (좁은 화면에서는 숨김) */}
        <HeaderSearch />

        {/* 로그인 상태면 닉네임 표시 (margin-left:auto 로 오른쪽 끝 묶음 시작) */}
        <div className="header-user">
          {user && (
            <span className="header-nickname">
              <b>{user.nickname}</b>님
            </span>
          )}

          {/* 화면 모드 전환 (MUI 아이콘 + Tooltip). 로그인과 상관없이 항상 표시 */}
          <Tooltip title={modeLabel}>
            <button type="button" className="header-icon-btn header-mode" aria-label={modeLabel} onClick={toggle}>
              {mode === "dark" ? <LightModeOutlinedIcon /> : <DarkModeOutlinedIcon />}
            </button>
          </Tooltip>

          {/* MUI Tooltip = 마우스를 올리면 뜨는 설명, aria-label = 화면 낭독기가 읽는 이름 */}
          <Tooltip title={powerLabel}>
            {user ? (
              <button type="button" className="header-icon-btn header-power is-on" aria-label={powerLabel} onClick={logout}>
                <PowerSettingsNewIcon />
              </button>
            ) : (
              <Link to="/login" state={loginState} className="header-icon-btn header-power is-off" aria-label={powerLabel}>
                <PowerSettingsNewIcon />
              </Link>
            )}
          </Tooltip>
        </div>
      </div>
    </header>
  )
}

export default Header
