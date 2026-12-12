import type { Attempt, WrongEntry } from "../types"
import { QUESTIONS } from "./questions"

export interface DashboardStats {
  totalAttempts: number
  finishedAttempts: number
  latestScore: number | null
  latestMax: number | null
  overallAccuracy: number | null
  totalCorrect: number
  totalWrong: number
  totalBlank: number
  wrongQuestionCount: number
  masteredCount: number
}

export function computeDashboard(attempts: Attempt[], wrong: WrongEntry[]): DashboardStats {
  const finished = [...attempts]
    .filter((a) => a.status === "finished")
    .sort((a, b) => (b.finishedAt ?? b.createdAt) - (a.finishedAt ?? a.createdAt))
  const latest = finished[0] ?? null
  const totalCorrect = finished.reduce((s, a) => s + a.correctCount, 0)
  const totalWrong = finished.reduce((s, a) => s + a.wrongCount, 0)
  const totalBlank = finished.reduce((s, a) => s + a.blankCount, 0)
  const answered = totalCorrect + totalWrong
  return {
    totalAttempts: attempts.length,
    finishedAttempts: finished.length,
    latestScore: latest?.score ?? null,
    latestMax: latest?.maxScore ?? null,
    overallAccuracy: answered ? Math.round((totalCorrect / answered) * 1000) / 10 : null,
    totalCorrect,
    totalWrong,
    totalBlank,
    wrongQuestionCount: wrong.filter((w) => !w.mastered).length,
    masteredCount: wrong.filter((w) => w.mastered).length,
  }
}

export interface ChapterProgress {
  chapter: string
  title: string
  bankCount: number
  attempts: number
  correct: number
  wrong: number
  blank: number
  accuracy: number | null
}

export function progressByChapter(attempts: Attempt[]): ChapterProgress[] {
  const bank: Record<string, number> = {}
  for (const q of QUESTIONS) bank[q.chapter] = (bank[q.chapter] ?? 0) + 1

  return Object.keys(bank)
    .sort((a, b) => Number(a) - Number(b))
    .map((chapter) => {
      const relevant = attempts.filter((a) => a.items.some((i) => i.chapter === chapter))
      let correct = 0
      let wrongCount = 0
      let blank = 0
      for (const attempt of relevant) {
        for (const item of attempt.items.filter((i) => i.chapter === chapter)) {
          const answer = attempt.answers.find((a) => a.questionId === item.questionId)
          if (!answer || answer.selected === null || answer.selected === undefined) blank += 1
          else if (answer.correct) correct += 1
          else wrongCount += 1
        }
      }
      const answered = correct + wrongCount
      return {
        chapter,
        title: `Chương ${chapter}`,
        bankCount: bank[chapter],
        attempts: relevant.length,
        correct,
        wrong: wrongCount,
        blank,
        accuracy: answered ? Math.round((correct / answered) * 1000) / 10 : null,
      }
    })
}

export function weakTopics(wrong: WrongEntry[], limit = 8): WrongEntry[] {
  return [...wrong]
    .filter((w) => !w.mastered)
    .sort((a, b) => b.wrongCount - a.wrongCount || b.lastSeen - a.lastSeen)
    .slice(0, limit)
}

export function recommendation(attempts: Attempt[], wrong: WrongEntry[]) {
  const weak = weakTopics(wrong, 200)
  const byChapter = new Map<string, number>()
  for (const w of weak) byChapter.set(w.chapter, (byChapter.get(w.chapter) ?? 0) + w.wrongCount)
  const worstChapter = Array.from(byChapter.entries()).sort((a, b) => b[1] - a[1])[0]?.[0] ?? "all"

  const practiced = new Set(attempts.flatMap((a) => a.items.map((i) => i.chapter)))
  const leastPracticed = Array.from(new Set(QUESTIONS.map((q) => q.chapter)))
    .sort((a, b) => Number(practiced.has(a)) - Number(practiced.has(b)) || Number(a) - Number(b))[0]

  const chapter = worstChapter !== "all" ? worstChapter : leastPracticed ?? "all"
  const difficulty = "vận dụng"
  const poolCount = QUESTIONS.filter(
    (q) => q.chapter === chapter && q.cognitive === difficulty && ["mcq", "tf", "fill", "short"].includes(q.type),
  ).length
  const count = Math.max(1, Math.min(20, poolCount))
  return {
    chapter,
    reason:
      byChapter.size > 0
        ? "Ưu tiên chương có nhiều câu sai nhất trong ngân hàng câu sai."
        : "Bạn chưa có dữ liệu luyện tập đủ nhiều; đề nhỏ tập trung vào một chương để xây dựng tiến độ.",
    config: {
      chapter,
      difficulty,
      types: ["mcq", "tf", "fill", "short"],
      count,
      shuffle: true,
      timeLimitSec: 30 * 60,
    },
  }
}

export function formatDate(ts: number): string {
  return new Intl.DateTimeFormat("vi-VN", { dateStyle: "short", timeStyle: "short" }).format(new Date(ts))
}

export function formatDuration(sec: number): string {
  const s = Math.max(0, Math.round(sec))
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const r = s % 60
  if (h > 0) return `${h}gi ${m}p ${r}s`
  if (m > 0) return `${m}p ${r}s`
  return `${r}s`
}

export function scoreTo10(score: number, max: number): number {
  if (!max) return 0
  return Math.round((score / max) * 1000) / 100
}
