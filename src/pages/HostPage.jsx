import { Link, useParams } from 'react-router-dom'
import Card from '../components/ui/Card'
import { getGameModule } from '../lib/gameRegistry'
import { useSessionBundle } from '../lib/mockDb'

function HostPage() {
  const { sessionId = '' } = useParams()
  const { session, sessionData, players, votes, isLoading, error, refresh } =
    useSessionBundle(sessionId)

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 p-6 text-slate-200">
        Loading host session...
      </div>
    )
  }

  if (!session || !sessionData) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 p-6">
        <Card className="max-w-lg p-8 text-center">
          <h1 className="font-display text-3xl text-slate-950">Session not found</h1>
          <p className="mt-3 text-slate-600">
            {error || 'This host link is not connected to an active session yet.'}
          </p>
          <Link to="/dashboard" className="mt-6 inline-flex text-sm font-semibold text-sky-600">
            Return to dashboard
          </Link>
        </Card>
      </div>
    )
  }

  const game = getGameModule(session.game_type)

  if (!game) {
    return null
  }

  const View = game.HostView
  return (
    <View
      session={session}
      sessionData={sessionData}
      players={players}
      votes={votes}
      refresh={refresh}
    />
  )
}

export default HostPage
