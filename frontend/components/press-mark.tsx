/**
 * Tanda registrasi LPTI-ISBN × Unpam Press.
 * Dua lingkaran cetak yang bertumpuk, bukan logo resmi institusi mana pun.
 */
export function PressMark({
  className = "size-8",
  tone = "color",
}: {
  className?: string;
  tone?: "color" | "mono";
}) {
  return (
    <svg
      viewBox="0 0 32 32"
      aria-hidden="true"
      className={className}
      fill="none"
    >
      <rect
        x="1"
        y="1"
        width="30"
        height="30"
        stroke="currentColor"
        strokeWidth="1.25"
      />
      <circle
        cx="16"
        cy="16"
        r="8.25"
        stroke={tone === "mono" ? "currentColor" : "var(--press-blue)"}
        strokeWidth="1.5"
      />
      <circle
        cx="16"
        cy="16"
        r="2.75"
        fill={tone === "mono" ? "currentColor" : "var(--press-red)"}
      />
      <path
        d="M16 2v5.5M16 24.5V30M2 16h5.5M24.5 16H30"
        stroke="currentColor"
        strokeWidth="1.25"
      />
    </svg>
  );
}
