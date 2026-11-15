import { ProfileForm } from "@/components/auth/profile-form";
import { requireApplicant } from "@/lib/auth";

export const metadata = { title: "Profil Saya" };

/**
 * Profil pemohon ISBN.
 * Guard: hanya role applicant; admin memakai /admin/profil.
 */
export default async function ProfilSayaPage() {
  const user = await requireApplicant("/isbn/profil");

  return (
    <div className="mx-auto w-full max-w-3xl space-y-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold">
          Profil saya
        </h1>
        <p className="text-sm text-muted-foreground">
          Data diri akun yang tercantum pada setiap pengajuan.
        </p>
      </header>

      <ProfileForm user={user} />
    </div>
  );
}
