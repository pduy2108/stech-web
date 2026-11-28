"use client";

import { useRouter } from "next/navigation";

export default function LogoutButton() {
  const router = useRouter();
  return (
    <button
      onClick={async () => {
        await fetch("/api/otp", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "logout" }) });
        router.refresh();
      }}
      className="btn bg-white/15 hover:bg-white/25 text-white text-sm"
    >
      Đăng xuất
    </button>
  );
}
