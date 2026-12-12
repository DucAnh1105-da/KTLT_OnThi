import { Card, CardTitle, Button } from "../components/ui"
import { COURSE } from "../data/course"
import { clearAllData } from "../lib/db"

export default function Guide() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-black text-ink-900">Hướng dẫn sử dụng</h1>
        <p className="mt-1 text-sm text-ink-500">Hệ thống ôn thi Kỹ thuật lập trình cơ kỹ thuật — phiên bản {COURSE.version}</p>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardTitle>Luyện tập</CardTitle>
          <ol className="list-decimal space-y-1 pl-5 text-sm text-ink-700">
            <li>Vào <strong>Luyện tập</strong>, chọn “Tất cả câu hỏi” hoặc “Chỉ câu đã sai”.</li>
            <li>Chọn chương/chủ đề/mức độ/dạng câu hỏi và số câu. Có thể bật trộn thứ tự và phương án.</li>
            <li>Chọn đáp án rồi xem ngay kết quả, giải thích và lời giải. Câu sai được tự động lưu.</li>
            <li>Dùng “Đánh dấu xem lại” nếu muốn quay lại; “Câu trước/tiếp theo” giữ nguyên đáp án đã chọn.</li>
            <li>Ấn “Hoàn thành luyện tập” để xem kết quả và luyện lại các câu sai.</li>
          </ol>
        </Card>

        <Card>
          <CardTitle>Thi thử</CardTitle>
          <ol className="list-decimal space-y-1 pl-5 text-sm text-ink-700">
            <li>Vào <strong>Thi thử</strong>, cấu hình số câu, thời gian, chương, mức độ và dạng câu hỏi.</li>
            <li>Bắt đầu; đồng hồ chạy tự động. Hết giờ, hệ thống tự nộp bài.</li>
            <li>Chọn đáp án, đánh dấu câu cần xem lại, chuyển bằng nút hoặc phím 1–4/←/→/F/Enter.</li>
            <li>Nhấn “Nộp bài” để xác nhận. Đáp án và lời giải chỉ hiển thị sau khi nộp.</li>
            <li>Kết quả gồm tổng điểm, số đúng/sai/trống, chia theo chương/mức độ và xem lại từng câu.</li>
          </ol>
        </Card>

        <Card>
          <CardTitle>Câu sai và thống kê</CardTitle>
          <ul className="list-disc space-y-1 pl-5 text-sm text-ink-700">
            <li>Mỗi câu sai được lưu kèm số lần sai/đúng, lần cuối và phân loại lỗi.</li>
            <li>Có thể đổi phân loại lỗi, đánh dấu “đã nắm vững”, xóa mục hoặc luyện lại từng câu.</li>
            <li>Trang Thống kê hiển thị lịch sử, điểm trung bình/cao nhất, diễn biến, tiến độ chương và đề được gợi ý.</li>
            <li>Đề gợi ý ưu tiên chương có nhiều câu sai; nếu chưa có dữ liệu thì chọn chương ít luyện nhất.</li>
          </ul>
        </Card>

        <Card>
          <CardTitle>Ngân hàng câu hỏi</CardTitle>
          <ul className="list-disc space-y-1 pl-5 text-sm text-ink-700">
            <li>Có thể lọc theo chương, chủ đề, mức độ, dạng và tìm kiếm; xem đáp án/giải thích ở chế độ học.</li>
            <li>Nút “Xuất JSON” tải danh sách đã lọc ra file để lưu trữ hoặc soạn thảo.</li>
            <li>Mọi câu đều có nguồn tham chiếu (tài liệu, trang/mục) để kiểm chứng.</li>
          </ul>
        </Card>
      </div>

      <Card>
        <CardTitle>Lưu trữ và quyền riêng tư</CardTitle>
        <ul className="list-disc space-y-1 pl-5 text-sm text-ink-700">
          <li>Lượt làm bài, ngân hàng câu sai và cài đặt được lưu trong <strong>IndexedDB</strong> trên trình duyệt, không gửi đến server.</li>
          <li>Dữ liệu gắn với trình duyệt/domain. Xóa dữ liệu trình duyệt hoặc dùng chế độ ẩn danh sẽ mất lịch sử (ngân hàng câu hỏi vẫn nằm trong file tải về).</li>
          <li>Ứng dụng không gọi API AI khi người học làm bài; AI chỉ dùng trong giai đoạn soạn/ngân hàng câu hỏi.</li>
          <li>Không có tài khoản/tệp cá nhân được upload; không thu thập dữ liệu ngoài những gì bạn nhập vào ứng dụng.</li>
        </ul>
        <div className="mt-3">
          <Button
            variant="secondary"
            onClick={() => {
              if (confirm("Xóa toàn bộ lượt làm bài và câu sai trên trình duyệt này? Ngân hàng câu hỏi vẫn còn.")) {
                void clearAllData()
              }
            }}
          >
            Xóa lịch sử và câu sai
          </Button>
        </div>
      </Card>

      <Card>
        <CardTitle>Cập nhật ngân hàng câu hỏi</CardTitle>
        <ol className="list-decimal space-y-1 pl-5 text-sm text-ink-700">
          <li>Nguồn câu hỏi nằm trong <code>src/data/questions.json</code> (sinh từ <code>data/q1.py</code>…<code>data/q4.py</code> nếu muốn chỉnh nguồn).</li>
          <li>Mỗi câu cần: <code>id</code> duy nhất, <code>chapter</code>, <code>topic</code>, <code>type</code> (mcq/tf/fill/short), <code>cognitive</code>, <code>question</code>, <code>options</code> (4 cho MCQ), <code>answer</code>, <code>explanation</code>, <code>source</code>, <code>points</code>.</li>
          <li>Với <code>fill</code>: đặt <code>answer</code> và <code>accept</code> (các biến thể chấp nhận). Với <code>short</code>: cung cấp <code>keywords</code> để chấm tự động.</li>
          <li>Chạy lại script kiểm tra/đóng gói, rồi <code>npm run build</code>. Nếu triển khai GitHub Pages, chỉ cần commit và push để Actions/pages cập nhật.</li>
          <li>Giữ nguyên ID khi có thể; nếu đổi ID, lượt cũ sẽ không khớp ngân hàng câu sai.</li>
        </ol>
        <div className="mt-3">
          <Button variant="secondary" onClick={() => window.print()}>
            In trang này
          </Button>
        </div>
      </Card>

      <Card>
        <CardTitle>Thêm chương/môn mới</CardTitle>
        <ol className="list-decimal space-y-1 pl-5 text-sm text-ink-700">
          <li>Thêm chương vào <code>src/data/course.ts</code> (tiêu đề, khoảng trang, tóm tắt, chủ đề).</li>
          <li>Thêm câu vào ngân hàng, gán <code>chapter</code> đúng số chương.</li>
          <li>Cập nhật <code>COURSE.totalQuestions</code> và phần thống kê/phân bố nếu cần.</li>
          <li>Kiểm thử luồng luyện tập/thi thử; khôi phục dữ liệu thử bằng môi trường khác vì dữ liệu lưu local.</li>
        </ol>
      </Card>

      <Card>
        <CardTitle>Giới hạn và lưu ý</CardTitle>
        <ul className="list-disc space-y-1 pl-5 text-sm text-ink-700">
          <li>Câu trả lời ngắn được chấm theo từ khóa (mặc định 80% số từ khóa); không thay thế chấm pro của giảng viên.</li>
          <li>Bài tự luận/tính toán chi tiết hiện không có trong ngân hàng v1; cần mở rộng type và thang điểm khi bổ sung.</li>
          <li>Điểm và trạng thái phụ thuộc trình duyệt; để chuyển thiết bị, cần xuất/nhập dữ liệu (chưa có tính năng nhập/xuất toàn bộ trong v1).</li>
          <li>Nên kiểm tra đáp án với tài liệu gốc trước khi dùng cho thi chính thức; hệ thống là công cụ ôn tập.</li>
        </ul>
      </Card>
    </div>
  )
}
