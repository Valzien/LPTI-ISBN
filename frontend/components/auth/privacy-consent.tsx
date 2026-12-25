"use client";

import { useActionState } from "react";

import { PrivacyCheckbox } from "@/components/auth/privacy-checkbox";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { acceptPrivacyAction, type AuthFormState } from "@/lib/actions";

const initialState: AuthFormState = { ok: false, message: "" };

/** Pengganti isi area pemohon sampai kebijakan privasi terbaru disetujui. */
export function PrivacyConsent() {
  const [state, formAction, pending] = useActionState(
    acceptPrivacyAction,
    initialState,
  );

  return (
    <Card className="mx-auto w-full max-w-xl">
      <CardHeader>
        <CardTitle className="text-xl">Sebelum lanjut</CardTitle>
        <CardDescription>
          Kami perlu persetujuanmu untuk memproses data dan dokumen pengajuan.
          Pengajuan yang sudah ada tidak berubah.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form action={formAction} className="space-y-5">
          {state.message ? (
            <Alert variant="destructive">
              <AlertDescription>{state.message}</AlertDescription>
            </Alert>
          ) : null}
          <PrivacyCheckbox errors={state.fieldErrors?.accept_privacy} />
          <Button type="submit" className="w-full" disabled={pending}>
            {pending ? "Menyimpan..." : "Setuju dan lanjut"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
