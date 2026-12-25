"use client";

import { Plus } from "lucide-react";
import { useActionState } from "react";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { tambahZonaAction, type StoreFormState } from "@/lib/store-actions";

const initialState: StoreFormState = { ok: false, message: "" };

/** Form tambah zona ongkir (tarif flat + opsi gratis ongkir). */
export function ZoneAddForm() {
  const [state, formAction, pending] = useActionState(
    tambahZonaAction,
    initialState,
  );

  return (
    <form action={formAction} className="space-y-4">
      {state.message ? (
        <Alert variant={state.ok ? "default" : "destructive"}>
          <AlertDescription>{state.message}</AlertDescription>
        </Alert>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-2">
          <Label htmlFor="name">Nama zona</Label>
          <Input
            id="name"
            name="name"
            placeholder="Tangerang Selatan"
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="cost">Tarif (Rp)</Label>
          <Input
            id="cost"
            name="cost"
            type="number"
            min={0}
            defaultValue={0}
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="free_min_total">Gratis ongkir ≥ (Rp)</Label>
          <Input
            id="free_min_total"
            name="free_min_total"
            type="number"
            min={0}
            placeholder="Kosongkan bila tidak ada"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="sort_order">Urutan</Label>
          <Input
            id="sort_order"
            name="sort_order"
            type="number"
            min={0}
            defaultValue={0}
          />
        </div>
      </div>

      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          name="is_active"
          value="1"
          defaultChecked
          className="size-4 border border-input accent-primary"
        />
        Aktif (tampil di checkout)
      </label>

      <Button type="submit" disabled={pending}>
        <Plus />
        {pending ? "Menyimpan..." : "Tambah zona"}
      </Button>
    </form>
  );
}
