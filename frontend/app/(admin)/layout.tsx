import { AdminShell } from "@/components/admin/admin-shell";
import { requireAdmin } from "@/lib/auth";
import { jumlahNotifikasiBelumDibaca } from "@/lib/notifications";

/**
 * Layout area admin: wajib login dengan role admin/super_admin (Tahap 4).
 * Pemohon yang mencoba mengakses akan diarahkan ke /isbn/dashboard,
 * tamu diarahkan ke /masuk?redirect=<halaman-asal>.
 *
 * Meja ISBN dan Studio Toko berbagi layout ini, tetapi navigasinya
 * dipisah di AdminShell berdasarkan pathname.
 */
export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireAdmin();
  const unread = await jumlahNotifikasiBelumDibaca();

  return (
    <AdminShell user={user} unread={unread}>
      {children}
    </AdminShell>
  );
}
