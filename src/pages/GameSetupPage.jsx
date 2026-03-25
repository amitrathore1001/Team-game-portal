import { ChevronLeft } from 'lucide-react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { getGameModule } from '../lib/gameRegistry'

function GameSetupPage() {
  const { gameType = '' } = useParams()
  const game = getGameModule(gameType)

  if (!game) {
    return <Navigate to="/dashboard" replace />
  }

  const SetupView = game.SetupView

  return (
    <div className="min-h-screen bg-[linear-gradient(180deg,_#f8fbff_0%,_#ffffff_100%)] px-5 py-6 lg:px-8 lg:py-8">
      <div className="mx-auto max-w-7xl">
        <Link
          to="/dashboard"
          className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-slate-900"
        >
          <ChevronLeft className="h-4 w-4" />
          Back to dashboard
        </Link>
        <SetupView />
      </div>
    </div>
  )
}

export default GameSetupPage
