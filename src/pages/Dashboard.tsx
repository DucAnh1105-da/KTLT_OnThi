import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import type { Attempt, WrongEntry } from "../types"
import { getAllAttempts, getAllWrong } from "../lib/db"
import { computeDashboard, progressByChapter, recommendation, weakTopics, formatDate } from "../lib/stats"
import { chapterTitle, COURSE } from "../data/course"
import { Card, CardTitle, Badge, ProgressBar, EmptyState } from "../components/ui"

export default function Dashboard() {
  const [attempts, setAttempts] = useState<Attempt[]>([])
  const [wrong, setWrong] = useState<WrongEntry[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    Promise.all([getAllAttempts(), getAllWrong()])
      .then(([a, w]) => {
        if (!active) return
        setAttempts(a)
        setWrong(w)
      })
      .finally(() => active && setLoading(false))
    return () => {
      active = false
    }
  }, [])

  const stats = computeDashboard(attempts, wrong)
  const progress = progressByChapter(attempts)
  const weak = weakTopics(wrong, 5)
  const rec = recommendation(attempts, wrong)
  const latest = attempts[0]

  if (loading) return <p className="py-20 text-center text-sm text-ink-500">Đang tải dữ liệu...</p>

  return (
    <div className="space-y-6">
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-600 via-brand-600 to-brand-800 p-6 text-white shadow-lg sm:p-8">
        <div className="relative">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="slate">{COURSE_BADGE}</Badge>
            <Badge tone="slate">Nguồn: Lý thuyết KTLT.pdf</Badge>
          </div>
          <h1 className="mt-3 max-w-3xl text-2xl font-black leading-tight sm:text-3xl">
            Ôn thi Kỹ thuật lập trình cơ kỹ thuật — tự động, có giải thích và theo dõi tiến độ
          </h1>
          <p className="mt-2 max-w-3xl text-sm text-brand-100">{COURSE_DESCRIPTION}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link to="/practice" className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-brand-700 hover:bg-brand-50">
              Luyện tập ngay
            </Link>
            <Link to="/exam" className="inline-flex items-center gap-2 rounded-xl border border-white/40 px-4 py-2.5 text-sm font-bold text-white hover:bg-white/10">
              Bắt đầu thi thử
            </Link>
          </div>
        </div>
      </section>

      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Câu hỏi trong ngân hàng" value={String(COURSE.totalQuestions)} hint="9 chương" />
        <Stat label="Lượt thi/luyện" value={String(stats.totalAttempts)} hint={`${stats.finishedAttempts} lần đã hoàn thành`} />
        <Stat
          label="Điểm gần nhất"
          value={stats.latestScore === null ? "—" : `${stats.latestScore.toFixed(1)}/${stats.latestMax}`}
          hint={latest ? formatDate(latest.finishedAt ?? latest.createdAt) : "Chưa có lượt thi"}
        />
        <Stat label="Tỉ lệ đúng (đã trả lời)" value={stats.overallAccuracy === null ? "—" : `${stats.overallAccuracy}%`} hint={`${stats.totalCorrect} đúng · ${stats.totalWrong} sai`} />
      </section>

      <section className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardTitle subtitle="Tiến độ trả lời theo từng chương (dựa trên các lượt đã hoàn thành)">
            Tiến độ ôn tập theo chương
          </CardTitle>
          <div className="space-y-3">
            {progress.map((p) => (
              <div key={p.chapter}>
                <div className="mb-1 flex items-center justify-between gap-3 text-sm">
                  <Link to={`/practice?chapter=${p.chapter}`} className="font-semibold text-ink-800 hover:text-brand-700">
                    Chương {p.chapter}. {chapterTitle(p.chapter)}
                  </Link>
                  <span className="shrink-0 text-xs text-ink-500">
                    {p.bankCount} câu · {p.accuracy === null ? "chưa có dữ liệu" : `${p.accuracy}% đúng`}
                  </span>
                </div>
                <ProgressBar value={p.accuracy ?? 0} max={100} tone={p.accuracy === null ? "bg-ink-300" : p.accuracy >= 70 ? "bg-emerald-500" : p.accuracy >= 40 ? "bg-amber-500" : "bg-rose-500"} />
              </div>
            ))}
          </div>
        </Card>

        <div className="space-y-4">
          <Card>
            <CardTitle subtitle="Câu sai nhiều lần, chưa đánh dấu đã nắm vững">Cần ôn lại</CardTitle>
            {weak.length === 0 ? (
              <EmptyState title="Chưa có câu nào cần ôn">Làm một lượt thi hoặc luyện tập để bắt đầu theo dõi.</EmptyState>
            ) : (
              <ul className="space-y-2">
                {weak.map((w) => (
                  <li key={w.questionId} className="rounded-xl bg-ink-50 p-3">
                    <Link to="/wrong" className="block text-sm font-semibold text-ink-800 hover:text-brand-700">
                      {w.topic}
                    </Link>
                    <p className="text-xs text-ink-500">
                      Chương {w.chapter} · {w.wrongCount} lần sai · {w.correctCount} lần đúng
                    </p>
                  </li>
                ))}
              </ul>
            )}
            <Link to="/wrong" className="mt-3 inline-block text-sm font-semibold text-brand-700 hover:underline">
              Xem toàn bộ câu sai →
            </Link>
          </Card>

          <Card>
            <CardTitle>Đề tiếp theo được gợi ý</CardTitle>
            <p className="text-sm text-ink-600">{rec.reason}</p>
            <p className="mt-2 text-sm font-semibold text-ink-800">
              {rec.config.chapter === "all" ? "Toàn chương" : `Chương ${rec.config.chapter}`} · {rec.config.count} câu · 30 phút
            </p>
            <Link to="/exam" className="mt-3 inline-block text-sm font-semibold text-brand-700 hover:underline">
              Tạo đề từ gợi ý →
            </Link>
          </Card>
        </div>
      </section>

      <Card>
        <CardTitle subtitle="Những lượt gần nhất; điểm là điểm/thang điểm của đề">Lịch sử gần nhất</CardTitle>
        {attempts.length === 0 ? (
          <EmptyState title="Chưa có lượt làm bài">Hãy bắt đầu với luyện tập hoặc thi thử để lưu kết quả.</EmptyState>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-sm">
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
                {attempts.slice(0, 8).map((a) => (
                  <tr key={a.id} className="border-b border-ink-100">
                    <td className="py-2 text-ink-600">{formatDate(a.finishedAt ?? a.createdAt)}</td>
                    <td className="py-2">
                      <Badge tone={a.mode === "exam" ? "brand" : "green"}>{a.mode === "exam" ? "Thi thử" : "Luyện tập"}</Badge>
                    </td>
                    <td className="py-2 font-semibold">
                      {a.status === "finished" ? `${a.score.toFixed(1)}/${a.maxScore}` : "Đang làm"}
                    </td>
                    <td className="py-2 text-ink-600">
                      {a.correctCount}/{a.wrongCount}/{a.blankCount}
                    </td>
                    <td className="py-2 text-ink-600">—</td>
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

const COURSE_BADGE = "KTLT-CK"
const COURSE_DESCRIPTION =
  `Ngân hàng ${COURSE.totalQuestions} câu hỏi được trích từ tài liệu Kỹ thuật lập trình cơ kỹ thuật, gồm luyện tập theo chương, thi thử có thời gian, ngân hàng câu sai và thống kê tự động.`
