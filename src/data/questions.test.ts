import { describe, expect, it } from "vitest"
import { QUESTIONS } from "../lib/questions"
import { COURSE } from "../data/course"

const newIds = [
  "EX3-001", "EX3-002", "EX3-003", "EX3-004", "EX3-005", "EX3-006", "EX3-007",
  "EX3-008", "EX3-009", "EX3-010", "EX3-011", "EX3-012", "EX3-013", "EX3-014",
  "DE2-001", "DE2-002", "DE2-003", "DE2-004", "DE2-005", "DE2-006",
  "DE2-007", "DE2-008", "DE2-009", "DE2-010", "DE2-011", "DE2-012",
  "LT-001", "LT-002", "LT-003", "LT-004", "LT-005", "LT-006", "LT-007", "LT-008", "LT-009", "LT-010",
  "LT-011", "LT-012", "LT-013", "LT-014", "LT-015", "LT-016", "LT-017", "LT-018", "LT-019", "LT-020",
  "LT-021", "LT-022", "LT-023", "LT-024", "LT-025", "LT-026", "LT-027", "LT-028", "LT-029", "LT-030", "LT-031",
]

describe("ngân hàng câu hỏi bổ sung AS2003", () => {
  it("có đủ 224 câu, gồm 198 câu ban đầu, 14 câu từ Đề luyện tập 3 – Phần 1 và 12 câu mới từ Đề luyện tập 2 – Phần 1", () => {
    expect(QUESTIONS).toHaveLength(224)
    expect(COURSE.totalQuestions).toBe(224)
    for (const id of newIds) {
      expect(QUESTIONS.some((q) => q.id === id)).toBe(true)
    }
  })

  it("các câu trắc nghiệm có số phương án hợp lệ, đáp án hợp lệ và có nguồn trang", () => {
    const mcq = QUESTIONS.filter((q) => q.type === "mcq")
    expect(mcq.length).toBeGreaterThanOrEqual(161)
    for (const q of mcq) {
      expect([4, 5]).toContain(q.options.length)
      expect(q.answer).toBeGreaterThanOrEqual(0)
      expect(q.answer).toBeLessThan(q.options.length)
      expect(q.source).toMatch(/tr\.\s*\d+/)
    }
  })
})
