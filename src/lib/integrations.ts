// Lớp tích hợp bên thứ ba (bản demo: mô phỏng, ghi log).
// Khi triển khai thật, thay phần thân hàm bằng lời gọi API của nhà cung cấp tương ứng.

/** SMS Brandname / Zalo ZNS: gửi tin xác nhận đơn hàng, mã OTP */
export async function sendNotification(phone: string, message: string) {
  console.log(`[SMS/ZNS mô phỏng] -> ${phone.slice(0, 3)}****${phone.slice(-3)}: ${message}`);
  return { ok: true, provider: "mock" };
}

/** Đồng bộ đơn hàng / tồn kho sang phần mềm bán hàng (KiotViet, Sapo, Nhanh.vn...) */
export async function syncToPOS(event: string, payload: unknown) {
  console.log(`[POS sync mô phỏng] ${event}`, JSON.stringify(payload).slice(0, 200));
  return { ok: true };
}

/** Tạo vận đơn với hãng vận chuyển (GHN, GHTK, Viettel Post, AhaMove) */
export async function createShipment(orderCode: string, carrier: string) {
  const tracking = `${carrier.slice(0, 3).toUpperCase()}${Date.now().toString().slice(-8)}`;
  console.log(`[Vận chuyển mô phỏng] Tạo vận đơn ${tracking} cho đơn ${orderCode}`);
  return { tracking };
}

/** URL ảnh VietQR (chuẩn Napas 247) điền sẵn số tiền & nội dung chuyển khoản */
export function vietQrUrl(amount: number, content: string) {
  const bin = process.env.BANK_BIN ?? "970436";
  const acc = process.env.BANK_ACCOUNT ?? "0123456789";
  const name = encodeURIComponent(process.env.BANK_ACCOUNT_NAME ?? "CONG TY STECH");
  return `https://img.vietqr.io/image/${bin}-${acc}-compact2.png?amount=${amount}&addInfo=${encodeURIComponent(content)}&accountName=${name}`;
}
