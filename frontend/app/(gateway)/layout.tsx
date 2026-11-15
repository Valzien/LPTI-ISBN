import { GatewayFooter } from "@/components/gateway-footer";
import { GatewayHeader } from "@/components/gateway-header";

/** Layout gateway: hanya penghubung, tanpa navigasi area. */
export default function GatewayLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col">
      <GatewayHeader />
      <main className="flex-1">{children}</main>
      <GatewayFooter />
    </div>
  );
}
