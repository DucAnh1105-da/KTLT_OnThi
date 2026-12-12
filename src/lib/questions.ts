import raw from "../data/questions.json"
import type { Question } from "../types"

export const QUESTIONS: Question[] = raw as unknown as Question[]

export const CHAPTER_NUMBERS = Array.from(new Set(QUESTIONS.map((q) => q.chapter))).sort()

export function questionsByChapter(chapter: string): Question[] {
  return QUESTIONS.filter((q) => q.chapter === chapter)
}

export function topicsForChapter(chapter: string): string[] {
  return Array.from(new Set(QUESTIONS.filter((q) => q.chapter === chapter).map((q) => q.topic))).sort()
}

export function allTopics(): string[] {
  return Array.from(new Set(QUESTIONS.map((q) => q.topic))).sort()
}

export interface QuestionFilters {
  chapter: string
  topic: string
  cognitive: string
  type: string
  query: string
}

export function filterQuestions(filters: QuestionFilters): Question[] {
  const q = filters.query.trim().toLowerCase()
  return QUESTIONS.filter((item) => {
    if (filters.chapter !== "all" && item.chapter !== filters.chapter) return false
    if (filters.topic !== "all" && item.topic !== filters.topic) return false
    if (filters.cognitive !== "all" && item.cognitive !== filters.cognitive) return false
    if (filters.type !== "all" && item.type !== filters.type) return false
    if (!q) return true
    return (
      item.id.toLowerCase().includes(q) ||
      item.question.toLowerCase().includes(q) ||
      item.topic.toLowerCase().includes(q) ||
      item.source.toLowerCase().includes(q)
    )
  })
}

export function shuffle<T>(items: T[]): T[] {
  const arr = [...items]
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

export function shuffledQuestion(question: Question): Question {
  if (question.type !== "mcq" && question.type !== "tf") return question
  const indices = question.options.map((_, i) => i)
  const shuffled = shuffle(indices)
  return {
    ...question,
    options: shuffled.map((i) => question.options[i]),
    answer: shuffled.indexOf(question.answer as number),
  }
}

export function questionById(id: string): Question | undefined {
  return QUESTIONS.find((q) => q.id === id)
}

export function countsByChapter(): Record<string, number> {
  return QUESTIONS.reduce<Record<string, number>>((acc, q) => {
    acc[q.chapter] = (acc[q.chapter] ?? 0) + 1
    return acc
  }, {})
}
