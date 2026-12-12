# Báo cáo build và triển khai

## 1. Build nguồn

Lệnh:

```bash
npm run build
```

Kết quả: **PASS** — `tsc -b && vite build` thành công, không warning.

Các file tạo ra (build thường):

- `dist/index.html`
- `dist/assets/index-I_cjbzAE.js` — 448.31 kB (gzip 128.35 kB)
- `dist/assets/index-Cyb6qmh2.css` — 37.62 kB (gzip 6.72 kB)

## 2. Kiểm thử tự động

```bash
npm test
```

Kết quả: **11 tests / 2 files PASS**.

## 3. Build cho GitHub Pages

Lệnh:

```bash
npm run build:pages
```

Script chạy `tsc -b`, Vite với `base=/KTLT_OnThi/`, xuất ra `docs/`, rồi copy `docs/index.html` thành `docs/404.html` để các trang con vẫn load được.

Kết quả:

- `docs/index.html` — 550 bytes
- `docs/assets/index-B8y_TChR.js` — 448.35 kB (gzip 128.39 kB)
- `docs/assets/index-Cyb6qmh2.css` — 37.62 kB (gzip 6.72 kB)
- `docs/404.html` — bản sao ứng dụng cho deep link
- `docs/.nojekyll` — bật GitHub Pages không qua Jekyll

## 4. Triển khai

- GitHub repository: `https://github.com/DucAnh1105-da/KTLT_OnThi`
- Nguồn public: `main`, thư mục `/docs`
- GitHub Pages: đã bật, build type legacy
- Website: `https://ducanh1105-da.github.io/KTLT_OnThi/`

## 5. Kiểm tra URL sau triển khai

| Kiểm tra | Kết quả |
|---|---|
| `GET /` | 200, title đúng, dashboard hiển thị 133 câu |
| `GET /assets/index-B8y_TChR.js` | 200 |
| `GET /stats` | Trang con load ứng dụng và hiển thị “Thống kê kết quả”; HTTP trả về 404 vì GitHub Pages dùng `404.html` cho SPA (nội dung vẫn hoạt động) |
| Mở `/stats` trong trình duyệt | Hiển thị trạng thái trống hợp lệ và đề gợi ý Chương 1 · 2 câu |

## 6. Ghi chú

- Deep link trên GitHub Pages trả mã 404 ở mức HTTP nhưng vẫn render ứng dụng nhờ `404.html`. Nếu cần mã 200 cho mọi trang con, nên dùng hosting hỗ trợ rewrite (Vercel/Netlify/Cloudflare Pages) hoặc chuyển sang HashRouter.
- Dữ liệu lượt thi/luồng được lưu trong IndexedDB của trình duyệt; không có dữ liệu mẫu trong repo.
- Muốn rebuild lại sau khi sửa mã:

```bash
npm run build
npm run build:pages
git add . && git commit -m "update" && git push
```

GitHub Pages tự build lại từ `/docs` sau khi push.
