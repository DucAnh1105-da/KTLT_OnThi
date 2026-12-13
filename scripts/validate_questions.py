import json, re, sys
from collections import Counter

PATH = "src/data/questions.json"
qs = json.load(open(PATH, encoding="utf-8"))
errors = []
warnings = []
ids = [q.get("id") for q in qs]
if len(ids) != len(set(ids)):
    errors.append(f"Trùng ID: {len(ids) - len(set(ids))}")

for q in qs:
    for field in ("id", "chapter", "topic", "type", "cognitive", "question", "answer", "explanation", "source", "points"):
        if q.get(field) in (None, "", []):
            errors.append(f"{q.get('id')}: thiếu trường {field}")
    if q.get("chapter") not in {str(i) for i in range(1, 10)}:
        errors.append(f"{q.get('id')}: chương không hợp lệ {q.get('chapter')}")
    if q.get("cognitive") not in {"nhận biết", "thông hiểu", "vận dụng", "vận dụng cao"}:
        errors.append(f"{q.get('id')}: mức độ không hợp lệ {q.get('cognitive')}")
    if q.get("type") not in {"mcq", "tf", "fill", "short"}:
        errors.append(f"{q.get('id')}: dạng không hợp lệ {q.get('type')}")
    if q.get("type") == "mcq":
        if len(q.get("options", [])) not in ({4, 5} if q.get("id") == "EX3-014" else {4}):
            errors.append(f"{q.get('id')}: số phương án trắc nghiệm không hợp lệ")
        if not isinstance(q.get("answer"), int) or not 0 <= q["answer"] < len(q.get("options", [])):
            errors.append(f"{q.get('id')}: đáp án trắc nghiệm không hợp lệ")
    if q.get("type") in {"fill", "short"} and not q.get("answer"):
        errors.append(f"{q.get('id')}: câu trả lời ngắn/điền khuyết thiếu đáp án")
    if "Lý thuyết KTLT" not in q.get("source", ""):
        warnings.append(f"{q.get('id')}: nguồn không ghi tên PDF")
    if not re.search(r"tr\.\s*\d+", q.get("source", "")):
        warnings.append(f"{q.get('id')}: nguồn chưa có số trang")

texts = [re.sub(r"\s+", " ", q.get("question", "")).strip().lower() for q in qs]
dup = [t for t, c in Counter(texts).items() if c > 1]
if dup:
    errors.append(f"Câu hỏi trùng nội dung: {len(dup)}")

summary = {
    "total": len(qs),
    "byChapter": dict(sorted(Counter(q["chapter"] for q in qs).items(), key=lambda x: int(x[0]))),
    "byType": dict(Counter(q["type"] for q in qs)),
    "byCognitive": dict(Counter(q["cognitive"] for q in qs)),
    "totalPoints": sum(q.get("points", 0) for q in qs),
    "errors": errors,
    "warnings": warnings,
}
print(json.dumps(summary, ensure_ascii=False, indent=2))
sys.exit(1 if errors else 0)
