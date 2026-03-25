import { Link } from 'react-router-dom'
import { ArrowRight, Layers3, Rocket, Sparkles } from 'lucide-react'
import Badge from '../components/ui/Badge'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'
import { getGameLibrary } from '../lib/gameRegistry'

function DashboardPage() {
  const games = getGameLibrary()

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(14,165,233,0.12),_transparent_28%),radial-gradient(circle_at_bottom_right,_rgba(16,185,129,0.10),_transparent_24%),linear-gradient(180deg,_#f8fbff_0%,_#ffffff_100%)] px-5 py-6 lg:px-8 lg:py-8">
      <div className="mx-auto max-w-7xl space-y-8">
        <header className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <Card className="p-8">
            <Badge tone="success">Admin Hub</Badge>
            <h1 className="mt-5 font-display text-5xl leading-tight text-slate-950">
              TeamPlay Hub
            </h1>
            <p className="mt-4 max-w-2xl text-lg leading-8 text-slate-600">
              A modular B2B SaaS control center for remote team mini-games. The
              shell handles routing, session state, and game loading, while each
              game module stays isolated in its own folder.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/dashboard/setup/hive_mind">
                <Button asChild>
                  <span>
                    Launch Hive Mind
                    <ArrowRight className="h-4 w-4" />
                  </span>
                </Button>
              </Link>
            </div>
          </Card>

          <Card className="grid gap-4 p-8 sm:grid-cols-2">
            <div className="rounded-[24px] border border-slate-100 bg-slate-50 p-5">
              <Sparkles className="h-6 w-6 text-sky-600" />
              <div className="mt-5 text-sm uppercase tracking-[0.24em] text-slate-500">
                Templates
              </div>
              <div className="mt-2 font-display text-4xl text-slate-950">2</div>
            </div>

            <div className="rounded-[24px] border border-slate-100 bg-slate-50 p-5">
              <Layers3 className="h-6 w-6 text-emerald-600" />
              <div className="mt-5 text-sm uppercase tracking-[0.24em] text-slate-500">
                Dynamic loader
              </div>
              <div className="mt-2 font-display text-4xl text-slate-950">
                Ready
              </div>
            </div>

            <div className="rounded-[24px] border border-slate-100 bg-slate-50 p-5 sm:col-span-2">
              <Rocket className="h-6 w-6 text-violet-600" />
              <p className="mt-5 text-sm leading-7 text-slate-600">
                New game types plug into the existing setup, host, and player
                flows through a shared registry rather than bespoke routes.
              </p>
            </div>
          </Card>
        </header>

        <section className="space-y-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.28em] text-sky-600">
              Game Library
            </p>
            <h2 className="mt-2 font-display text-4xl text-slate-950">
              Available templates
            </h2>
          </div>

          <div className="grid gap-5 lg:grid-cols-2">
            {games.map((game) => (
              <Card key={game.type} className="flex flex-col justify-between p-7">
                <div>
                  <Badge tone={game.status === 'active' ? 'success' : 'warning'}>
                    {game.status === 'active' ? 'Active' : 'Coming Soon'}
                  </Badge>
                  <h3 className="mt-5 font-display text-3xl text-slate-950">
                    {game.name}
                  </h3>
                  <p className="mt-3 text-base leading-7 text-slate-600">
                    {game.description}
                  </p>
                </div>

                <div className="mt-8">
                  {game.status === 'active' ? (
                    <Link to={`/dashboard/setup/${game.type}`}>
                      <Button asChild>
                        <span>
                          Configure game
                          <ArrowRight className="h-4 w-4" />
                        </span>
                      </Button>
                    </Link>
                  ) : (
                    <Button variant="secondary" disabled>
                      Module reserved
                    </Button>
                  )}
                </div>
              </Card>
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}

export default DashboardPage
