import { cn } from "@/lib/utils";

/** Kelas select bersama untuk filter dan form admin. */
export const ADMIN_SELECT_CLASS =
  "h-9 w-full rounded-md border border-input bg-sheet px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-paper";

interface AdminPageHeaderProps {
  title: string;
  description?: string;
  /** Baris keterangan di bawah judul, mis. jumlah data. */
  meta?: React.ReactNode;
  actions?: React.ReactNode;
}

/**
 * Kepala halaman admin: judul, penjelasan singkat, dan aksi kanan.
 * Tanpa kartu melayang dan tanpa aturan dekoratif.
 */
export function AdminPageHeader({
  title,
  description,
  meta,
  actions,
}: AdminPageHeaderProps) {
  return (
    <header className="pb-2">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-2xl leading-tight font-semibold sm:text-[1.75rem]">
            {title}
          </h1>
          {description ? (
            <p className="mt-1.5 max-w-[68ch] text-sm leading-relaxed text-muted-foreground">
              {description}
            </p>
          ) : null}
        </div>
        {actions ? (
          <div className="flex flex-wrap items-center gap-2">{actions}</div>
        ) : null}
      </div>
      {meta ? (
        <div className="mt-3 text-sm text-muted-foreground">{meta}</div>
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

/** Panel admin: permukaan putih dengan sudut lembut dan garis tipis. */
export function Panel({
  title,
  description,
  action,
  children,
  className,
  bodyClassName,
}: PanelProps) {
  return (
    <section
      className={cn(
        "overflow-hidden rounded-lg border border-border bg-card shadow-[0_1px_2px_color-mix(in_oklab,var(--ink)_4%,transparent)]",
        className,
      )}
    >
      {title || action ? (
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border px-4 py-3">
          <div className="min-w-0">
            {title ? (
              <h2 className="text-base leading-tight font-semibold">
                {title}
              </h2>
            ) : null}
            {description ? (
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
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

/** Grid kartu statistik dengan jarak, bukan garis pemisah penuh. */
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
        "grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5",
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

/** Satu kartu statistik: label tenang dan angka besar. */
export function StatTile({
  label,
  value,
  hint,
  accent = "ink",
  className,
}: StatTileProps) {
  return (
    <div
      className={cn(
        "rounded-lg border border-border bg-card px-4 py-4 shadow-[0_1px_2px_color-mix(in_oklab,var(--ink)_4%,transparent)]",
        className,
      )}
    >
      <p className="text-xs leading-tight font-medium text-muted-foreground">
        {label}
      </p>
      <p
        className={cn(
          "mt-2 text-3xl leading-none font-semibold tabular-nums",
          accent === "blue"
            ? "text-press-blue"
            : accent === "red"
              ? "text-press-red"
              : "text-foreground",
        )}
      >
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

/** Keadaan kosong: bidang tenang dengan garis putus-putus. */
export function AdminEmptyState({
  title,
  description,
  action,
  className,
}: AdminEmptyStateProps) {
  return (
    <div
      className={cn(
        "rounded-lg border border-dashed border-border bg-card p-6 sm:p-8",
        className,
      )}
    >
      <p className="text-base font-semibold">{title}</p>
      <p className="mt-1.5 max-w-[55ch] text-sm leading-relaxed text-muted-foreground">
        {description}
      </p>
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}
