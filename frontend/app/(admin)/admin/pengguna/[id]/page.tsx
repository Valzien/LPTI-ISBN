import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { AdminPageHeader } from "@/components/admin/admin-ui";
import { UserForm } from "@/components/admin/user-form";
import { Button } from "@/components/ui/button";
import { ApiError, apiFetch } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import type { User } from "@/lib/types";

export const metadata = { title: "Ubah Pengguna" };

/**
 * Form edit akun (Tahap 7) — hanya super_admin.
 * Data diambil dari GET /api/v1/admin/users/{id}; perubahan melalui PUT.
 */
export default async function PenggunaEditPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireAdmin();

  if (user.role !== "super_admin") {
    redirect("/admin/pengguna");
  }

  const { id } = await params;

  if (!/^\d+$/.test(id)) {
    notFound();
  }

  let akun: User;

  try {
    akun = await apiFetch<User>(`/api/v1/admin/users/${id}`);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      notFound();
    }

    throw error;
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Ubah Pengguna"
        description={`${akun.name} — ${akun.email}. Role tidak dapat diubah untuk akun Anda sendiri; backend menolak perubahan tersebut.`}
        meta="Meja ISBN · Pengguna"
        actions={
          <Button
            render={<Link href="/admin/pengguna" />}
            variant="outline"
            size="sm"
          >
            Kembali ke daftar
          </Button>
        }
      />

      <UserForm user={akun} />
    </div>
  );
}
