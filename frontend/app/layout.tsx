import type { Metadata } from "next";
import { Archivo, Geist_Mono } from "next/font/google";
import "./globals.css";

const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "LPTI-ISBN × Unpam Press — Penerbitan & Toko Buku",
    template: "%s | LPTI-ISBN",
  },
  description:
    "Ajukan ISBN dan beli buku terbitan Unpam Press dari satu tempat. Checkout tamu, transfer manual, dan status pesanan yang bisa dilacak.",
  applicationName: "LPTI-ISBN × Unpam Press",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="id"
      className={`${archivo.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
