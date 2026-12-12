# Báo cáo kiểm tra ngân hàng câu hỏi

## 1. Phạm vi và phương pháp

- Dữ liệu: `src/data/questions.json` — 167 câu (trong đó 34 câu bổ sung theo báo cáo AS2003), chương 1–9.
- Script: `python3 scripts/validate_questions.py`.
- Kiểm tra:
  - ID duy nhất.
  - Có đủ các trường bắt buộc: id, chapter, topic, type, cognitive, question, answer, explanation, source, points.
  - Chương thuộc 1–9; mức độ thuộc 4 mức; dạng thuộc 4 dạng.
  - Trắc nghiệm có đúng 4 phương án và chỉ số đáp án 0–3.
  - Điền khuyết/trả lời ngắn có đáp án.
  - Nguồn có tên `Lý thuyết KTLT (1).pdf` hoặc `Lý thuyết KTLT.pdf` và số trang.
  - Không có câu hỏi trùng nội dung (chuẩn hóa khoảng trắng và viết thường).
- Kết quả được in ra JSON; script thoát mã 0 khi không có lỗi.

## 2. Kết quả tổng hợp

| Chỉ số | Kết quả |
|---|---:|
| Tổng câu | 167 |
| Tổng điểm | 167 |
| Lỗi cấu trúc | 0 |
| Cảnh báo nguồn | 0 |

Phân bố theo chương:

| Chương | Số câu |
|---|---:|
| 1 | 13 |
| 2 | 35 |
| 3 | 19 |
| 4 | 14 |
| 5 | 21 |
| 6 | 20 |
| 7 | 15 |
| 8 | 14 |
| 9 | 16 |

Phân bố theo dạng:

| Dạng | Số câu |
|---|---:|
| Trắc nghiệm (mcq) | 161 |
| Điền khuyết (fill) | 6 |
| Đúng/Sai (tf) | 0 |
| Trả lời ngắn (short) | 0 |

Phân bố theo mức độ:

| Mức độ | Số câu |
|---|---:|
| Nhận biết | 32 |
| Thông hiểu | 59 |
| Vận dụng | 69 |
| Vận dụng cao | 7 |

## 3. Đánh giá

- Ngân hàng hợp lệ về cấu trúc, không có câu trùng, không có đáp án ngoài phạm vi.
- Mọi câu đều có nguồn trang PDF, đủ cho việc kiểm tra lại.
- Đang có sự mất cân đối dạng câu: 161 trắc nghiệm và 6 điền khuyết; tf/short bằng 0. Giao diện đã tắt các dạng này để tránh tạo đề 0 câu.
- Bản chất nội dung (đáp án, phép tính, đơn vị) đã được kiểm tra khi tạo câu và bằng cách chạy lại mã Python tương ứng; script trên kiểm tra cấu trúc và tính nhất quán, không thay thế việc review ngữ nghĩa từng câu.

## 4. Tái lập

```bash
python3 scripts/validate_questions.py
```

Kết quả mong đợi: `errors: []`, `warnings: []`, exit code 0.

## 5. Hướng phát triển để phủ đầy đủ dạng

Bổ sung câu tf/short kèm `source` trang cụ thể, sau đó chạy lại script và `npm run build && npm test`. Khi đó các checkbox dạng trong màn hình luyện tập/thi sẽ tự bật và hiển thị số lượng.
