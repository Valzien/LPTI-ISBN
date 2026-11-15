import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { requireApplicant } from "@/lib/auth";

/**
 * Layout area pemohon ISBN: hanya untuk akun pemohon.
 * Tamu diarahkan ke /masuk, akun admin ke /admin.
 * Shell ini tidak menampilkan header toko atau katalog.
 */
export default async function IsbnAreaLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireApplicant();

  return (
    <DashboardShell variant="pemohon" user={user}>
      {children}
    </DashboardShell>
  );
}
