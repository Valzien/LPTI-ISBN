"use client";

import { useRouter } from "next/navigation";
import {
  createContext,
  useContext,
  useRef,
  useTransition,
} from "react";

const FilterPendingContext = createContext(false);

/** Status muat filter — dipakai kolom pencarian untuk indikator halus. */
export function useFilterPending(): boolean {
  return useContext(FilterPendingContext);
}

interface FilterFormProps
  extends Omit<React.ComponentProps<"form">, "action" | "method"> {
  /** Path daftar, mis. `/admin/pengajuan` atau `/toko/katalog`. */
  action: string;
}

/**
 * Formulir filter GET dengan pembaruan langsung.
 *
 * - Kolom teks memakai `FilterSearch` (debounce 350 ms).
 * - Select, tanggal, dan checkbox langsung diterapkan saat berubah.
 * - Parameter halaman ikut terhapus sehingga hasil kembali ke halaman 1.
 * - Tanpa JavaScript, formulir tetap bekerja sebagai GET biasa.
 */
export function FilterForm({
  action,
  className,
  children,
  onChange,
  onSubmit,
  ...props
}: FilterFormProps) {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const [pending, startTransition] = useTransition();

  const apply = (form: HTMLFormElement) => {
    const params = new URLSearchParams();

    for (const [key, value] of new FormData(form).entries()) {
      if (typeof value !== "string") {
        continue;
      }

      const trimmed = value.trim();

      if (trimmed !== "") {
        params.set(key, trimmed);
      }
    }

    const query = params.toString();
    const target = query ? `${action}?${query}` : action;
    const current = `${window.location.pathname}${window.location.search}`;

    if (target === current) {
      return;
    }

    startTransition(() => router.replace(target, { scroll: false }));
  };

  return (
    <FilterPendingContext.Provider value={pending}>
      <form
        ref={formRef}
        action={action}
        method="get"
        aria-busy={pending}
        className={className}
        onChange={(event) => {
          onChange?.(event);

          if (event.defaultPrevented) {
            return;
          }

          const target = event.target;

          if (
            target instanceof HTMLElement &&
            target.matches(
              'select, input[type="date"], input[type="checkbox"], input[type="radio"]',
            )
          ) {
            const form = formRef.current;

            if (form) {
              apply(form);
            }
          }
        }}
        onSubmit={(event) => {
          onSubmit?.(event);

          if (event.defaultPrevented) {
            return;
          }

          event.preventDefault();
          apply(event.currentTarget);
        }}
        {...props}
      >
        {children}
        <p role="status" aria-live="polite" className="sr-only">
          {pending ? "Memuat hasil…" : ""}
        </p>
      </form>
    </FilterPendingContext.Provider>
  );
}
