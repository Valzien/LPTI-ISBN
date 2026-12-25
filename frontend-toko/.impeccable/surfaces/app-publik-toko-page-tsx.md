---
version: 2
slug: "app-publik-toko-page-tsx"
primary_target: "app/(publik)/toko/page.tsx"
related_targets: ["app/(publik)/page.tsx","app/(publik)/toko/[slug]/page.tsx","app/(publik)/keranjang/page.tsx","app/(publik)/checkout/page.tsx","app/(publik)/pesanan/[nomor]/page.tsx","components/store","components/site-header.tsx","components/site-footer.tsx","components/admin","app/(pemohon)"]
---

Scope: all public, applicant, and admin surfaces. Public store flow — `/`, `/toko`, `/toko/[slug]`, `/keranjang`, `/checkout`, `/pesanan/[nomor]`, `/lacak`, `/ajukan-isbn` — plus `/dashboard`, `/pengajuan`, `/notifikasi`, `/profil`, and `/admin/*`.
Mode: Persuade for discovery; Operate for cart, checkout, order tracking, ISBN application, and admin work.
Audience: Unpam students and lecturers buying course/reading books, guest buyers, and authors/lecturers submitting ISBNs. Tone: casual sopan (kamu/Anda), credible campus publisher.
Job: understand the two services at a glance, browse and buy a book, submit an ISBN, check out as a guest, pay by manual transfer, track the order, and manage applications or the shop as admin.
Proof/content: 6 demo products, 4 flat shipping zones, manual transfer + admin verification, 8 order statuses. No official brand assets, no cover art for demo products.
Constraints: presentation-only; do not change API contracts, backend, or business logic. Guest checkout must stay. Covers may be absent; handle them as designed covers, not broken images. Primary actions must be ≥40px on mobile.

Chosen direction: netral institusional — white surfaces, cool-gray hairlines, near-black ink, one Unpam blue accent, 6px radius, Archivo for text and headings, Geist Mono only for codes and numbers. The interface should read as the official web app of a university press, not a proof sheet or marketplace template.

Memorable moment: the catalog itself is the hero — real book titles and prices carry the page while one restrained blue action points to checkout or ISBN submission.

Unresolved: real cover uploads replace typographic covers when available; final catalog copy and publisher contact details are still demo data.

## Direction contract

THESIS: LPTI-ISBN is one calm campus service with two clear paths — ISBN application and the Unpam Press bookshop. Refuse the press-sheet aesthetic, the generic marketplace grid, and the cozy cream library.

OWN-WORLD: white sheet on a faint cool-gray ground; near-black ink; gray hairlines only where they separate information; Unpam blue for every action, link, active state, and focus ring. Archivo text and headings, Geist Mono for data, 6px controls and 8–10px cards.

STORY: the visitor sees real books and two plain paths in the first screen, understands the ISBN flow, opens the catalog, and can buy or apply without decoding decoration.

FIRST VIEWPORT: a single white header with the lockup, plain nav, cart, and account actions. The landing opens on a quiet hero with one heading, one paragraph, and two primary actions, followed immediately by the live catalog and a plain three-step ISBN panel.

FORM: neutral institutional baseline recorded in `DESIGN.md`; status colours are semantic tints, not brand inks.

FINISH: reviewed with the Impeccable detector at 1280×800 and 390×844 across public, applicant, and admin routes; DESIGN.md and PRODUCT.md describe the shipped system.
