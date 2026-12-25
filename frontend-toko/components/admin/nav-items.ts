import {
  Bell,
  FileBarChart,
  type LucideIcon,
  Package,
  ShoppingBag,
  Store,
  Truck,
  User,
} from "lucide-react";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  exact?: boolean;
}

/** Item navigasi admin Toko Unpam Press. */
export const ADMIN_NAV_ITEMS: NavItem[] = [
  { href: "/admin/toko", label: "Ringkasan Toko", icon: Store, exact: true },
  { href: "/admin/toko/produk", label: "Produk", icon: Package },
  { href: "/admin/toko/pesanan", label: "Pesanan", icon: ShoppingBag },
  { href: "/admin/toko/ongkir", label: "Zona Ongkir", icon: Truck },
  { href: "/admin/toko/laporan", label: "Laporan Penjualan", icon: FileBarChart },
  { href: "/admin/notifikasi", label: "Notifikasi", icon: Bell },
  { href: "/admin/profil", label: "Profil Saya", icon: User },
];
