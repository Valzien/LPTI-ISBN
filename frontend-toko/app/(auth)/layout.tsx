import { AuthShell } from "@/components/auth-shell";

/** Layout halaman masuk/daftar: netral, tanpa menu area. */
export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <AuthShell>{children}</AuthShell>;
}
