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
| 1 | Giới thiệu về máy tính và lập trình | 7–21 | 9 |
| 2 | Kiểu dữ liệu và cấu trúc dữ liệu Python | 22–59 | 30 |
| 3 | Cấu trúc điều khiển và xử lý thuật toán | 62–72 | 18 |
| 4 | Hàm và tổ chức chương trình | 75–88 | 12 |
| 5 | Lập trình hướng đối tượng (OOP) | 92–111 | 18 |
| 6 | Tính toán số với NumPy | 115–137 | 14 |
| 7 | Tính toán khoa học với SciPy | 140–157 | 10 |
| 8 | Trực quan hóa dữ liệu với Matplotlib | 159–175 | 10 |
| 9 | GUI, File I/O và ứng dụng kỹ thuật | 177–198 | 12 |
| **Tổng** |  |  | **133** |

Chương 2 có mật độ câu hỏi cao nhất (30 câu) vì gồm nhiều kiểu dữ liệu và thao tác list/tuple/set/dictionary. Chương 3 và 5 có 18 câu mỗi chương; các chương NumPy, SciPy, Matplotlib ít hơn nhưng gắn với bài tập tính toán và đọc mã.

## 3. Phân loại câu hỏi

- Trắc nghiệm (mcq): 127
- Điền khuyết (fill): 6
- Đúng/Sai (tf): 0
- Trả lời ngắn (short): 0

Phân bố theo mức độ nhận thức:

| Mức độ | Số câu |
|---|---:|
| Nhận biết | 27 |
| Thông hiểu | 40 |
| Vận dụng | 59 |
| Vận dụng cao | 7 |

Tổng điểm: 133 điểm (mỗi câu 1 điểm). Mọi câu đều có `source` ghi tên PDF và số trang, ví dụ `Lý thuyết KTLT.pdf — tr. 116–118, Khởi tạo mảng`.

## 4. Kiểm tra chất lượng

Chạy `python3 scripts/validate_questions.py`:

- 133 câu, ID duy nhất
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
- Các câu hỏi được kiểm tra bằng script cấu trúc và bằng cách chạy lại mã Python trong quá trình xây dựng, nhưng chưa có bộ test tự động cho toàn bộ 133 câu trên từng phiên bản.

## 6. Tài liệu phân tích tương ứng

- `course.json`: thông tin môn học và cấu trúc
- `chapters.json`: danh sách chương, trang, số câu, chủ đề
- `knowledge_base.json`: cơ sở kiến thức theo chương và chủ đề, kèm ID câu hỏi
