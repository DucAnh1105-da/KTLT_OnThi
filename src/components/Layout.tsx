import type { ReactNode } from "react"
import { NavLink, Link, Outlet } from "react-router-dom"
import { COURSE } from "../data/course"

const links = [
  { to: "/", label: "Tổng quan", end: true },
  { to: "/practice", label: "Luyện tập" },
  { to: "/exam", label: "Thi thử" },
  { to: "/wrong", label: "Câu sai" },
  { to: "/stats", label: "Thống kê" },
  { to: "/bank", label: "Ngân hàng câu hỏi" },
  { to: "/guide", label: "Hướng dẫn" },
]

export function Layout({ children }: { children?: ReactNode }) {
  return (
    <div className="min-h-screen bg-ink-50">
      <header className="sticky top-0 z-30 border-b border-ink-200/80 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center justify-between gap-4">
            <Link to="/" className="flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-600 text-lg font-black text-white shadow-sm">
                K
              </span>
              <span>
                <span className="block text-sm font-bold leading-tight text-ink-900">{COURSE.title}</span>
                <span className="block text-xs text-ink-500">Ôn thi tự động · ngân hàng câu hỏi {COURSE.totalQuestions}</span>
              </span>
            </Link>
            <span className="hidden rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700 sm:inline">
              Tiếng Việt · UTF-8
            </span>
          </div>
          <nav className="-mx-1 flex gap-1 overflow-x-auto px-1">
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                className={({ isActive }) =>
                  `whitespace-nowrap rounded-lg px-3 py-2 text-sm font-semibold transition ${
                    isActive ? "bg-brand-50 text-brand-700" : "text-ink-600 hover:bg-ink-100 hover:text-ink-900"
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:py-8">
        {children ?? <Outlet />}
      </main>
      <footer className="mx-auto max-w-6xl px-4 pb-8 text-xs text-ink-500 sm:px-6">
        <div className="rounded-xl border border-ink-200 bg-white p-4">
          <p className="font-semibold text-ink-700">{COURSE.title}</p>
          <p className="mt-1">
            Dữ liệu luyện tập và thi được lưu trong IndexedDB trên trình duyệt của bạn. Ứng dụng không gọi API AI khi làm bài.
          </p>
          <p className="mt-2">© 2026 {COURSE.code} · Bản {COURSE.version} · Cập nhật {COURSE.updatedAt}</p>
        </div>
      </footer>
    </div>
  )
}
