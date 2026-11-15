import { AdminPageHeader } from "@/components/admin/admin-ui";
import { ProfileForm } from "@/components/auth/profile-form";
import { requireAdmin } from "@/lib/auth";

export const metadata = { title: "Profil Admin" };

/**
 * Profil akun admin/super_admin.
 * Form sengaja tanpa field pemohon (jenis pemohon, nama penerbit).
 */
export default async function ProfilAdminPage() {
  const user = await requireAdmin("/admin/profil");

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Profil saya"
        description="Data akun yang dipakai untuk masuk ke meja ISBN dan studio toko."
      />

      <div className="max-w-2xl">
        <ProfileForm user={user} mode="admin" />
      </div>
    </div>
  );
}
