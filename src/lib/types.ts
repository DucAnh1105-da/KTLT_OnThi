import { QUESTIONS } from "./questions"

export const TYPE_LABELS: Record<string, string> = {
  mcq: "Trắc nghiệm",
  tf: "Đúng/Sai",
  fill: "Điền khuyết",
  short: "Trả lời ngắn",
}

export const TYPE_COUNTS: Record<string, number> = Object.fromEntries(
  ["mcq", "tf", "fill", "short"].map((type) => [type, QUESTIONS.filter((q) => q.type === type).length]),
)
