import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { AdminPageHeader, Panel } from "@/components/admin/admin-ui";
import { EraseApplicantForm } from "@/components/admin/erase-applicant-form";
import { Button } from "@/components/ui/button";
import { ApiError, apiFetch } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import type { User } from "@/lib/types";

export const metadata = { title: "Hapus Data Pemohon" };

/** Hapus seluruh data pemohon atas permintaannya — hanya super_admin. */
export default async function HapusDataPemohonPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireAdmin();

  if (user.role !== "super_admin") {
    redirect("/admin/pemohon");
  }

  const { id } = await params;

  if (!/^\d+$/.test(id)) {
    notFound();
  }

  let pemohon: User;

  try {
    pemohon = await apiFetch<User>(`/api/v1/admin/users/${id}`);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      notFound();
    }

    throw error;
  }

  if (pemohon.role !== "applicant") {
    notFound();
  }

  const jumlah = pemohon.submissions_count ?? 0;
  const berIsbn = pemohon.isbn_count ?? 0;

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Hapus Data Pemohon"
        description="Pakai halaman ini hanya bila pemohon sendiri meminta datanya dihapus."
        actions={
          <Button
            render={<Link href="/admin/pemohon" />}
            variant="outline"
            size="sm"
          >
            Kembali ke daftar
          </Button>
        }
      />

      <Panel title={pemohon.name} description={pemohon.email}>
        <div className="space-y-5">
          <div className="space-y-2 text-sm leading-relaxed">
            <p className="font-medium">Yang akan dihapus permanen:</p>
            <ul className="list-disc space-y-1 pl-5 text-muted-foreground">
              <li>Akun dan data profil</li>
              <li>{jumlah} pengajuan beserta riwayat statusnya</li>
              <li>Semua dokumen yang diunggah, termasuk KTP</li>
            </ul>
            {berIsbn > 0 ? (
              <p>
                <strong>{berIsbn} pengajuan sudah punya nomor ISBN.</strong>{" "}
                Unduh dulu laporannya bila kampus masih butuh arsip. Setelah
                dihapus, hanya nomor ISBN yang tersisa di log audit.
              </p>
            ) : null}
          </div>

          <EraseApplicantForm
            id={pemohon.id}
            nama={pemohon.name}
            email={pemohon.email}
          />
        </div>
      </Panel>
    </div>
  );
}
