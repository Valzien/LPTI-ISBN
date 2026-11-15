import { IsbnFooter } from "@/components/isbn-footer";
import { IsbnHeader } from "@/components/isbn-header";

/**
 * Layout area publik Layanan ISBN.
 * Navigasi dan footer milik ISBN saja — tidak ada katalog atau keranjang.
 */
export default function IsbnLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col">
      <IsbnHeader />
      <main className="flex-1">{children}</main>
      <IsbnFooter />
    </div>
  );
}
