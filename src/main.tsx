import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import { BrowserRouter } from 'react-router-dom'
import { ThemeProvider } from '@mui/material' // MUI
import { muiTheme } from './styles/muiTheme' // MUI 테마 (tokens.css 변수 참조)
import AuthProvider from './contexts/AuthProvider'
import FavoritesProvider from './contexts/FavoritesProvider'
import NotifyProvider from './contexts/NotifyProvider'
import './styles/tokens.css' // 디자인 토큰(색·글꼴·크기) — 반드시 다른 CSS보다 먼저
import './App.css' // 전체 공통 스타일

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {/* ThemeProvider: 안쪽의 모든 MUI 컴포넌트에 muiTheme 적용 */}
    <ThemeProvider theme={muiTheme}>
      {/* NotifyProvider: 안쪽 어디서든 useNotify() 로 화면 아래 알림(MUI Snackbar)을 띄움. 선호 보관함도 쓰므로 바깥쪽 */}
      <NotifyProvider>
      {/* AuthProvider: 안쪽 어디서든 useAuth() 로 로그인 정보를 꺼낼 수 있음 */}
      <AuthProvider>
        {/* FavoritesProvider: 로그인 정보가 필요하므로 AuthProvider 안쪽 */}
        <FavoritesProvider>
          {/* basename = 배포 폴더(/goin/). 개발 중엔 "/" → 페이지 주소가 /goin/coin 처럼 폴더 아래로 잡힘 (KANU 와 같은 방식) */}
          <BrowserRouter basename={import.meta.env.BASE_URL}>
            <App />
          </BrowserRouter>
        </FavoritesProvider>
      </AuthProvider>
      </NotifyProvider>
    </ThemeProvider>
  </StrictMode>
)
