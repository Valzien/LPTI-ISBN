"use client";

import { Loader2, Search, X } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";

import { Input } from "@/components/ui/input";
import { useFilterPending } from "@/components/ui/filter-form";
import { cn } from "@/lib/utils";

interface FilterSearchProps {
  name: string;
  defaultValue: string;
  placeholder?: string;
  /** Hubungkan dengan `<Label htmlFor>` yang terlihat di halaman. */
  id?: string;
  /** Label tersembunyi bila halaman tidak menampilkan label visual. */
  label?: string;
  /** Teruskan `id` datalist untuk saran aksi audit. */
  list?: string;
  className?: string;
  inputClassName?: string;
}

/**
 * Kolom pencarian realtime untuk `FilterForm`.
 *
 * Mengetik memicu pencarian setelah jeda 350 ms; Enter tetap mengirim
 * langsung. Tombol bersihkan dan Escape mengosongkan kolom tanpa menunggu.
 */
export function FilterSearch({
  name,
  defaultValue,
  placeholder,
  id,
  label,
  list,
  className,
  inputClassName,
}: FilterSearchProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const pending = useFilterPending();
  const containerRef = useRef<HTMLDivElement>(null);
  const [value, setValue] = useState(defaultValue);
  const [syncedDefault, setSyncedDefault] = useState(defaultValue);
  const [composing, setComposing] = useState(false);

  // Menyesuaikan nilai saat URL berubah (reset, kembali, atau hasil baru).
  // Pola resmi React: sesuaikan state saat render, bukan lewat efek.
  if (defaultValue !== syncedDefault) {
    setSyncedDefault(defaultValue);
    setValue(defaultValue);
  }

  const ambilInput = () => containerRef.current?.querySelector("input");

  useEffect(() => {
    if (composing || value.trim() === defaultValue.trim()) {
      return;
    }

    const timer = window.setTimeout(() => {
      ambilInput()?.form?.requestSubmit();
    }, 350);

    return () => window.clearTimeout(timer);
  }, [composing, defaultValue, value]);

  const kirimSekarang = () => {
    ambilInput()?.form?.requestSubmit();
  };

  const bersihkan = () => {
    const input = ambilInput();

    setValue("");

    if (input) {
      input.value = "";
    }

    kirimSekarang();
    input?.focus();
  };

  return (
    <div ref={containerRef} className={cn("relative", className)}>
      {label ? (
        <label htmlFor={inputId} className="sr-only">
          {label}
        </label>
      ) : null}

      <Search
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
      />

      <Input
        id={inputId}
        name={name}
        type="search"
        value={value}
        list={list}
        placeholder={placeholder}
        autoComplete="off"
        enterKeyHint="search"
        className={cn(
          "pr-10 pl-9 [&::-webkit-search-cancel-button]:hidden",
          inputClassName,
        )}
        onChange={(event) => setValue(event.currentTarget.value)}
        onCompositionStart={() => setComposing(true)}
        onCompositionEnd={(event) => {
          setComposing(false);
          setValue(event.currentTarget.value);
        }}
        onKeyDown={(event) => {
          if (event.key === "Escape" && value) {
            event.preventDefault();
            bersihkan();
          }
        }}
      />

      <div className="absolute top-1/2 right-2 flex -translate-y-1/2 items-center">
        {pending ? (
          <Loader2
            aria-hidden="true"
            className="size-4 animate-spin text-muted-foreground"
          />
        ) : value ? (
          <button
            type="button"
            onClick={bersihkan}
            aria-label="Bersihkan pencarian"
            className="inline-flex size-7 items-center justify-center rounded-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          >
            <X className="size-3.5" />
          </button>
        ) : null}
      </div>
    </div>
  );
}
