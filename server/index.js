import express from 'express'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const rootDir = path.resolve(__dirname, '..')
const distDir = path.join(rootDir, 'dist')

const app = express()
const port = Number(process.env.PORT) || 3000

app.use(express.json())

const db = {
  sessions: [],
  sessionData: [],
  players: [],
  votes: [],
}

const defaultGameLibrary = [
  {
    type: 'hive_mind',
    name: 'The Hive Mind',
    status: 'active',
    description:
      'An async social voting game for remote teams with a host screen and mobile voting flow.',
  },
  {
    type: 'team_grid',
    name: 'The Team Grid',
    status: 'coming_soon',
    description:
      'A future game module reserved in the system and ready to plug into the shared shell.',
  },
]

function createId(prefix) {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}`
}

function createPin() {
  return Math.floor(1000 + Math.random() * 9000).toString()
}

function getSessionBundle(sessionId) {
  const session = db.sessions.find((item) => item.id === sessionId) ?? null
  const sessionData =
    db.sessionData.find((item) => item.session_id === sessionId) ?? null
  const players = db.players.filter((item) => item.session_id === sessionId)
  const votes = db.votes.filter((item) => item.session_id === sessionId)

  return { session, sessionData, players, votes }
}

function ensureSession(sessionId) {
  const session = db.sessions.find((item) => item.id === sessionId)

  if (!session) {
    const error = new Error('Session not found.')
    error.statusCode = 404
    throw error
  }

  return session
}

app.get('/api/health', (_request, response) => {
  response.json({ ok: true, timestamp: new Date().toISOString() })
})

app.get('/api/games', (_request, response) => {
  response.json({ games: defaultGameLibrary })
})

app.post('/api/sessions', (request, response, next) => {
  try {
    const { gameType, hostId = 'hr_manager_demo', roster = [], prompts = [] } =
      request.body ?? {}

    if (!gameType) {
      const error = new Error('gameType is required.')
      error.statusCode = 400
      throw error
    }

    if (!Array.isArray(roster) || roster.length < 2) {
      const error = new Error('At least two players are required.')
      error.statusCode = 400
      throw error
    }

    if (!Array.isArray(prompts) || prompts.length < 1) {
      const error = new Error('At least one prompt is required.')
      error.statusCode = 400
      throw error
    }

    const sessionId = createId('session')
    const session = {
      id: sessionId,
      pin: createPin(),
      game_type: gameType,
      host_id: hostId,
      status: 'lobby',
      current_phase: 'lobby',
      current_question_index: 0,
      created_at: new Date().toISOString(),
    }

    const sessionData = {
      id: createId('session_data'),
      session_id: sessionId,
      game_type: gameType,
      roster,
      prompts,
    }

    db.sessions.unshift(session)
    db.sessionData.unshift(sessionData)

    response.status(201).json({ session, sessionData })
  } catch (error) {
    next(error)
  }
})

app.get('/api/sessions/:sessionId', (request, response, next) => {
  try {
    const bundle = getSessionBundle(request.params.sessionId)

    if (!bundle.session || !bundle.sessionData) {
      const error = new Error('Session not found.')
      error.statusCode = 404
      throw error
    }

    response.json(bundle)
  } catch (error) {
    next(error)
  }
})

app.post('/api/sessions/:sessionId/players', (request, response, next) => {
  try {
    const session = ensureSession(request.params.sessionId)
    const name = String(request.body?.name ?? '').trim()
    const pin = String(request.body?.pin ?? '').trim()

    if (!name) {
      const error = new Error('Enter your name to join.')
      error.statusCode = 400
      throw error
    }

    if (session.pin !== pin) {
      const error = new Error('Game PIN does not match this session.')
      error.statusCode = 400
      throw error
    }

    const existing = db.players.find(
      (player) =>
        player.session_id === session.id &&
        player.name.trim().toLowerCase() === name.toLowerCase(),
    )

    if (existing) {
      response.json({ player: existing })
      return
    }

    const player = {
      id: createId('player'),
      session_id: session.id,
      name,
    }

    db.players.push(player)
    response.status(201).json({ player })
  } catch (error) {
    next(error)
  }
})

app.post('/api/sessions/:sessionId/start', (request, response, next) => {
  try {
    const session = ensureSession(request.params.sessionId)
    session.status = 'active'
    session.current_phase = 'question'
    response.json({ session })
  } catch (error) {
    next(error)
  }
})

app.post('/api/sessions/:sessionId/reveal', (request, response, next) => {
  try {
    const session = ensureSession(request.params.sessionId)
    session.status = 'active'
    session.current_phase = 'reveal'
    response.json({ session })
  } catch (error) {
    next(error)
  }
})

app.post('/api/sessions/:sessionId/advance', (request, response, next) => {
  try {
    const session = ensureSession(request.params.sessionId)
    const totalQuestions = Number(request.body?.totalQuestions) || 0
    const nextQuestionIndex = session.current_question_index + 1

    if (nextQuestionIndex >= totalQuestions) {
      session.status = 'finished'
      session.current_phase = 'finished'
      response.json({ session })
      return
    }

    session.status = 'active'
    session.current_phase = 'question'
    session.current_question_index = nextQuestionIndex
    response.json({ session })
  } catch (error) {
    next(error)
  }
})

app.post('/api/sessions/:sessionId/votes', (request, response, next) => {
  try {
    const session = ensureSession(request.params.sessionId)
    const { playerId, questionIndex, voteValue } = request.body ?? {}

    if (session.current_phase !== 'question') {
      const error = new Error('Voting is closed right now.')
      error.statusCode = 400
      throw error
    }

    if (!playerId || voteValue === undefined || questionIndex === undefined) {
      const error = new Error('Vote payload is incomplete.')
      error.statusCode = 400
      throw error
    }

    const existingIndex = db.votes.findIndex(
      (vote) =>
        vote.session_id === session.id &&
        vote.player_id === playerId &&
        vote.question_index === questionIndex,
    )

    const vote = {
      id: existingIndex >= 0 ? db.votes[existingIndex].id : createId('vote'),
      session_id: session.id,
      player_id: playerId,
      question_index: questionIndex,
      vote_value: voteValue,
    }

    if (existingIndex >= 0) {
      db.votes[existingIndex] = vote
    } else {
      db.votes.push(vote)
    }

    response.status(201).json({ vote })
  } catch (error) {
    next(error)
  }
})

app.use((error, _request, response, _next) => {
  const statusCode = error.statusCode || 500
  response.status(statusCode).json({
    error: error.message || 'Unexpected server error.',
  })
})

app.use(express.static(distDir))

app.use((_request, response) => {
  response.sendFile(path.join(distDir, 'index.html'))
})

app.listen(port, () => {
  console.log(`Team Game portal server listening on port ${port}`)
})
