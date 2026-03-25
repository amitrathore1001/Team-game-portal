export function getCurrentPrompt(session, sessionData) {
  return sessionData?.prompts?.[session.current_question_index] ?? ''
}

export function getVotesForQuestion(votes, questionIndex) {
  return votes.filter((vote) => vote.question_index === questionIndex)
}

export function getVoteSummary({ roster, votes, questionIndex }) {
  const currentVotes = getVotesForQuestion(votes, questionIndex)
  const voteMap = currentVotes.reduce((accumulator, vote) => {
    accumulator[vote.vote_value] = (accumulator[vote.vote_value] ?? 0) + 1
    return accumulator
  }, {})

  return roster
    .map((name) => ({
      name,
      votes: voteMap[name] ?? 0,
    }))
    .sort((left, right) => right.votes - left.votes || left.name.localeCompare(right.name))
}

export function getOverallScoreboard({ roster, votes }) {
  const voteMap = votes.reduce((accumulator, vote) => {
    accumulator[vote.vote_value] = (accumulator[vote.vote_value] ?? 0) + 1
    return accumulator
  }, {})

  return roster
    .map((name) => ({
      name,
      totalVotes: voteMap[name] ?? 0,
    }))
    .sort(
      (left, right) =>
        right.totalVotes - left.totalVotes || left.name.localeCompare(right.name),
    )
}
