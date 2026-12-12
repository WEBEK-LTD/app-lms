import { encodeQr, qrSvgPath } from "@/lib/qr";

/**
 * A QR code drawn on the server (lib/qr.ts): no outside service is asked to
 * make it. 262.7 With `logo`, the picture sits over its middle on a white
 * tile, and the code is made at level H so it still reads with it there.
 */
export function QrCode({ value, label, size = 152, logo = null, className = "rounded-lg" }: { value: string; label: string; size?: number; logo?: string | null; className?: string }) {
  const code = encodeQr(value, logo ? "H" : "M");
  const { path, side } = qrSvgPath(code);
  // The tile covers about a fifth of the code's width (about 5% of its area): level H restores up to 30%.
  const tile = Math.max(5, Math.round(code.size * 0.22) | 1);
  const at = (side - tile) / 2;
  const inset = tile * 0.12;
  const clip = `qr-logo-${code.size}-${size}`;
  return (
    <svg
      role="img"
      aria-label={label}
      width={size}
      height={size}
      viewBox={`0 0 ${side} ${side}`}
      shapeRendering="crispEdges"
      className={`block flex-none bg-white ${className}`}
      data-qr={value}
    >
      <rect width={side} height={side} fill="#FFFFFF" />
      <path d={path} fill="#0E0D24" />
      {logo ? (
        <g shapeRendering="geometricPrecision">
          <defs>
            <clipPath id={clip}>
              <rect x={at + inset} y={at + inset} width={tile - inset * 2} height={tile - inset * 2} rx={(tile - inset * 2) * 0.225} />
            </clipPath>
          </defs>
          <rect x={at} y={at} width={tile} height={tile} rx={tile * 0.26} fill="#FFFFFF" />
          <image href={logo} x={at + inset} y={at + inset} width={tile - inset * 2} height={tile - inset * 2} clipPath={`url(#${clip})`} preserveAspectRatio="xMidYMid slice" />
          <rect x={at + inset} y={at + inset} width={tile - inset * 2} height={tile - inset * 2} rx={(tile - inset * 2) * 0.225} fill="none" stroke="#0E0D24" strokeOpacity={0.12} strokeWidth={0.12} />
        </g>
      ) : null}
    </svg>
  );
}
