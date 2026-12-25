import { Save, Trash2, Truck } from "lucide-react";

import { AdminPageHeader, Panel } from "@/components/admin/admin-ui";
import { ZoneAddForm } from "@/components/store/zone-add-form";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { apiFetch } from "@/lib/api";
import { formatRupiah } from "@/lib/format";
import { hapusZonaAction, ubahZonaAction } from "@/lib/store-actions";
import type { StoreShippingZone } from "@/lib/types";

export const metadata = { title: "Ongkir Toko" };

type SearchParams = Record<string, string | string[] | undefined>;

function satu(value: string | string[] | undefined): string {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

export default async function AdminOngkirPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const pesan = satu(params.pesan);
  const galat = satu(params.galat);

  let zones: StoreShippingZone[] = [];
  let error: string | null = null;

  try {
    zones = await apiFetch<StoreShippingZone[]>(
      "/api/v1/admin/store/shipping-zones",
    );
  } catch {
    error = "Daftar zona ongkir belum bisa dimuat.";
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Ongkir Toko"
        description="Tarif flat per zona. Zona yang sudah dipakai pesanan tidak bisa dihapus — nonaktifkan saja."
        meta={`${zones.length} zona terdaftar`}
      />

      {pesan ? (
        <Alert>
          <AlertDescription>{pesan}</AlertDescription>
        </Alert>
      ) : null}
      {galat || error ? (
        <Alert variant="destructive">
          <AlertDescription>{galat || error}</AlertDescription>
        </Alert>
      ) : null}

      <Panel
        title={
          <span className="flex items-center gap-2">
            <Truck aria-hidden className="size-4" />
            Tambah zona
          </span>
        }
        description="Isi tarif 0 untuk gratis ongkir. Batas gratis opsional."
      >
        <ZoneAddForm />
      </Panel>

      <div className="space-y-3">
        <h2 className="font-heading text-lg font-semibold tracking-[-0.01em]">
          Zona terdaftar
        </h2>

        {zones.length === 0 ? (
          <Panel>
            <p className="text-sm text-muted-foreground">
              Belum ada zona ongkir.
            </p>
          </Panel>
        ) : (
          zones.map((zone) => (
            <Panel
              key={zone.id}
              title={zone.name}
              description={
                <>
                  Tarif {formatRupiah(zone.cost)}
                  {zone.free_min_total !== null
                    ? ` · gratis ≥ ${formatRupiah(zone.free_min_total)}`
                    : ""}
                </>
              }
              action={
                zone.is_active ? (
                  <Badge variant="secondary">Aktif</Badge>
                ) : (
                  <Badge variant="outline">Nonaktif</Badge>
                )
              }
            >
              <div className="space-y-3">
                <form action={ubahZonaAction} className="grid gap-3 sm:grid-cols-5">
                  <input type="hidden" name="id" value={zone.id} />
                  <div className="space-y-1.5 sm:col-span-2">
                    <Label htmlFor={`name-${zone.id}`}>Nama</Label>
                    <Input
                      id={`name-${zone.id}`}
                      name="name"
                      defaultValue={zone.name}
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor={`cost-${zone.id}`}>Tarif</Label>
                    <Input
                      id={`cost-${zone.id}`}
                      name="cost"
                      type="number"
                      min={0}
                      defaultValue={zone.cost}
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor={`free-${zone.id}`}>Gratis ≥</Label>
                    <Input
                      id={`free-${zone.id}`}
                      name="free_min_total"
                      type="number"
                      min={0}
                      defaultValue={zone.free_min_total ?? ""}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor={`sort-${zone.id}`}>Urutan</Label>
                    <Input
                      id={`sort-${zone.id}`}
                      name="sort_order"
                      type="number"
                      min={0}
                      defaultValue={zone.sort_order}
                    />
                  </div>
                  <label className="flex items-center gap-2 text-sm sm:col-span-2">
                    <input
                      type="checkbox"
                      name="is_active"
                      value="1"
                      defaultChecked={zone.is_active}
                      className="size-4 border border-input accent-primary"
                    />
                    Aktif
                  </label>
                  <div className="sm:col-span-3">
                    <Button type="submit" size="sm">
                      <Save />
                      Simpan
                    </Button>
                  </div>
                </form>

                <form action={hapusZonaAction} className="border-t border-border pt-3">
                  <input type="hidden" name="id" value={zone.id} />
                  <Button
                    type="submit"
                    variant="ghost"
                    size="sm"
                    className="text-destructive"
                  >
                    <Trash2 />
                    Hapus zona
                  </Button>
                </form>
              </div>
            </Panel>
          ))
        )}
      </div>
    </div>
  );
}
