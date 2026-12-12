import { useEffect, useMemo, useState } from "react"
import type { Question } from "../types"
import { QUESTIONS, filterQuestions, topicsForChapter, questionById } from "../lib/questions"
import { Card, Badge, EmptyState, Button } from "../components/ui"
import { QuestionBody } from "../components/QuestionViews"

const TYPE_LABELS: Record<string, string> = {
  mcq: "Trắc nghiệm",
  tf: "Đúng/Sai",
  fill: "Điền khuyết",
  short: "Trả lời ngắn",
}

export default function QuestionBank() {
  const [chapter, setChapter] = useState("all")
  const [topic, setTopic] = useState("all")
  const [cognitive, setCognitive] = useState("all")
  const [type, setType] = useState("all")
  const [query, setQuery] = useState("")
  const [selectedId, setSelectedId] = useState<string | null>(null)

  const topics = useMemo(() => (chapter === "all" ? Array.from(new Set(QUESTIONS.map((q) => q.topic))).sort() : topicsForChapter(chapter)), [chapter])

  const filtered = useMemo(
    () => filterQuestions({ chapter, topic, cognitive, type, query }),
    [chapter, topic, cognitive, type, query],
  )

  useEffect(() => {
    if (filtered.length === 0) {
      setSelectedId(null)
      return
    }
    setSelectedId((prev) => (prev && filtered.some((q) => q.id === prev) ? prev : filtered[0].id))
  }, [filtered])

  const selected = selectedId ? questionById(selectedId) : undefined

  function exportJson() {
    const blob = new Blob([JSON.stringify(filtered, null, 2)], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = "ktlt-questions.json"
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black text-ink-900">Ngân hàng câu hỏi</h1>
          <p className="mt-1 text-sm text-ink-500">Tất cả {QUESTIONS.length} câu đã trích/soạn từ tài liệu; có thể xem đáp án và giải thích.</p>
        </div>
        <Button variant="secondary" onClick={exportJson}>
          Xuất JSON (đã lọc)
        </Button>
      </div>

      <Card>
        <div className="grid gap-3 md:grid-cols-6">
          <div className="md:col-span-2">
            <label className="label">Tìm kiếm</label>
            <input className="input" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="ID, câu hỏi, chủ đề, nguồn..." />
          </div>
          <div>
            <label className="label">Chương</label>
            <select className="input" value={chapter} onChange={(e) => { setChapter(e.target.value); setTopic("all") }}>
              <option value="all">Tất cả chương</option>
              {Array.from(new Set(QUESTIONS.map((q) => q.chapter))).sort().map((c) => (
                <option key={c} value={c}>
                  Chương {c}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Chủ đề</label>
            <select className="input" value={topic} onChange={(e) => setTopic(e.target.value)}>
              <option value="all">Tất cả</option>
              {topics.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Mức độ</label>
            <select className="input" value={cognitive} onChange={(e) => setCognitive(e.target.value)}>
              <option value="all">Tất cả</option>
              <option value="nhận biết">Nhận biết</option>
              <option value="thông hiểu">Thông hiểu</option>
              <option value="vận dụng">Vận dụng</option>
              <option value="vận dụng cao">Vận dụng cao</option>
            </select>
          </div>
          <div>
            <label className="label">Dạng</label>
            <select className="input" value={type} onChange={(e) => setType(e.target.value)}>
              <option value="all">Tất cả</option>
              {Object.entries(TYPE_LABELS).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <Badge tone="brand">{filtered.length} câu</Badge>
          <div className="flex gap-2">
            <Button variant="ghost" onClick={() => { setChapter("all"); setTopic("all"); setCognitive("all"); setType("all"); setQuery("") }}>
              Đặt lại bộ lọc
            </Button>
          </div>
        </div>
      </Card>

      <div className="grid gap-4 lg:grid-cols-[1fr_1fr]">
        <Card className="max-h-[70vh] overflow-y-auto p-0">
          <div className="divide-y divide-ink-100">
            {filtered.length === 0 ? (
              <EmptyState title="Không có câu nào khớp">Đổi bộ lọc hoặc xóa từ khóa tìm kiếm.</EmptyState>
            ) : (
              filtered.map((q) => (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => setSelectedId(q.id)}
                  className={`block w-full p-4 text-left transition hover:bg-ink-50 ${selectedId === q.id ? "bg-brand-50/70" : ""}`}
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge>{q.id}</Badge>
                    <Badge tone="brand">Chương {q.chapter}</Badge>
                    <Badge tone="slate">{q.cognitive}</Badge>
                    <Badge tone="green">{TYPE_LABELS[q.type] ?? q.type}</Badge>
                  </div>
                  <p className="mt-2 line-clamp-3 text-sm font-semibold text-ink-800">{q.question}</p>
                  <p className="mt-1 text-xs text-ink-500">{q.topic}</p>
                </button>
              ))
            )}
          </div>
        </Card>

        <Card>
          {!selected ? (
            <EmptyState title="Chọn một câu hỏi để xem chi tiết"></EmptyState>
          ) : (
            <QuestionDetail key={selected.id} question={selected} />
          )}
        </Card>
      </div>
    </div>
  )
}

function QuestionDetail({ question }: { question: Question }) {
  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        <Badge>{question.id}</Badge>
        <Badge tone="brand">Chương {question.chapter}</Badge>
        <Badge tone="slate">{question.cognitive}</Badge>
        <Badge tone="green">{TYPE_LABELS[question.type] ?? question.type}</Badge>
        <span className="ml-auto text-xs text-ink-500">{question.points} điểm</span>
      </div>
      <div className="mt-3">
        <QuestionBody text={question.question} />
      </div>

      <div className="mt-4 space-y-2">
        {question.options.map((opt, i) => {
          const isCorrect = i === Number(question.answer)
          return (
            <div key={i} className={`rounded-xl border px-3 py-2 text-sm ${isCorrect ? "border-emerald-400 bg-emerald-50" : "border-ink-200 bg-white"}`}>
              <span className="font-bold">{String.fromCharCode(65 + i)}.</span> {opt}
              {isCorrect && <span className="ml-2 text-xs font-bold text-emerald-700">Đáp án đúng</span>}
            </div>
          )
        })}
      </div>

      <div className="mt-4 rounded-xl bg-ink-50 p-4">
        <p className="text-xs font-black uppercase tracking-wide text-ink-500">Giải thích</p>
        <p className="mt-1 text-sm leading-relaxed text-ink-700">{question.explanation}</p>
        {Object.entries(question.distractor_notes ?? {}).map(([idx, note]) => {
          const i = Number(idx)
          return (
            <p key={idx} className="mt-1 text-sm text-ink-600">
              <span className="font-bold">{String.fromCharCode(65 + i)}.</span> {note}
            </p>
          )
        })}
      </div>

      {question.solution && (
        <div className="mt-3 rounded-xl bg-brand-50 p-4">
          <p className="text-xs font-black uppercase tracking-wide text-brand-700">Lời giải</p>
          <p className="mt-1 text-sm leading-relaxed text-ink-700">{question.solution}</p>
        </div>
      )}
      <p className="mt-3 text-xs text-ink-500">Nguồn: {question.source}</p>
    </div>
  )
}
