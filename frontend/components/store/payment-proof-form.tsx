"use client";

import { Upload } from "lucide-react";
import { useActionState } from "react";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { unggahBuktiAction, type StoreFormState } from "@/lib/store-actions";

const initialState: StoreFormState = { ok: false, message: "" };

interface PaymentProofFormProps {
  orderNumber: string;
  token: string;
}

/** Form unggah bukti transfer (PDF/JPG/PNG, maks. 4 MB). */
export function PaymentProofForm({
  orderNumber,
  token,
}: PaymentProofFormProps) {
  const [state, formAction, pending] = useActionState(
    unggahBuktiAction,
    initialState,
  );

  return (
    <form action={formAction} className="space-y-3">
      <input type="hidden" name="order_number" value={orderNumber} />
      <input type="hidden" name="token" value={token} />

      <div className="space-y-2">
        <Label htmlFor="proof">File Bukti Transfer</Label>
        <Input
          id="proof"
          name="proof"
          type="file"
          accept="application/pdf,image/jpeg,image/png"
          className="h-11 py-2"
          required
        />
        <p className="text-xs text-muted-foreground">
          Format PDF, JPG, atau PNG. Maksimal 4 MB.
        </p>
      </div>

      {state.message ? (
        <Alert variant={state.ok ? "default" : "destructive"}>
          <AlertDescription>{state.message}</AlertDescription>
        </Alert>
      ) : null}

      <Button type="submit" size="cta" disabled={pending}>
        <Upload />
        {pending ? "Mengunggah..." : "Kirim Bukti Pembayaran"}
      </Button>
    </form>
  );
}
