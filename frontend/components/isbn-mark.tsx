/**
 * Tanda LPTI-ISBN: kotak biru dengan lembar dokumen.
 * Penanda area layanan ISBN, bukan logo resmi institusi mana pun.
 */
export function IsbnMark({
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
      <rect
        x="9.75"
        y="8"
        width="12.5"
        height="16"
        rx="1.5"
        stroke={filled ? "white" : "var(--sheet)"}
        strokeWidth="1.5"
      />
      <path
        d="M13 12.5h6M13 16h6M13 19.5h4"
        stroke={filled ? "white" : "var(--sheet)"}
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}
