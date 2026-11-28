// Tính trả góp 0%: phí thu hộ 11.000đ/tháng với công ty tài chính, thẻ tín dụng miễn phí chuyển đổi
export function installmentPlan(price: number, prepayPercent: number, months: number, type: "company" | "card") {
  const prepay = type === "card" ? 0 : Math.round((price * prepayPercent) / 100 / 1000) * 1000;
  const loan = price - prepay;
  const fee = type === "card" ? 0 : 11_000;
  const monthly = Math.ceil(loan / months / 1000) * 1000 + fee;
  return { prepay, loan, monthly, total: prepay + monthly * months, extra: prepay + monthly * months - price };
}
