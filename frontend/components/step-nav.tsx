import { Check } from "lucide-react";

import { cn } from "@/lib/utils";

interface StepNavProps {
  label: string;
  langkah: { id: string | number; nama: string; selesai: boolean }[];
  aktif: number;
  /** Indeks langkah terjauh yang sudah boleh dibuka. */
  batas: number;
  onPindah: (index: number) => void;
}

/** Deretan nomor langkah untuk alur "satu per satu". */
export function StepNav({
  label,
  langkah,
  aktif,
  batas,
  onPindah,
}: StepNavProps) {
  return (
    <ol className="flex flex-wrap gap-2" aria-label={label}>
      {langkah.map(({ id, nama, selesai }, index) => {
        const sekarang = index === aktif;

        return (
          <li key={id}>
            <button
              type="button"
              onClick={() => onPindah(index)}
              disabled={sekarang || index > batas}
              aria-current={sekarang ? "step" : undefined}
              aria-label={`Langkah ${index + 1}: ${nama}${selesai ? " (selesai)" : ""}`}
              title={nama}
              className={cn(
                "flex size-9 items-center justify-center rounded-full border text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                sekarang
                  ? "border-primary bg-primary text-primary-foreground"
                  : selesai
                    ? "border-primary text-primary hover:bg-accent"
                    : "border-border text-muted-foreground enabled:hover:bg-muted",
                index > batas && "opacity-50",
              )}
            >
              {selesai && !sekarang ? <Check className="size-4" /> : index + 1}
            </button>
          </li>
        );
      })}
    </ol>
  );
}
