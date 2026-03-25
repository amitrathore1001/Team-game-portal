import { Navigate, Route, Routes } from 'react-router-dom'
import DashboardPage from '../pages/DashboardPage'
import GameSetupPage from '../pages/GameSetupPage'
import HostPage from '../pages/HostPage'
import PlayPage from '../pages/PlayPage'

function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="/dashboard" element={<DashboardPage />} />
      <Route path="/dashboard/setup/:gameType" element={<GameSetupPage />} />
      <Route path="/host/:sessionId" element={<HostPage />} />
      <Route path="/play/:sessionId" element={<PlayPage />} />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  )
}

export default App
