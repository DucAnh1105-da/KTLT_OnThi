import { BrowserRouter, Route, Routes } from "react-router-dom"
import { Layout } from "./components/Layout"
import Dashboard from "./pages/Dashboard"
import PracticeSetup from "./pages/PracticeSetup"
import Practice from "./pages/Practice"
import ExamSetup from "./pages/ExamSetup"
import Exam from "./pages/Exam"
import Results from "./pages/Results"
import WrongBank from "./pages/WrongBank"
import Stats from "./pages/Stats"
import QuestionBank from "./pages/QuestionBank"
import Guide from "./pages/Guide"

function NotFound() {
  return (
    <div className="py-20 text-center">
      <p className="text-3xl font-black text-ink-900">404</p>
      <p className="mt-2 text-sm text-ink-600">Trang không tồn tại.</p>
      <a href="/" className="mt-4 inline-block rounded-xl bg-brand-600 px-4 py-2 text-sm font-bold text-white">
        Về tổng quan
      </a>
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, "") || "/"}>
      <Layout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/practice" element={<PracticeSetup />} />
          <Route path="/practice/:id" element={<Practice />} />
          <Route path="/exam" element={<ExamSetup />} />
          <Route path="/exam/:id" element={<Exam />} />
          <Route path="/results/:id" element={<Results />} />
          <Route path="/wrong" element={<WrongBank />} />
          <Route path="/stats" element={<Stats />} />
          <Route path="/bank" element={<QuestionBank />} />
          <Route path="/guide" element={<Guide />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  )
}
