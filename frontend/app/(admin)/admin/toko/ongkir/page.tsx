import { Save, Trash2, Truck } from "lucide-react";
import Link from "next/link";

import { ZoneAddForm } from "@/components/store/zone-add-form";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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
      <div>
        <h1 className="font-heading text-2xl font-semibold tracking-tight">
          Ongkir Toko
        </h1>
        <p className="text-sm text-muted-foreground">
          Tarif flat per zona. Zona yang sudah dipakai pesanan tidak bisa
          dihapus — nonaktifkan saja.
        </p>
      </div>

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

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Truck className="size-4" />
            Tambah Zona
          </CardTitle>
          <CardDescription>
            Isi tarif 0 untuk gratis ongkir. Batas gratis opsional.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ZoneAddForm />
        </CardContent>
      </Card>

      <div className="space-y-3">
        <h2 className="font-heading text-lg font-medium">Zona Terdaftar</h2>

        {zones.length === 0 ? (
          <Card>
            <CardContent className="py-6 text-sm text-muted-foreground">
              Belum ada zona ongkir.
            </CardContent>
          </Card>
        ) : (
          zones.map((zone) => (
            <Card key={zone.id}>
              <CardHeader>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <CardTitle className="text-base">{zone.name}</CardTitle>
                    <CardDescription>
                      Tarif {formatRupiah(zone.cost)}
                      {zone.free_min_total !== null
                        ? ` · gratis ≥ ${formatRupiah(zone.free_min_total)}`
                        : ""}
                    </CardDescription>
                  </div>
                  {zone.is_active ? (
                    <Badge variant="secondary">Aktif</Badge>
                  ) : (
                    <Badge variant="outline">Nonaktif</Badge>
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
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
                      className="size-4"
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

                <form action={hapusZonaAction} className="border-t pt-3">
                  <input type="hidden" name="id" value={zone.id} />
                  <Button
                    type="submit"
                    variant="ghost"
                    size="sm"
                    className="text-destructive"
                  >
                    <Trash2 />
                    Hapus Zona
                  </Button>
                </form>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      <p className="text-xs text-muted-foreground">
        Zona juga bisa diatur lewat{" "}
        <Link href="/admin/toko/laporan" className="underline">
          laporan penjualan
        </Link>{" "}
        setelah ada pesanan.
      </p>
    </div>
  );
}
