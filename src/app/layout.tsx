import type { Metadata, Viewport } from "next";
import { Be_Vietnam_Pro } from "next/font/google";
import "./globals.css";
import { StoreProvider } from "@/components/StoreProvider";
import { SITE } from "@/lib/constants";

const font = Be_Vietnam_Pro({ subsets: ["vietnamese", "latin"], weight: ["400", "500", "600", "700", "800"], display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: `${SITE.name} - ${SITE.slogan}`, template: `%s | ${SITE.name}` },
  description: "STech - Hệ thống bán lẻ điện thoại, laptop, tablet, smartwatch, phụ kiện chính hãng. Giá tốt, trả góp 0%, giao nhanh 2 giờ.",
  openGraph: { siteName: SITE.name, locale: "vi_VN", type: "website" },
};

export const viewport: Viewport = { themeColor: "#1e3a8a", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi">
      <body className={font.className}>
        <StoreProvider>{children}</StoreProvider>
      </body>
    </html>
  );
}
