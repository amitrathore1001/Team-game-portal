import { cn } from '../../lib/utils'

function Card({ className, children }) {
  return (
    <div
      className={cn(
        'rounded-[28px] border border-white/60 bg-white/85 shadow-[0_28px_80px_rgba(15,23,42,0.10)] backdrop-blur-xl',
        className,
      )}
    >
      {children}
    </div>
  )
}

export default Card
