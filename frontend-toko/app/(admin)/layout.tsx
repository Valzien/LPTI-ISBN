import { AdminShell } from "@/components/admin/admin-shell";
import { requireAdmin } from "@/lib/auth";
import { jumlahNotifikasiBelumDibaca } from "@/lib/notifications";

/**
 * Layout admin toko: wajib login dengan role admin/super_admin.
 * Akun lain diarahkan ke beranda toko, tamu ke /masuk.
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
