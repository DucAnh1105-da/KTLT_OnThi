import type { AnswerValue, Attempt, ExamItem, Question, SavedAnswer } from "../types"

export function normalizeText(value: string): string {
  return value
    .normalize("NFKC")
    .toLowerCase()
    .replace(/\u00a0/g, " ")
    .trim()
    // Với kết quả kiểu list của Python, dấu ngoặc vuông ngoài cùng là tùy chọn.
    .replace(/^\[(.*)\]$/s, "$1")
    .replace(/\s+/g, " ")
    .replace(/\s*(,|\.|;|:|!|\?|\(|\)|\[|\]|\{|\}|=|\+|-|\*|\/|<|>|%|&|\||\^|~)\s*/g, "$1")
}

export function toNumber(value: AnswerValue): number | null {
  if (typeof value === "number") return value
  if (typeof value !== "string") return null
  const trimmed = value.trim().replace(",", ".")
  if (trimmed === "") return null
  const n = Number(trimmed)
  return Number.isFinite(n) ? n : null
}

export function numericEqual(a: number, b: number, tolerance = 1e-6): boolean {
  if (a === b) return true
  return Math.abs(a - b) <= tolerance
}

function isFill(question: Question): boolean {
  return question.type === "fill"
}

export interface GradeResult {
  correct: boolean
  points: number
  maxPoints: number
  feedback?: string
  missing?: string[]
}

export function gradeQuestion(question: Question, selected: AnswerValue): GradeResult {
  const maxPoints = question.points ?? 1

  if (selected === null || selected === undefined) {
    return { correct: false, points: 0, maxPoints }
  }

  if (question.type === "mcq" || question.type === "tf") {
    const correct = Number(question.answer) === Number(selected)
    return { correct, points: correct ? maxPoints : 0, maxPoints }
  }

  if (isFill(question)) {
    const accepted = [String(question.answer), ...(question.accept ?? [])]
    const asNumber = toNumber(selected)
    const numericTarget = toNumber(question.answer as string | number)
    if (asNumber !== null && numericTarget !== null) {
      const tolerance = question.tolerance ?? 1e-6
      const correct = numericEqual(asNumber, numericTarget, tolerance)
      return { correct, points: correct ? maxPoints : 0, maxPoints }
    }
    const norm = normalizeText(String(selected))
    const correct = accepted.some((a) => normalizeText(a) === norm)
    return { correct, points: correct ? maxPoints : 0, maxPoints }
  }

  // short answer: chấm theo từ khóa
  const keywords = question.keywords ?? []
  if (keywords.length === 0) {
    const correct = normalizeText(String(selected)) === normalizeText(String(question.answer))
    return { correct, points: correct ? maxPoints : 0, maxPoints }
  }
  const norm = normalizeText(String(selected))
  const found = keywords.filter((k) => norm.includes(normalizeText(k)))
  const ratio = found.length / keywords.length
  const minRatio = question.minRatio ?? 0.8
  const correct = ratio >= minRatio
  const feedback = correct
    ? `Đạt ${found.length}/${keywords.length} từ khóa.`
    : `Thiếu từ khóa: ${keywords.filter((k) => !norm.includes(normalizeText(k))).join(", ")}`
  return {
    correct,
    points: correct ? maxPoints : 0,
    maxPoints,
    feedback,
    missing: keywords.filter((k) => !norm.includes(normalizeText(k))),
  }
}

export function makeItem(question: Question): ExamItem {
  return {
    questionId: question.id,
    text: question.question,
    options: question.options,
    answer: question.answer,
    type: question.type,
    chapter: question.chapter,
    topic: question.topic,
    cognitive: question.cognitive,
    explanation: question.explanation,
    solution: question.solution,
    source: question.source,
    points: question.points ?? 1,
    distractor_notes: question.distractor_notes,
    keywords: question.keywords,
    minRatio: question.minRatio,
    accept: question.accept,
    tolerance: question.tolerance,
  }
}

export function shuffleItemOptions(item: ExamItem): ExamItem {
  if (item.type !== "mcq" && item.type !== "tf") return item
  const indices = item.options.map((_, i) => i)
  for (let i = indices.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[indices[i], indices[j]] = [indices[j], indices[i]]
  }
  const options = indices.map((i) => item.options[i])
  const answer = indices.indexOf(item.answer as number)
  return { ...item, options, answer }
}

