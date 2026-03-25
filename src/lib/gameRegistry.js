import * as hiveMind from '../games/hive-mind'
import * as teamGrid from '../games/team-grid'

export const gameRegistry = {
  hive_mind: hiveMind,
  team_grid: teamGrid,
}

export function getGameModule(gameType) {
  return gameRegistry[gameType] ?? null
}

export function getGameLibrary() {
  return Object.values(gameRegistry).map((game) => game.meta)
}
