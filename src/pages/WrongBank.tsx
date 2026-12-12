import { useEffect, useMemo, useState } from "react"
import { useNavigate } from "react-router-dom"
import type { ErrorType, WrongEntry } from "../types"
import { ERROR_TYPES } from "../types"
import { getAllWrong, saveWrong, deleteWrong, saveAttempt } from "../lib/db"
import { buildAttempt } from "../lib/build"
import { QUESTIONS } from "../lib/questions"
import { Card, Button, Badge, EmptyState } from "../components/ui"
import { chapterTitle } from "../data/course"

export default function WrongBank() {
  const navigate = useNavigate()
  const [wrong, setWrong] = useState<WrongEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [chapter, setChapter] = useState("all")
  const [errorType, setErrorType] = useState("all")
  const [mastered, setMastered] = useState("all")
  const [query, setQuery] = useState("")

  useEffect(() => {
    let active = true
    getAllWrong().then((w) => {
      if (active) {
        setWrong(w)
        setLoading(false)
      }
    })
    return () => {
      active = false
    }
  }, [])

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase()
    return wrong
      .filter((w) => chapter === "all" || w.chapter === chapter)
      .filter((w) => errorType === "all" || w.errorType === errorType)
      .filter((w) => mastered === "all" || (mastered === "mastered" ? w.mastered : !w.mastered))
      .filter((w) => {
        if (!q) return true
        const question = QUESTIONS.find((x) => x.id === w.questionId)
        return (
          w.questionId.toLowerCase().includes(q) ||
          w.topic.toLowerCase().includes(q) ||
          (question?.question.toLowerCase().includes(q) ?? false)
        )
      })
      .sort((a, b) => b.wrongCount - a.wrongCount || b.lastSeen - a.lastSeen)
  }, [wrong, chapter, errorType, mastered, query])

  async function updateError(w: WrongEntry, errorType: ErrorType) {
    const next = { ...w, errorType, lastSeen: Date.now() }
    setWrong((prev) => prev.map((x) => (x.questionId === w.questionId ? next : x)))
    await saveWrong(next)
  }

  async function toggleMastered(w: WrongEntry) {
    const next = { ...w, mastered: !w.mastered, lastSeen: Date.now() }
    setWrong((prev) => prev.map((x) => (x.questionId === w.questionId ? next : x)))
    await saveWrong(next)
  }

  async function remove(w: WrongEntry) {
    await deleteWrong(w.questionId)
    setWrong((prev) => prev.filter((x) => x.questionId !== w.questionId))
  }

  async function practice(ids: string[]) {
    if (ids.length === 0) return
    const a = buildAttempt({
      mode: "practice",
      title: "Luyện câu sai",
      chapter: "all",
      difficulty: "all",
      types: ["mcq", "tf", "fill", "short"],
      count: ids.length,
      shuffle: true,
      timeLimitSec: null,
      wrongQuestionIds: ids,
    })
    await saveAttempt(a)
    navigate(`/practice/${a.id}`)
  }

  if (loading) return <p className="py-20 text-center text-sm text-ink-500">Đang tải ngân hàng câu sai...</p>

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black text-ink-900">Ngân hàng câu sai</h1>
          <p className="mt-1 text-sm text-ink-500">
            {wrong.filter((w) => !w.mastered).length} câu chưa nắm vững · {wrong.filter((w) => w.mastered).length} câu đã đánh dấu nắm vững
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="secondary"
            onClick={() => practice(wrong.filter((w) => !w.mastered).map((w) => w.questionId))}
            disabled={wrong.filter((w) => !w.mastered).length === 0}
          >
            Luyện tất cả câu chưa nắm vững
          </Button>
          <Button variant="danger" onClick={() => { if (confirm("Xóa toàn bộ dữ liệu câu sai?")) { Promise.all(wrong.map((w) => deleteWrong(w.questionId))).then(() => setWrong([])) } }}>
            Xóa danh sách
          </Button>
        </div>
      </div>

      <Card>
        <div className="grid gap-3 md:grid-cols-4">
          <div>
            <label className="label">Chương</label>
            <select className="input" value={chapter} onChange={(e) => setChapter(e.target.value)}>
              <option value="all">Tất cả chương</option>
              {Array.from(new Set(wrong.map((w) => w.chapter))).sort().map((c) => (
                <option key={c} value={c}>
                  Chương {c}. {chapterTitle(c)}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Lỗi thường gặp</label>
            <select className="input" value={errorType} onChange={(e) => setErrorType(e.target.value)}>
              <option value="all">Tất cả</option>
              {ERROR_TYPES.map((e) => (
                <option key={e} value={e}>
                  {e}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Trạng thái</label>
            <select className="input" value={mastered} onChange={(e) => setMastered(e.target.value)}>
              <option value="all">Tất cả</option>
              <option value="unmastered">Chưa nắm vững</option>
              <option value="mastered">Đã nắm vững</option>
            </select>
          </div>
          <div>
            <label className="label">Tìm kiếm</label>
            <input className="input" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Từ khoá, chủ đề, ID..." />
          </div>
        </div>
      </Card>

      {rows.length === 0 ? (
        <EmptyState title="Không có câu nào khớp">Hãy làm một lượt thi/luyện tập để bắt đầu lưu câu trả lời sai.</EmptyState>
      ) : (
        <div className="space-y-3">
          {rows.map((w) => {
            const question = QUESTIONS.find((q) => q.id === w.questionId)
            return (
              <Card key={w.questionId} className="py-4">
                <div className="flex flex-wrap items-start gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge>{w.questionId}</Badge>
                      <Badge tone="brand">Chương {w.chapter}</Badge>
                      <Badge tone="slate">{w.topic}</Badge>
                      <Badge tone={w.mastered ? "green" : "rose"}>{w.mastered ? "Đã nắm vững" : "Chưa nắm vững"}</Badge>
                    </div>
                    <p className="mt-2 line-clamp-2 text-sm font-semibold text-ink-800">{question?.question ?? "Không tìm thấy câu hỏi"}</p>
                    <p className="mt-1 text-xs text-ink-500">
                      {w.wrongCount} lần sai · {w.correctCount} lần đúng · lần cuối: {w.lastResult === "wrong" ? "sai" : "đúng"}
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <select
                      className="input w-auto py-1.5 text-xs"
                      value={w.errorType}
                      onChange={(e) => updateError(w, e.target.value as ErrorType)}
                      aria-label="Phân loại lỗi"
                    >
                      {ERROR_TYPES.map((e) => (
                        <option key={e} value={e}>
                          {e}
                        </option>
                      ))}
                    </select>
                    <div className="flex gap-1">
                      <Button variant="secondary" className="px-2 py-1 text-xs" onClick={() => practice([w.questionId])}>
                        Luyện
                      </Button>
                      <Button variant="ghost" className="px-2 py-1 text-xs" onClick={() => toggleMastered(w)}>
                        {w.mastered ? "Bỏ đánh dấu" : "Đã nắm vững"}
                      </Button>
                      <Button variant="ghost" className="px-2 py-1 text-xs text-rose-700" onClick={() => remove(w)}>
                        Xóa
                      </Button>
                    </div>
                  </div>
                </div>
              </Card>
            )
          })}
        </div>
      )}

      <div className="flex justify-end">
        <Button variant="ghost" onClick={() => practice(rows.filter((w) => !w.mastered).map((w) => w.questionId))} disabled={rows.filter((w) => !w.mastered).length === 0}>
          Luyện tất cả câu trong danh sách
        </Button>
      </div>
    </div>
  )
}
