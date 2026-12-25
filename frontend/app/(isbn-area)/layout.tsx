import { PrivacyConsent } from "@/components/auth/privacy-consent";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { requireApplicant } from "@/lib/auth";

/**
 * Layout area pemohon ISBN: hanya untuk akun pemohon.
 * Tamu diarahkan ke /masuk, akun admin ke /admin.
 */
export default async function IsbnAreaLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireApplicant();

  return (
    <DashboardShell variant="pemohon" user={user}>
      {user.needs_privacy_consent ? <PrivacyConsent /> : children}
    </DashboardShell>
  );
}
