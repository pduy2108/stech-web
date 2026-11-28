import Header from "@/components/header/Header";
import Footer from "@/components/Footer";
import CompareBar from "@/components/CompareBar";

export default function ShopLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header />
      <main className="min-h-[60vh]">{children}</main>
      <Footer />
      <CompareBar />
    </>
  );
}
