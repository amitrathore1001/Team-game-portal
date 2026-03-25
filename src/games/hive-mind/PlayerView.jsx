import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { CheckCircle2, LoaderCircle, Lock, Vote } from 'lucide-react'
import Button from '../../components/ui/Button'
import { joinPlayer, submitVote } from '../../lib/mockDb'
import { getCurrentPrompt } from './logic'

function useStoredPlayer(sessionId, players) {
  const storageKey = `TEAMPLAY_PLAYER_${sessionId}`
  const [playerId, setPlayerId] = useState('')

  useEffect(() => {
    const storedId = window.localStorage.getItem(storageKey) ?? ''
    setPlayerId(storedId)
  }, [storageKey])

  const player = players.find((item) => item.id === playerId) ?? null

  const rememberPlayer = (nextPlayer) => {
    window.localStorage.setItem(storageKey, nextPlayer.id)
    setPlayerId(nextPlayer.id)
  }

  return { player, rememberPlayer }
}

function PlayerView({ session, sessionData, players, votes, refresh }) {
  const [joinName, setJoinName] = useState('')
  const [pin, setPin] = useState(session.pin)
  const [selectedVote, setSelectedVote] = useState('')
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const { player, rememberPlayer } = useStoredPlayer(session.id, players)

  const currentQuestionIndex = session.current_question_index
  const currentPrompt = getCurrentPrompt(session, sessionData)
  const currentVote = player
    ? votes.find(
        (vote) =>
          vote.player_id === player.id &&
          vote.question_index === currentQuestionIndex,
      ) ?? null
    : null

  const options = useMemo(() => {
    if (!player) {
      return sessionData.roster
    }

    return sessionData.roster.filter((name) => name !== player.name)
  }, [player, sessionData.roster])

  useEffect(() => {
    if (!currentVote) {
      setSelectedVote('')
    }
  }, [currentQuestionIndex, currentVote])

  const handleJoin = async () => {
    try {
      setIsSubmitting(true)
      const nextPlayer = await joinPlayer({
        sessionId: session.id,
        name: joinName,
        pin,
      })
      setError('')
      rememberPlayer(nextPlayer)
      await refresh()
    } catch (joinError) {
      setError(joinError.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleSubmitVote = async () => {
    if (!player || !selectedVote) {
      return
    }

    try {
      setIsSubmitting(true)
      await submitVote({
        sessionId: session.id,
        playerId: player.id,
        questionIndex: currentQuestionIndex,
        voteValue: selectedVote,
      })
      setError('')
      await refresh()
    } catch (voteError) {
      setError(voteError.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  const isWaiting =
    session.current_phase === 'lobby' ||
    session.current_phase === 'reveal' ||
    session.current_phase === 'finished' ||
    Boolean(currentVote)

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(56,189,248,0.22),_transparent_30%),linear-gradient(180deg,_#f8fbff_0%,_#ecfdf5_100%)] px-4 py-5">
      <div className="mx-auto flex min-h-[calc(100vh-2.5rem)] w-full max-w-md flex-col justify-center">
        <AnimatePresence mode="wait">
          {!player ? (
            <motion.div
              key="join"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="rounded-[32px] border border-white/80 bg-white/90 p-6 shadow-[0_28px_80px_rgba(15,23,42,0.08)] backdrop-blur-xl"
            >
              <p className="text-xs font-semibold uppercase tracking-[0.28em] text-sky-600">
                Join The Hive Mind
              </p>
              <h1 className="mt-3 font-display text-4xl text-slate-950">Cast your vote</h1>
              <p className="mt-3 text-sm leading-6 text-slate-600">
                Enter your name and the Game PIN from the shared host screen.
              </p>

              <label className="mt-6 block space-y-2">
                <span className="text-sm font-semibold text-slate-700">Name</span>
                <input
                  className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-4 outline-none transition focus:border-sky-300"
                  placeholder="Your name"
                  value={joinName}
                  onChange={(event) => setJoinName(event.target.value)}
                />
              </label>

              <label className="mt-4 block space-y-2">
                <span className="text-sm font-semibold text-slate-700">Game PIN</span>
                <input
                  className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-4 outline-none transition focus:border-sky-300"
                  inputMode="numeric"
                  value={pin}
                  onChange={(event) => setPin(event.target.value)}
                />
              </label>

              {error ? <p className="mt-4 text-sm text-rose-600">{error}</p> : null}

              <Button className="mt-6 w-full" onClick={handleJoin} disabled={isSubmitting}>
                {isSubmitting ? 'Joining...' : 'Join Game'}
              </Button>
            </motion.div>
          ) : isWaiting ? (
            <motion.div
              key="waiting"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="rounded-[32px] border border-white/80 bg-white/90 p-6 shadow-[0_28px_80px_rgba(15,23,42,0.08)] backdrop-blur-xl"
            >
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
                {session.current_phase === 'lobby' ? (
                  <LoaderCircle className="h-6 w-6 animate-spin" />
                ) : session.current_phase === 'finished' ? (
                  <CheckCircle2 className="h-6 w-6" />
                ) : (
                  <Lock className="h-6 w-6" />
                )}
              </div>
              <h2 className="mt-5 font-display text-3xl text-slate-950">
                {session.current_phase === 'lobby'
                  ? 'You are in the lobby'
                  : session.current_phase === 'finished'
                    ? 'Game complete'
                    : 'Vote locked in!'}
              </h2>
              <p className="mt-3 text-sm leading-6 text-slate-600">
                {session.current_phase === 'lobby'
                  ? 'The host will start the first prompt shortly. Keep this screen open.'
                  : session.current_phase === 'finished'
                    ? 'Thanks for playing. You can close this screen or join another session later.'
                    : 'Watch the main screen while the host reveals the results.'}
              </p>

              <div className="mt-6 rounded-3xl bg-slate-50 px-4 py-4">
                <div className="text-xs uppercase tracking-[0.24em] text-slate-500">
                  You joined as
                </div>
                <div className="mt-2 text-xl font-semibold text-slate-950">
                  {player.name}
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="vote"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="rounded-[32px] border border-white/80 bg-white/90 p-6 shadow-[0_28px_80px_rgba(15,23,42,0.08)] backdrop-blur-xl"
            >
              <div className="flex items-center gap-3 text-sky-700">
                <Vote className="h-5 w-5" />
                <span className="text-xs font-semibold uppercase tracking-[0.28em]">
                  Prompt {currentQuestionIndex + 1}
                </span>
              </div>

              <h2 className="mt-4 font-display text-[2rem] leading-tight text-slate-950">
                {currentPrompt}
              </h2>
              <p className="mt-3 text-sm leading-6 text-slate-600">
                Choose the teammate who best fits the prompt.
              </p>

              <div className="mt-6 grid gap-3">
                {options.map((option) => (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setSelectedVote(option)}
                    className={`rounded-2xl border px-4 py-4 text-left text-base font-medium transition ${
                      selectedVote === option
                        ? 'border-sky-400 bg-sky-50 text-sky-800'
                        : 'border-slate-200 bg-white text-slate-700'
                    }`}
                  >
                    {option}
                  </button>
                ))}
              </div>

              {error ? <p className="mt-4 text-sm text-rose-600">{error}</p> : null}

              <Button
                className="mt-6 w-full"
                onClick={handleSubmitVote}
                disabled={!selectedVote || isSubmitting}
              >
                {isSubmitting ? 'Submitting...' : 'Submit Vote'}
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

export default PlayerView
