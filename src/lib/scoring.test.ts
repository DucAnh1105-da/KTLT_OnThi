import { describe, expect, it } from "vitest"
import { gradeExamItem, gradeQuestion, makeItem, normalizeText, numericEqual } from "./scoring"
import type { Question } from "../types"

const base: Question = {
  id: "TEST-1",
  chapter: "1",
  topic: "Test",
  type: "mcq",
  cognitive: "nhận biết",
  question: "Câu hỏi test",
  options: ["A", "B", "C", "D"],
  answer: 2,
  explanation: "Giải thích",
  source: "Test",
  points: 1,
}

describe("gradeQuestion", () => {
  it("chấm trắc nghiệm đúng/sai", () => {
    expect(gradeQuestion(base, 2)).toMatchObject({ correct: true, points: 1 })
    expect(gradeQuestion(base, 0)).toMatchObject({ correct: false, points: 0 })
    expect(gradeQuestion(base, null)).toMatchObject({ correct: false, points: 0 })
  })

  it("chấm điền khuyết với dấu cách/thanh gạch và dung sai số", () => {
    const fill: Question = {
      ...base,
      id: "TEST-FILL",
      type: "fill",
      options: [],
      answer: "175",
      accept: ["175.0", " 175 "],
      tolerance: 0.01,
    }
    expect(gradeQuestion(fill, " 175 ").correct).toBe(true)
    expect(gradeQuestion(fill, "175.005").correct).toBe(true)
    expect(gradeQuestion(fill, "176").correct).toBe(false)
  })

  it("chấm câu điền khuyết trong lượt thi với đáp án thay thế và dung sai", () => {
    const fill: Question = {
      ...base,
      id: "TEST-EXAM-FILL",
      type: "fill",
      options: [],
      answer: "175",
      accept: ["175.0", "1.75e2"],
      tolerance: 0.01,
    }
    const item = makeItem(fill)
    expect(item.accept).toEqual(fill.accept)
    expect(item.tolerance).toBe(0.01)
    expect(gradeExamItem(item, " 175.0 ").correct).toBe(true)
    expect(gradeExamItem(item, "175.005").correct).toBe(true)
    expect(gradeExamItem(item, "176").correct).toBe(false)
  })

  it("chấm câu điền khuyết khi đáp án tương đương chỉ khác khoảng trắng", () => {
    const fill: Question = {
      ...base,
      id: "TEST-SPACE",
      type: "fill",
      options: [],
      answer: "a+b=c",
    }
    expect(gradeExamItem(makeItem(fill), " a + b = c ").correct).toBe(true)
    const listFill: Question = { ...fill, id: "TEST-LIST", answer: "[1, 2, 3]" }
    expect(gradeQuestion(listFill, "1, 2, 3").correct).toBe(true)
    expect(gradeExamItem(makeItem(listFill), "1,2,3").correct).toBe(true)
    expect(gradeExamItem(makeItem(listFill), "[1,2,3]").correct).toBe(true)
  })

  it("chấm trả lời ngắn theo từ khóa", () => {
    const short: Question = {
      ...base,
      id: "TEST-SHORT",
      type: "short",
      options: [],
      answer: "NumPy là thư viện tính toán mảng",
      keywords: ["NumPy", "mảng", "tính toán"],
      minRatio: 0.8,
    }
    expect(gradeQuestion(short, "NumPy dùng cho tính toán mảng").correct).toBe(true)
    expect(gradeQuestion(short, "NumPy").correct).toBe(false)
  })

  it("chuẩn hóa Unicode và khoảng trắng", () => {
    expect(normalizeText("  NumPy   Arrays ")).toBe("numpy arrays")
    expect(normalizeText("[1, 2, 3]")).toBe(normalizeText("1, 2, 3"))
    expect(normalizeText("[1, [2, 3], 4]")).toBe(normalizeText("1, [2, 3], 4"))
    expect(normalizeText("a + b =  c")).toBe("a+b=c")
    expect(normalizeText("Hello ,   World !")).toBe("hello,world!")
    expect(numericEqual(0.1 + 0.2, 0.3)).toBe(true)
  })
})
