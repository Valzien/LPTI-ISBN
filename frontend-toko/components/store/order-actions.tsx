"use client";

import { CheckCircle2, XCircle } from "lucide-react";
import { useActionState } from "react";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  batalkanPesananAction,
  selesaikanPesananAction,
  type StoreFormState,
} from "@/lib/store-actions";

const initialState: StoreFormState = { ok: false, message: "" };

interface OrderActionsProps {
  orderNumber: string;
  token: string;
  canCancel: boolean;
  canComplete: boolean;
}

/** Tombol batal & konfirmasi terima untuk pembeli (termasuk tamu). */
export function OrderActions({
  orderNumber,
  token,
  canCancel,
  canComplete,
}: OrderActionsProps) {
  const [cancelState, cancelAction, cancelPending] = useActionState(
    batalkanPesananAction,
    initialState,
  );
  const [completeState, completeAction, completePending] = useActionState(
    selesaikanPesananAction,
    initialState,
  );

  const message = cancelState.message || completeState.message;
  const ok = cancelState.ok || completeState.ok;

  return (
    <div className="space-y-3">
      {message ? (
        <Alert variant={ok ? "default" : "destructive"}>
          <AlertDescription>{message}</AlertDescription>
        </Alert>
      ) : null}

      {canCancel ? (
        <form action={cancelAction} className="space-y-2">
          <input type="hidden" name="order_number" value={orderNumber} />
          <input type="hidden" name="token" value={token} />
          <div className="space-y-1.5">
            <Label htmlFor="reason">Alasan batal (opsional)</Label>
            <Input
              id="reason"
              name="reason"
              placeholder="Mis. salah pilih buku"
              maxLength={500}
            />
          </div>
          <Button
            type="submit"
            variant="outline"
            size="cta"
            disabled={cancelPending}
            className="text-destructive"
          >
            <XCircle />
            {cancelPending ? "Membatalkan..." : "Batalkan pesanan"}
          </Button>
        </form>
      ) : null}

      {canComplete ? (
        <form action={completeAction}>
          <input type="hidden" name="order_number" value={orderNumber} />
          <input type="hidden" name="token" value={token} />
          <Button type="submit" size="cta" disabled={completePending}>
            <CheckCircle2 />
            {completePending ? "Memproses..." : "Pesanan sudah diterima"}
          </Button>
        </form>
      ) : null}
    </div>
  );
}
