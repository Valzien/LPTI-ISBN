import { StoreFooter } from "@/components/store-footer";
import { StoreHeader } from "@/components/store-header";

/**
 * Layout Toko Unpam Press.
 * Header, navigasi, dan footer milik toko saja — tanpa menu pengajuan ISBN.
 */
export default function TokoLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col">
      <StoreHeader />
      <main className="flex-1">{children}</main>
      <StoreFooter />
    </div>
  );
}
