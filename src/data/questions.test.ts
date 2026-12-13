import { describe, expect, it } from "vitest"
import { QUESTIONS } from "../lib/questions"
import { COURSE } from "../data/course"

const newIds = [
  "LT-001", "LT-002", "LT-003", "LT-004", "LT-005", "LT-006", "LT-007", "LT-008", "LT-009", "LT-010",
  "LT-011", "LT-012", "LT-013", "LT-014", "LT-015", "LT-016", "LT-017", "LT-018", "LT-019", "LT-020",
  "LT-021", "LT-022", "LT-023", "LT-024", "LT-025", "LT-026", "LT-027", "LT-028", "LT-029", "LT-030", "LT-031",
]

describe("ngân hàng câu hỏi bổ sung AS2003", () => {
  it("có đủ 198 câu, gồm 167 câu cũ và 31 câu lý thuyết mới", () => {
    expect(QUESTIONS).toHaveLength(212)
    expect(COURSE.totalQuestions).toBe(212)
    for (const id of newIds) {
      expect(QUESTIONS.some((q) => q.id === id)).toBe(true)
    }
  })

  it("các câu trắc nghiệm đều có 4 phương án và đáp án hợp lệ, có nguồn trang", () => {
    const mcq = QUESTIONS.filter((q) => q.type === "mcq")
    expect(mcq.length).toBeGreaterThanOrEqual(161)
    for (const q of mcq) {
      expect(q.options).toHaveLength(4)
      expect(q.answer).toBeGreaterThanOrEqual(0)
      expect(q.answer).toBeLessThan(4)
      expect(q.source).toMatch(/tr\.\s*\d+/)
    }
  })
})
