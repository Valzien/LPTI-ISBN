import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { requireAuth } from "@/lib/auth";

/**
 * Layout area pemohon ISBN: wajib login.
 * Tamu diarahkan ke /masuk?redirect=<halaman-asal>.
 * Shell ini tidak menampilkan header toko atau katalog.
 */
export default async function IsbnAreaLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireAuth();

  return (
    <DashboardShell variant="pemohon" user={user}>
      {children}
    </DashboardShell>
  );
}
