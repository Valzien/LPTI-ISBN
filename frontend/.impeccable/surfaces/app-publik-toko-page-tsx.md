---
version: 1
slug: "app-publik-toko-page-tsx"
primary_target: "app/(publik)/toko/page.tsx"
related_targets: ["app/(publik)/page.tsx","app/(publik)/toko/[slug]/page.tsx","app/(publik)/keranjang/page.tsx","app/(publik)/checkout/page.tsx","app/(publik)/pesanan/[nomor]/page.tsx","components/store","components/site-header.tsx","components/site-footer.tsx"]
---

Scope: public store flow — `/`, `/toko`, `/toko/[slug]`, `/keranjang`, `/checkout`, `/pesanan/[nomor]`. Admin store surfaces are a later pass.
Mode: Persuade for discovery; Operate for cart, checkout, and order tracking.
Audience: Unpam students and lecturers buying course/reading books, guest buyers, and authors/lecturers submitting ISBNs. Tone: casual sopan (kamu/Anda), credible campus publisher.
Job: understand the two pillars at a glance, browse and buy a book, submit an ISBN, check out as a guest, pay by manual transfer, and track the order.
Proof/content: 6 demo products, 4 flat shipping zones, manual transfer + admin verification, 8 order statuses. No official brand assets, no cover art for demo products.
Constraints: presentation-only; do not change API contracts, backend, or business logic. Guest checkout must stay. Covers may be absent; handle them as designed editions, not broken images. Primary actions must be ≥44px on mobile.

Chosen direction: Lembar Cetak / The Press Sheet — a publisher's proof sheet with a restricted ink system, registration marks, edition strips, and a two-sided first viewport. Raised by kiosk-print discipline (whole-cell grid, stock as an empty rule box, registration-shift state) and a layered-sheet hierarchy.

Memorable moment: the hero reads as one sheet folded into two pillars; edition cards settle into register and expose a colophon/spec strip instead of a generic product card.

Unresolved: admin visual pass; real cover uploads replace typographic edition fields when available.

## Direction contract

THESIS: LPTI-ISBN and Unpam Press are two sides of one printed sheet — submission on one side, the bookshop on the other. Refuse the clean cover-grid storefront and the cozy cream library.

OWN-WORLD: cool paper ground, near-black ink, process blue and signal red as the only inks; square corners, hairline rules, registration marks, edition numbers, tabular numerals. Bricolage Grotesque display over Archivo text; lucide icons; no stock cards or rounded pills.

STORY: the visitor sees a publisher at work, understands the two jobs, opens the catalogue, and can buy or submit within one screen. The book is an edition with a colophon, not an anonymous SKU.

FIRST VIEWPORT: a press-sheet header with the LPTI-ISBN × Unpam Press lockup and edition mark; a large two-column sheet split by a fold/trim line. Left: the ISBN desk, its four-step route and a visible “Ajukan ISBN” action. Right: the live catalogue as a stack of edition sheets with title, author, price, stock and a visible “Belanja Buku” action. The sheet's registration marks and a short colophon strip anchor the bottom.

FORM: candidate 3 of 7 grounded directions; seed:e2ed4a7b81ee212e.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance.
