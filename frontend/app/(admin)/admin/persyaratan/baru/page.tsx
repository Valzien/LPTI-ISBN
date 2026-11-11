import Link from "next/link";

import { AdminPageHeader } from "@/components/admin/admin-ui";
import { RequirementForm } from "@/components/admin/requirement-form";
import { Button } from "@/components/ui/button";
import { requireAdmin } from "@/lib/auth";

export const metadata = { title: "Tambah Persyaratan" };

/**
 * Form pembuatan persyaratan dokumen (Tahap 7) — POST
 * /api/v1/admin/document-requirements.
 */
export default async function PersyaratanBaruPage() {
  await requireAdmin();

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Tambah Persyaratan"
        description="Persyaratan aktif akan tampil pada formulir unggah dokumen pemohon."
        meta="Meja ISBN · Persyaratan Dokumen"
        actions={
          <Button
            render={<Link href="/admin/persyaratan" />}
            variant="outline"
            size="sm"
          >
            Kembali ke daftar
          </Button>
        }
      />

      <RequirementForm />
    </div>
  );
}
