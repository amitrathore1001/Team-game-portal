import { cn } from '../../lib/utils'

function Badge({ tone = 'neutral', className, children }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.24em]',
        tone === 'success' && 'bg-emerald-100 text-emerald-700',
        tone === 'warning' && 'bg-amber-100 text-amber-700',
        tone === 'dark' && 'bg-slate-900/70 text-slate-100',
        tone === 'neutral' && 'bg-slate-100 text-slate-600',
        className,
      )}
    >
      {children}
    </span>
  )
}

export default Badge
