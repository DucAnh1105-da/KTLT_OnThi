export function ScoreRing({ score, max, size = 160, label = "Điểm" }: { score: number; max: number; size?: number; label?: string }) {
  const pct = max > 0 ? Math.min(100, (score / max) * 100) : 0
  const stroke = 12
  const radius = (size - stroke) / 2
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (pct / 100) * circumference
  const color = pct >= 50 ? "stroke-brand-500" : pct >= 30 ? "stroke-amber-500" : "stroke-rose-500"

  return (
    <div className="relative inline-grid place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="currentColor" strokeWidth={stroke} className="text-ink-100" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={stroke}
          strokeLinecap="round"
          className={`${color} transition-all duration-700`}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
        />
      </svg>
      <div className="absolute text-center">
        <p className="text-2xl font-black text-ink-900">
          {score}
          <span className="text-sm font-semibold text-ink-500">/{max}</span>
        </p>
        <p className="text-xs font-semibold text-ink-500">{label}</p>
        <p className="text-xs font-bold text-brand-700">{Math.round(pct)}%</p>
      </div>
    </div>
  )
}