export function createAnswer(questionId: string, selected: AnswerValue, correct: boolean, points: number, maxPoints: number): SavedAnswer {
  return { questionId, selected, correct, points, maxPoints, answeredAt: Date.now() }
}

export function summarize(items: ExamItem[], answers: SavedAnswer[]): Pick<Attempt, "score" | "maxScore" | "correctCount" | "wrongCount" | "blankCount"> {
  const byId = new Map(answers.map((a) => [a.questionId, a]))
  let score = 0
  let maxScore = 0
  let correctCount = 0
  let wrongCount = 0
  let blankCount = 0
  for (const item of items) {
    maxScore += item.points
    const answer = byId.get(item.questionId)
    if (!answer || answer.selected === null || answer.selected === undefined) {
      blankCount += 1
      continue
    }
    if (answer.correct) {
      score += answer.points
      correctCount += 1
    } else {
      wrongCount += 1
    }
  }
  return { score, maxScore, correctCount, wrongCount, blankCount }
}

export function finalizeAttempt(attempt: Attempt, answers: SavedAnswer[]): Attempt {
  const byId = new Map(attempt.items.map((i) => [i.questionId, i]))
  const graded = answers.map((a) => {
    const item = byId.get(a.questionId)
    if (!item) return a
    const result = gradeExamItem(item, a.selected)
    return { ...a, correct: result.correct, points: result.points, maxPoints: item.points }
  })
  const summary = summarize(attempt.items, graded)
  return {
    ...attempt,
    answers: graded,
    status: "finished",
    finishedAt: Date.now(),
    elapsedSec: Math.max(0, Math.round((Date.now() - attempt.startedAt) / 1000)),
    ...summary,
  }
}

export function percent(score: number, max: number): number {
  if (!max) return 0
  return Math.round((score / max) * 1000) / 10
}

export function gradeForDisplay(item: ExamItem, selected: AnswerValue): boolean {
  // Dùng lại logic chấm nhưng không có points; tách riêng để tránh phụ thuộc Question.
  if (selected === null || selected === undefined) return false
  if (item.type === "mcq" || item.type === "tf") return Number(item.answer) === Number(selected)
  if (item.type === "fill") {
    const accepted = [String(item.answer)]
    const asNumber = toNumber(selected)
    const target = toNumber(item.answer as string | number)
    if (asNumber !== null && target !== null) return numericEqual(asNumber, target)
    const norm = normalizeText(String(selected))
    return accepted.some((a) => normalizeText(a) === norm)
  }
  return false
}


export function gradeExamItem(item: ExamItem, selected: AnswerValue): GradeResult {
  const maxPoints = item.points ?? 1
  if (selected === null || selected === undefined) {
    return { correct: false, points: 0, maxPoints }
  }
  if (item.type === "mcq" || item.type === "tf") {
    const correct = Number(item.answer) === Number(selected)
    return { correct, points: correct ? maxPoints : 0, maxPoints }
  }
  if (item.type === "fill") {
    const asNumber = toNumber(selected)
    const target = toNumber(item.answer as string | number)
    if (asNumber !== null && target !== null) {
      const correct = numericEqual(asNumber, target, item.tolerance ?? 1e-6)
      return { correct, points: correct ? maxPoints : 0, maxPoints }
    }
    const accepted = [String(item.answer), ...(item.accept ?? [])]
    const norm = normalizeText(String(selected))
    const correct = accepted.some((a) => normalizeText(a) === norm)
    return { correct, points: correct ? maxPoints : 0, maxPoints }
  }
  const keywords = item.keywords ?? []
  if (keywords.length === 0) {
    const correct = normalizeText(String(selected)) === normalizeText(String(item.answer))
    return { correct, points: correct ? maxPoints : 0, maxPoints }
  }
  const norm = normalizeText(String(selected))
  const found = keywords.filter((k) => norm.includes(normalizeText(k)))
  const ratio = found.length / keywords.length
  const correct = ratio >= (item.minRatio ?? 0.8)
  return {
    correct,
    points: correct ? maxPoints : 0,
    maxPoints,
    feedback: correct ? `Đạt ${found.length}/${keywords.length} từ khóa.` : "Chưa đáp ứng tỷ lệ từ khóa yêu cầu.",
  }
}
