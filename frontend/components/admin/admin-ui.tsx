import { cn } from "@/lib/utils";

/** Kelas select bersama untuk filter dan form admin. */
export const ADMIN_SELECT_CLASS =
  "h-9 w-full rounded-sm border border-input bg-sheet px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-paper";

interface AdminPageHeaderProps {
  title: string;
  description?: string;
  /** Baris metadata mono di bawah judul, mis. jumlah data atau kode meja. */
  meta?: React.ReactNode;
  actions?: React.ReactNode;
}

/**
 * Kepala halaman admin: judul, penjelasan singkat, dan aksi kanan.
 * Aturan bawah penuh selebar konten, tanpa kartu melayang.
 */
export function AdminPageHeader({
  title,
  description,
  meta,
  actions,
}: AdminPageHeaderProps) {
  return (
    <header className="border-b border-border pb-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <h1 className="font-heading text-2xl leading-tight font-semibold tracking-[-0.03em] sm:text-3xl">
            {title}
          </h1>
          {description ? (
            <p className="mt-2 max-w-[68ch] text-sm leading-relaxed text-muted-foreground">
              {description}
            </p>
          ) : null}
        </div>
        {actions ? (
          <div className="flex flex-wrap items-center gap-2">{actions}</div>
        ) : null}
      </div>
      {meta ? (
        <div className="mt-4 font-mono text-[0.6875rem] tracking-[0.12em] text-muted-foreground uppercase">
          {meta}
        </div>
      ) : null}
    </header>
  );
}

interface PanelProps {
  title?: React.ReactNode;
  description?: React.ReactNode;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  /** Kelas untuk badan panel; pakai `p-0` untuk tabel penuh. */
  bodyClassName?: string;
}

/**
 * Panel admin: satu lembar kertas dengan garis rambut, judul opsional
 * di strip atas. Struktur datang dari garis, bukan bayangan.
 */
export function Panel({
  title,
  description,
  action,
  children,
  className,
  bodyClassName,
}: PanelProps) {
  return (
    <section className={cn("border border-border bg-sheet", className)}>
      {title || action ? (
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border px-4 py-3">
          <div className="min-w-0">
            {title ? (
              <h2 className="font-heading text-base leading-tight font-semibold tracking-[-0.01em]">
                {title}
              </h2>
            ) : null}
            {description ? (
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                {description}
              </p>
            ) : null}
          </div>
          {action ? <div className="shrink-0">{action}</div> : null}
        </div>
      ) : null}
      <div className={cn("p-4", bodyClassName)}>{children}</div>
    </section>
  );
}

/** Grid sel penuh: garis pemisah satu piksel, bukan celah kartu. */
export function StatGrid({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "grid gap-px border border-border bg-border sm:grid-cols-2 lg:grid-cols-5",
        className,
      )}
    >
      {children}
    </div>
  );
}

interface StatTileProps {
  label: string;
  value: React.ReactNode;
  hint?: React.ReactNode;
  accent?: "ink" | "blue" | "red";
  className?: string;
}

/** Satu sel statistik dengan label mono dan angka besar. */
export function StatTile({
  label,
  value,
  hint,
  accent = "ink",
  className,
}: StatTileProps) {
  return (
    <div className={cn("bg-sheet px-4 py-4", className)}>
      <div className="flex items-center justify-between gap-2">
        <p className="font-mono text-[0.6875rem] leading-tight tracking-[0.1em] text-muted-foreground uppercase">
          {label}
        </p>
        <span
          aria-hidden
          className={cn(
            "size-1.5 shrink-0",
            accent === "blue"
              ? "bg-press-blue"
              : accent === "red"
                ? "bg-press-red"
                : "bg-ink",
          )}
        />
      </div>
      <p className="mt-3 font-heading text-3xl leading-none font-semibold tracking-[-0.02em] tabular-nums">
        {value}
      </p>
      {hint ? (
        <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

interface AdminEmptyStateProps {
  title: string;
  description: string;
  action?: React.ReactNode;
  className?: string;
}

/** Keadaan kosong: bidang kertas bertitik, bukan kartu abu-abu. */
export function AdminEmptyState({
  title,
  description,
  action,
  className,
}: AdminEmptyStateProps) {
  return (
    <div
      className={cn(
        "border border-dashed border-border bg-paper p-6 sm:p-8",
        className,
      )}
    >
      <p className="font-heading text-lg font-semibold tracking-[-0.01em]">
        {title}
      </p>
      <p className="mt-2 max-w-[55ch] text-sm leading-relaxed text-muted-foreground">
        {description}
      </p>
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}
