# Báo cáo phân tích tài liệu — Kỹ thuật lập trình cơ kỹ thuật

## 1. Tài liệu đầu vào

- Tệp: `Lý thuyết KTLT.pdf`
- Số trang: 284
- Định dạng: PDF 1.7, tạo bằng LaTeX + hyperref
- Mục lục: 211 mục, đủ để ánh xạ chương và trang
- Nội dung: văn bản có thể trích xuất bằng PyMuPDF, không phụ thuộc OCR; trang không chứa ảnh đáng kể
- Mã hóa: UTF-8, giữ dấu tiếng Việt và ký hiệu toán học

## 2. Cấu trúc chương và ngân hàng câu hỏi

| Chương | Tiêu đề | Trang | Số câu |
|---|---|---|---:|
| 1 | Giới thiệu về máy tính và lập trình | 7–21 | 13 |
| 2 | Kiểu dữ liệu và cấu trúc dữ liệu Python | 22–59 | 35 |
| 3 | Cấu trúc điều khiển và xử lý thuật toán | 62–72 | 19 |
| 4 | Hàm và tổ chức chương trình | 75–88 | 14 |
| 5 | Lập trình hướng đối tượng (OOP) | 92–111 | 21 |
| 6 | Tính toán số với NumPy | 115–137 | 20 |
| 7 | Tính toán khoa học với SciPy | 140–157 | 15 |
| 8 | Trực quan hóa dữ liệu với Matplotlib | 159–175 | 14 |
| 9 | GUI, File I/O và ứng dụng kỹ thuật | 177–198 | 16 |
| **Tổng** |  |  | **167** |

Chương 2 có mật độ câu hỏi cao nhất (35 câu) vì gồm nhiều kiểu dữ liệu và thao tác list/tuple/set/dictionary. Chương 3 và 5 có 19 và 21 câu; các chương NumPy, SciPy, Matplotlib ít hơn nhưng gắn với bài tập tính toán và đọc mã.

## 2b. Bổ sung theo báo cáo AS2003

Báo cáo `Báo cáo Phân tích & Đề xuất Bổ sung Ngân hàng Câu hỏi Trắc nghiệm (AS2003).pdf` đã được đọc và đối chiếu với nội dung chương 1–9 của `Lý thuyết KTLT (1).pdf`. Báo cáo liệt kê 34 đề xuất bổ sung (10.92–10.125) gồm 26 câu lý thuyết và 8 câu kỹ thuật Python, nằm trong các chủ đề Cấu tạo CPU, hệ đếm, phép toán luận lý, ngôn ngữ lập trình, toán tử, lưu đồ, mutable/immutable, sao chép, phạm vi, đối số, OOP, NumPy, SciPy, Matplotlib và GUI/File I/O.

Cả 34 câu đã được thêm vào `src/data/questions.json` với ID `LT-032`–`LT-057` và `CODE-064`–`CODE-071`; mỗi câu có 4 phương án, đáp án, lời giải, nguồn trang cụ thể và một điểm. Ngân hàng hiện có 167 câu (161 trắc nghiệm + 6 điền khuyết), đúng bằng `COURSE.totalQuestions`. Việc kiểm tra bằng `python3 scripts/validate_questions.py` cho 0 lỗi, 0 cảnh báo.

## 3. Phân loại câu hỏi

- Trắc nghiệm (mcq): 161
- Điền khuyết (fill): 6
- Đúng/Sai (tf): 0
- Trả lời ngắn (short): 0

Phân bố theo mức độ nhận thức:

| Mức độ | Số câu |
|---|---:|
| Nhận biết | 32 |
| Thông hiểu | 59 |
| Vận dụng | 69 |
| Vận dụng cao | 7 |

Tổng điểm: 167 điểm (mỗi câu 1 điểm). Mọi câu đều có `source` ghi tên PDF và số trang, ví dụ `Lý thuyết KTLT.pdf — tr. 116–118, Khởi tạo mảng`.

## 4. Kiểm tra chất lượng

Chạy `python3 scripts/validate_questions.py`:

- 167 câu, ID duy nhất
- Không thiếu trường bắt buộc
- Trắc nghiệm đều có 4 phương án và chỉ số đáp án hợp lệ
- Điền khuyết đều có đáp án
- Không có câu trùng nội dung
- Không có lỗi hoặc cảnh báo về nguồn/tập hợp

Kết quả: **0 lỗi, 0 cảnh báo**.

## 5. Hạn chế và hướng phát triển

- Hiện ngân hàng tập trung vào trắc nghiệm và điền khuyết. Hai dạng Đúng/Sai và Trả lời ngắn vẫn được hỗ trợ trong giao diện nhưng đang có 0 câu, nên lọc được tắt để tránh tạo đề 0 câu.
- Tài liệu có hình vẽ/sơ đồ; bản hỏi đáp hiện biểu diễn bằng văn bản và mã giả, không nhúng ảnh.
- Cần bổ sung câu tf/short nếu muốn phủ đầy đủ các dạng trong yêu cầu ban đầu; mỗi câu cần trích trang và kiểm tra lại đáp án.
- Các câu hỏi được kiểm tra bằng script cấu trúc và bằng cách chạy lại mã Python trong quá trình xây dựng, nhưng chưa có bộ test tự động cho toàn bộ 167 câu trên từng phiên bản.

## 6. Tài liệu phân tích tương ứng

- `course.json`: thông tin môn học và cấu trúc
- `chapters.json`: danh sách chương, trang, số câu, chủ đề
- `knowledge_base.json`: cơ sở kiến thức theo chương và chủ đề, kèm ID câu hỏi
