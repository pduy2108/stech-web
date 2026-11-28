import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center text-center p-6">
      <p className="text-6xl font-black text-brand-700">404</p>
      <p className="mt-2 text-gray-600">Trang bạn tìm không tồn tại hoặc sản phẩm đã ngừng kinh doanh.</p>
      <Link href="/" className="btn btn-primary mt-5">Về trang chủ STech</Link>
    </div>
  );
}
