import { useCallback, useEffect, useState } from 'react'

const POLL_INTERVAL_MS = 1200

async function apiRequest(path, options = {}) {
  const response = await fetch(path, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers ?? {}),
    },
    ...options,
  })

  const data = await response.json().catch(() => ({}))

  if (!response.ok) {
    throw new Error(data.error || 'Request failed.')
  }

  return data
}

export async function createSession({ gameType, hostId, roster, prompts }) {
  const data = await apiRequest('/api/sessions', {
    method: 'POST',
    body: JSON.stringify({
      gameType,
      hostId,
      roster,
      prompts,
    }),
  })

  return data.session
}

export async function joinPlayer({ sessionId, name, pin }) {
  const data = await apiRequest(`/api/sessions/${sessionId}/players`, {
    method: 'POST',
    body: JSON.stringify({ name, pin }),
  })

  return data.player
}

export async function submitVote({ sessionId, playerId, questionIndex, voteValue }) {
  const data = await apiRequest(`/api/sessions/${sessionId}/votes`, {
    method: 'POST',
    body: JSON.stringify({ playerId, questionIndex, voteValue }),
  })

  return data.vote
}

export async function startSession(sessionId) {
  return apiRequest(`/api/sessions/${sessionId}/start`, {
    method: 'POST',
  })
}

export async function revealCurrentQuestion(sessionId) {
  return apiRequest(`/api/sessions/${sessionId}/reveal`, {
    method: 'POST',
  })
}

export async function advanceQuestion(sessionId, totalQuestions) {
  return apiRequest(`/api/sessions/${sessionId}/advance`, {
    method: 'POST',
    body: JSON.stringify({ totalQuestions }),
  })
}

export function useSessionBundle(sessionId) {
  const [state, setState] = useState({
    session: null,
    sessionData: null,
    players: [],
    votes: [],
    isLoading: true,
    error: '',
  })

  const refresh = useCallback(async () => {
    if (!sessionId) {
      return
    }

    try {
      const data = await apiRequest(`/api/sessions/${sessionId}`)
      setState({
        ...data,
        isLoading: false,
        error: '',
      })
    } catch (error) {
      setState({
        session: null,
        sessionData: null,
        players: [],
        votes: [],
        isLoading: false,
        error: error.message,
      })
    }
  }, [sessionId])

  useEffect(() => {
    let cancelled = false

    async function load() {
      try {
        const data = await apiRequest(`/api/sessions/${sessionId}`)
        if (!cancelled) {
          setState({
            ...data,
            isLoading: false,
            error: '',
          })
        }
      } catch (error) {
        if (!cancelled) {
          setState({
            session: null,
            sessionData: null,
            players: [],
            votes: [],
            isLoading: false,
            error: error.message,
          })
        }
      }
    }

    load()
    const intervalId = window.setInterval(load, POLL_INTERVAL_MS)

    return () => {
      cancelled = true
      window.clearInterval(intervalId)
    }
  }, [sessionId])

  return {
    ...state,
    refresh,
  }
}
