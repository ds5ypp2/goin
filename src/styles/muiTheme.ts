/* ==========================================================
   MUI 테마 — MUI 컴포넌트의 모양을 우리 디자인 토큰에 맞추는 곳
   ----------------------------------------------------------
   - 값은 직접 쓰지 않고 tokens.css 의 CSS 변수를 var() 로 참조
     → 디자인을 바꿀 때 tokens.css 만 고치면 MUI 부분도 같이 바뀜
   - main.tsx 에서 <ThemeProvider theme={muiTheme}> 로 앱 전체에 적용
   - styleOverrides = "MUI 컴포넌트의 기본 스타일 중 이 부분을 덮어쓰기"

   [현재 프로젝트에서 MUI를 쓰는 곳]
     - Header.tsx        : PowerSettingsNewIcon(아이콘), Tooltip
     - Login.tsx         : Tabs (로그인/회원가입)
     - Coin.tsx, CoinDetail.tsx : Tooltip (☆/★ 버튼 설명)
     - ConfirmDialog.tsx : Dialog (확인 창 — AI 대화 삭제)
   ========================================================== */

import { createTheme } from "@mui/material" // MUI

export const muiTheme = createTheme({
  typography: {
    fontFamily: "var(--font-family)",
  },
  components: {
    // 마우스 오버 말풍선
    MuiTooltip: {
      styleOverrides: {
        tooltip: {
          backgroundColor: "var(--mui-tooltip-bg)",
          color: "var(--mui-tooltip-text)",
          fontSize: "var(--mui-tooltip-font-size)",
          fontWeight: "var(--font-weight-semibold)",
          borderRadius: "var(--radius-sm)",
        },
        arrow: { color: "var(--mui-tooltip-bg)" },
      },
    },
    // 탭 (6단계 로그인/회원가입에서 사용 예정)
    MuiTab: {
      styleOverrides: {
        root: {
          color: "var(--mui-tab-inactive)",
          fontFamily: "var(--font-family)",
          fontSize: "var(--font-size-base)",
          fontWeight: "var(--font-weight-semibold)",
          letterSpacing: 0,
          "&.Mui-selected": { color: "var(--mui-tab-active)" },
        },
      },
    },
    MuiTabs: {
      styleOverrides: {
        indicator: { backgroundColor: "var(--mui-tab-active)" }, // 선택된 탭 밑줄
      },
    },
    // 확인 창 (ConfirmDialog.tsx). 창 안쪽 글자·버튼은 ConfirmDialog.css
    MuiDialog: {
      styleOverrides: {
        paper: {
          width: "100%",
          maxWidth: "var(--mui-dialog-width)",
          margin: "var(--space-4)",
          borderRadius: "var(--radius-lg)",
          boxShadow: "var(--shadow-dialog)",
          backgroundColor: "var(--mui-dialog-bg)",
          color: "var(--color-text)",
        },
      },
    },
    // Dialog 뒤 어두운 배경
    MuiBackdrop: {
      styleOverrides: {
        root: { backgroundColor: "var(--mui-dialog-backdrop)" },
      },
    },
  },
})
