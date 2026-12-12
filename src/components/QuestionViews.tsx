import type { AnswerValue } from "../types"

export function QuestionBody({ text }: { text: string }) {
  const lines = text.split("\n")
  return (
    <div className="space-y-2 text-[15px] leading-relaxed text-ink-800">
      {lines.map((line, i) => {
        if (!line.trim()) return <div key={i} />
        const isCode =
          /^\s*\d+\s/.test(line) ||
          /^\s*(def|class|import|from|print|return|if|elif|else|for|while|try|except|finally|with|self|lambda)\b/.test(line) ||
          line.includes("print(") ||
          line.includes("import ") ||
          line.includes("np.") ||
          line.includes("scipy.")
        if (isCode) {
          return (
            <code
              key={i}
              className="block overflow-x-auto rounded-lg bg-ink-900 px-3 py-2 font-mono text-[13px] leading-relaxed text-emerald-50"
            >
              {line}
            </code>
          )
        }
        return (
          <p key={i} className={i === 0 ? "" : ""}>
            {line}
          </p>
        )
      })}
    </div>
  )
}

export function OptionList({
  options,
  selected,
  onSelect,
  disabled,
  correctIndex,
}: {
  options: string[]
  selected: AnswerValue
  onSelect: (index: number) => void
  disabled?: boolean
  correctIndex?: number | null
}) {
  return (
    <div className="mt-4 space-y-2">
      {options.map((option, i) => {
        const isCorrect = correctIndex !== undefined && correctIndex !== null && i === correctIndex
        const isChosen = selected === i
        let classes =
          "flex w-full items-start gap-3 rounded-xl border bg-white px-4 py-3 text-left text-sm transition"
        if (isCorrect) classes += " border-emerald-400 bg-emerald-50"
        else if (isChosen && disabled) classes += " border-rose-300 bg-rose-50"
        else if (disabled) classes += " border-ink-200 text-ink-600"
        else classes += " border-ink-200 hover:border-brand-400 hover:bg-brand-50/60"
        return (
          <button
            key={i}
            type="button"
            disabled={disabled}
            onClick={() => onSelect(i)}
            className={classes}
          >
            <span
              className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full text-xs font-bold ${
                isCorrect
                  ? "bg-emerald-600 text-white"
                  : isChosen && disabled
                    ? "bg-rose-500 text-white"
                    : "bg-ink-100 text-ink-700"
              }`}
            >
              {String.fromCharCode(65 + i)}
            </span>
            <span className="flex-1">{option}</span>
            {isCorrect && <span className="text-xs font-bold text-emerald-700">Đúng</span>}
            {isChosen && disabled && !isCorrect && <span className="text-xs font-bold text-rose-700">Chọn của bạn</span>}
          </button>
        )
      })}
    </div>
  )
}

export function TextField({
  value,
  onChange,
  placeholder,
  disabled,
  inputMode,
}: {
  value: string
  onChange: (value: string) => void
  placeholder?: string
  disabled?: boolean
  inputMode?: "text" | "numeric" | "decimal"
}) {
  return (
    <input
      value={value}
      disabled={disabled}
      inputMode={inputMode}
      placeholder={placeholder}
      onChange={(e) => onChange(e.target.value)}
      className="input mt-4"
    />
  )
}
