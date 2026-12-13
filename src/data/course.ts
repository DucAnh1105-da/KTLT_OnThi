export const COURSE = {
  code: "KTLT-CK",
  title: "Kỹ thuật lập trình cơ kỹ thuật",
  shortTitle: "Ôn thi KTLT",
  description:
    "Ngân hàng câu hỏi và hệ thống luyện tập, thi thử được xây dựng từ tài liệu Kỹ thuật lập trình cơ kỹ thuật: máy tính và lập trình, kiểu dữ liệu, cấu trúc điều khiển, hàm, OOP, NumPy, SciPy, Matplotlib, GUI/File I/O.",
  version: "1.1.0",
  updatedAt: "13/12/2026",
  language: "tiếng Việt",
  totalQuestions: 198,
}

export interface Chapter {
  number: string
  title: string
  pageRange: string
  summary: string
  topics: string[]
}

export const CHAPTERS: Chapter[] = [
  {
    number: "1",
    title: "Giới thiệu về máy tính và lập trình",
    pageRange: "tr. 7–21",
    summary: "Khái niệm máy tính, cấu tạo, các hệ đếm, phép toán luận lý, ngôn ngữ lập trình và vai trò của lập trình trong kỹ thuật.",
    topics: ["Khái niệm máy tính", "Cấu tạo máy tính", "Các hệ đếm", "Phép toán luận lý", "Ngôn ngữ lập trình", "Vai trò của lập trình"],
  },
  {
    number: "2",
    title: "Kiểu dữ liệu và cấu trúc dữ liệu Python",
    pageRange: "tr. 22–59",
    summary: "Biến, kiểu số/logic/chuỗi, chuyển đổi kiểu, toán tử, list, tuple, set, dictionary, indexing/slicing, mutable/immutable, sắp xếp.",
    topics: ["Biến và kiểu dữ liệu", "Các toán tử", "List", "Tuple", "Set", "Dictionary", "Thao tác với dữ liệu", "Sắp xếp và tìm kiếm"],
  },
  {
    number: "3",
    title: "Cấu trúc điều khiển và xử lý thuật toán",
    pageRange: "tr. 62–72",
    summary: "Rẽ nhánh if/elif/else, vòng lặp for/while, break/continue/pass, list comprehension, các kỹ thuật tính tổng/đếm/ cực trị, lưu đồ.",
    topics: ["Cấu trúc rẽ nhánh", "Cấu trúc lặp", "Kỹ thuật xử lý thuật toán", "Lưu đồ thuật toán"],
  },
  {
    number: "4",
    title: "Hàm và tổ chức chương trình",
    pageRange: "tr. 75–88",
    summary: "Định nghĩa hàm, tham số/đối số, return, giá trị mặc định, phạm vi biến, đệ quy, lambda, built-in, module/package, ngoại lệ.",
    topics: ["Xây dựng hàm", "Các kỹ thuật sử dụng hàm", "Tổ chức chương trình"],
  },
  {
    number: "5",
    title: "Lập trình hướng đối tượng (OOP)",
    pageRange: "tr. 92–111",
    summary: "Class/object, attribute/method, constructor/self, kế thừa, đóng gói, đa hình, composition, class/static method, special methods, ứng dụng cơ học.",
    topics: ["Cơ sở OOP", "Các đặc tính OOP", "Các kỹ thuật nâng cao", "Ứng dụng OOP trong cơ học"],
  },
  {
    number: "6",
    title: "Tính toán số với NumPy",
    pageRange: "tr. 115–137",
    summary: "ndarray, khởi tạo mảng, shape/ndim/dtype, indexing/slicing, reshape/transpose, ghép/tách, broadcasting, vectorization, thống kê, numpy.linalg.",
    topics: ["Giới thiệu NumPy", "Thao tác với mảng", "Tính toán số"],
  },
  {
    number: "7",
    title: "Tính toán khoa học với SciPy",
    pageRange: "tr. 140–157",
    summary: "Giải phương trình phi tuyến, nội suy, tích phân số, giải phương trình vi phân, tối ưu hóa và ứng dụng cơ học.",
    topics: ["Giới thiệu SciPy", "Giải phương trình", "Nội suy dữ liệu", "Tích phân số", "Giải phương trình vi phân", "Tối ưu hóa", "Ứng dụng cơ học kỹ thuật"],
  },
  {
    number: "8",
    title: "Trực quan hóa dữ liệu với Matplotlib",
    pageRange: "tr. 159–175",
    summary: "Figure/Axes, pyplot, đồ thị đường/scatter/bar/histogram, tùy chỉnh, subplots, đồ thị kỹ thuật, animation, lưu xuất.",
    topics: ["Tổng quan Matplotlib", "Biểu diễn dữ liệu", "Tùy chỉnh đồ thị", "Trực quan hóa dữ liệu kỹ thuật", "Mô phỏng chuyển động"],
  },
  {
    number: "9",
    title: "GUI, File I/O và ứng dụng kỹ thuật",
    pageRange: "tr. 177–198",
    summary: "Đọc/ghi tệp TXT/CSV/Excel, xử lý đầu vào, Tkinter và widget, layout, event, tổ chức ứng dụng, kiểm tra lỗi, ví dụ.",
    topics: ["Làm việc với tệp dữ liệu", "Lập trình giao diện GUI", "Tổ chức ứng dụng kỹ thuật", "Ví dụ ứng dụng"],
  },
]

export const CHAPTER_MAP: Record<string, Chapter> = Object.fromEntries(CHAPTERS.map((c) => [c.number, c]))

export function chapterTitle(number: string): string {
  return CHAPTER_MAP[number]?.title ?? `Chương ${number}`
}

export function chapterShort(number: string): string {
  return `Chương ${number}`
}
