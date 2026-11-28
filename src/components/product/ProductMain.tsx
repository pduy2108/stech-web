"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import DeviceArt from "../DeviceArt";
import Icon from "../Icon";
import Countdown from "../Countdown";
import { useStore } from "../StoreProvider";
import { vnd, discountPercent } from "@/lib/format";
import { DISTRICTS } from "@/lib/constants";

export type VariantData = {
  id: number; version: string; color: string; colorHex: string; price: number; originalPrice: number;
  stock: { storeId: number; storeName: string; district: string; address: string; province: string; qty: number }[];
  flash?: { price: number; remain: number; endAt: string };
};

type Props = {
  product: {
    name: string; slug: string; kind: string; brand: string; rating: number; reviewCount: number; soldCount: number;
    warranty: string; boxContents: string; videoId: string | null; installment0: boolean; isUsed: boolean;
  };
  variants: VariantData[];
  summary: { label: string; value: string }[];
  fullSpecs: { group: string; items: { label: string; value: string }[] }[];
  promotions: string[];
  province: string;
};

export default function ProductMain({ product, variants, summary, fullSpecs, promotions, province }: Props) {
  const versions = Array.from(new Set(variants.map((v) => v.version)));
  const colors = Array.from(new Map(variants.map((v) => [v.color, v.colorHex])).entries());
  const firstInStock = variants.find((v) => v.stock.some((s) => s.qty > 0)) ?? variants[0];
  const [version, setVersion] = useState(firstInStock.version);
  const [color, setColor] = useState(firstInStock.color);
  const [view, setView] = useState(0);
  const [showSpecs, setShowSpecs] = useState(false);
  const [district, setDistrict] = useState("");
  const [toast, setToast] = useState("");
  const { addToCart } = useStore();
  const router = useRouter();

  const current = variants.find((v) => v.version === version && v.color === color) ?? variants.find((v) => v.version === version)!;
  const inProvince = current.stock.filter((s) => s.province === province);
  const totalStock = current.stock.reduce((s, x) => s + x.qty, 0);
  const price = current.flash?.price ?? current.price;
  const off = discountPercent(price, current.originalPrice);
  const stores = useMemo(() => inProvince.filter((s) => s.qty > 0 && (!district || s.district === district)), [inProvince, district]);

  const colorStock = (c: string) => {
    const v = variants.find((x) => x.version === version && x.color === c);
    return v ? v.stock.reduce((s, x) => s + x.qty, 0) : 0;
  };
  const versionPrice = (ver: string) => {
    const v = variants.find((x) => x.version === ver && x.color === color) ?? variants.find((x) => x.version === ver)!;
    return v.flash?.price ?? v.price;
  };

  function add(goto?: string) {
    if (!totalStock) return;
    addToCart({ variantId: current.id, slug: product.slug, name: product.name, version: current.version, color: current.color, colorHex: current.colorHex, kind: product.kind, price, originalPrice: current.originalPrice });
    if (goto) router.push(goto);
    else { setToast("Đã thêm vào giỏ hàng"); setTimeout(() => setToast(""), 2000); }
  }

  const views = [0, 1, 2];

  return (
    <div className="grid lg:grid-cols-[1fr_440px] gap-4 items-start">
      {/* ===== CỘT TRÁI: ảnh + cam kết + thông số ===== */}
      <div className="space-y-4">
        <div className="card p-4">
          <div className="relative aspect-[4/3] rounded-xl bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center overflow-hidden">
            {view === 3 && product.videoId ? (
              <iframe className="w-full h-full" src={`https://www.youtube-nocookie.com/embed/${product.videoId}`} title="Video mở hộp" allow="accelerometer; encrypted-media; picture-in-picture" allowFullScreen loading="lazy" />
            ) : view === 4 ? (
              <div className="relative w-full h-full flex items-center justify-center bg-gradient-to-br from-amber-50 to-orange-100">
                <DeviceArt kind={product.kind} color={current.colorHex} variant={1} className="h-4/5" />
                <span className="absolute bottom-3 left-3 text-xs bg-black/60 text-white rounded px-2 py-1">Ảnh chụp thực tế tại cửa hàng</span>
              </div>
            ) : (
              <DeviceArt kind={product.kind} color={current.colorHex} variant={view} className="h-4/5" label={`${product.name} màu ${current.color}`} />
            )}
          </div>
          <div className="flex gap-2 mt-3 overflow-x-auto scrollbar-none">
            {views.map((v) => (
              <button key={v} onClick={() => setView(v)} className={`w-16 h-16 shrink-0 rounded-lg border-2 bg-gray-50 ${view === v ? "border-brand-600" : "border-transparent"}`}>
                <DeviceArt kind={product.kind} color={current.colorHex} variant={v} className="w-full h-full p-1" />
              </button>
            ))}
            {product.videoId && (
              <button onClick={() => setView(3)} className={`w-16 h-16 shrink-0 rounded-lg border-2 bg-gray-900 text-white flex flex-col items-center justify-center text-[10px] ${view === 3 ? "border-brand-600" : "border-transparent"}`}>
                <Icon name="play" filled className="w-5 h-5" />Mở hộp
              </button>
            )}
            <button onClick={() => setView(4)} className={`w-16 h-16 shrink-0 rounded-lg border-2 bg-amber-50 flex flex-col items-center justify-center text-[10px] text-amber-800 ${view === 4 ? "border-brand-600" : "border-transparent"}`}>
              <Icon name="camera" className="w-5 h-5" />Thực tế
            </button>
          </div>
        </div>

        <div className="card p-4">
          <h2 className="font-bold mb-3">Cam kết của STech</h2>
          <ul className="grid sm:grid-cols-2 gap-3 text-sm">
            <li className="flex gap-2"><Icon name="swap" className="w-5 h-5 text-brand-600 shrink-0" />Hư gì đổi nấy 12 tháng tại 3000+ cửa hàng (miễn phí tháng đầu)</li>
            <li className="flex gap-2"><Icon name="shield" className="w-5 h-5 text-brand-600 shrink-0" />{product.warranty}</li>
            <li className="flex gap-2"><Icon name="box" className="w-5 h-5 text-brand-600 shrink-0" />Bộ sản phẩm gồm: {product.boxContents}</li>
            <li className="flex gap-2"><Icon name="truck" className="w-5 h-5 text-brand-600 shrink-0" />Giao nhanh 2 giờ nội thành, miễn phí từ 500.000đ</li>
          </ul>
        </div>

        {summary.length > 0 && (
          <div className="card p-4">
            <h2 className="font-bold mb-3">Thông số kỹ thuật</h2>
            <table className="w-full text-sm">
              <tbody>
                {summary.map((s, i) => (
                  <tr key={s.label} className={i % 2 ? "" : "bg-gray-50"}>
                    <td className="py-2 px-3 text-gray-600 w-2/5">{s.label}</td>
                    <td className="py-2 px-3">{s.value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <button onClick={() => setShowSpecs(true)} className="btn btn-outline w-full mt-3 text-sm">Xem cấu hình chi tiết</button>
          </div>
        )}
      </div>

      {/* ===== CỘT PHẢI: chọn phiên bản & mua ===== */}
      <div className="space-y-4 lg:sticky lg:top-[150px]">
        <div className="card p-4 space-y-4">
          <div>
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <span className="flex items-center gap-0.5"><Icon name="star" filled className="w-4 h-4 text-accent-500" />{product.rating.toFixed(1)}</span>
              <a href="#danh-gia" className="text-brand-600">{product.reviewCount} đánh giá</a>
              <span>· Đã bán {product.soldCount.toLocaleString("vi-VN")}</span>
            </div>
            {current.flash && (
              <div className="mt-2 rounded-xl bg-gradient-to-r from-rose-600 to-orange-500 text-white p-3 flex items-center justify-between">
                <span className="font-black italic flex items-center gap-1"><Icon name="bolt" filled className="w-5 h-5" />FLASH SALE</span>
                <span className="text-xs flex items-center gap-2">Còn {current.flash.remain} suất <Countdown to={current.flash.endAt} /></span>
              </div>
            )}
            <div className="flex items-end gap-3 mt-2">
              <span className="text-3xl font-extrabold text-sale">{vnd(price)}</span>
              {current.originalPrice > price && (
                <>
                  <span className="text-gray-400 line-through">{vnd(current.originalPrice)}</span>
                  <span className="text-sale text-sm font-bold">-{off}%</span>
                </>
              )}
            </div>
          </div>

          {versions.length > 1 || versions[0] !== "Tiêu chuẩn" ? (
            <div>
              <p className="text-sm font-semibold mb-2">Phiên bản</p>
              <div className="grid grid-cols-3 gap-2">
                {versions.map((v) => (
                  <button key={v} onClick={() => setVersion(v)} className={`rounded-xl border-2 p-2 text-center ${v === version ? "border-brand-600 bg-brand-50" : "border-gray-200 hover:border-gray-400"}`}>
                    <span className="block text-sm font-bold">{v}</span>
                    <span className="block text-xs text-gray-600">{vnd(versionPrice(v))}</span>
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          <div>
            <p className="text-sm font-semibold mb-2">Màu sắc: <span className="font-normal">{current.color}</span></p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {colors.map(([c, hex]) => {
                const stock = colorStock(c);
                return (
                  <button key={c} onClick={() => setColor(c)} className={`relative rounded-xl border-2 p-2 flex items-center gap-2 text-left ${c === color ? "border-brand-600 bg-brand-50" : "border-gray-200 hover:border-gray-400"} ${!stock ? "opacity-60" : ""}`}>
                    <span className="w-6 h-6 rounded-full border shrink-0" style={{ background: hex }} />
                    <span className="min-w-0">
                      <span className="block text-sm font-medium truncate">{c}</span>
                      <span className={`block text-[11px] ${stock ? "text-green-600" : "text-sale"}`}>{stock ? "Còn hàng" : "Hết hàng"}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-xl border border-rose-200 overflow-hidden">
            <p className="bg-rose-50 px-3 py-2 font-bold text-sale flex items-center gap-1.5"><Icon name="gift" className="w-5 h-5" />Khuyến mãi</p>
            <ul className="p-3 space-y-2 text-sm">
              {promotions.map((p, i) => (
                <li key={p} className="flex gap-2"><span className="w-5 h-5 shrink-0 rounded-full bg-sale text-white text-xs flex items-center justify-center">{i + 1}</span>{p}</li>
              ))}
            </ul>
          </div>

          <div className="space-y-2">
            <button disabled={!totalStock} onClick={() => add("/gio-hang")} className="btn w-full bg-sale text-white hover:bg-rose-700 py-3 flex-col gap-0">
              <span className="text-lg font-extrabold">{totalStock ? "MUA NGAY" : "TẠM HẾT HÀNG"}</span>
              <span className="text-xs font-normal">Giao tận nơi hoặc nhận tại cửa hàng</span>
            </button>
            {product.installment0 && totalStock > 0 && (
              <div className="grid grid-cols-2 gap-2">
                <button onClick={() => router.push(`/tra-gop?variant=${current.id}`)} className="btn btn-primary flex-col gap-0 py-2">
                  <span className="font-bold text-sm">MUA TRẢ GÓP 0%</span>
                  <span className="text-[11px] font-normal">Home Credit, FE Credit</span>
                </button>
                <button onClick={() => router.push(`/tra-gop?variant=${current.id}&loai=the`)} className="btn btn-primary flex-col gap-0 py-2">
                  <span className="font-bold text-sm">TRẢ GÓP QUA THẺ</span>
                  <span className="text-[11px] font-normal">Visa, Mastercard, JCB</span>
                </button>
              </div>
            )}
            <button disabled={!totalStock} onClick={() => add()} className="btn btn-outline w-full text-brand-700 border-brand-500"><Icon name="cart" />Thêm vào giỏ hàng</button>
            {toast && <p className="text-center text-sm text-green-700 font-medium">{toast} ✓</p>}
          </div>
        </div>

        {/* Xem siêu thị có hàng */}
        <div className="card p-4">
          <p className="font-bold flex items-center gap-1.5"><Icon name="store" className="w-5 h-5" />Xem cửa hàng có máy tại {province}</p>
          <select value={district} onChange={(e) => setDistrict(e.target.value)} className="input mt-2 text-sm">
            <option value="">Tất cả Quận/Huyện</option>
            {(DISTRICTS[province] ?? []).map((d) => <option key={d} value={d}>{d}</option>)}
          </select>
          <ul className="mt-3 space-y-2 text-sm max-h-56 overflow-auto">
            {stores.length ? stores.map((s) => (
              <li key={s.storeId} className="flex justify-between gap-2 border-b pb-2">
                <span><b>{s.storeName}</b><br /><span className="text-gray-500">{s.address}</span></span>
                <span className="text-green-600 text-xs font-semibold shrink-0">Còn {s.qty} máy</span>
              </li>
            )) : <li className="text-gray-500">Không có cửa hàng sẵn {current.version} - {current.color} tại khu vực này. Bạn vẫn có thể đặt giao hàng từ kho tổng.</li>}
          </ul>
        </div>
      </div>

      {/* Cửa sổ cấu hình chi tiết */}
      {showSpecs && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={() => setShowSpecs(false)}>
          <div className="card w-full max-w-2xl max-h-[85vh] overflow-auto" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label="Thông số kỹ thuật chi tiết">
            <div className="sticky top-0 bg-white flex justify-between items-center p-4 border-b">
              <h3 className="font-bold">Thông số kỹ thuật chi tiết {product.name}</h3>
              <button onClick={() => setShowSpecs(false)} aria-label="Đóng"><Icon name="x" /></button>
            </div>
            <div className="p-4 space-y-4">
              {fullSpecs.map((g) => (
                <div key={g.group}>
                  <p className="font-semibold bg-gray-100 rounded-lg px-3 py-1.5 mb-1">{g.group}</p>
                  <table className="w-full text-sm"><tbody>
                    {g.items.map((it) => (
                      <tr key={it.label} className="border-b last:border-0"><td className="py-2 px-3 text-gray-600 w-2/5">{it.label}</td><td className="py-2 px-3">{it.value}</td></tr>
                    ))}
                  </tbody></table>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
