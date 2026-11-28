"use client";

import { useActionState, useState } from "react";
import { DISTRICTS, PROVINCES } from "@/lib/constants";
import { updateProfile, type ProfileState } from "./actions";

type Profile = { name: string; email: string | null; province: string | null; district: string | null; address: string | null };

export default function ProfileForm({ profile }: { profile: Profile }) {
  const [state, action, pending] = useActionState<ProfileState, FormData>(updateProfile, {});
  const [province, setProvince] = useState(profile.province ?? "");

  return (
    <form action={action} className="card p-5 space-y-3">
      <h2 className="font-bold text-lg">Thông tin cá nhân</h2>
      <div className="grid sm:grid-cols-2 gap-3">
        <label className="text-sm">Họ và tên *
          <input name="name" required minLength={2} defaultValue={profile.name} className="input mt-1" autoComplete="name" />
        </label>
        <label className="text-sm">Email
          <input name="email" type="email" defaultValue={profile.email ?? ""} className="input mt-1" autoComplete="email" />
        </label>
      </div>
      <p className="text-sm font-semibold pt-1">Địa chỉ giao hàng mặc định</p>
      <div className="grid sm:grid-cols-2 gap-3">
        <select name="province" value={province} onChange={(e) => setProvince(e.target.value)} className="input" aria-label="Tỉnh/Thành phố">
          <option value="">-- Tỉnh/Thành phố --</option>
          {PROVINCES.map((p) => <option key={p}>{p}</option>)}
        </select>
        <select name="district" key={province} defaultValue={province === profile.province ? profile.district ?? "" : ""} disabled={!province} className="input" aria-label="Quận/Huyện">
          {(DISTRICTS[province] ?? []).map((d) => <option key={d}>{d}</option>)}
        </select>
      </div>
      <input name="address" defaultValue={profile.address ?? ""} placeholder="Số nhà, tên đường, phường/xã" className="input" autoComplete="street-address" />
      <div className="flex items-center gap-3">
        <button disabled={pending} className="btn btn-primary">{pending ? "Đang lưu..." : "Lưu thông tin"}</button>
        {state.ok && !pending && <span className="text-sm text-green-700">Đã lưu ✓</span>}
        {state.error && <span className="text-sm text-sale">{state.error}</span>}
      </div>
      <p className="text-xs text-gray-500">Thông tin này sẽ được điền sẵn khi bạn đặt hàng.</p>
    </form>
  );
}
