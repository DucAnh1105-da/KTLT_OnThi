import { useEffect, useRef, useState } from "react"
import { Link, useNavigate, useParams } from "react-router-dom"
import type { AnswerValue, Attempt, ExamItem } from "../types"
import { getAttempt, saveAttempt } from "../lib/db"
import { finalizeAttempt, gradeExamItem } from "../lib/scoring"
import { Timer } from "../components/Timer"
import { Card, CardTitle, Button, Badge, ProgressBar, EmptyState } from "../components/ui"
import { QuestionBody, OptionList, TextField } from "../components/QuestionViews"

export default function Exam() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [attempt, setAttempt] = useState<Attempt | null>(null)
  const [loading, setLoading] = useState(true)
  const [index, setIndex] = useState(0)
  const [flagged, setFlagged] = useState<Set<string>>(new Set())
  const [draft, setDraft] = useState("")
  const [showConfirm, setShowConfirm] = useState(false)
  const submittingRef = useRef(false)

  useEffect(() => {
    let active = true
    ;(async () => {
      const a = id ? await getAttempt(id) : null
      if (!active) return
      if (!a) {
        setLoading(false)
        return
      }
      if (a.status === "finished") {
        navigate(`/results/${a.id}`, { replace: true })
        return
      }
      setAttempt(a)
      const first = a.answers.find((x) => x.questionId === a.items[0]?.questionId)
      setDraft(typeof first?.selected === "string" ? (first.selected as string) : "")
      setLoading(false)
    })()
    return () => {
      active = false
    }
  }, [id, navigate])

  const current: ExamItem | undefined = attempt?.items[index]
  const currentAnswer = attempt?.answers.find((a) => a.questionId === current?.questionId)

  const deadline = attempt?.timeLimitSec ? attempt.startedAt + attempt.timeLimitSec * 1000 : null
  const answeredCount = attempt?.answers.filter((a) => a.selected !== null && a.selected !== undefined).length ?? 0
  const flaggedCount = attempt ? attempt.items.filter((i) => flagged.has(i.questionId)).length : 0

  async function persist(next: Attempt) {
    setAttempt(next)
    await saveAttempt(next)
  }

  async function updateAnswer(item: ExamItem, selected: AnswerValue) {
    if (!attempt) return
    const result = gradeExamItem(item, selected)
    const answers = attempt.answers.filter((a) => a.questionId !== item.questionId)
    answers.push({
      questionId: item.questionId,
      selected,
      correct: result.correct,
      points: result.points,
      maxPoints: item.points,
      answeredAt: Date.now(),
    })
    await persist({ ...attempt, answers })
  }

  function goTo(nextIndex: number) {
    if (!attempt) return
    const item = attempt.items[nextIndex]
    if (!item) return
    setIndex(nextIndex)
    const ans = attempt.answers.find((a) => a.questionId === item.questionId)
    setDraft(typeof ans?.selected === "string" ? (ans.selected as string) : "")
  }

  function toggleFlag() {
    if (!current) return
    setFlagged((prev) => {
      const next = new Set(prev)
      if (next.has(current.questionId)) next.delete(current.questionId)
      else next.add(current.questionId)
      return next
    })
  }

  async function submit() {
    if (!attempt || submittingRef.current) return
    submittingRef.current = true
    const finished = finalizeAttempt(attempt, attempt.answers)
    await saveAttempt(finished)
    navigate(`/results/${finished.id}`, { replace: true })
  }

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const target = e.target as HTMLElement | null
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable)) return
      if (!attempt || !current) return
      if (e.key >= "1" && e.key <= "4") {
        const n = Number(e.key) - 1
        if (n < current.options.length) {
          e.preventDefault()
          void updateAnswer(current, n)
        }
      } else if (e.key === "ArrowRight") {
        e.preventDefault()
        goTo(Math.min(attempt.items.length - 1, index + 1))
      } else if (e.key === "ArrowLeft") {
        e.preventDefault()
        goTo(Math.max(0, index - 1))
      } else if (e.key.toLowerCase() === "f") {
        e.preventDefault()
        toggleFlag()
      } else if (e.key === "Enter") {
        e.preventDefault()
        if (index < attempt.items.length - 1) goTo(index + 1)
        else setShowConfirm(true)
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [attempt, current, index])

  if (loading) return <p className="py-20 text-center text-sm text-ink-500">Đang tải đề thi...</p>
  if (!attempt || !current) {
    return (
      <EmptyState title="Không tìm thấy đề thi">
        <Button className="mt-4" onClick={() => navigate("/exam")}>Cấu hình đề thi mới</Button>
      </EmptyState>
    )
  }

  const isLast = index === attempt.items.length - 1
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link to="/exam" className="text-sm font-semibold text-brand-700 hover:underline">
            ← Cấu hình đề thi
          </Link>
          <h1 className="mt-1 text-2xl font-black text-ink-900">{attempt.title}</h1>
          <p className="text-sm text-ink-500">
            Câu {index + 1}/{attempt.items.length} · {answeredCount} đã trả lời · {flaggedCount} đánh dấu
          </p>
        </div>
        {attempt.timeLimitSec ? (
          <Timer deadline={deadline} totalSec={attempt.timeLimitSec} onExpire={() => submit()} running={attempt.status === "in_progress"} />
        ) : (
          <div className="rounded-2xl border border-ink-200 bg-white px-4 py-3 text-sm text-ink-600 shadow-sm">
            Không giới hạn thời gian
          </div>
        )}
      </div>

      <ProgressBar value={answeredCount} max={attempt.items.length} />

      <div className="grid gap-4 lg:grid-cols-[1fr_260px]">
        <Card>
          <div className="flex flex-wrap items-center gap-2">
            <Badge>Chương {current.chapter}</Badge>
            <Badge tone="brand">{current.topic}</Badge>
            <Badge tone="slate">{current.cognitive}</Badge>
            <Badge tone="green">{current.type === "mcq" ? "Trắc nghiệm" : current.type === "tf" ? "Đúng/Sai" : current.type === "fill" ? "Điền khuyết" : "Trả lời ngắn"}</Badge>
            <span className="ml-auto text-xs text-ink-500">{current.points} điểm</span>
          </div>

          <div className="mt-4">
            <QuestionBody text={current.text} />
          </div>

          {current.type === "mcq" || current.type === "tf" ? (
            <OptionList
              options={current.options}
              selected={currentAnswer?.selected ?? null}
              onSelect={(i) => void updateAnswer(current, i)}
              disabled={false}
            />
          ) : (
            <div className="mt-4">
              <TextField
                value={draft}
                onChange={(v) => {
                  setDraft(v)
                  void updateAnswer(current, v)
                }}
                placeholder={current.type === "fill" ? "Nhập đáp án..." : "Trả lời ngắn..."}
                disabled={false}
                inputMode="text"
              />
            </div>
          )}

          <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
            <div className="flex gap-2">
              <Button variant="secondary" disabled={index === 0} onClick={() => goTo(index - 1)}>
                ← Câu trước
              </Button>
              <Button variant="secondary" onClick={toggleFlag}>
                {flagged.has(current.questionId) ? "Bỏ đánh dấu" : "Đánh dấu xem lại"}
              </Button>
            </div>
            {isLast ? (
              <Button onClick={() => setShowConfirm(true)} className="px-5">
                Nộp bài →
              </Button>
            ) : (
              <Button onClick={() => goTo(index + 1)} className="px-5">
                Câu tiếp theo →
              </Button>
            )}
          </div>
          <p className="mt-3 text-xs text-ink-500">
            Mẹo: phím 1–4 chọn đáp án, ←/→ chuyển câu, F đánh dấu, Enter đi tiếp. Không thấy đáp án cho đến khi nộp bài.
          </p>
        </Card>

        <Card>
          <CardTitle>Danh sách câu hỏi</CardTitle>
          <div className="grid grid-cols-5 gap-2">
            {attempt.items.map((item, i) => {
              const ans = attempt.answers.find((a) => a.questionId === item.questionId)
              const isAnswered = ans?.selected !== null && ans?.selected !== undefined
              const isFlagged = flagged.has(item.questionId)
              const classes = isFlagged
                ? "bg-amber-100 text-amber-900 border-amber-300"
                : isAnswered
                  ? "bg-brand-50 text-brand-800 border-brand-300"
                  : "bg-white text-ink-600 border-ink-200"
              return (
                <button
                  key={item.questionId}
                  type="button"
                  onClick={() => goTo(i)}
                  className={`rounded-lg border px-2 py-2 text-center text-sm font-bold tabular-nums ${classes} ${i === index ? "ring-2 ring-brand-500" : ""}`}
                >
                  {i + 1}
                </button>
              )
            })}
          </div>
          <div className="mt-3 space-y-1 text-xs text-ink-600">
            <p>· Đã trả lời: {answeredCount}</p>
            <p>· Chưa trả lời: {attempt.items.length - answeredCount}</p>
            <p>· Đánh dấu xem lại: {flaggedCount}</p>
          </div>
          <Button variant="danger" className="mt-3 w-full" onClick={() => setShowConfirm(true)}>
            Nộp bài
          </Button>
        </Card>
      </div>

      {showConfirm && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-ink-900/40 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl">
            <h2 className="text-lg font-black text-ink-900">Nộp bài?</h2>
            <p className="mt-2 text-sm text-ink-600">
              Bạn đã trả lời {answeredCount}/{attempt.items.length} câu. {attempt.items.length - answeredCount} câu chưa trả lời sẽ tính là sai.
              {flaggedCount > 0 ? ` Bạn có ${flaggedCount} câu đã đánh dấu xem lại.` : ""}
            </p>
            <div className="mt-4 flex justify-end gap-2">
              <Button variant="secondary" onClick={() => setShowConfirm(false)}>
                Về bài thi
              </Button>
              <Button
                variant="danger"
                onClick={() => {
                  setShowConfirm(false)
                  void submit()
                }}
              >
                Xác nhận nộp bài
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
