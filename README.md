# STech – Website bán lẻ công nghệ

Đồ án môn Điện toán đám mây. Website demo bán lẻ điện thoại, laptop, phụ kiện, xây dựng theo biểu mẫu yêu cầu (Phần 1 – 7).

**Công nghệ:** Next.js 15 (App Router, React 19, TypeScript) · Tailwind CSS 4 · Prisma ORM · SQLite (local) / PostgreSQL (cloud)

## Chạy trên máy

Yêu cầu: Node.js 20 trở lên.

```bash
npm install
npm run setup      # tạo CSDL + nạp dữ liệu mẫu
npm run dev        # mở http://localhost:3000
```

Làm mới dữ liệu mẫu (Flash Sale chạy 3 ngày kể từ lúc seed): `npm run db:seed`

### Tài khoản demo

| Trang | Tài khoản | Mật khẩu | Quyền |
|---|---|---|---|
| `/admin` | `admin` | `admin123` | Quản trị viên – toàn quyền |
| `/admin` | `kho` | `kho123` | Quản lý kho – sản phẩm, tồn kho, đơn hàng |
| `/admin` | `chinhanh` | `chinhanh123` | Nhân viên chi nhánh – đơn hàng, tồn kho |
| `/admin` | `bientap` | `bientap123` | Người đăng bài – bài viết, hỏi đáp |
| `/tai-khoan` | SĐT `0901234567` | OTP hiện trên màn hình (bản demo) | Khách hàng: có 4 đơn mẫu, 1.200 điểm |

Khách hàng đăng nhập / đăng ký bằng số điện thoại + OTP (không mật khẩu) qua nút **Đăng nhập** trên thanh đầu trang. Trang **Tài khoản** cho xem hạng thành viên, điểm, đơn gần đây và lưu địa chỉ mặc định (tự điền khi đặt hàng). Đăng xuất từ menu tài khoản trên thanh đầu trang hoặc trong trang Tài khoản.

Mã giảm giá: `STECH10`, `GIAM200K`, `SINHVIEN`.

## Đối chiếu yêu cầu

| Phần | Chức năng | Vị trí |
|---|---|---|
| 1 | Thương hiệu STech, B2C, chuỗi 5 cửa hàng + kho tổng, Xanh dương – Vàng, Tiếng Việt (VNĐ) | `prisma/seed.ts`, `src/app/globals.css` |
| 2 | Header: logo, tìm kiếm gợi ý (ảnh + giá khi gõ), chọn tỉnh (tồn kho theo tỉnh), tra cứu đơn bằng SĐT + OTP, giỏ hàng có số lượng, menu danh mục đa cấp | `src/components/header/` |
| 2 | Banner slider + 2 banner phụ, thanh truy cập nhanh, Flash Sale (đếm ngược, thanh suất đã bán), danh mục lọc nhanh theo hãng, chuyên trang thương hiệu, tin tức | `src/app/(shop)/page.tsx` |
| 3 | Lọc theo hãng (logo), giá (mức + thanh kéo), nhu cầu; thông số chuyên sâu theo ngành hàng; thanh lọc dính khi cuộn; 5 kiểu sắp xếp; so sánh 2–3 máy, tô đậm điểm khác | `src/app/(shop)/danh-muc/`, `src/lib/filters.ts`, `src/app/(shop)/so-sanh/` |
| 4 | Ảnh / video mở hộp YouTube / ảnh thực tế, khung cam kết, thông số tóm tắt + cửa sổ cấu hình chi tiết; chọn phiên bản đổi giá, chọn màu đổi ảnh + báo còn/hết; khuyến mãi; xem cửa hàng có hàng theo quận; 3 nút Mua ngay / Trả góp 0% / Trả góp qua thẻ; bài đánh giá có mục lục + Xem thêm; đánh giá sao có ảnh + lọc sao; Hỏi & Đáp | `src/app/(shop)/san-pham/`, `src/components/product/` |
| 5 | Đặt hàng 1 trang; giao tận nơi (phí + thời gian dự kiến) hoặc nhận tại cửa hàng (giữ 24h); voucher, điểm tích lũy; hóa đơn VAT; mang nhiều máy / chuyển dữ liệu; COD, VietQR tự điền số tiền, VNPay/MoMo/ZaloPay/thẻ quốc tế (cổng mô phỏng); bảng tính trả góp 20–70%, 6–12 tháng | `src/app/(shop)/gio-hang/`, `src/app/api/orders/`, `src/components/InstallmentCalc.tsx` |
| 6 | SKU theo màu/dung lượng; gắn IMEI vào đơn + tra cứu bảo hành; tồn kho đa chi nhánh + chuyển kho; Flash Sale theo khung giờ; khuyến mãi (voucher, quà tặng, giảm qua thẻ); tích điểm + hạng thành viên; luồng trạng thái đơn; 4 vai trò phân quyền | `src/app/admin/` |
| 7 | URL thân thiện, `sitemap.xml`, `robots.txt`, Schema.org Product/AggregateRating; cache chỉ mục tìm kiếm; trừ kho có điều kiện chống bán âm khi Flash Sale; header bảo mật; cookie phiên ký HMAC; mật khẩu băm scrypt | `src/app/sitemap.ts`, `src/lib/` |

## Tích hợp bên thứ ba (mô phỏng)

Tất cả nằm trong `src/lib/integrations.ts`. Bản demo chỉ ghi log ra console; khi có tài khoản doanh nghiệp, thay phần thân hàm bằng API thật:

- `sendNotification` → SMS Brandname / Zalo ZNS (OTP, xác nhận đơn)
- `createShipment` → GHN / GHTK / Viettel Post / AhaMove
- `syncToPOS` → KiotViet / Sapo / Nhanh.vn
- `vietQrUrl` → ảnh VietQR thật qua img.vietqr.io (cấu hình tài khoản trong `.env`)
- Cổng thanh toán VNPay / MoMo / ZaloPay → trang mô phỏng `src/app/thanh-toan/[code]`

## Triển khai lên cloud

1. Tạo CSDL PostgreSQL (AWS RDS, Azure Database for PostgreSQL, Supabase, Neon...).
2. Trong `prisma/schema.prisma` đổi `provider = "sqlite"` thành `provider = "postgresql"`.
3. Đặt biến môi trường: `DATABASE_URL`, `SESSION_SECRET` (chuỗi ngẫu nhiên dài), `NEXT_PUBLIC_SITE_URL`, `BANK_*`.
4. Chạy `npx prisma db push && npm run db:seed` một lần để tạo bảng và dữ liệu.
5. Triển khai bằng một trong hai cách:
   - **Vercel**: import repo, Vercel tự build.
   - **Container** (AWS App Runner / ECS, Azure Container Apps, Google Cloud Run): `docker build -t stech .` rồi đẩy image lên registry. `next.config.ts` đã bật `output: "standalone"`.
6. Đặt CDN (CloudFront / Azure Front Door / Cloudflare) phía trước, bật HTTPS (SSL), WAF chống DDoS, và bật sao lưu tự động hằng ngày của dịch vụ CSDL.

Ảnh sản phẩm trong bản demo là hình vector vẽ bằng code (`src/components/DeviceArt.tsx`). Khi có ảnh thật, lưu trên Object Storage (S3 / Azure Blob) + CDN.
