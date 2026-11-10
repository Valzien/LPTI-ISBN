"use client";

import { Search } from "lucide-react";
import { useActionState } from "react";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { lacakPesananAction, type StoreFormState } from "@/lib/store-actions";

const initialState: StoreFormState = { ok: false, message: "" };

/** Form lacak pesanan tamu: nomor pesanan + email/no. HP saat memesan. */
export function TrackOrderForm() {
  const [state, formAction, pending] = useActionState(
    lacakPesananAction,
    initialState,
  );

  return (
    <form action={formAction} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="order_number">Nomor Pesanan</Label>
        <Input
          id="order_number"
          name="order_number"
          placeholder="UP-20261103-0001"
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="contact">Email atau Nomor HP</Label>
        <Input
          id="contact"
          name="contact"
          placeholder="email@contoh.com atau 08xxxxxxxxxx"
          required
        />
        <p className="text-xs text-muted-foreground">
          Pakai kontak yang kamu isi saat checkout.
        </p>
      </div>

      {state.message ? (
        <Alert variant="destructive">
          <AlertDescription>{state.message}</AlertDescription>
        </Alert>
      ) : null}

      <Button type="submit" size="cta" disabled={pending}>
        <Search />
        {pending ? "Mencari..." : "Lacak Pesanan"}
      </Button>
    </form>
  );
}
