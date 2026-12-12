# Báo cáo build và triển khai

## 1. Build nguồn

Lệnh:

```bash
npm run build
```

Kết quả: **PASS** — `tsc -b && vite build` thành công, không warning.

Các file tạo ra (build thường):

- `dist/index.html`
- `dist/assets/index-DC36w1eH.js` — 475.18 kB (gzip 135.28 kB)
- `dist/assets/index-D5Ih8eii.css` — 38.17 kB (gzip 6.79 kB)
- `docs/assets/index-Djn_F-fa.js` — 475.20 kB (gzip 135.29 kB) (bản build cho GitHub Pages)

## 2. Kiểm thử tự động

```bash
npm test
```

Kết quả: **13 tests / 3 files PASS**.

## 3. Build cho GitHub Pages

Lệnh:

```bash
npm run build:pages
```

Script chạy `tsc -b`, Vite với `base=/KTLT_OnThi/`, xuất ra `docs/`, rồi copy `docs/index.html` thành `docs/404.html` để các trang con vẫn load được.

Kết quả:

- `docs/index.html` — 550 bytes
- `docs/assets/index-Djn_F-fa.js` — 475.20 kB (gzip 135.29 kB)
- `docs/assets/index-D5Ih8eii.css` — 38.17 kB (gzip 6.79 kB)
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
| `GET /` | 200, title đúng, dashboard hiển thị 167 câu (bản 1.1.0) |
| `GET /assets/index-Djn_F-fa.js` | 200 |
| `GET /stats` | Trang con load ứng dụng và hiển thị “Thống kê kết quả”; HTTP trả về 404 vì GitHub Pages dùng `404.html` cho SPA (nội dung vẫn hoạt động) |
| Mở `/bank` trong trình duyệt | Hiển thị “Tất cả 167 câu”, bộ lọc 167 câu và câu `LT-032` (ALU) |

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
