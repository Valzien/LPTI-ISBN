"use client";

import { Trash2 } from "lucide-react";
import { useActionState } from "react";

import { ConfirmForm } from "@/components/admin/confirm-form";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { eraseApplicantAction, type AdminFormState } from "@/lib/actions";

const kosong: AdminFormState = { ok: false, message: "" };

export function EraseApplicantForm({
  id,
  nama,
  email,
}: {
  id: number;
  nama: string;
  email: string;
}) {
  const [state, action, pending] = useActionState(eraseApplicantAction, kosong);
  const pesan = state.fieldErrors?.confirm_email?.[0] ?? state.message;

  return (
    <ConfirmForm
      action={action}
      judul="Hapus semua data pemohon ini?"
      keterangan={
        <p>
          Akun, pengajuan, dan dokumen milik {nama} akan hilang permanen dan
          tidak bisa dikembalikan.
        </p>
      }
      tombolYakin="Ya, hapus permanen"
      bahaya
      className="max-w-md space-y-3"
    >
      {pesan ? (
        <Alert variant="destructive">
          <AlertDescription>{pesan}</AlertDescription>
        </Alert>
      ) : null}
      <input type="hidden" name="id" value={id} />
      <div className="space-y-1.5">
        <Label htmlFor="confirm_email">
          Ketik email pemohon untuk konfirmasi
        </Label>
        <Input
          id="confirm_email"
          name="confirm_email"
          type="email"
          required
          autoComplete="off"
          placeholder={email}
        />
      </div>
      <Button type="submit" variant="destructive" disabled={pending}>
        <Trash2 />
        {pending ? "Menghapus…" : "Hapus semua data"}
      </Button>
    </ConfirmForm>
  );
}
