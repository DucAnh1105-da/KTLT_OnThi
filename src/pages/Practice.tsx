import { useEffect, useMemo, useState } from "react"
import { Link, useNavigate, useParams } from "react-router-dom"
import type { AnswerValue, Attempt, ExamItem, SavedAnswer, WrongEntry } from "../types"
import { getAttempt, saveAttempt, getAllWrong, saveWrong } from "../lib/db"
import { finalizeAttempt, gradeExamItem } from "../lib/scoring"
import { Card, Button, Badge, ProgressBar, EmptyState } from "../components/ui"
import { QuestionBody, OptionList, TextField } from "../components/QuestionViews"

const ERROR_TYPE = "Sai kiến thức"

const TYPE_LABEL: Record<string, string> = {
  mcq: "Trắc nghiệm",
  tf: "Đúng/Sai",
  fill: "Điền khuyết",
  short: "Trả lời ngắn",
}

export default function Practice() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [attempt, setAttempt] = useState<Attempt | null>(null)
  const [wrong, setWrong] = useState<WrongEntry[]>([])
  const [index, setIndex] = useState(0)
  const [selected, setSelected] = useState<AnswerValue>(null)
  const [graded, setGraded] = useState(false)
  const [flagged, setFlagged] = useState<Set<string>>(new Set())
  const [input, setInput] = useState("")
  const [loading, setLoading] = useState(true)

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
      setSelected(first?.selected ?? null)
      setGraded(Boolean(first))
      setInput(typeof first?.selected === "string" ? (first.selected as string) : "")
      setWrong(await getAllWrong())
      setLoading(false)
    })()
    return () => {
      active = false
    }
  }, [id, navigate])

  const current: ExamItem | undefined = attempt?.items[index]
  const answer = useMemo(
    () => attempt?.answers.find((a) => a.questionId === current?.questionId) ?? null,
    [attempt, current],
  )
  const existingWrong = current ? wrong.find((w) => w.questionId === current.questionId) : undefined

  function goTo(target: Attempt, nextIndex: number) {
    const item = target.items[nextIndex]
    if (!item) return
    setIndex(nextIndex)
    const prev = target.answers.find((a) => a.questionId === item.questionId)
    setSelected(prev?.selected ?? null)
    setGraded(Boolean(prev))
    setInput(typeof prev?.selected === "string" ? (prev.selected as string) : "")
  }

  async function submitAnswer(selectedValue: AnswerValue) {
    if (!attempt || !current || graded) return
    const result = gradeExamItem(current, selectedValue)
    const answers: SavedAnswer[] = [
      ...attempt.answers.filter((a) => a.questionId !== current.questionId),
      {
        questionId: current.questionId,
        selected: selectedValue,
        correct: result.correct,
        points: result.points,
        maxPoints: current.points,
        answeredAt: Date.now(),
      },
    ]
    const next: Attempt = { ...attempt, answers }
    setAttempt(next)
    await saveAttempt(next)

    if (!result.correct) {
      const entry: WrongEntry = {
        questionId: current.questionId,
        chapter: current.chapter,
        topic: current.topic,
        cognitive: current.cognitive,
        type: current.type,
        wrongCount: (existingWrong?.wrongCount ?? 0) + 1,
        correctCount: existingWrong?.correctCount ?? 0,
        lastResult: "wrong",
        lastSeen: Date.now(),
        errorType: ERROR_TYPE,
        mastered: false,
      }
      const nextWrong = [entry, ...wrong.filter((w) => w.questionId !== current.questionId)]
      setWrong(nextWrong)
      await saveWrong(entry)
    }

    if (index === attempt.items.length - 1) {
      const finished = finalizeAttempt(next, answers)
      await saveAttempt(finished)
      navigate(`/results/${finished.id}`)
    } else {
      goTo(next, index + 1)
    }
  }

  function choose(i: number) {
    void submitAnswer(i)
  }

  function checkInput() {
    if (graded || !current) return
    const value = input.trim()
    if (value === "") return
    void submitAnswer(value)
  }

  if (loading) return <p className="py-20 text-center text-sm text-ink-500">Đang tải luyện tập...</p>
  if (!attempt || !current) {
    return (
      <EmptyState title="Không tìm thấy lượt làm bài">
        <Button className="mt-4" onClick={() => navigate("/practice")}>
          Chọn luyện tập mới
        </Button>
      </EmptyState>
    )
  }

  const isLast = index === attempt.items.length - 1

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link to="/practice" className="text-sm font-semibold text-brand-700 hover:underline">
            ← Chọn luyện tập
          </Link>
          <h1 className="mt-1 text-2xl font-black text-ink-900">Luyện tập</h1>
          <p className="text-sm text-ink-500">
            Câu {index + 1}/{attempt.items.length} · {attempt.title}
          </p>
        </div>
        <Badge tone={flagged.has(current.questionId) ? "amber" : "neutral"}>
          {flagged.has(current.questionId) ? "Đã đánh dấu xem lại" : "Chưa đánh dấu"}
        </Badge>
      </div>

      <ProgressBar value={index + 1} max={attempt.items.length} />

      <Card>
        <div className="flex flex-wrap items-center gap-2">
          <Badge>Chương {current.chapter}</Badge>
          <Badge tone="brand">{current.topic}</Badge>
          <Badge tone="slate">{current.cognitive}</Badge>
          <Badge tone="green">{TYPE_LABEL[current.type] ?? current.type}</Badge>
          <span className="ml-auto text-xs text-ink-500">{current.points} điểm</span>
        </div>

        <div className="mt-4">
          <QuestionBody text={current.text} />
        </div>

        {current.type === "mcq" || current.type === "tf" ? (
          <OptionList
            options={current.options}
            selected={selected}
            onSelect={choose}
            disabled={graded}
            correctIndex={graded ? Number(current.answer) : null}
          />
        ) : (
          <div className="mt-4">
            <TextField
              value={input}
              onChange={(v) => {
                setInput(v)
                if (!graded) setSelected(v)
              }}
              placeholder={current.type === "fill" ? "Nhập đáp án..." : "Trả lời ngắn..."}
              disabled={graded}
              inputMode="text"
            />
            {!graded && (
              <Button className="mt-3" onClick={checkInput} disabled={input.trim() === ""}>
                Kiểm tra
              </Button>
            )}
          </div>
        )}

        {graded && (
          <div className={`mt-4 rounded-xl p-4 text-sm ${answer?.correct ? "bg-emerald-50 text-emerald-900" : "bg-rose-50 text-rose-900"}`}>
            <p className="font-black">{answer?.correct ? "Chính xác" : "Chưa đúng"}</p>
            <p className="mt-1">
              Điểm: {answer?.points ?? 0}/{current.points}
              {answer && !answer.correct && (
                <>
                  {" "}
                  · Đáp án đúng: <span className="font-bold">{answerText(current)}</span>
                </>
              )}
            </p>
            {answer && !answer.correct && (current.type === "fill" || current.type === "short") && (
              <p className="mt-1 text-xs">Đáp án tham khảo: {answerText(current)}</p>
            )}
          </div>
        )}

        <div className="mt-4 rounded-xl bg-ink-50 p-4">
          <p className="text-xs font-black uppercase tracking-wide text-ink-500">Giải thích</p>
          <p className="mt-1 text-sm leading-relaxed text-ink-700">{current.explanation}</p>
          {current.solution && <p className="mt-2 text-sm leading-relaxed text-ink-700">{current.solution}</p>}
          <p className="mt-2 text-xs text-ink-500">Nguồn: {current.source}</p>
        </div>

        {graded && typeof selected === "number" && current.type === "mcq" && (
          <div className="mt-3">
            <p className="text-xs font-bold uppercase tracking-wide text-ink-500">Vì sao phương án khác sai</p>
            <ul className="mt-1 space-y-1 text-sm text-ink-600">
              {current.options.map((opt, i) =>
                i === Number(current.answer) ? null : (
                  <li key={i}>
                    <span className="font-bold">{String.fromCharCode(65 + i)}.</span> {opt} —{" "}
                    {current.distractor_notes?.[i] ?? "Phương án này không đúng."}
                  </li>
                ),
              )}
            </ul>
          </div>
        )}

        <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex gap-2">
            <Button variant="secondary" disabled={index === 0} onClick={() => goTo(attempt, Math.max(0, index - 1))}>
              ← Câu trước
            </Button>
            <Button
              variant="secondary"
              onClick={() => {
                const next = new Set(flagged)
                if (next.has(current.questionId)) next.delete(current.questionId)
                else next.add(current.questionId)
                setFlagged(next)
              }}
            >
              {flagged.has(current.questionId) ? "Bỏ đánh dấu" : "Đánh dấu xem lại"}
            </Button>
          </div>
          {isLast ? (
            <Button
              onClick={() => {
                const finished = finalizeAttempt(attempt, attempt.answers)
                void saveAttempt(finished).then(() => navigate(`/results/${finished.id}`))
              }}
              className="px-5"
            >
              Hoàn thành luyện tập
            </Button>
          ) : (
            <Button onClick={() => goTo(attempt, index + 1)} className="px-5">
              Câu tiếp theo →
            </Button>
          )}
        </div>
        <p className="mt-3 text-xs text-ink-500">
          Đã trả lời trong lượt này: {attempt.answers.length}/{attempt.items.length}
        </p>
      </Card>

      <div className="flex justify-center">
        <Button variant="ghost" onClick={() => navigate("/practice")}>
          Thoát luyện tập
        </Button>
      </div>
    </div>
  )
}

function answerText(item: ExamItem): string {
  if (typeof item.answer === "number") return item.options[item.answer] ?? String(item.answer)
  return String(item.answer)
}
