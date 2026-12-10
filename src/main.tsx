import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App'
import { ThemeProvider } from './context/ThemeContext'
import { ToastProvider } from './context/ToastContext'
import { AuthProvider } from './context/AuthContext'
import { DataProvider } from './context/DataContext'
import { GameProvider } from './context/GameContext'
import { ErrorBoundary } from './components/layout/ErrorBoundary'

try {
  const storedSettings = localStorage.getItem('numerabble.edu.settings.v1')
  if (storedSettings && (JSON.parse(storedSettings) as { reduceMotion?: boolean }).reduceMotion) {
    document.documentElement.classList.add('reduce-motion')
  }
} catch {
  // Local settings are optional; the prototype remains usable without them.
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <ThemeProvider>
        <ToastProvider>
          <AuthProvider>
            <DataProvider>
              <GameProvider>
                <App />
              </GameProvider>
            </DataProvider>
          </AuthProvider>
        </ToastProvider>
      </ThemeProvider>
    </ErrorBoundary>
  </StrictMode>,
)