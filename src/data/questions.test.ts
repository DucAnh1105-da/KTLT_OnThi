import { describe, expect, it } from "vitest"
import { QUESTIONS } from "../lib/questions"
import { COURSE } from "../data/course"

const newIds = [
  "LT-032", "LT-033", "LT-034", "LT-035", "CODE-064", "CODE-065", "LT-036", "LT-037", "CODE-066", "CODE-067",
  "LT-038", "LT-039", "LT-040", "LT-041", "CODE-068", "LT-042", "LT-043", "LT-044", "CODE-069", "CODE-070",
  "CODE-071", "LT-045", "LT-046", "LT-047", "LT-048", "LT-049", "LT-050", "LT-051", "LT-052", "LT-053",
  "LT-054", "LT-055", "LT-056", "LT-057",
]

describe("ngân hàng câu hỏi bổ sung AS2003", () => {
  it("có đủ 167 câu và 34 câu mới", () => {
    expect(QUESTIONS).toHaveLength(167)
    expect(COURSE.totalQuestions).toBe(167)
    for (const id of newIds) {
      expect(QUESTIONS.some((q) => q.id === id)).toBe(true)
    }
  })

  it("các câu trắc nghiệm đều có 4 phương án và đáp án hợp lệ, có nguồn trang", () => {
    const mcq = QUESTIONS.filter((q) => q.type === "mcq")
    expect(mcq).toHaveLength(161)
    for (const q of mcq) {
      expect(q.options).toHaveLength(4)
      expect(q.answer).toBeGreaterThanOrEqual(0)
      expect(q.answer).toBeLessThan(4)
      expect(q.source).toMatch(/tr\.\s*\d+/)
    }
  })
})
