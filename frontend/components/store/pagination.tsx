import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";

interface PaginationProps {
  basePath: string;
  currentPage: number;
  lastPage: number;
  /** Parameter query lain yang harus dipertahankan (q, category, sort, ...). */
  query?: Record<string, string | undefined>;
}

function buildHref(
  basePath: string,
  page: number,
  query: Record<string, string | undefined>,
): string {
  const params = new URLSearchParams();

  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== "") {
      params.set(key, value);
    }
  }

  if (page > 1) {
    params.set("page", String(page));
  }

  const suffix = params.toString();

  return suffix ? `${basePath}?${suffix}` : basePath;
}

/** Navigasi halaman sederhana untuk daftar produk/pesanan. */
export function Pagination({
  basePath,
  currentPage,
  lastPage,
  query = {},
}: PaginationProps) {
  if (lastPage <= 1) {
    return null;
  }

  const start = Math.max(1, currentPage - 2);
  const end = Math.min(lastPage, start + 4);
  const pages = Array.from({ length: end - start + 1 }, (_, i) => start + i);

  return (
    <nav
      aria-label="Navigasi halaman"
      className="flex flex-wrap items-center justify-center gap-2"
    >
      <Button
        variant="outline"
        size="sm"
        className="h-10 px-3 text-xs"
        disabled={currentPage <= 1}
        render={
          currentPage > 1 ? (
            <Link href={buildHref(basePath, currentPage - 1, query)} />
          ) : undefined
        }
      >
        <ChevronLeft />
        Sebelumnya
      </Button>

      {pages.map((page) => (
        <Button
          key={page}
          variant={page === currentPage ? "default" : "outline"}
          size="sm"
          className="h-10 min-w-10 px-3 text-xs"
          aria-current={page === currentPage ? "page" : undefined}
          render={<Link href={buildHref(basePath, page, query)} />}
        >
          {page}
        </Button>
      ))}

      <Button
        variant="outline"
        size="sm"
        className="h-10 px-3 text-xs"
        disabled={currentPage >= lastPage}
        render={
          currentPage < lastPage ? (
            <Link href={buildHref(basePath, currentPage + 1, query)} />
          ) : undefined
        }
      >
        Berikutnya
        <ChevronRight />
      </Button>
    </nav>
  );
}
