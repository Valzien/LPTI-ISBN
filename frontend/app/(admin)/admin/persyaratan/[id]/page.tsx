import Link from "next/link";
import { notFound } from "next/navigation";

import { AdminPageHeader } from "@/components/admin/admin-ui";
import { RequirementForm } from "@/components/admin/requirement-form";
import { Button } from "@/components/ui/button";
import { apiFetch } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import type { DocumentRequirement } from "@/lib/types";

export const metadata = { title: "Ubah Persyaratan" };

/**
 * Form edit persyaratan dokumen (Tahap 7).
 * Endpoint admin tidak menyediakan detail per-ID; daftar persyaratan memang
 * kecil sehingga datanya diambil dari daftar lalu dicocokkan.
 */
export default async function PersyaratanEditPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();

  const { id } = await params;

  if (!/^\d+$/.test(id)) {
    notFound();
  }

  const daftar = await apiFetch<DocumentRequirement[]>(
    "/api/v1/admin/document-requirements",
  );

  const requirement = daftar.find((item) => item.id === Number(id));

  if (!requirement) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Ubah Persyaratan"
        description={`${requirement.name} — perubahan berlaku untuk formulir unggah berikutnya.`}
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

      <RequirementForm requirement={requirement} />
    </div>
  );
}
