export type QuestionType = "mcq" | "tf" | "fill" | "short"

export type Cognitive = "nhận biết" | "thông hiểu" | "vận dụng" | "vận dụng cao"

export type Difficulty = Cognitive

export interface Question {
  id: string
  chapter: string
  topic: string
  type: QuestionType
  cognitive: Cognitive
  question: string
  options: string[]
  answer: number | string
  accept?: string[]
  explanation: string
  distractor_notes?: Record<number, string>
  solution?: string
  source: string
  points: number
  unit?: string
  tolerance?: number
  keywords?: string[]
  minRatio?: number
}

export interface ExamItem {
  questionId: string
  text: string
  options: string[]
  answer: number | string
  type: QuestionType
  chapter: string
  topic: string
  cognitive: Cognitive
  explanation: string
  solution?: string
  source: string
  points: number
  distractor_notes?: Record<number, string>
  keywords?: string[]
  minRatio?: number
  accept?: string[]
  tolerance?: number
}

export type AnswerValue = number | string | null

export interface SavedAnswer {
  questionId: string
  selected: AnswerValue
  correct: boolean
  points: number
  maxPoints: number
  answeredAt: number
}

export interface AttemptConfig {
  chapter: string
  difficulty: string
  types: string[]
  count: number
  shuffle: boolean
  timeLimitSec: number | null
}

export interface Attempt {
  id: string
  mode: "exam" | "practice"
  title: string
  createdAt: number
  startedAt: number
  finishedAt: number | null
  status: "in_progress" | "finished" | "abandoned"
  config: AttemptConfig
  items: ExamItem[]
  answers: SavedAnswer[]
  timeLimitSec: number | null
  elapsedSec: number
  score: number
  maxScore: number
  correctCount: number
  wrongCount: number
  blankCount: number
}

export interface WrongEntry {
  questionId: string
  chapter: string
  topic: string
  cognitive: string
  type: QuestionType
  wrongCount: number
  correctCount: number
  lastResult: "wrong" | "correct"
  lastSeen: number
  errorType: string
  mastered: boolean
}

export type ErrorType =
  | "Sai kiến thức"
  | "Nhầm công thức"
  | "Sai đơn vị"
  | "Sai phép tính"
  | "Sai phương pháp giải"
  | "Chưa hiểu bản chất"

export const ERROR_TYPES: ErrorType[] = [
  "Sai kiến thức",
  "Nhầm công thức",
  "Sai đơn vị",
  "Sai phép tính",
  "Sai phương pháp giải",
  "Chưa hiểu bản chất",
]
