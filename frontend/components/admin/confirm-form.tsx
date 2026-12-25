"use client";

import { AlertDialog } from "@base-ui/react/alert-dialog";
import { startTransition, useState, type ReactNode } from "react";

import { Button } from "@/components/ui/button";

interface ConfirmFormProps {
  /** Pemicu dari useActionState. */
  action: (formData: FormData) => void;
  judul: string;
  keterangan: ReactNode;
  /** Label tombol yang benar-benar mengirim. */
  tombolYakin: string;
  bahaya?: boolean;
  className?: string;
  children: ReactNode;
}

/**
 * Formulir yang meminta konfirmasi sebelum dikirim. Isian wajib diperiksa
 * browser dulu, lalu dialog muncul. Dikirim manual (bukan <form action>)
 * supaya isian tidak dikosongkan React saat backend menolak.
 */
export function ConfirmForm({
  action,
  judul,
  keterangan,
  tombolYakin,
  bahaya = false,
  className,
  children,
}: ConfirmFormProps) {
  const [data, setData] = useState<FormData | null>(null);
  const [buka, setBuka] = useState(false);

  function kirim() {
    setBuka(false);

    if (data !== null) {
      startTransition(() => action(data));
    }
  }

  return (
    <>
      <form
        className={className}
        onSubmit={(event) => {
          event.preventDefault();
          setData(new FormData(event.currentTarget));
          setBuka(true);
        }}
      >
        {children}
      </form>

      <AlertDialog.Root open={buka} onOpenChange={setBuka}>
        <AlertDialog.Portal>
          <AlertDialog.Backdrop className="fixed inset-0 z-50 bg-black/40" />
          <AlertDialog.Popup className="fixed top-1/2 left-1/2 z-50 max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-lg border border-border bg-card p-5 text-card-foreground shadow-lg outline-none">
            <AlertDialog.Title className="text-base font-semibold">
              {judul}
            </AlertDialog.Title>
            <AlertDialog.Description
              render={<div />}
              className="mt-2 space-y-3 text-sm leading-relaxed text-muted-foreground"
            >
              {keterangan}
            </AlertDialog.Description>
            <div className="mt-5 flex flex-wrap justify-end gap-2">
              <AlertDialog.Close render={<Button variant="outline" />}>
                Batal
              </AlertDialog.Close>
              <Button
                type="button"
                variant={bahaya ? "destructive" : "default"}
                onClick={kirim}
              >
                {tombolYakin}
              </Button>
            </div>
          </AlertDialog.Popup>
        </AlertDialog.Portal>
      </AlertDialog.Root>
    </>
  );
}
