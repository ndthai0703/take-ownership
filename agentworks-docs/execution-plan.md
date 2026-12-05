# Execution Plan: Take Ownership Web Shop

Nguồn: agentworks-docs/requirements.md (16 yêu cầu) và .kiro/specs/take-ownership-web-shop/design.md (đã duyệt).
Stack: React/Vite/TS (frontend/), FastAPI (backend/), SQLite qua SQLAlchemy Core, uv. Ảnh và dữ liệu mẫu giữ nguyên trong seed/.
Điểm kỹ thuật đã chốt: id sản phẩm là chuỗi (d01, d02, ...), category dùng slug + bảng categories, /api/quote tính tạm tính dùng chung quy tắc với /api/orders, validation điện thoại/email và giỏ lưu qua refresh là Extras.

## MỐC 2 — App chạy được và xem được hàng

| # | Việc | File chính |
|---|---|---|
| 1 | Root package.json (workspaces, 4 script: install/dev/seed/test, postinstall chạy uv sync) + pyproject.toml | package.json, pyproject.toml |
| 2 | Backend core: FastAPI, SQLite, tự nạp seed khi DB trống, serve ảnh seed/images/ | backend/app/main.py, db.py, seed.py |
| 3 | API sản phẩm + categories (lọc, tìm kiếm) | backend/app/routes/products.py |
| 4 | Scaffold frontend Vite + React + TS, api.ts, router | frontend/src/api.ts, main.tsx |
| 5 | Home: grid, tìm kiếm, lọc category/grade, "Sold out" | frontend/src/pages/Home.tsx |
| 6 | Product: chi tiết, grade badge, battery bar, số lượng | frontend/src/pages/Product.tsx |
| 7 | Shared components + CSS theo BRAND.md | frontend/src/components/ |

**Kiểm tra:** `npm install` rồi `npm run dev`, mở http://localhost:5173, thấy 10 sản phẩm mẫu; tìm "iPhone", lọc Laptop, xem chi tiết một máy.

## MỐC 3 — Mua hàng trọn luồng và quản trị

| # | Việc | File chính |
|---|---|---|
| 8 | POST /api/quote: tạm tính, phí ship, tổng (chung quy tắc với orders) | backend/app/rules/shipping.py, routes/orders.py |
| 9 | POST /api/orders: 4 trường bắt buộc, kiểm tồn, tạo đơn + trừ kho MỘT giao dịch | backend/app/routes/orders.py, rules/stock.py |
| 10 | Cart: thêm, đổi số lượng, xóa, tạm tính qua quote | frontend/src/pages/Cart.tsx |
| 11 | Checkout + Confirmation (mã đơn, tổng) | frontend/src/pages/Checkout.tsx, Confirmation.tsx |
| 12 | Admin products: bảng, thêm, sửa | frontend/src/pages/AdminProducts.tsx |
| 13 | Admin orders: bảng mới nhất trước | frontend/src/pages/AdminOrders.tsx |
| 14 | pytest nghiệp vụ: ship 499.999/500.000, mua đúng số còn, vượt tồn, hết hàng, đơn thiếu trường, quote = tổng đơn | backend/tests/ |

**Kiểm tra:** mua một máy trên Chrome, nhận mã đơn, thấy mã trong Admin orders, tồn kho giảm đúng.

## MỐC 4 — Kiểm thử và nộp bài

| # | Việc | File chính |
|---|---|---|
| 15 | Vitest: format tiền, đếm giỏ, validate trường bắt buộc, lọc | frontend/tests/ |
| 16 | Playwright e2e đặt đơn (channel chrome, tự khởi động app) | e2e/ |
| 17 | npm run seed reset đúng; npm test chạy cả ba và pass | package.json |
| 18 | audit.md: mỗi tiêu chí, cách kiểm tra, kết quả, phần chưa kiểm chứng | agentworks-docs/audit.md |
| 19 | SUBMISSION.md: thành viên, URL, cách mở, Extras đã/làm chưa | SUBMISSION.md |

**Kiểm tra:** `npm test` pass toàn bộ; `npm run seed` đưa về đúng 10 sản phẩm, 0 đơn.

## Extras (sau khi luồng bắt buộc chạy)

Format điện thoại/email, giỏ qua refresh, sắp xếp, xóa sản phẩm, đổi trạng thái đơn, tra cứu đơn, admin overview.

## Giới hạn

Mỗi mốc dừng để nhóm duyệt, commit. Cùng một lỗi sau hai lần sửa: dừng, báo lệnh + lỗi đầu + chẩn đoán.
