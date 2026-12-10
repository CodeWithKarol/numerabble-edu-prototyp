import { useEffect } from 'react'
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom'
import { PublicLayout } from './components/layout/PublicLayout'
import { PanelLayout } from './components/panel/PanelLayout'
import { HomePage } from './pages/HomePage'
import { GamePage } from './pages/GamePage'
import { HowToPlayPage } from './pages/HowToPlayPage'
import { ForSchoolsPage } from './pages/ForSchoolsPage'
import { MaterialsPage } from './pages/MaterialsPage'
import { AboutPage } from './pages/AboutPage'
import { ContactPage } from './pages/ContactPage'
import { LoginPage } from './pages/LoginPage'
import { JoinPage } from './pages/JoinPage'
import { LegalPage, NotFoundPage } from './pages/LegalPages'
import { DashboardPage } from './pages/panel/DashboardPage'
import { ClassesPage } from './pages/panel/ClassesPage'
import { SessionsPage } from './pages/panel/SessionsPage'
import { TelemetryPage } from './pages/panel/TelemetryPage'
import { ReportsPage } from './pages/panel/ReportsPage'
import { PanelMaterialsPage } from './pages/panel/PanelMaterialsPage'
import { SettingsPage } from './pages/panel/SettingsPage'

const pageTitles: Record<string, string> = {
  '/': 'NUMERABBLE EDU — matematyka zamieniona w grę strategiczną',
  '/gra': 'Rozgrywka — NUMERABBLE EDU',
  '/jak-grac': 'Jak grać — NUMERABBLE EDU',
  '/dla-szkol': 'Dla szkół — NUMERABBLE EDU',
  '/materialy': 'Materiały dydaktyczne — NUMERABBLE EDU',
  '/o-projekcie': 'O projekcie — NUMERABBLE EDU',
  '/kontakt': 'Kontakt — NUMERABBLE EDU',
  '/logowanie': 'Logowanie — NUMERABBLE EDU',
  '/dolacz': 'Dołącz do sesji — NUMERABBLE EDU',
  '/prywatnosc': 'Ochrona danych — NUMERABBLE EDU',
  '/regulamin': 'Regulamin — NUMERABBLE EDU',
  '/dostepnosc': 'Dostępność — NUMERABBLE EDU',
  '/panel': 'Przegląd — panel nauczyciela — NUMERABBLE EDU',
  '/panel/klasy': 'Moje klasy — panel nauczyciela — NUMERABBLE EDU',
  '/panel/sesje': 'Sesje treningowe — panel nauczyciela — NUMERABBLE EDU',
  '/panel/telemetria': 'Telemetria — panel nauczyciela — NUMERABBLE EDU',
  '/panel/raporty': 'Raporty — panel nauczyciela — NUMERABBLE EDU',
  '/panel/materialy': 'Materiały — panel nauczyciela — NUMERABBLE EDU',
  '/panel/ustawienia': 'Ustawienia — panel nauczyciela — NUMERABBLE EDU',
}

function ScrollHandler() {
  const location = useLocation()
  useEffect(() => {
    document.title = pageTitles[location.pathname] ?? 'NUMERABBLE EDU — prototyp'
    if (!location.hash) window.scrollTo({ top: 0, behavior: 'auto' })
  }, [location.pathname, location.hash])
  return null
}

export default function App() {
  return (
    <BrowserRouter>
      <ScrollHandler />
      <Routes>
        <Route element={<PublicLayout />}>
          <Route index element={<HomePage />} />
          <Route path="gra" element={<GamePage />} />
          <Route path="jak-grac" element={<HowToPlayPage />} />
          <Route path="dla-szkol" element={<ForSchoolsPage />} />
          <Route path="materialy" element={<MaterialsPage />} />
          <Route path="o-projekcie" element={<AboutPage />} />
          <Route path="kontakt" element={<ContactPage />} />
          <Route path="dolacz" element={<JoinPage />} />
          <Route path="prywatnosc" element={<LegalPage />} />
          <Route path="regulamin" element={<LegalPage />} />
          <Route path="dostepnosc" element={<LegalPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
        <Route path="logowanie" element={<LoginPage />} />
        <Route path="panel" element={<PanelLayout />}>
          <Route index element={<DashboardPage />} />
          <Route path="klasy" element={<ClassesPage />} />
          <Route path="sesje" element={<SessionsPage />} />
          <Route path="telemetria" element={<TelemetryPage />} />
          <Route path="raporty" element={<ReportsPage />} />
          <Route path="materialy" element={<PanelMaterialsPage />} />
          <Route path="ustawienia" element={<SettingsPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}