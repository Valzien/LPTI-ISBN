"use client";

import { Check, Copy } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";

interface CopyOrderLinkProps {
  label?: string;
}

/** Menyalin tautan pesanan (termasuk token tamu) tanpa perlu alat browser. */
export function CopyOrderLink({
  label = "Salin tautan pesanan",
}: CopyOrderLinkProps) {
  const [tersalin, setTersalin] = useState(false);

  async function salin() {
    const url = window.location.href;

    try {
      await navigator.clipboard.writeText(url);
      setTersalin(true);
      window.setTimeout(() => setTersalin(false), 2500);
    } catch {
      window.prompt("Salin tautan pesanan ini:", url);
    }
  }

  return (
    <Button
      type="button"
      variant="outline"
      size="cta"
      onClick={salin}
      className="h-11 px-4 text-xs"
      aria-live="polite"
    >
      {tersalin ? <Check /> : <Copy />}
      {tersalin ? "Tautan tersalin" : label}
    </Button>
  );
}
