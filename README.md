# Ôn thi Kỹ thuật lập trình cơ kỹ thuật

Ứng dụng web tiếng Việt để luyện tập và thi thử từ ngân hàng 167 câu hỏi trích từ `Lý thuyết KTLT.pdf` (chương 1–9).

- Trang: https://ducanh1105-da.github.io/KTLT_OnThi/
- Mã nguồn: https://github.com/DucAnh1105-da/KTLT_OnThi

## Tính năng

- Luyện tập theo chương, chủ đề, mức độ, dạng câu hỏi; không giới hạn thời gian.
- Thi thử có đồng hồ đếm ngược, danh sách câu hỏi, đánh dấu xem lại, nộp bài và tự động nộp khi hết giờ.
- Chấm điểm tự động cho trắc nghiệm, điền khuyết (kèm dung sai) và trả lời ngắn (từ khóa).
- Ngân hàng câu sai: lưu lỗi, đánh dấu đã nắm vững, luyện lại toàn bộ hoặc theo chương.
- Thống kê: lượt làm bài, điểm trung bình/cao nhất, tỉ lệ đúng, tiến độ theo chương, đề gợi ý.
- Ngân hàng câu hỏi: tìm kiếm và lọc theo chương/chủ đề/mức độ/dạng.
- Lưu bằng IndexedDB; không gọi API AI khi người học làm bài.

## Cách chạy local

```bash
npm install
npm run dev
```

Mở `http://localhost:5173`.

## Build và test

```bash
npm run build        # tsc -b && vite build
npm test             # Vitest
npm run build:pages  # build ra docs/ với base /KTLT_OnThi/ + 404.html
```

## Cấu trúc chính

- `src/data/questions.json` — 167 câu (trong đó 34 câu mới theo báo cáo AS2003), nguồn trang PDF.
- `src/lib/scoring.ts` — chấm điểm, trộn phương án, hoàn tất lượt.
- `src/lib/build.ts` — chọn câu và tạo lượt luyện/thi.
- `src/lib/db.ts` — IndexedDB (lượt làm bài, ngân hàng câu sai).
- `src/lib/stats.ts` — dashboard, tiến độ, gợi ý.
- `src/pages/*` — màn hình tổng quan, luyện tập, thi, kết quả, câu sai, thống kê, ngân hàng, hướng dẫn.
- `docs/` — bản build để GitHub Pages (được commit).
- `analysis_report.md`, `test_report.md`, `build_report.md` — báo cáo phân tích/kiểm thử/build.

## Cập nhật ngân hàng câu hỏi

1. Sửa hoặc bổ sung câu trong `src/data/questions.json` (giữ `source` có tên PDF và số trang).
2. Chạy `python3 scripts/validate_questions.py` để kiểm tra cấu trúc, trùng lặp và đáp án.
3. `npm run build` và `npm test`.
4. `npm run build:pages`, commit `docs/`, rồi `git push`.

Thêm chương mới: cập nhật `src/data/course.ts`, `CHAPTERS`, `COURSE.totalQuestions`, rồi thêm câu và nguồn tương ứng.

## Định dạng câu hỏi

- `mcq`: 4 phương án, `answer` là chỉ số 0–3.
- `fill`: `answer` là chuỗi đáp án, có thể có `accept` và `tolerance`.
- `tf`: hai phương án Đúng/Sai.
- `short`: có `keywords` và `minRatio`.

Mọi câu nên có `chapter`, `topic`, `cognitive`, `explanation`, `source`, `points`.

## Triển khai

GitHub Pages đang lấy nguồn từ nhánh `main`, thư mục `/docs`. Sau khi sửa code:

```bash
npm run build:pages
git add docs && git commit -m "deploy" && git push
```

Lưu ý: GitHub Pages trả 404 ở mức HTTP cho trang con nhưng dùng `404.html` để ứng dụng vẫn load và điều hướng đúng. Muốn mã 200 cho mọi URL, cần hosting hỗ trợ rewrite hoặc dùng HashRouter.
