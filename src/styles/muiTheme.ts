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
     - Coin.tsx          : Pagination (코인 목록 페이지 번호)
     - HeaderSearch.tsx  : Autocomplete (상단 바 코인 검색 후보 목록)
     - NotifyProvider.tsx: Snackbar + IconButton + 아이콘 (화면 아래 알림 — alert() 대신)
     - Sparkline.tsx     : SparkLineChart (@mui/x-charts, 메인 상·하위 24시간 그래프) + 그 말풍선(ChartsTooltip)
   ========================================================== */

import { createTheme } from "@mui/material" // MUI
// MUI X Charts 부품 이름(MuiChartsTooltip)을 테마에 쓸 수 있게 타입만 불러옴 (실행 코드는 없음)
import type {} from "@mui/x-charts/themeAugmentation" // MUI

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
    // 그래프 말풍선 (Sparkline.tsx 에 마우스를 올렸을 때). 기본은 흰색이라 다크 모드에서도 흰색 → 토큰 색으로
    MuiChartsTooltip: {
      styleOverrides: {
        paper: {
          backgroundColor: "var(--color-surface)",
          color: "var(--color-text)",
          border: "1px solid var(--color-border)",
          borderRadius: "var(--radius-sm)",
          boxShadow: "var(--shadow-card)",
          // 가격 칸에는 MUI 기본 글자색(거의 검정)이 더 강하게 붙어 있음 → 클래스를 겹쳐 써서(우선순위↑) 토큰 색으로
          "& .MuiChartsTooltip-cell.MuiChartsTooltip-valueCell, & .MuiChartsTooltip-cell.MuiChartsTooltip-labelCell": {
            color: "var(--color-text)",
          },
        },
        cell: {
          color: "var(--color-text)",
          fontFamily: "var(--font-family-mono)",
          fontSize: "var(--font-size-xs)",
        },
      },
    },
    // 화면 아래 알림 (NotifyProvider.tsx). 카드와 같은 모양 → 밝게/어둡게 모두 토큰 색
    MuiSnackbarContent: {
      styleOverrides: {
        root: {
          backgroundColor: "var(--color-surface)",
          color: "var(--color-text)",
          border: "1px solid var(--color-border)",
          borderRadius: "var(--radius)",
          boxShadow: "var(--shadow-dialog)",
          fontFamily: "var(--font-family)",
          fontSize: "var(--font-size-sm)",
          fontWeight: "var(--font-weight-semibold)",
        },
      },
    },
    // 상단 바 코인 검색의 후보 목록 (HeaderSearch.tsx). 입력창은 우리 CSS, 펼쳐지는 목록만 MUI
    MuiAutocomplete: {
      styleOverrides: {
        paper: {
          marginTop: "var(--space-1)",
          backgroundColor: "var(--color-surface)",
          color: "var(--color-text)",
          border: "1px solid var(--color-border)",
          borderRadius: "var(--radius)",
          boxShadow: "var(--shadow-dialog)",
        },
        listbox: {
          padding: "var(--space-1)",
          fontFamily: "var(--font-family)",
          fontSize: "var(--font-size-sm)",
          // 키보드·마우스로 고른 줄 (MUI 가 Mui-focused 클래스를 붙임) → 연한 바탕
          // 한 줄 = 이름 왼쪽 + 등락 알약 오른쪽 끝 (MUI 기본은 왼쪽 정렬이라 여기서 바꿈)
          "& .MuiAutocomplete-option": {
            justifyContent: "space-between",
            gap: "var(--space-3)",
            minHeight: 0,
            padding: "var(--space-2) var(--space-3)",
            borderRadius: "var(--radius-sm)",
          },
          // 지금 고른 줄 (↑↓ 키보드·마우스, MUI 가 Mui-focused 를 붙임) — 다른 "선택됨" 표시(.seg, 페이지 번호)와 같은
          // 연한 청록 바탕 + 청록 글자 + 양쪽(왼쪽·오른쪽) 청록 막대. 처음엔 연회색이라 어느 줄인지 알아보기 어려웠음 (사용자 지적 2026-11-13)
          // (클래스를 겹쳐 써서 MUI 기본 선택 색보다 우선)
          "& .MuiAutocomplete-option.Mui-focused, & .MuiAutocomplete-option.Mui-focused.Mui-focusVisible": {
            backgroundColor: "var(--color-primary-subtle)",
            color: "var(--color-primary)",
            boxShadow: "inset 3px 0 0 var(--color-primary), inset -3px 0 0 var(--color-primary)", // 왼쪽 + 오른쪽 막대
          },
          // 고른 줄의 심볼 글자도 청록으로 (평소엔 회색)
          "& .MuiAutocomplete-option.Mui-focused small": { color: "var(--color-primary)" },
        },
        noOptions: { color: "var(--color-text-secondary)", fontSize: "var(--font-size-sm)" },
        loading: { color: "var(--color-text-secondary)", fontSize: "var(--font-size-sm)" },
      },
    },
    // 코인 목록 아래 페이지 번호 (Coin.tsx). 지금 페이지 = 연한 청록 바탕 + 청록 글자 (.seg 선택과 같은 색)
    MuiPaginationItem: {
      styleOverrides: {
        root: {
          color: "var(--color-text-secondary)",
          fontFamily: "var(--font-family-mono)",
          fontSize: "var(--font-size-sm)",
          fontWeight: "var(--font-weight-semibold)",
          borderRadius: "var(--radius-sm)",
          "&:hover": { backgroundColor: "var(--color-bg-hover)" },
          "&.Mui-selected": {
            backgroundColor: "var(--color-primary-subtle)",
            color: "var(--color-primary)",
          },
          "&.Mui-selected:hover": { backgroundColor: "var(--color-primary-subtle)" },
          // 좁은 화면: 번호 칸을 줄여 7개 + 화살표가 한 줄에 들어가게 (640px = 프로젝트 모바일 기준)
          "@media (max-width: 640px)": { minWidth: 28, height: 28, margin: "0 1px", padding: "0 4px" },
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
