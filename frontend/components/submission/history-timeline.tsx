import { formatTanggal } from "@/lib/format";
import type { SubmissionStatusHistory } from "@/lib/types";

/** Waktu tampil: "19 Oktober 2026, 14.03". */
function formatWaktu(iso: string | null | undefined): string {
  if (!iso) {
    return "—";
  }

  const date = new Date(iso);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  const jam = new Intl.DateTimeFormat("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);

  return `${formatTanggal(iso)}, ${jam}`;
}

interface HistoryTimelineProps {
  histories: SubmissionStatusHistory[];
}

/**
 * Linimasa perubahan status pengajuan (tiap entri = satu transisi tervalidasi
 * yang dicatat backend — docs/API.md §3.2 history).
 */
export function HistoryTimeline({ histories }: HistoryTimelineProps) {
  if (histories.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        Belum ada riwayat status.
      </p>
    );
  }

  return (
    <ol className="ml-1.5 space-y-5 border-l-2 border-border pl-5">
      {histories.map((entry) => (
        <li key={entry.id} className="relative">
          <span
            aria-hidden
            className="absolute top-1.5 -left-[1.6rem] size-2 bg-press-blue"
          />
          <p className="text-sm font-medium">
            {entry.previous_status === null
              ? `Pengajuan dibuat (${entry.new_status_label})`
              : `${entry.new_status_label}${entry.previous_status_label ? ` (sebelumnya: ${entry.previous_status_label})` : ""}`}
          </p>
          <p className="mt-0.5 font-mono text-xs tracking-[0.04em] text-muted-foreground">
            {formatWaktu(entry.created_at)}
            {entry.actor_name ? ` — ${entry.actor_name}` : ""}
          </p>
          {entry.note ? (
            <p className="mt-1.5 border-l-2 border-press-blue/40 pl-3 text-sm leading-relaxed">
              {entry.note}
            </p>
          ) : null}
        </li>
      ))}
    </ol>
  );
}
