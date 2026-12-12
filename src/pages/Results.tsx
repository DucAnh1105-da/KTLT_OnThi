import { useEffect, useMemo, useState } from "react"
import { Link, useNavigate, useParams } from "react-router-dom"
import type { Attempt, ExamItem } from "../types"
import { getAttempt, saveAttempt } from "../lib/db"
import { buildAttempt } from "../lib/build"
import { finalizeAttempt } from "../lib/scoring"
import { formatDate, formatDuration } from "../lib/stats"
import { Card, CardTitle, Button, Badge, ProgressBar, EmptyState } from "../components/ui"
import { ScoreRing } from "../components/ScoreRing"
import { QuestionBody } from "../components/QuestionViews"

type BreakdownRow = { key: string; correct: number; wrong: number; blank: number }

export default function Results() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [attempt, setAttempt] = useState<Attempt | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    ;(async () => {
      const a = id ? await getAttempt(id) : null
      if (active) setAttempt(a)
      if (active) setLoading(false)
    })()
    return () => {
      active = false
    }
  }, [id])

  const answers = useMemo(() => new Map((attempt?.answers ?? []).map((a) => [a.questionId, a])), [attempt])
  const items = attempt?.items ?? []

  const breakdown = (key: "chapter" | "cognitive") => {
    const map = new Map<string, BreakdownRow>()
    for (const item of items) {
      const k = item[key]
      const row = map.get(k) ?? { key: k, correct: 0, wrong: 0, blank: 0 }
      const ans = answers.get(item.questionId)
      if (!ans || ans.selected === null || ans.selected === undefined) row.blank += 1
      else if (ans.correct) row.correct += 1
      else row.wrong += 1
      map.set(k, row)
    }
    return Array.from(map.values()).sort((a, b) => a.key.localeCompare(b.key, "vi"))
  }

  const byChapter = breakdown("chapter")
  const byCognitive = breakdown("cognitive")

  const answered = items.filter((i) => {
    const a = answers.get(i.questionId)
    return a && a.selected !== null && a.selected !== undefined
  }).length
  const accuracy = answered > 0 ? Math.round(((attempt?.correctCount ?? 0) / answered) * 1000) / 10 : 0
  const elapsed = attempt ? attempt.elapsedSec || (attempt.finishedAt ? Math.round((attempt.finishedAt - attempt.startedAt) / 1000) : 0) : 0
  const wrongIds = items.filter((i) => {
    const a = answers.get(i.questionId)
    return !a || a.selected === null || a.selected === undefined || !a.correct
  }).map((i) => i.questionId)

  if (loading) return <p className="py-20 text-center text-sm text-ink-500">Đang tải kết quả...</p>
  if (!attempt) {
    return (
      <EmptyState title="Không tìm thấy lượt làm bài">
        <Button className="mt-4" onClick={() => navigate("/")}>Về tổng quan</Button>
      </EmptyState>
    )
  }

  async function practiceWrong() {
    if (wrongIds.length === 0) return
    const a = buildAttempt({
      mode: "practice",
      title: "Luyện lại câu sai",
      chapter: "all",
      difficulty: "all",
      types: ["mcq", "tf", "fill", "short"],
      count: wrongIds.length,
      shuffle: true,
      timeLimitSec: null,
      wrongQuestionIds: wrongIds,
    })
    await saveAttempt(a)
    navigate(`/practice/${a.id}`)
  }

  async function replay() {
    if (!attempt) return
    // Tạo lượt mới từ cấu hình cũ
    const fresh = buildAttempt({
      mode: attempt.mode,
      title: attempt.mode === "exam" ? "Đề thi thử" : "Luyện tập",
      chapter: attempt.config.chapter,
      difficulty: attempt.config.difficulty,
      types: attempt.config.types,
      count: attempt.config.count,
      shuffle: attempt.config.shuffle,
      timeLimitSec: attempt.config.timeLimitSec,
    })
    await saveAttempt(fresh)
    navigate(attempt.mode === "exam" ? `/exam/${fresh.id}` : `/practice/${fresh.id}`)
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link to="/" className="text-sm font-semibold text-brand-700 hover:underline">← Tổng quan</Link>
          <h1 className="mt-1 text-2xl font-black text-ink-900">{attempt.title}</h1>
          <p className="text-sm text-ink-500">
            {formatDate(attempt.finishedAt ?? attempt.createdAt)} · {attempt.mode === "exam" ? "Thi thử" : "Luyện tập"} ·{" "}
            {attempt.status === "finished" ? "Đã hoàn thành" : "Đang làm dở"}
          </p>
        </div>
        <Badge tone={attempt.status === "finished" ? "green" : "amber"}>{attempt.status === "finished" ? "Đã nộp" : "Đang làm"}</Badge>
      </div>

      {attempt.status !== "finished" && (
        <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
          Lượt này chưa được nộp. Bạn có thể tiếp tục hoặc nộp bài để có kết quả chính thức.
          <div className="mt-3 flex gap-2">
            <Button onClick={() => navigate(attempt.mode === "exam" ? `/exam/${attempt.id}` : `/practice/${attempt.id}`)}>Tiếp tục làm bài</Button>
            <Button
              variant="secondary"
              onClick={() => {
                const finished = finalizeAttempt(attempt, attempt.answers)
                void saveAttempt(finished).then(() => navigate(`/results/${finished.id}`))
              }}
            >
              Nộp bài ngay
            </Button>
          </div>
        </div>
      )}

      <section className="grid gap-4 md:grid-cols-[auto_1fr]">
        <Card className="flex flex-col items-center justify-center">
          <ScoreRing score={attempt.score} max={attempt.maxScore} label={attempt.mode === "exam" ? "Điểm thi" : "Điểm luyện tập"} />
          <p className="mt-3 text-sm text-ink-600">
            {attempt.score.toFixed(1)}/{attempt.maxScore} · tương đương {(attempt.maxScore ? (attempt.score / attempt.maxScore) * 10 : 0).toFixed(2)}/10
          </p>
        </Card>

        <Card>
          <CardTitle>Kết quả tổng quan</CardTitle>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <Mini label="Câu đúng" value={String(attempt.correctCount)} tone="text-emerald-700" />
            <Mini label="Câu sai" value={String(attempt.wrongCount)} tone="text-rose-700" />
            <Mini label="Câu bỏ trống" value={String(attempt.blankCount)} tone="text-ink-700" />
            <Mini label="Đã trả lời" value={`${answered}/${items.length}`} />
            <Mini label="Tỉ lệ đúng" value={`${accuracy}%`} />
            <Mini label="Thời gian" value={formatDuration(elapsed)} />
          </div>
          <div className="mt-4">
            <div className="mb-1 flex justify-between text-xs text-ink-500">
              <span>Hoàn thành</span>
              <span>{Math.round((answered / Math.max(1, items.length)) * 100)}%</span>
            </div>
            <ProgressBar value={answered} max={items.length} />
          </div>
        </Card>
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardTitle>Kết quả theo chương</CardTitle>
          <div className="space-y-2">
            {byChapter.map((r) => (
              <div key={r.key}>
                <div className="flex justify-between text-sm">
                  <span className="font-semibold">Chương {r.key}</span>
                  <span className="text-ink-500">
                    {r.correct} đúng · {r.wrong} sai · {r.blank} trống
                  </span>
                </div>
                <ProgressBar value={r.correct} max={Math.max(1, r.correct + r.wrong + r.blank)} tone="bg-brand-500" />
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <CardTitle>Kết quả theo mức độ nhận thức</CardTitle>
          <div className="space-y-2">
            {byCognitive.map((r) => (
              <div key={r.key}>
                <div className="flex justify-between text-sm">
                  <span className="font-semibold">{r.key}</span>
                  <span className="text-ink-500">
                    {r.correct} · {r.wrong} · {r.blank}
                  </span>
                </div>
                <ProgressBar value={r.correct} max={Math.max(1, r.correct + r.wrong + r.blank)} tone="bg-emerald-500" />
              </div>
            ))}
          </div>
        </Card>
      </section>

      <Card>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <CardTitle>Xem lại từng câu</CardTitle>
          <div className="flex gap-2">
            <Button variant="secondary" onClick={practiceWrong} disabled={wrongIds.length === 0}>
              Luyện lại {wrongIds.length} câu sai
            </Button>
            <Button variant="secondary" onClick={replay}>
              Làm lại đề
            </Button>
          </div>
        </div>

        <div className="mt-3 space-y-3">
          {items.map((item, i) => {
            const ans = answers.get(item.questionId)
            const ok = ans ? ans.correct : false
            return (
              <div key={item.questionId} className={`rounded-xl border p-4 ${ok ? "border-emerald-200 bg-emerald-50/40" : "border-rose-200 bg-rose-50/30"}`}>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone={ok ? "green" : "rose"}>{ok ? "Đúng" : ans?.selected === null || ans?.selected === undefined ? "Bỏ trống" : "Sai"}</Badge>
                  <Badge>Câu {i + 1}</Badge>
                  <Badge tone="slate">Chương {item.chapter}</Badge>
                  <Badge tone="brand">{item.topic}</Badge>
                  <span className="ml-auto text-xs text-ink-500">{item.points} điểm</span>
                </div>
                <div className="mt-2">
                  <QuestionBody text={item.text} />
                </div>
                <div className="mt-2 grid gap-1 text-sm sm:grid-cols-2">
                  <p>
                    <span className="font-semibold">Đáp án của bạn:</span>{" "}
                    {ans && ans.selected !== null && ans.selected !== undefined ? answerText(item, ans.selected) : "Bỏ trống"}
                  </p>
                  {!ok && (
                    <p>
                      <span className="font-semibold">Đáp án đúng:</span> {answerText(item, item.answer)}
                    </p>
                  )}
                </div>
                <p className="mt-2 text-sm leading-relaxed text-ink-700">{item.explanation}</p>
                {item.solution && <p className="mt-1 text-sm leading-relaxed text-ink-700">{item.solution}</p>}
                <p className="mt-1 text-xs text-ink-500">Nguồn: {item.source}</p>
              </div>
            )
          })}
        </div>
      </Card>
    </div>
  )
}

function Mini({ label, value, tone = "text-ink-900" }: { label: string; value: string; tone?: string }) {
  return (
    <div className="rounded-xl bg-ink-50 p-3">
      <p className="text-xs text-ink-500">{label}</p>
      <p className={`text-lg font-black ${tone}`}>{value}</p>
    </div>
  )
}

function answerText(item: ExamItem, selected: string | number): string {
  if (typeof selected === "number") return item.options[selected] ?? String(selected)
  return String(selected)
}
