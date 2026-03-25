import { LayoutGrid, Rocket } from 'lucide-react'
import Card from '../../components/ui/Card'

function PlaceholderView({ mode = 'setup' }) {
  const copy = {
    setup: {
      title: 'The Team Grid is almost ready',
      body:
        'This module is already reserved in the architecture, so you can ship it later without rewriting the dashboard, host, or player shell.',
    },
    host: {
      title: 'Host module coming soon',
      body:
        'When Team Grid is implemented, the host route will load it dynamically from the same game registry based on session game type.',
    },
    play: {
      title: 'Player module coming soon',
      body:
        'The mobile player experience for Team Grid can be built as a self-contained module inside this folder.',
    },
  }[mode]

  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <Card className="p-8">
        <div className="flex h-14 w-14 items-center justify-center rounded-3xl bg-amber-50 text-amber-600">
          {mode === 'setup' ? <Rocket className="h-6 w-6" /> : <LayoutGrid className="h-6 w-6" />}
        </div>
        <h1 className="mt-6 font-display text-4xl text-slate-950">{copy.title}</h1>
        <p className="mt-4 max-w-2xl text-base leading-7 text-slate-600">{copy.body}</p>
      </Card>
    </div>
  )
}

export default PlaceholderView
