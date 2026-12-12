import { useMemo, useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { saveAttempt } from "../lib/db"
import { createExamAttempt } from "../lib/build"
import { QUESTIONS } from "../lib/questions"
import { Card, CardTitle, Button, Badge } from "../components/ui"
import { CHAPTERS } from "../data/course"
import { TYPE_COUNTS } from "../lib/types"

const TYPE_LABELS: Record<string, string> = {
  mcq: "Trắc nghiệm",
  tf: "Đúng / Sai",
  fill: "Điền khuyết",
  short: "Trả lời ngắn",
}

export default function ExamSetup() {
  const navigate = useNavigate()
  const [chapter, setChapter] = useState("all")
  const [difficulty, setDifficulty] = useState("all")
  const [types, setTypes] = useState<string[]>(["mcq", "tf", "fill", "short"])
  const [count, setCount] = useState(20)
  const [minutes, setMinutes] = useState(45)
  const [shuffle, setShuffle] = useState(true)
  const pool = useMemo(() => {
    return QUESTIONS.filter((q) => {
      if (chapter !== "all" && q.chapter !== chapter) return false
      if (difficulty !== "all" && q.cognitive !== difficulty) return false
      if (types.length > 0 && !types.includes(q.type)) return false
      return true
    })
  }, [chapter, difficulty, types])

  const available = pool.length
  const selectedCount = Math.max(1, Math.min(count, available || 1))
  const timeLimitSec = Math.max(1, minutes) * 60

  function toggleType(type: string) {
    setTypes((prev) => (prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type]))
  }

  async function start() {
    if (available === 0) return
    const attempt = createExamAttempt({
      chapter,
      difficulty,
      types,
      count: selectedCount,
      shuffle,
      timeLimitSec,
    })
    await saveAttempt(attempt)
    navigate(`/exam/${attempt.id}`)
  }

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-black text-ink-900">Thi thử</h1>
        <p className="mt-1 text-sm text-ink-500">Cấu hình đề thi, đồng hồ đếm ngược và nộp bài. Đáp án chỉ được tiết lộ sau khi nộp.</p>
      </div>

      <Card>
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="label">Phạm vi chương</label>
            <select className="input" value={chapter} onChange={(e) => setChapter(e.target.value)}>
              <option value="all">Toàn bộ chương</option>
              {CHAPTERS.map((c) => (
                <option key={c.number} value={c.number}>
                  Chương {c.number}. {c.title}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Mức độ nhận thức</label>
            <select className="input" value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>
              <option value="all">Tất cả mức độ</option>
              <option value="nhận biết">Nhận biết</option>
              <option value="thông hiểu">Thông hiểu</option>
              <option value="vận dụng">Vận dụng</option>
              <option value="vận dụng cao">Vận dụng cao</option>
            </select>
          </div>
          <div>
            <label className="label">Số câu hỏi: {selectedCount}</label>
            <input type="range" min={1} max={Math.max(1, available)} value={selectedCount} onChange={(e) => setCount(Number(e.target.value))} className="w-full accent-brand-600" />
            <div className="flex justify-between text-xs text-ink-500">
              <span>1</span>
              <span>{available} câu khả dụng</span>
            </div>
          </div>
          <div>
            <label className="label">Thời gian: {minutes} phút</label>
            <input type="range" min={5} max={180} step={5} value={minutes} onChange={(e) => setMinutes(Number(e.target.value))} className="w-full accent-brand-600" />
            <div className="flex justify-between text-xs text-ink-500">
              <span>5 phút</span>
              <span>180 phút</span>
            </div>
          </div>
        </div>

        <div className="mt-4">
          <p className="label">Dạng câu hỏi</p>
          <div className="flex flex-wrap gap-3">
            {Object.entries(TYPE_LABELS).map(([value, label]) => (
              <label key={value} className={`flex items-center gap-2 text-sm ${TYPE_COUNTS[value] === 0 ? "text-ink-400" : "text-ink-700"}`}>
                <input type="checkbox" checked={types.includes(value)} onChange={() => toggleType(value)} disabled={TYPE_COUNTS[value] === 0} className="h-4 w-4 rounded border-ink-300 text-brand-600 disabled:cursor-not-allowed disabled:opacity-40" />
                {label} ({TYPE_COUNTS[value]})
              </label>
            ))}
          </div>
        </div>

        <label className="mt-4 flex items-center gap-2 text-sm text-ink-700">
          <input type="checkbox" checked={shuffle} onChange={(e) => setShuffle(e.target.checked)} className="h-4 w-4 rounded border-ink-300 text-brand-600" />
          Trộn thứ tự câu hỏi và phương án (giảm chạm khớp đáp án)
        </label>
      </Card>

      <Card>
        <CardTitle>Xem trước đề</CardTitle>
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="brand">{selectedCount} câu</Badge>
          <Badge>{chapter === "all" ? "Toàn chương" : `Chương ${chapter}`}</Badge>
          <Badge>{difficulty === "all" ? "Tất cả mức độ" : difficulty}</Badge>
          <Badge tone="slate">{minutes} phút</Badge>
          <Badge tone="green">{shuffle ? "Đã trộn" : "Giữ thứ tự"}</Badge>
        </div>
        <p className="mt-3 text-sm text-ink-600">
          {available === 0
            ? "Không có câu hỏi phù hợp với bộ lọc. Hãy mở rộng phạm vi."
            : `Đề sẽ chứa ${selectedCount} câu được chọn ngẫu nhiên từ ${available} câu khả dụng${
                types.length === 0 ? " (tất cả dạng câu hỏi)" : ` (${types.length} dạng)`
              }. Thời gian tự động nộp bài khi hết ${minutes} phút.`
          }
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button onClick={start} disabled={available === 0} className="px-5 py-3">
            Bắt đầu thi thử
          </Button>
          <Link to="/" className="inline-flex items-center rounded-xl px-4 py-2.5 text-sm font-semibold text-ink-600 hover:bg-ink-100">
            Quay lại tổng quan
          </Link>
        </div>
      </Card>

      <Card>
        <CardTitle>Quy tắc thi</CardTitle>
        <ul className="list-disc space-y-1 pl-5 text-sm text-ink-700">
          <li>Đáp án được lưu khi bạn chuyển câu; không mất dữ liệu khi tải lại trang.</li>
          <li>Không xem đáp án hay giải thích trong lúc thi; toàn bộ được tiết lộ sau khi nộp.</li>
          <li>Hết thời gian, hệ thống tự động nộp bài.</li>
          <li>Nộp bài giữa chừng vẫn chấm toàn bộ câu đã chọn; câu bỏ trống tính là sai.</li>
          <li>Trình duyệt không hỗ trợ IndexedDB sẽ cảnh báo và không lưu lượt thi.</li>
        </ul>
      </Card>
    </div>
  )
}
