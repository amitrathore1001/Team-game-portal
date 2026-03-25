import { cn } from '../../lib/utils'

function Button({
  asChild = false,
  className,
  variant = 'primary',
  children,
  ...props
}) {
  const Comp = asChild ? 'span' : 'button'

  return (
    <Comp
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-semibold transition duration-200 disabled:cursor-not-allowed',
        variant === 'primary' &&
          'bg-sky-500 text-slate-950 shadow-[0_18px_45px_rgba(14,165,233,0.35)] hover:bg-sky-400 disabled:bg-slate-500 disabled:text-slate-200',
        variant === 'secondary' &&
          'border border-slate-300/80 bg-white text-slate-900 hover:border-sky-300 hover:text-sky-700 disabled:opacity-60',
        variant === 'ghost' &&
          'border border-white/15 bg-slate-900/40 text-slate-100 hover:border-sky-400 hover:text-sky-300 disabled:opacity-60',
        className,
      )}
      {...props}
    >
      {children}
    </Comp>
  )
}

export default Button
