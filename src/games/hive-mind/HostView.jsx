import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Copy,
  Play,
  Smartphone,
  Users,
} from 'lucide-react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import Button from '../../components/ui/Button'
import ProgressBar from '../../components/ui/ProgressBar'
import { advanceQuestion, revealCurrentQuestion, startSession } from '../../lib/mockDb'
import { getCurrentPrompt, getOverallScoreboard, getVoteSummary } from './logic'

const BAR_COLORS = ['#38bdf8', '#2dd4bf', '#a78bfa', '#f472b6', '#f59e0b']

function MetricCard({ label, value, icon: Icon }) {
  return (
    <div className="rounded-[28px] border border-white/10 bg-white/5 p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm uppercase tracking-[0.24em] text-slate-400">{label}</p>
        <Icon className="h-5 w-5 text-sky-300" />
      </div>
      <div className="mt-4 font-display text-4xl text-white">{value}</div>
    </div>
  )
}

function HostView({ session, sessionData, players, votes, refresh }) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const currentQuestionIndex = session.current_question_index
  const currentPrompt = getCurrentPrompt(session, sessionData)
  const currentVotes = votes.filter(
    (vote) => vote.question_index === currentQuestionIndex,
  )

  const chartData = useMemo(
    () =>
      getVoteSummary({
        roster: sessionData.roster,
        votes,
        questionIndex: currentQuestionIndex,
      }),
    [currentQuestionIndex, sessionData.roster, votes],
  )

  const scoreboard = useMemo(
    () => getOverallScoreboard({ roster: sessionData.roster, votes }),
    [sessionData.roster, votes],
  )

  const playerUrl = `${window.location.origin}/play/${session.id}`
  const phaseTitle = {
    lobby: 'Lobby',
    question: `Question ${currentQuestionIndex + 1}`,
    reveal: `Reveal ${currentQuestionIndex + 1}`,
    finished: 'Game Complete',
  }[session.current_phase]

  async function runAction(action) {
    try {
      setIsSubmitting(true)
      await action()
      await refresh()
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(56,189,248,0.18),_transparent_25%),linear-gradient(180deg,_#020617_0%,_#0f172a_45%,_#111827_100%)] px-6 py-8 text-white lg:px-10">
      <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-7xl flex-col gap-6">
        <header className="rounded-[32px] border border-white/10 bg-white/5 px-8 py-6 backdrop-blur-xl">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.28em] text-sky-300">
                TeamPlay Hub / The Hive Mind
              </p>
              <h1 className="mt-3 font-display text-5xl">{phaseTitle}</h1>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="rounded-3xl border border-white/10 bg-slate-950/50 px-5 py-3">
                <div className="text-xs uppercase tracking-[0.28em] text-slate-400">
                  Player link
                </div>
                <div className="mt-1 text-sm text-slate-200">{playerUrl}</div>
              </div>
              <Button
                variant="ghost"
                onClick={() => window.navigator.clipboard.writeText(playerUrl)}
              >
                <Copy className="h-4 w-4" />
                Copy link
              </Button>
            </div>
          </div>
        </header>

        <section className="grid gap-5 lg:grid-cols-3">
          <MetricCard label="Game PIN" value={session.pin} icon={Smartphone} />
          <MetricCard label="Joined players" value={players.length} icon={Users} />
          <MetricCard
            label="Votes submitted"
            value={`${currentVotes.length}/${players.length || 0}`}
            icon={CheckCircle2}
          />
        </section>

        <AnimatePresence mode="wait">
          {session.current_phase === 'lobby' && (
            <motion.section
              key="lobby"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="grid flex-1 gap-6 lg:grid-cols-[1.1fr_0.9fr]"
            >
              <div className="rounded-[32px] border border-white/10 bg-white/5 p-8 backdrop-blur-xl">
                <p className="text-sm uppercase tracking-[0.28em] text-sky-300">
                  Ready to welcome the room
                </p>
                <div className="mt-5 font-display text-[140px] leading-none text-white">
                  {session.pin}
                </div>
                <p className="mt-6 max-w-xl text-lg leading-8 text-slate-300">
                  Ask everyone to open the player link, enter their name, and use
                  the PIN. When the room is ready, start the first prompt.
                </p>
                <div className="mt-8 flex flex-wrap gap-3">
                  <Button
                    onClick={() => runAction(() => startSession(session.id))}
                    disabled={isSubmitting}
                  >
                    <Play className="h-4 w-4" />
                    Start Hive Mind
                  </Button>
                  <Link to="/dashboard">
                    <Button asChild variant="ghost">
                      <span>Back to dashboard</span>
                    </Button>
                  </Link>
                </div>
              </div>

              <div className="rounded-[32px] border border-white/10 bg-slate-950/40 p-8">
                <div className="mb-5 flex items-center justify-between">
                  <h2 className="font-display text-3xl">Players in lobby</h2>
                  <span className="rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1 text-xs uppercase tracking-[0.24em] text-emerald-300">
                    Live
                  </span>
                </div>
                <div className="grid gap-3">
                  {players.length > 0 ? (
                    players.map((player) => (
                      <div
                        key={player.id}
                        className="rounded-2xl border border-white/10 bg-white/5 px-4 py-4 text-lg text-slate-100"
                      >
                        {player.name}
                      </div>
                    ))
                  ) : (
                    <div className="rounded-2xl border border-dashed border-white/15 px-5 py-10 text-center text-slate-400">
                      Waiting for players to join
                    </div>
                  )}
                </div>
              </div>
            </motion.section>
          )}

          {session.current_phase === 'question' && (
            <motion.section
              key="question"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="grid flex-1 gap-6 lg:grid-cols-[1.15fr_0.85fr]"
            >
              <div className="rounded-[32px] border border-white/10 bg-white/5 p-8 backdrop-blur-xl">
                <p className="text-sm uppercase tracking-[0.28em] text-sky-300">
                  Current prompt
                </p>
                <h2 className="mt-5 max-w-4xl font-display text-6xl leading-[1.05] text-white">
                  {currentPrompt}
                </h2>

                <div className="mt-10 space-y-4">
                  <div className="flex items-center justify-between text-sm text-slate-300">
                    <span>Votes Submitted</span>
                    <span>
                      {currentVotes.length}/{players.length || 0}
                    </span>
                  </div>
                  <ProgressBar value={currentVotes.length} total={players.length || 1} />
                </div>

                <div className="mt-10 flex gap-3">
                  <Button
                    onClick={() =>
                      runAction(() => revealCurrentQuestion(session.id))
                    }
                    disabled={currentVotes.length === 0 || isSubmitting}
                  >
                    Reveal Results
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              <div className="rounded-[32px] border border-white/10 bg-slate-950/40 p-8">
                <div className="mb-5 flex items-center gap-3">
                  <BarChart3 className="h-5 w-5 text-sky-300" />
                  <h3 className="font-display text-3xl">Response tracker</h3>
                </div>
                <div className="grid gap-3">
                  {players.length > 0 ? (
                    players.map((player) => {
                      const hasVoted = currentVotes.some(
                        (vote) => vote.player_id === player.id,
                      )

                      return (
                        <div
                          key={player.id}
                          className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 px-4 py-4"
                        >
                          <span className="text-lg text-slate-100">{player.name}</span>
                          <span
                            className={`rounded-full px-3 py-1 text-xs uppercase tracking-[0.24em] ${
                              hasVoted
                                ? 'bg-emerald-400/10 text-emerald-300'
                                : 'bg-amber-400/10 text-amber-300'
                            }`}
                          >
                            {hasVoted ? 'Locked' : 'Voting'}
                          </span>
                        </div>
                      )
                    })
                  ) : (
                    <div className="rounded-2xl border border-dashed border-white/15 px-5 py-10 text-center text-slate-400">
                      No players yet
                    </div>
                  )}
                </div>
              </div>
            </motion.section>
          )}

          {session.current_phase === 'reveal' && (
            <motion.section
              key="reveal"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="grid flex-1 gap-6 lg:grid-cols-[1.2fr_0.8fr]"
            >
              <div className="rounded-[32px] border border-white/10 bg-white/5 p-8 backdrop-blur-xl">
                <p className="text-sm uppercase tracking-[0.28em] text-sky-300">
                  Question {currentQuestionIndex + 1} results
                </p>
                <h2 className="mt-5 max-w-4xl font-display text-5xl leading-tight text-white">
                  {currentPrompt}
                </h2>

                <div className="mt-8 h-[420px] w-full rounded-[28px] border border-white/10 bg-slate-950/40 p-4">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} layout="vertical" margin={{ left: 20, right: 20 }}>
                      <CartesianGrid stroke="rgba(148,163,184,0.14)" horizontal={false} />
                      <XAxis type="number" stroke="#94a3b8" allowDecimals={false} />
                      <YAxis type="category" dataKey="name" stroke="#e2e8f0" width={120} />
                      <Tooltip
                        cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                        contentStyle={{
                          borderRadius: 18,
                          border: '1px solid rgba(255,255,255,0.1)',
                          background: '#020617',
                        }}
                      />
                      <Bar dataKey="votes" radius={[0, 14, 14, 0]}>
                        {chartData.map((entry, index) => (
                          <Cell
                            key={entry.name}
                            fill={BAR_COLORS[index % BAR_COLORS.length]}
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="rounded-[32px] border border-white/10 bg-slate-950/40 p-8">
                <h3 className="font-display text-3xl">Facilitator controls</h3>
                <p className="mt-3 text-base leading-7 text-slate-300">
                  Keep the pace brisk on the share screen and move directly into
                  the next prompt when the room is ready.
                </p>
                <div className="mt-8 space-y-4">
                  <Button
                    className="w-full"
                    onClick={() =>
                      runAction(() =>
                        advanceQuestion(session.id, sessionData.prompts.length),
                      )
                    }
                    disabled={isSubmitting}
                  >
                    Next Question
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </div>
                <div className="mt-8 rounded-[28px] border border-white/10 bg-white/5 p-5">
                  <p className="text-xs uppercase tracking-[0.24em] text-slate-400">
                    Votes collected
                  </p>
                  <div className="mt-3 text-4xl font-display text-white">
                    {currentVotes.length}
                  </div>
                </div>
              </div>
            </motion.section>
          )}

          {session.current_phase === 'finished' && (
            <motion.section
              key="finished"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="grid flex-1 gap-6 lg:grid-cols-[1.1fr_0.9fr]"
            >
              <div className="rounded-[32px] border border-white/10 bg-white/5 p-8 backdrop-blur-xl">
                <p className="text-sm uppercase tracking-[0.28em] text-emerald-300">
                  Session finished
                </p>
                <h2 className="mt-4 font-display text-6xl text-white">
                  The hive has spoken
                </h2>
                <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-300">
                  The overall leaderboard below rolls up every answer across the
                  session for a clean wrap-up moment.
                </p>
                <Link to="/dashboard" className="mt-8 inline-flex">
                  <Button asChild>
                    <span>Return to dashboard</span>
                  </Button>
                </Link>
              </div>

              <div className="rounded-[32px] border border-white/10 bg-slate-950/40 p-8">
                <h3 className="font-display text-3xl">Overall leaderboard</h3>
                <div className="mt-6 space-y-3">
                  {scoreboard.map((entry, index) => (
                    <div
                      key={entry.name}
                      className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 px-4 py-4"
                    >
                      <div className="flex items-center gap-4">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-sky-400/10 text-sm font-semibold text-sky-200">
                          {index + 1}
                        </div>
                        <span className="text-lg text-slate-100">{entry.name}</span>
                      </div>
                      <span className="text-lg font-semibold text-white">
                        {entry.totalVotes} votes
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </motion.section>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

export default HostView
