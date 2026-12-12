import { useEffect, useMemo, useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import type { Attempt, WrongEntry } from "../types"
import { getAllAttempts, getAllWrong, saveAttempt } from "../lib/db"
import { buildAttempt } from "../lib/build"
import { computeDashboard, progressByChapter, recommendation, weakTopics, formatDate, formatDuration } from "../lib/stats"
import { Card, CardTitle, Button, Badge, ProgressBar, EmptyState } from "../components/ui"
import { QUESTIONS } from "../lib/questions"

export default function Stats() {
  const navigate = useNavigate()
  const [attempts, setAttempts] = useState<Attempt[]>([])
  const [wrong, setWrong] = useState<WrongEntry[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    Promise.all([getAllAttempts(), getAllWrong()]).then(([a, w]) => {
      if (!active) return
      setAttempts(a)
      setWrong(w)
      setLoading(false)
    })
    return () => {
      active = false
    }
  }, [])

  const stats = computeDashboard(attempts, wrong)
  const progress = useMemo(() => progressByChapter(attempts), [attempts, wrong])
  const weak = useMemo(() => weakTopics(wrong, 12), [wrong])
  const rec = useMemo(() => recommendation(attempts, wrong), [attempts, wrong])
  const finished = attempts.filter((a) => a.status === "finished")

  const avg = finished.length
    ? finished.reduce((s, a) => s + a.score / Math.max(1, a.maxScore), 0) / finished.length
    : 0
  const best = finished.length ? Math.max(...finished.map((a) => a.score / Math.max(1, a.maxScore))) : 0

  async function startRec() {
    const a = buildAttempt({
      mode: "exam",
      title: "Đề thi thử đề xuất",
      chapter: rec.config.chapter,
      difficulty: rec.config.difficulty,
      types: rec.config.types,
      count: rec.config.count,
      shuffle: rec.config.shuffle,
      timeLimitSec: rec.config.timeLimitSec,
    })
    await saveAttempt(a)
    navigate(`/exam/${a.id}`)
  }

  if (loading) return <p className="py-20 text-center text-sm text-ink-500">Đang tính thống kê...</p>

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-black text-ink-900">Thống kê kết quả</h1>
        <p className="mt-1 text-sm text-ink-500">Thị trường kiến thức của bạn dựa trên các lượt đã hoàn thành và ngân hàng câu sai.</p>
      </div>

      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Số lượt đã hoàn thành" value={String(finished.length)} hint={`${attempts.length} lượt (gồm đang làm)`} />
        <Stat label="Điểm trung bình (thang 10)" value={(avg * 10).toFixed(2)} hint="Tính theo điểm/tổng điểm" />
        <Stat label="Điểm cao nhất (thang 10)" value={(best * 10).toFixed(2)} hint="Lượt tốt nhất" />
        <Stat label="Tỉ lệ đúng" value={stats.overallAccuracy === null ? "—" : `${stats.overallAccuracy}%`} hint={`${stats.totalCorrect} đúng · ${stats.totalWrong} sai`} />
      </section>

      <Card>
        <CardTitle subtitle="Mỗi cột là một lượt đã hoàn thành, chiều cao tỷ lệ điểm/tổng điểm">Diễn biến điểm</CardTitle>
        {finished.length === 0 ? (
          <EmptyState title="Chưa có dữ liệu biểu đồ">Hoàn thành một lượt thi hoặc luyện tập để xem diễn biến.</EmptyState>
        ) : (
          <div className="flex h-40 items-end gap-2 overflow-x-auto pb-1">
            {finished.slice(-20).map((a) => {
              const pct = Math.max(2, (a.score / Math.max(1, a.maxScore)) * 100)
              return (
                <div key={a.id} className="flex min-w-[34px] flex-1 flex-col items-center gap-1">
                  <div className="flex h-28 w-full items-end rounded-t bg-brand-100">
                    <div className="w-full rounded-t bg-brand-500" style={{ height: `${pct}%` }} title={`${a.score}/${a.maxScore}`} />
                  </div>
                  <span className="text-[10px] text-ink-500">{new Date(a.finishedAt ?? a.createdAt).toLocaleDateString("vi-VN")}</span>
                </div>
              )
              })}
          </div>
        )}
      </Card>

      <section className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardTitle subtitle="Lượt thi/luyện gần nhất; điểm là điểm/tổng điểm">Lịch sử làm bài</CardTitle>
          {attempts.length === 0 ? (
            <EmptyState title="Chưa có lượt làm bài">Bắt đầu với luyện tập hoặc thi thử.</EmptyState>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-sm">
                <thead>
                  <tr className="border-b border-ink-200 text-left text-xs uppercase tracking-wide text-ink-500">
                    <th className="py-2">Ngày</th>
                    <th className="py-2">Loại</th>
                    <th className="py-2">Điểm</th>
                    <th className="py-2">Đúng/Sai/Trống</th>
                    <th className="py-2">Thời gian</th>
                    <th className="py-2" />
                  </tr>
                </thead>
                <tbody>
                  {attempts.slice(0, 30).map((a) => (
                    <tr key={a.id} className="border-b border-ink-100">
                      <td className="py-2 text-ink-600">{formatDate(a.finishedAt ?? a.createdAt)}</td>
                      <td className="py-2">
                        <Badge tone={a.mode === "exam" ? "brand" : "green"}>{a.mode === "exam" ? "Thi thử" : "Luyện tập"}</Badge>
                      </td>
                      <td className="py-2 font-semibold">{a.status === "finished" ? `${a.score.toFixed(1)}/${a.maxScore}` : "Đang làm"}</td>
                      <td className="py-2 text-ink-600">
                        {a.correctCount}/{a.wrongCount}/{a.blankCount}
                      </td>
                      <td className="py-2 text-ink-600">{formatDuration(a.elapsedSec || (a.finishedAt ? a.finishedAt - a.startedAt : 0))}</td>
                      <td className="py-2 text-right">
                        <Link to={`/results/${a.id}`} className="font-semibold text-brand-700 hover:underline">
                          Xem
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        <div className="space-y-4">
          <Card>
            <CardTitle>Đề tiếp theo được gợi ý</CardTitle>
            <p className="text-sm text-ink-600">{rec.reason}</p>
            <p className="mt-2 text-sm font-semibold text-ink-800">
              {rec.config.chapter === "all" ? "Toàn chương" : `Chương ${rec.config.chapter}`} · {rec.config.count} câu ·{" "}
              {Math.round((rec.config.timeLimitSec ?? 0) / 60)} phút
            </p>
            <Button className="mt-3 w-full" onClick={startRec}>
              Tạo đề gợi ý
            </Button>
          </Card>

          <Card>
            <CardTitle subtitle="Câu sai nhiều lần, chưa đánh dấu nắm vững">Chủ đề cần ôn</CardTitle>
            {weak.length === 0 ? (
              <EmptyState title="Không có chủ đề yếu">Bạn đã làm chủ toàn bộ câu trong ngân hàng câu sai.</EmptyState>
            ) : (
              <ul className="space-y-2">
                {weak.map((w) => (
                  <li key={w.questionId} className="rounded-xl bg-ink-50 p-2.5 text-sm">
                    <span className="font-semibold text-ink-800">{w.topic}</span>
                    <span className="text-ink-500"> · Chương {w.chapter} · {w.wrongCount} sai</span>
                  </li>
                ))}
              </ul>
            )}
            <Link to="/wrong" className="mt-3 inline-block text-sm font-semibold text-brand-700 hover:underline">
              Quản lý câu sai →
            </Link>
          </Card>
        </div>
      </section>

      <Card>
        <CardTitle subtitle="Số câu hỏi trong ngân hàng và số lượt liên quan đến từng chương">Tiến độ theo chương</CardTitle>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm">
            <thead>
              <tr className="border-b border-ink-200 text-left text-xs uppercase tracking-wide text-ink-500">
                <th className="py-2">Chương</th>
                <th className="py-2">Câu hỏi</th>
                <th className="py-2">Lượt liên quan</th>
                <th className="py-2">Đúng/Sai/Trống</th>
                <th className="py-2">Tỉ lệ đúng</th>
              </tr>
            </thead>
            <tbody>
              {progress.map((p) => (
                <tr key={p.chapter} className="border-b border-ink-100">
                  <td className="py-2 font-semibold">Chương {p.chapter}</td>
                  <td className="py-2 text-ink-600">{p.bankCount}</td>
                  <td className="py-2 text-ink-600">{p.attempts}</td>
                  <td className="py-2 text-ink-600">
                    {p.correct}/{p.wrong}/{p.blank}
                  </td>
                  <td className="py-2">
                    <div className="flex items-center gap-2">
                      <div className="w-24">
                        <ProgressBar value={p.accuracy ?? 0} max={100} tone={p.accuracy === null ? "bg-ink-300" : p.accuracy >= 70 ? "bg-emerald-500" : p.accuracy >= 40 ? "bg-amber-500" : "bg-rose-500"} />
                      </div>
                      <span className="w-14 text-xs text-ink-500">{p.accuracy === null ? "—" : `${p.accuracy}%`}</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Card>
        <CardTitle>Phân bố ngân hàng câu hỏi</CardTitle>
        <div className="flex flex-wrap gap-2">
          {Array.from(new Set(QUESTIONS.map((q) => q.type))).map((t) => (
            <Badge key={t} tone="slate">
              {t}: {QUESTIONS.filter((q) => q.type === t).length}
            </Badge>
          ))}
          <Badge tone="brand">Tổng: {QUESTIONS.length}</Badge>
        </div>
      </Card>
    </div>
  )
}

function Stat({ label, value, hint }: { label: string; value: string; hint: string }) {
  return (
    <div className="card p-4">
      <p className="text-xs font-semibold uppercase tracking-wide text-ink-500">{label}</p>
      <p className="mt-2 text-2xl font-black text-ink-900">{value}</p>
      <p className="mt-1 text-xs text-ink-500">{hint}</p>
    </div>
  )
}
