import { useEffect, useRef, useState } from "react"

export function formatClock(totalSeconds: number): string {
  const s = Math.max(0, Math.ceil(totalSeconds))
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const r = s % 60
  if (h > 0) return `${h}:${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`
  return `${m}:${String(r).padStart(2, "0")}`
}

export function Timer({
  deadline,
  totalSec,
  onExpire,
  running = true,
}: {
  deadline: number | null
  totalSec: number
  onExpire?: () => void
  running?: boolean
}) {
  const [now, setNow] = useState(() => (deadline ? Math.max(0, deadline - Date.now()) / 1000 : totalSec))
  const callback = useRef(onExpire)
  useEffect(() => {
    callback.current = onExpire
  }, [onExpire])

  useEffect(() => {
    if (!running || !deadline) return
    const tick = () => {
      const remaining = Math.max(0, deadline - Date.now()) / 1000
      setNow(remaining)
      if (remaining === 0) callback.current?.()
    }
    tick()
    const id = window.setInterval(tick, 500)
    return () => window.clearInterval(id)
  }, [running, deadline])

  const pct = totalSec > 0 ? Math.min(100, (now / totalSec) * 100) : 0
  const urgent = now <= 60
  return (
    <div className="rounded-2xl border border-ink-200 bg-white px-4 py-3 shadow-sm">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-ink-500">Thời gian còn lại</p>
          <p className={`tabular-nums text-2xl font-black ${urgent ? "text-rose-600" : "text-ink-900"}`}>
            {formatClock(now)}
          </p>
        </div>
        <div className="text-right">
          <p className="text-xs text-ink-500">Đã dùng</p>
          <p className="tabular-nums text-sm font-semibold text-ink-700">{formatClock(Math.max(0, totalSec - now))}</p>
        </div>
      </div>
      <div className="mt-2 h-2 overflow-hidden rounded-full bg-ink-100">
        <div className={`h-full rounded-full ${urgent ? "bg-rose-500" : "bg-brand-500"}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  )
}
