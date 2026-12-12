# Báo cáo kiểm thử — Ứng dụng ôn thi KTLT

## 1. Môi trường và phạm vi

- Dự án: `KTLT_OnThi` (React 19 + TypeScript + Vite 8 + Tailwind CSS 4)
- Kiểm thử đơn vị: Vitest 5
- Kiểm thử giao diện: trình duyệt thật (Chrome qua Browser Use) tại `http://127.0.0.1:4173`
- Kiểm thử di động: viewport 390×844
- Triển khai: GitHub Pages tại `https://ducanh1105-da.github.io/KTLT_OnThi/`

## 2. Kiểm thử đơn vị

Lệnh:

```bash
npm test
```

Kết quả: **13 test, 3 file, tất cả PASS**.

Các nhóm test:

- Chấm trắc nghiệm đúng/sai/trống
- Chấm điền khuyết: chuẩn hóa dấu cách, dấu thập phân, dung sai tuyệt đối
- Chấm trả lời ngắn theo từ khóa và `minRatio`
- Tạo đề lọc theo chương/dạng, giới hạn số câu, giữ đáp án sau khi trộn phương án
- Tạo lượt luyện câu sai
- Nộp bài: tính điểm, đúng/sai/trống, tính lại câu điền khuyết
- Thống kê: dashboard, tiến độ chương, gợi ý chương có nhiều câu sai
- Ngân hàng AS2003: 167 câu, 34 câu mới (`LT-032`–`LT-057`, `CODE-064`–`CODE-071`), 161 trắc nghiệm, 6 điền khuyết; mọi câu có nguồn trang PDF

## 3. Kiểm thử giao diện

| Kịch bản | Kết quả |
|---|---|
| Mở trang tổng quan | Hiển thị 167 câu, 9 chương, lượt thi và điểm gần nhất |
| Mở Luyện tập, chọn 3 câu | Vào `/practice/:id`, hiển thị “Câu 1/3” |
| Trả lời trắc nghiệm, điền khuyết | Có phản hồi đúng/sai và giải thích ngay; tự sang câu tiếp |
| Hoàn thành 10 câu luyện tập | Kết quả 4/10 (40%), 4 đúng/6 sai/0 trống, xem lại từng câu |
| Mở Câu sai | Hiển thị 6 câu trong ngân hàng câu sai, lọc theo chương/lỗi/trạng thái |
| “Luyện tất cả câu chưa nắm vững” | Vào lượt 6 câu |
| “Luyện lại N câu sai” từ kết quả | Vào đúng N câu |
| Mở Thi thử, chọn 3 câu/5 phút | Vào `/exam/:id`, đồng hồ 4:58 (sau khi sửa lỗi) |
| Trả lời 2/3 câu, nộp bài | Kết quả 0/3, 2 sai, 1 trống, xem đáp án/lời giải |
| Đánh dấu “Xem lại” trong thi | Bộ đếm “Đánh dấu xem lại: 1”, nút chuyển thành “Bỏ đánh dấu” |
| Mở Thống kê | Hiển thị lượt đã hoàn thành, lịch sử, điểm trung bình/cao nhất, tiến độ chương |
| Lượt đang làm | Lịch sử ghi “Đang làm”; “Xem” tiếp tục đúng lượt |
| Tải lại trang trên kết quả | Dữ liệu lượt thi còn, trang hiển thị lại đúng |
| Tạo đề gợi ý | Tạo đúng số câu khả dụng theo chương/mức độ (10 câu cho Chương 3/vận dụng) |
| Ngân hàng câu hỏi | Tìm “NumPy” trả về 11 câu, lọc chương/chủ đề/mức độ/dạng hoạt động |
| Mở Hướng dẫn | Trang hướng dẫn sử dụng hiển thị |

Kiểm tra di động:

- Trang tổng quan 390px: không tràn ngang (`scrollWidth = innerWidth = 390`)
- Trang chọn luyện tập 390px: không tràn ngang
- Bảng thống kê ở viewport 778px: không tràn ngang; khung có `overflow-x` khi cần

## 4. Lỗi phát hiện và đã sửa

1. **Đồng hồ thi hết hạn ngay khi bắt đầu**
   - Nguyên nhân: `deadline = startedAt + timeLimitSec` nhưng `startedAt` là milliseconds, `timeLimitSec` là giây.
   - Triệu chứng: sau khi bắt đầu, còn 0:02 và đã dùng 44:59.
   - Sửa: nhân `timeLimitSec` với 1000. Kiểm tra lại: 4:58 còn lại, 0:03 đã dùng.

2. **Tải lại trang con bị trắng**
   - Nguyên nhân: `base: './'` khiến asset của `/results/:id` được tải từ `/results/assets/...` (404).
   - Sửa: `base: '/'` cho build thường; `basename` lấy từ `import.meta.env.BASE_URL`; build Pages dùng `/KTLT_OnThi/`.
   - Kiểm tra: tải lại `/results/:id` và `/stats` trên site triển khai, nội dung hiển thị đúng.

3. **Đề gợi ý ghi 20 câu nhưng chỉ tạo 10**
   - Nguyên nhân: đề gợi ý lọc mức “vận dụng”, Chương 3 chỉ có 10 câu phù hợp, nhưng hiển thị cứng 20.
   - Sửa: tính `count` theo số câu thực sự khả dụng trong chương/mức độ/dạng; hiển thị đúng 10.

4. **Có thể tạo đề 0 câu khi chọn Đúng/Sai hoặc Trả lời ngắn**
   - Nguyên nhân: ngân hàng hiện chưa có câu tf/short, nhưng checkbox vẫn bật.
   - Sửa: thêm `TYPE_COUNTS`, tắt checkbox dạng có 0 câu và hiển thị số lượng (127/0/6/0).

5. **Dữ liệu thử nghiệm**
   - Các lượt thử nằm trong IndexedDB của trình duyệt test, không nằm trong mã nguồn hoặc file build. Site công khai mới bắt đầu với dữ liệu trống.

## 5. Kết quả kiểm thử

- Build production: PASS (`tsc -b && vite build`)
- Unit test: PASS 11/11
- Luồng luyện tập, thi thử, nộp bài, xem giải thích, ngân hàng câu sai, thống kê: PASS
- Tải lại trang và dữ liệu IndexedDB: PASS
- Di động 390px: không tràn ngang ở các trang đã kiểm tra
- Site công khai: trang tổng quan 200, asset 200, trang con `/stats` hiển thị đúng nội dung (trang con trả về 404 ở mức HTTP do GitHub Pages dùng `404.html` cho SPA; nội dung và asset vẫn load, ứng dụng hoạt động)

## 6. Hạn chế

- Chưa có suite Playwright tự động luồng thi; kiểm thử luồng chính đã chạy bằng trình duyệt thật và ghi lại kết quả.
- Chưa kiểm thử trên nhiều thiết bị/thiết bị thực tế; chỉ kiểm tra 390×844 và viewport desktop nhỏ.
- Phân tích hình ảnh/sơ đồ trong PDF chưa được đưa vào ngân hàng câu hỏi.
- `vision_analyze` không khả dụng trong phiên này (hạn chế credit), nên layout được kiểm tra bằng chỉ số DOM (`scrollWidth` so với `innerWidth`) thay vì quan sát ảnh.
