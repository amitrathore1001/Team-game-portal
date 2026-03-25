import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowRight, Sparkles, Users } from 'lucide-react'
import Button from '../../components/ui/Button'
import Card from '../../components/ui/Card'
import { createSession } from '../../lib/mockDb'
import { DEFAULT_PROMPTS, DEFAULT_ROSTER } from './config'

function splitLines(value) {
  return value
    .split('\n')
    .map((item) => item.trim())
    .filter(Boolean)
}

function SetupView() {
  const navigate = useNavigate()
  const [playersInput, setPlayersInput] = useState(DEFAULT_ROSTER.join('\n'))
  const [promptsInput, setPromptsInput] = useState(DEFAULT_PROMPTS.join('\n'))
  const [isCreating, setIsCreating] = useState(false)
  const [error, setError] = useState('')

  const roster = useMemo(() => splitLines(playersInput), [playersInput])
  const prompts = useMemo(() => splitLines(promptsInput), [promptsInput])

  const handleCreateSession = async () => {
    try {
      setIsCreating(true)
      setError('')
      const session = await createSession({
        gameType: 'hive_mind',
        roster,
        prompts,
      })

      navigate(`/host/${session.id}`)
    } catch (createError) {
      setError(createError.message)
    } finally {
      setIsCreating(false)
    }
  }

  return (
    <div className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-[1.2fr_0.8fr]">
      <Card className="p-8">
        <div className="mb-8 flex items-start justify-between gap-6">
          <div>
            <p className="mb-3 text-sm font-semibold uppercase tracking-[0.28em] text-sky-600">
              Hive Mind Setup
            </p>
            <h1 className="font-display text-4xl text-slate-950">
              Configure the session in minutes
            </h1>
            <p className="mt-3 max-w-2xl text-base leading-7 text-slate-600">
              Add your roster and prompts here. The host and player screens will
              load the correct game automatically from the stored `game_type`.
            </p>
          </div>
          <div className="rounded-3xl border border-sky-100 bg-sky-50 p-4 text-sky-700">
            <Sparkles className="h-6 w-6" />
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <label className="space-y-3">
            <span className="text-sm font-semibold text-slate-700">Player roster</span>
            <textarea
              className="min-h-80 w-full rounded-[24px] border border-slate-200 bg-white px-4 py-4 text-sm text-slate-900 outline-none transition focus:border-sky-300"
              value={playersInput}
              onChange={(event) => setPlayersInput(event.target.value)}
            />
          </label>

          <label className="space-y-3">
            <span className="text-sm font-semibold text-slate-700">Voting prompts</span>
            <textarea
              className="min-h-80 w-full rounded-[24px] border border-slate-200 bg-white px-4 py-4 text-sm text-slate-900 outline-none transition focus:border-sky-300"
              value={promptsInput}
              onChange={(event) => setPromptsInput(event.target.value)}
            />
          </label>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
          <div className="text-sm text-slate-500">
            {error || `${roster.length} players and ${prompts.length} prompts ready`}
          </div>
          <Button
            onClick={handleCreateSession}
            disabled={roster.length < 2 || prompts.length < 1 || isCreating}
          >
            {isCreating ? 'Creating...' : 'Generate Session'}
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </Card>

      <Card className="overflow-hidden bg-slate-950 text-white">
        <div className="border-b border-white/10 px-7 py-6">
          <p className="text-sm font-semibold uppercase tracking-[0.28em] text-sky-300">
            Session Preview
          </p>
          <h2 className="mt-2 font-display text-3xl">Host flow snapshot</h2>
        </div>

        <div className="space-y-6 px-7 py-6">
          <div className="rounded-[24px] border border-white/10 bg-white/5 p-5">
            <div className="mb-3 flex items-center gap-3 text-sky-300">
              <Users className="h-5 w-5" />
              <span className="text-sm font-semibold">Lobby</span>
            </div>
            <p className="text-sm leading-6 text-slate-300">
              Big PIN, live join counter, and a simple start control for the host.
            </p>
          </div>

          <div className="rounded-[24px] border border-white/10 bg-white/5 p-5">
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-emerald-300">
              Question Mode
            </p>
            <p className="mt-2 text-sm leading-6 text-slate-300">
              Players vote on mobile while the host watches submissions climb in
              real time.
            </p>
          </div>

          <div className="rounded-[24px] border border-white/10 bg-gradient-to-br from-sky-500/20 to-fuchsia-500/20 p-5">
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-sky-200">
              Reveal Mode
            </p>
            <p className="mt-2 text-sm leading-6 text-slate-200">
              Animated bar chart results make it easy to keep the room engaged.
            </p>
          </div>
        </div>
      </Card>
    </div>
  )
}

export default SetupView
