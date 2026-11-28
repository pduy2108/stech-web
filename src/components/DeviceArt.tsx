// Ảnh minh họa sản phẩm dạng vector (thay cho ảnh thật trong bản demo).
// Khi có ảnh thật: lưu trên Object Storage (S3 / Azure Blob) + CDN và dùng next/image.

type Props = { kind: string; color?: string; className?: string; label?: string; variant?: number };

function shade(hex: string, amt: number) {
  const n = parseInt(hex.replace("#", ""), 16);
  const r = Math.max(0, Math.min(255, (n >> 16) + amt));
  const g = Math.max(0, Math.min(255, ((n >> 8) & 0xff) + amt));
  const b = Math.max(0, Math.min(255, (n & 0xff) + amt));
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, "0")}`;
}

export default function DeviceArt({ kind, color = "#6b7280", className = "", label, variant = 0 }: Props) {
  const dark = shade(color, -50);
  const light = shade(color, 40);
  const id = `g${color.replace("#", "")}${kind}${variant}`;
  const k = kind === "used" ? "phone" : kind;

  return (
    <svg viewBox="0 0 200 200" className={className} role="img" aria-label={label ?? "Ảnh sản phẩm"}>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={light} />
          <stop offset="1" stopColor={dark} />
        </linearGradient>
      </defs>
      {k === "phone" && (
        <g transform={variant === 1 ? "rotate(-8 100 100)" : variant === 2 ? "translate(0 0)" : ""}>
          {variant === 2 ? (
            <>
              <rect x="62" y="20" width="76" height="160" rx="16" fill={`url(#${id})`} />
              <rect x="74" y="32" width="34" height="46" rx="12" fill={dark} />
              <circle cx="85" cy="44" r="7" fill="#111827" stroke={light} strokeWidth="2" />
              <circle cx="97" cy="64" r="7" fill="#111827" stroke={light} strokeWidth="2" />
              <circle cx="85" cy="66" r="5" fill="#111827" />
            </>
          ) : (
            <>
              <rect x="62" y="20" width="76" height="160" rx="16" fill={`url(#${id})`} />
              <rect x="67" y="25" width="66" height="150" rx="12" fill="#0f172a" />
              <rect x="67" y="25" width="66" height="150" rx="12" fill={`url(#${id})`} opacity="0.35" />
              <rect x="88" y="30" width="24" height="7" rx="3.5" fill="#000" />
              <rect x="75" y="140" width="50" height="6" rx="3" fill="#fff" opacity="0.25" />
            </>
          )}
        </g>
      )}
      {k === "tablet" && (
        <>
          <rect x="35" y="30" width="130" height="150" rx="14" fill={`url(#${id})`} />
          <rect x="42" y="37" width="116" height="136" rx="9" fill="#0f172a" />
          <rect x="42" y="37" width="116" height="136" rx="9" fill={`url(#${id})`} opacity="0.3" />
        </>
      )}
      {(k === "laptop") && (
        <>
          <rect x="35" y="45" width="130" height="88" rx="8" fill={`url(#${id})`} />
          <rect x="41" y="51" width="118" height="76" rx="4" fill="#0f172a" />
          <rect x="41" y="51" width="118" height="76" rx="4" fill={`url(#${id})`} opacity="0.3" />
          <path d="M20 138 h160 l-10 14 h-140 z" fill={dark} />
          <rect x="85" y="138" width="30" height="4" rx="2" fill={light} />
        </>
      )}
      {k === "pc" && (
        <>
          <rect x="30" y="40" width="100" height="72" rx="6" fill="#0f172a" stroke={dark} strokeWidth="5" />
          <rect x="35" y="45" width="90" height="62" fill={`url(#${id})`} opacity="0.45" />
          <rect x="72" y="112" width="16" height="22" fill={dark} />
          <rect x="55" y="132" width="50" height="7" rx="3" fill={dark} />
          <rect x="138" y="50" width="40" height="95" rx="6" fill={`url(#${id})`} />
          <circle cx="158" cy="68" r="5" fill={light} />
          <rect x="146" y="85" width="24" height="3" fill={dark} />
          <rect x="146" y="92" width="24" height="3" fill={dark} />
        </>
      )}
      {k === "watch" && (
        <>
          <rect x="78" y="15" width="44" height="45" rx="10" fill={dark} />
          <rect x="78" y="140" width="44" height="45" rx="10" fill={dark} />
          <rect x="62" y="52" width="76" height="96" rx="22" fill={`url(#${id})`} />
          <rect x="70" y="60" width="60" height="80" rx="16" fill="#0f172a" />
          <text x="100" y="106" textAnchor="middle" fontSize="20" fill="#fff" fontFamily="sans-serif" fontWeight="700">10:09</text>
          <rect x="138" y="80" width="6" height="16" rx="3" fill={dark} />
        </>
      )}
      {k === "accessory" && (
        <>
          <rect x="60" y="55" width="80" height="90" rx="20" fill={`url(#${id})`} />
          <rect x="84" y="25" width="10" height="34" rx="3" fill={dark} />
          <rect x="106" y="25" width="10" height="34" rx="3" fill={dark} />
          <rect x="88" y="140" width="24" height="12" rx="3" fill={dark} />
          <path d="M100 152 C100 175, 140 170, 150 185" stroke={dark} strokeWidth="6" fill="none" strokeLinecap="round" />
          <path d="M104 85 l-14 22 h12 l-6 20 l18 -26 h-12 l6 -16 z" fill="#fff" opacity="0.8" />
        </>
      )}
    </svg>
  );
}
