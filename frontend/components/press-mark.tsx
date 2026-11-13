/**
 * Tanda LPTI-ISBN × Unpam Press.
 * Kotak biru sederhana dengan buku terbuka — penanda produk, bukan logo
 * resmi institusi mana pun.
 */
export function PressMark({
  className = "size-8",
  tone = "color",
}: {
  className?: string;
  tone?: "color" | "mono";
}) {
  const filled = tone === "color";

  return (
    <svg
      viewBox="0 0 32 32"
      aria-hidden="true"
      className={className}
      fill="none"
    >
      <rect
        width="32"
        height="32"
        rx="8"
        fill={filled ? "var(--press-blue)" : "currentColor"}
      />
      <path
        d="M8 11.25c2.5-.9 5-.9 8 .75 3-1.65 5.5-1.65 8-.75v10.5c-2.5-.9-5-.9-8 .75-3-1.65-5.5-1.65-8-.75v-10.5Z"
        stroke={filled ? "white" : "var(--sheet)"}
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M16 12v10.5"
        stroke={filled ? "white" : "var(--sheet)"}
        strokeWidth="1.5"
      />
    </svg>
  );
}
