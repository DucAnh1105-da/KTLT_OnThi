import { useEffect, useMemo, useState } from "react"
import { Link, useNavigate, useSearchParams } from "react-router-dom"
import type { WrongEntry } from "../types"
import { TYPE_COUNTS } from "../lib/types"
import { getAllWrong, saveAttempt } from "../lib/db"
import { createPracticeAttempt } from "../lib/build"
import { QUESTIONS } from "../lib/questions"
import { Card, CardTitle, Button, Badge } from "../components/ui"
import { CHAPTERS } from "../data/course"

const TYPE_LABELS: Record<string, string> = {
  mcq: "Trắc nghiệm",
  tf: "Đúng / Sai",
  fill: "Điền khuyết",
  short: "Trả lời ngắn",
}

export default function PracticeSetup() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const [mode, setMode] = useState<"all" | "wrong">("all")
  const [chapter, setChapter] = useState(params.get("chapter") ?? "all")
  const [topic, setTopic] = useState("all")
  const [difficulty, setDifficulty] = useState("all")
  const [types, setTypes] = useState<string[]>(["mcq", "tf", "fill", "short"])
  const [count, setCount] = useState(10)
  const [shuffle, setShuffle] = useState(true)
  const [wrong, setWrong] = useState<WrongEntry[]>([])

  useEffect(() => {
    getAllWrong().then(setWrong)
  }, [])

  const chapterTopics = useMemo(() => {
    if (chapter === "all") return Array.from(new Set(QUESTIONS.map((q) => q.topic))).sort()
    return Array.from(new Set(QUESTIONS.filter((q) => q.chapter === chapter).map((q) => q.topic))).sort()
  }, [chapter])

  const pool = useMemo(() => {
    if (mode === "wrong") {
      const ids = wrong
        .filter((w) => !w.mastered && (chapter === "all" || w.chapter === chapter))
        .map((w) => w.questionId)
      const qs = ids.map((id) => QUESTIONS.find((q) => q.id === id)!).filter(Boolean)
      return qs.filter((q) => difficulty === "all" || q.cognitive === difficulty)
    }
    return QUESTIONS.filter((q) => {
      if (chapter !== "all" && q.chapter !== chapter) return false
      if (topic !== "all" && q.topic !== topic) return false
      if (difficulty !== "all" && q.cognitive !== difficulty) return false
      if (types.length > 0 && !types.includes(q.type)) return false
      return true
    })
  }, [mode, chapter, topic, difficulty, types, wrong])

  const available = pool.length
  const selectedCount = Math.max(1, Math.min(count, available || 1))

  function toggleType(type: string) {
    setTypes((prev) => (prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type]))
  }

  async function start() {
    if (available === 0) return
    let ids: string[] | undefined
    if (mode === "wrong") {
      ids = pool.slice(0, selectedCount).map((q) => q.id)
    }
    const attempt = createPracticeAttempt({
      chapter,
      difficulty,
      types: mode === "wrong" ? ["mcq", "tf", "fill", "short"] : types,
      count: selectedCount,
      shuffle,
      timeLimitSec: null,
      wrongQuestionIds: ids,
    })
    await saveAttempt(attempt)
    navigate(`/practice/${attempt.id}`)
  }

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-black text-ink-900">Luyện tập</h1>
        <p className="mt-1 text-sm text-ink-500">Chọn chương, chủ đề, mức độ và dạng câu hỏi. Luyện tập không giới hạn thời gian và xem giải thích ngay sau mỗi câu.</p>
      </div>

      <Card>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setMode("all")}
            className={`rounded-xl px-4 py-2 text-sm font-bold ${mode === "all" ? "bg-brand-600 text-white" : "bg-ink-100 text-ink-700 hover:bg-ink-200"}`}
          >
            Tất cả câu hỏi
          </button>
          <button
            type="button"
            onClick={() => setMode("wrong")}
            className={`rounded-xl px-4 py-2 text-sm font-bold ${mode === "wrong" ? "bg-rose-600 text-white" : "bg-ink-100 text-ink-700 hover:bg-ink-200"}`}
          >
            Chỉ câu đã sai
          </button>
        </div>
        <p className="mt-2 text-sm text-ink-500">
          {mode === "wrong"
            ? `${wrong.filter((w) => !w.mastered).length} câu trong ngân hàng câu sai chưa nắm vững.`
            : "Chọn tiêu chí luyện tập; có thể luyện toàn bộ chương hoặc một chủ đề cụ thể."}
        </p>
      </Card>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card>
          <CardTitle>Phạm vi</CardTitle>
          <label className="label">Chương</label>
          <select className="input" value={chapter} onChange={(e) => { setChapter(e.target.value); setTopic("all") }}>
            <option value="all">Toàn bộ chương</option>
            {CHAPTERS.map((c) => (
              <option key={c.number} value={c.number}>
                Chương {c.number}. {c.title}
              </option>
            ))}
          </select>

          <label className="label mt-4">Chủ đề</label>
          <select className="input" value={topic} onChange={(e) => setTopic(e.target.value)}>
            <option value="all">Tất cả chủ đề</option>
            {chapterTopics.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>

          <label className="label mt-4">Mức độ nhận thức</label>
          <select className="input" value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>
            <option value="all">Tất cả mức độ</option>
            <option value="nhận biết">Nhận biết</option>
            <option value="thông hiểu">Thông hiểu</option>
            <option value="vận dụng">Vận dụng</option>
            <option value="vận dụng cao">Vận dụng cao</option>
          </select>
        </Card>

        <Card>
          <CardTitle>Dạng câu hỏi</CardTitle>
          <div className="space-y-2">
            {Object.entries(TYPE_LABELS).map(([value, label]) => (
              <label key={value} className={`flex items-center gap-2 text-sm ${TYPE_COUNTS[value] === 0 ? "text-ink-400" : "text-ink-700"}`}>
                <input
                  type="checkbox"
                  checked={types.includes(value)}
                  onChange={() => toggleType(value)}
                  disabled={TYPE_COUNTS[value] === 0}
                  className="h-4 w-4 rounded border-ink-300 text-brand-600 focus:ring-brand-500 disabled:cursor-not-allowed disabled:opacity-40"
                />
                {label} ({TYPE_COUNTS[value]})
              </label>
            ))}
          </div>
          <p className="mt-3 text-xs text-ink-500">Bỏ chọn tất cả sẽ dùng toàn bộ dạng câu hỏi.</p>
        </Card>

        <Card>
          <CardTitle>Cấu hình lượt làm</CardTitle>
          <label className="label">Số câu hỏi: {selectedCount}</label>
          <input
            type="range"
            min={1}
            max={Math.max(1, available)}
            value={selectedCount}
            onChange={(e) => setCount(Number(e.target.value))}
            className="w-full accent-brand-600"
          />
          <div className="flex items-center justify-between text-xs text-ink-500">
            <span>1</span>
            <span>{available}</span>
          </div>
          <label className="mt-4 flex items-center gap-2 text-sm text-ink-700">
            <input type="checkbox" checked={shuffle} onChange={(e) => setShuffle(e.target.checked)} className="h-4 w-4 rounded border-ink-300 text-brand-600" />
            Trộn thứ tự câu hỏi và phương án
          </label>
          <div className="mt-4 rounded-xl bg-brand-50 p-3 text-sm text-brand-900">
            <Badge tone="brand">{available} câu khả dụng</Badge>
            <p className="mt-2">Luyện tập không giới hạn thời gian. Câu sai sẽ được lưu vào ngân hàng câu sai.</p>
          </div>
        </Card>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-ink-200 bg-white p-4 shadow-sm">
        <p className="text-sm text-ink-600">
          {mode === "wrong" ? "Luyện tập các câu đã sai (chưa đánh dấu nắm vững)." : `Sẽ chọn ${selectedCount} câu từ ${available} câu khả dụng.`}
        </p>
        <Button onClick={start} disabled={available === 0} className="px-5 py-3 text-sm">
          Bắt đầu luyện tập
        </Button>
      </div>

      <Card>
        <CardTitle>Gợi ý nhanh</CardTitle>
        <div className="flex flex-wrap gap-2">
          {CHAPTERS.slice(0, 4).map((c) => (
            <Link key={c.number} to={`/practice?chapter=${c.number}`} className="rounded-lg border border-ink-200 px-3 py-2 text-sm font-semibold text-ink-700 hover:border-brand-400 hover:text-brand-700">
              Chương {c.number}
            </Link>
          ))}
          <Link to="/wrong" className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm font-semibold text-rose-700 hover:bg-rose-100">
            Xem câu sai của tôi
          </Link>
        </div>
      </Card>
    </div>
  )
}
