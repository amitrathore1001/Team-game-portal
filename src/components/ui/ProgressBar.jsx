function ProgressBar({ value, total }) {
  const percentage = total > 0 ? Math.min(100, (value / total) * 100) : 0

  return (
    <div className="h-3 w-full overflow-hidden rounded-full bg-slate-800/70">
      <div
        className="h-full rounded-full bg-gradient-to-r from-sky-400 via-cyan-300 to-emerald-300 transition-[width] duration-500"
        style={{ width: `${percentage}%` }}
      />
    </div>
  )
}

export default ProgressBar
