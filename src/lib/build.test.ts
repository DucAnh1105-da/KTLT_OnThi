import { describe, expect, it } from "vitest"
import { buildAttempt, createPracticeAttempt } from "./build"
import { finalizeAttempt, shuffleItemOptions, makeItem } from "./scoring"
import { computeDashboard, progressByChapter, recommendation } from "./stats"
import type { Attempt } from "../types"

const q = (id: string, chapter: string, type: "mcq" | "fill" = "mcq") => ({
  id,
  chapter,
  topic: `Chủ đề ${id}`,
  type,
  cognitive: "vận dụng" as const,
  question: `Câu ${id}`,
  options: type === "mcq" ? ["Sai", "Đúng", "Đáp án đúng", "Khác"] : [],
  answer: type === "mcq" ? 2 : "42",
  explanation: "Giải thích",
  source: "Test",
  points: 1,
})

describe("buildAttempt", () => {
  it("lọc theo chương/dạng và giới hạn số câu", () => {
    const a = buildAttempt({
      chapter: "6",
      difficulty: "all",
      types: ["mcq"],
      count: 5,
      shuffle: true,
      timeLimitSec: 600,
      mode: "exam",
    })
    expect(a.items).toHaveLength(5)
    expect(a.items.every((i) => i.chapter === "6" && i.type === "mcq")).toBe(true)
    expect(new Set(a.items.map((i) => i.questionId)).size).toBe(5)
    expect(a.maxScore).toBe(5)
  })

  it("giữ nguyên đáp án sau khi trộn phương án", () => {
    const a = buildAttempt({
      chapter: "1",
      difficulty: "all",
      types: ["mcq"],
      count: 20,
      shuffle: true,
      timeLimitSec: null,
      mode: "exam",
    })
    for (const item of a.items) {
      const correctOption = typeof item.answer === "number" ? item.options[item.answer] : null
      expect(correctOption).toBeTruthy()
    }
    const shuffled = shuffleItemOptions(a.items[0])
    expect(shuffled.options).toHaveLength(a.items[0].options.length)
    if (typeof shuffled.answer === "number") {
      expect(shuffled.options[shuffled.answer]).toBe(a.items[0].options[a.items[0].answer as number])
    }
  })

  it("tạo lượt luyện tập từ danh sách câu sai", () => {
    const a = createPracticeAttempt({
      chapter: "all",
      difficulty: "all",
      types: ["mcq"],
      count: 3,
      shuffle: false,
      timeLimitSec: null,
      wrongQuestionIds: ["CH1-001", "CH1-002", "CH1-003"],
    })
    expect(a.mode).toBe("practice")
    expect(a.items.map((i) => i.questionId)).toEqual(["CH1-001", "CH1-002", "CH1-003"])
  })
})

describe("finalizeAttempt", () => {
  it("tính điểm, đúng/sai/trống và ghi trạng thái", () => {
    const a = buildAttempt({
      chapter: "2",
      difficulty: "all",
      types: ["mcq"],
      count: 3,
      shuffle: false,
      timeLimitSec: null,
      mode: "practice",
    })
    const [first, second, third] = a.items
    const answers = [
      { questionId: first.questionId, selected: first.answer, correct: true, points: 1, maxPoints: 1, answeredAt: 0 },
      { questionId: second.questionId, selected: (Number(second.answer) + 1) % 4, correct: false, points: 0, maxPoints: 1, answeredAt: 0 },
      { questionId: third.questionId, selected: null, correct: false, points: 0, maxPoints: 1, answeredAt: 0 },
    ]
    const finished = finalizeAttempt(a, answers)
    expect(finished.status).toBe("finished")
    expect(finished.score).toBe(1)
    expect(finished.correctCount).toBe(1)
    expect(finished.wrongCount).toBe(1)
    expect(finished.blankCount).toBe(1)
    expect(finished.maxScore).toBe(3)
  })

  it("tính lại điểm cho câu điền khuyết khi nộp bài", () => {
    const a = buildAttempt({
      chapter: "1",
      difficulty: "all",
      types: ["fill"],
      count: 1,
      shuffle: false,
      timeLimitSec: null,
      mode: "exam",
    })
    const item = a.items[0]
    const finished = finalizeAttempt(a, [
      { questionId: item.questionId, selected: item.answer, correct: false, points: 0, maxPoints: 1, answeredAt: 0 },
    ])
    expect(finished.score).toBe(1)
    expect(finished.correctCount).toBe(1)
  })
})

describe("stats", () => {
  const fakeAttempt = (overrides: Partial<Attempt>): Attempt => ({
    id: "a1",
    mode: "exam",
    title: "Đề",
    createdAt: 1,
    startedAt: 1,
    finishedAt: 2,
    status: "finished",
    config: { chapter: "all", difficulty: "all", types: ["mcq"], count: 2, shuffle: true, timeLimitSec: 60 },
    items: [makeItem(q("CH1-001", "1")), makeItem(q("CH1-002", "1"))],
    answers: [
      { questionId: "CH1-001", selected: 2, correct: true, points: 1, maxPoints: 1, answeredAt: 1 },
      { questionId: "CH1-002", selected: 0, correct: false, points: 0, maxPoints: 1, answeredAt: 1 },
    ],
    timeLimitSec: 60,
    elapsedSec: 30,
    score: 1,
    maxScore: 2,
    correctCount: 1,
    wrongCount: 1,
    blankCount: 0,
    ...overrides,
  })

  it("tính dashboard và tiến độ chương", () => {
    const attempts = [fakeAttempt({ id: "a1", createdAt: 1, finishedAt: 2 }), fakeAttempt({ id: "a2", createdAt: 3, finishedAt: 4, score: 2, correctCount: 2, wrongCount: 0 })]
    const dash = computeDashboard(attempts, [])
    expect(dash.finishedAttempts).toBe(2)
    expect(dash.latestScore).toBe(2)
    expect(dash.overallAccuracy).toBe(75)
    const progress = progressByChapter(attempts)
    expect(progress.find((p) => p.chapter === "1")).toMatchObject({ correct: 2, wrong: 2 })
  })

  it("gợi ý chương có nhiều câu sai", () => {
    const rec = recommendation([], [
      { questionId: "CH6-001", chapter: "6", topic: "NumPy", cognitive: "vận dụng", type: "mcq", wrongCount: 4, correctCount: 0, lastResult: "wrong", lastSeen: 1, errorType: "Sai kiến thức", mastered: false },
      { questionId: "CH1-001", chapter: "1", topic: "Máy tính", cognitive: "nhận biết", type: "mcq", wrongCount: 1, correctCount: 0, lastResult: "wrong", lastSeen: 1, errorType: "Sai kiến thức", mastered: false },
    ])
    expect(rec.config.chapter).toBe("6")
  })
})
