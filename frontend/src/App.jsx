import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AnimatePresence } from 'framer-motion'

import LandingPage   from './pages/LandingPage'
import AuthPage      from './pages/AuthPage'
import DashboardPage from './pages/DashboardPage'
import AnalysisPage  from './pages/AnalysisPage'
import ResultsPage   from './pages/ResultsPage'
import HistoryPage   from './pages/HistoryPage'

function PrivateRoute({ children }) {
  const token = localStorage.getItem('vs_token')
  return token ? children : <Navigate to="/auth" replace />
}

export default function App() {
  return (
    <BrowserRouter>
      <AnimatePresence mode="wait">
        <Routes>
          <Route path="/"                element={<LandingPage />} />
          <Route path="/auth"            element={<AuthPage />} />
          <Route path="/dashboard"       element={<PrivateRoute><DashboardPage /></PrivateRoute>} />
          <Route path="/analysis/:jobId" element={<PrivateRoute><AnalysisPage /></PrivateRoute>} />
          <Route path="/results/:jobId"  element={<PrivateRoute><ResultsPage /></PrivateRoute>} />
          <Route path="/history"         element={<PrivateRoute><HistoryPage /></PrivateRoute>} />
          <Route path="*"                element={<Navigate to="/" replace />} />
        </Routes>
      </AnimatePresence>
    </BrowserRouter>
  )
}