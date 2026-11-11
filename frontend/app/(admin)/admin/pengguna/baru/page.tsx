import Link from "next/link";
import { redirect } from "next/navigation";

import { AdminPageHeader } from "@/components/admin/admin-ui";
import { UserForm } from "@/components/admin/user-form";
import { Button } from "@/components/ui/button";
import { requireAdmin } from "@/lib/auth";

export const metadata = { title: "Tambah Pengguna" };

/**
 * Form pembuatan akun (Tahap 7) — hanya super_admin.
 * Server Action memanggil POST /api/v1/admin/users.
 */
export default async function PenggunaBaruPage() {
  const user = await requireAdmin();

  if (user.role !== "super_admin") {
    redirect("/admin/pengguna");
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Tambah Pengguna"
        description="Buat akun baru beserta role-nya. Kata sandi awal wajib diisi dan tidak ditampilkan kembali setelah disimpan."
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

      <UserForm />
    </div>
  );
}
