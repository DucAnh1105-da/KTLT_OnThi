import { QUESTIONS, shuffle } from "./questions"
import { makeItem, shuffleItemOptions } from "./scoring"
import type { Attempt, ExamItem, Question } from "../types"

export interface BuildOptions {
  chapter: string
  difficulty: string
  types: string[]
  count: number
  shuffle: boolean
  timeLimitSec: number | null
  mode: "exam" | "practice"
  title?: string
  wrongQuestionIds?: string[]
}

export function selectQuestions(opts: BuildOptions): Question[] {
  let pool = QUESTIONS.filter((q) => {
    if (opts.chapter !== "all" && q.chapter !== opts.chapter) return false
    if (opts.difficulty !== "all" && q.cognitive !== opts.difficulty) return false
    if (opts.types.length > 0 && !opts.types.includes(q.type)) return false
    return true
  })

  if (opts.wrongQuestionIds && opts.wrongQuestionIds.length > 0) {
    const idSet = new Set(opts.wrongQuestionIds)
    pool = pool.filter((q) => idSet.has(q.id))
  }

  if (opts.count > 0 && pool.length > opts.count) {
    const picked = shuffle(pool).slice(0, opts.count)
    return opts.shuffle ? picked : [...pool].slice(0, opts.count)
  }
  return opts.shuffle ? shuffle(pool) : pool
}

export function buildAttempt(opts: BuildOptions): Attempt {
  const selected = selectQuestions(opts)
  const items: ExamItem[] = selected.map((q) => {
    const base = makeItem(q)
    return opts.shuffle ? shuffleItemOptions(base) : base
  })
  const now = Date.now()
  const id = `att_${now}_${Math.random().toString(36).slice(2, 8)}`
  return {
    id,
    mode: opts.mode,
    title: opts.title ?? (opts.mode === "exam" ? "Đề thi thử" : "Luyện tập"),
    createdAt: now,
    startedAt: now,
    finishedAt: null,
    status: "in_progress",
    config: {
      chapter: opts.chapter,
      difficulty: opts.difficulty,
      types: opts.types,
      count: opts.count,
      shuffle: opts.shuffle,
      timeLimitSec: opts.timeLimitSec,
    },
    items,
    answers: [],
    timeLimitSec: opts.timeLimitSec,
    elapsedSec: 0,
    score: 0,
    maxScore: items.reduce((s, i) => s + i.points, 0),
    correctCount: 0,
    wrongCount: 0,
    blankCount: 0,
  }
}

export function createExamAttempt(opts: Omit<BuildOptions, "mode" | "title">): Attempt {
  return buildAttempt({ ...opts, mode: "exam", title: "Đề thi thử" })
}

export function createPracticeAttempt(opts: Omit<BuildOptions, "mode" | "title">): Attempt {
  return buildAttempt({ ...opts, mode: "practice", title: "Luyện tập" })
}

export function questionById(id: string): Question | undefined {
  return QUESTIONS.find((q) => q.id === id)
}

export function shuffledQuestionCopy<T>(q: T): T {
  return q
}
