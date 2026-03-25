import PlaceholderView from './PlaceholderView'

export const meta = {
  type: 'team_grid',
  name: 'The Team Grid',
  status: 'coming_soon',
  description:
    'A future game module reserved in the system and ready to plug into the shared shell.',
}

export function SetupView() {
  return PlaceholderView({ mode: 'setup' })
}

export function HostView() {
  return PlaceholderView({ mode: 'host' })
}

export function PlayerView() {
  return PlaceholderView({ mode: 'play' })
}
