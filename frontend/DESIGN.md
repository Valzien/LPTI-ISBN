---
name: LPTI-ISBN × Unpam Press
description: A calm, institutional campus service for ISBN registration and the Unpam Press bookshop.
colors:
  paper: "oklch(0.977 0.003 255)"
  sheet: "oklch(1 0 0)"
  ink: "oklch(0.235 0.016 260)"
  press-blue: "oklch(0.51 0.15 255)"
  press-red: "oklch(0.55 0.19 27)"
  press-line: "oklch(0.905 0.006 255)"
  muted-foreground: "oklch(0.485 0.013 260)"
  background: "oklch(0.977 0.003 255)"
  foreground: "oklch(0.235 0.016 260)"
  card: "oklch(1 0 0)"
  primary: "oklch(0.51 0.15 255)"
  primary-foreground: "oklch(0.99 0.002 255)"
  secondary: "oklch(0.955 0.006 255)"
  muted: "oklch(0.962 0.005 255)"
  border: "oklch(0.905 0.006 255)"
  input: "oklch(0.64 0.01 255)"
  ring: "oklch(0.51 0.15 255)"
  destructive: "oklch(0.55 0.19 27)"
typography:
  display:
    fontFamily: "Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "3rem"
    fontWeight: 600
    lineHeight: 1.05
    letterSpacing: "-0.03em"
  headline:
    fontFamily: "Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.75rem"
    fontWeight: 600
    lineHeight: 1.15
    letterSpacing: "-0.02em"
  title:
    fontFamily: "Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: "-0.01em"
  body:
    fontFamily: "Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.55
  code:
    fontFamily: "Geist Mono, ui-monospace, SFMono-Regular, Menlo, monospace"
    fontSize: "0.8125rem"
    fontWeight: 400
    lineHeight: 1.4
rounded:
  sm: "0.21875rem"
  md: "0.3rem"
  lg: "0.375rem"
  xl: "0.525rem"
  full: "9999px"
spacing:
  xs: "0.25rem"
  sm: "0.5rem"
  md: "1rem"
  lg: "1.5rem"
  xl: "2rem"
  section: "3.5rem"
components:
  button-default:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.primary-foreground}"
    rounded: "{rounded.md}"
    height: "2rem"
  button-cta:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.primary-foreground}"
    rounded: "{rounded.md}"
    height: "2.75rem"
    heightDesktop: "3rem"
  card:
    backgroundColor: "{colors.card}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.lg}"
    padding: "1.25rem"
  input:
    backgroundColor: "{colors.card}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.md}"
    height: "2.5rem"
  badge:
    backgroundColor: "{colors.muted}"
    textColor: "{colors.muted-foreground}"
    rounded: "{rounded.md}"
    height: "1.5rem"
---

# Design System: LPTI-ISBN × Unpam Press

> **Status:** Shipping. This replaces the earlier "Lembar Cetak" press-sheet system. Every surface — public storefront, ISBN application flow, applicant dashboard, and admin — now uses the neutral institutional baseline described here. Backend contracts and business rules are unchanged.

## Overview

**Creative North Star: "Layanan kampus yang tenang"**

LPTI-ISBN is a working campus service, not a design showcase. It does two ordinary jobs well: it helps authors file an ISBN application, and it sells books published by Unpam Press. The interface should feel like the official web app of a university press — white surfaces, quiet gray hairlines, near-black text, and a single Unpam blue for anything actionable. Nothing competes with the content.

The layout is plain and legible: one clear heading per page, ordinary sans-serif type, rounded but restrained surfaces, and whitespace that lets the catalog and the application status take the lead. Metadata exists to help someone find a book or track an application, not to decorate the page.

**Key Characteristics:**

- White sheet on a faint cool-gray ground; hairlines only where they separate information.
- One accent: Unpam blue, used for primary actions, links, active state, and focus.
- Archivo for all text and headings; Geist Mono only for codes, order numbers, and ISBNs.
- 6px radius (`--radius: 0.375rem`); cards and panels use soft 8–10px corners.
- Sentence-case labels and buttons in polite Indonesian.
- Real catalog content first — no edition numbers, registration marks, press grids, or oversized display type.
- Status is shown with tinted semantic backgrounds, never saturated solid blocks.

**Anti-reference:** the old proof-sheet aesthetic (square corners with a rule on every side, mono uppercase labels, registration marks, edition lineages), a generic multi-vendor marketplace, or a loud startup landing page.

> **Draf alternatif:** `DESIGN-stitch.md` menyimpan usulan "Academic Index & Press" (token bergaya Material, Hanken Grotesk). Draf itu belum diterapkan; dokumen ini tetap menjadi acuan yang berlaku.

## Colors

A neutral institutional palette. Color carries meaning; it is not decoration.

### Paper & Ink

- **Paper** (`oklch(0.977 0.003 255)`): the page ground and quiet section fills.
- **Sheet** (`oklch(1 0 0)`): cards, panels, sticky headers, and surfaces that sit above paper.
- **Ink** (`oklch(0.235 0.016 260)`): body text, headings, and high-emphasis numbers.
- **Press Line** (`oklch(0.905 0.006 255)`): borders and separators. If a line is not separating two pieces of information, remove it.
- **Muted Ink** (`oklch(0.485 0.013 260)`): secondary copy, metadata, and helper text. Keep it above 4.5:1 on paper.

### Accent & Signal

- **Unpam Blue** (`oklch(0.51 0.15 255)`): the only accent. Primary buttons, links, active navigation, focus rings, and selected states. White text on blue passes AA.
- **Press Red** (`oklch(0.55 0.19 27)`): errors, destructive actions, and out-of-stock warnings only. It is not a brand accent and never marks a normal state.

### Named Rules

**The One-Accent Rule.** Blue is the only chromatic accent. If a surface seems to need a second accent, the hierarchy is wrong.

**The Line-Only-When-Useful Rule.** Hairlines separate related information. They are not a frame around every block, and they never replace spacing.

## Typography

**Text & Heading Font:** Archivo (fallback: `ui-sans-serif`, `system-ui`, `sans-serif`)
**Code / Numeral Font:** Geist Mono (fallback: `ui-monospace`, `SFMono-Regular`, Menlo, monospace)

**Character:** Archivo is a neutral grotesque that stays readable in long Indonesian copy and never looks decorative. Geist Mono is reserved for strings a person might read aloud or type — order numbers, ISBNs, tracking numbers, and zone codes. It is not a label face.

### Hierarchy

- **Display** (Archivo 600, up to 3rem / 1.05, -0.03em): public landing hero only.
- **Headline** (Archivo 600, 1.75rem / 1.15, -0.02em): page titles.
- **Title** (Archivo 600, 1rem / 1.3): card and panel titles.
- **Body** (Archivo 400, 0.875rem / 1.55): default copy. Hero copy may step up to 1rem.
- **Small** (Archivo 400, 0.75rem): helper text, captions, legal smallprint.
- **Code** (Geist Mono 400, 0.8125rem): order numbers, ISBNs, and reference codes only.

### Named Rules

**The Sentence-Case Rule.** Navigation, buttons, labels, and headings use sentence case. All-caps is not used for interface labels.

**The Mono-Is-Data Rule.** Mono is only for data a person copies, reads aloud, or matches against a document. Never use it for headings, breadcrumbs, nav, or section labels.

**The Pretty-Text Rule.** Body paragraphs use `text-wrap: pretty`; headings use `text-wrap: balance`.

## Layout

Public pages use a `max-w-7xl` (80rem) container with 1rem gutters and generous vertical rhythm (3–3.5rem per section). Landing sections are separated by whitespace, not by full-bleed rules. Catalog grids are 2 columns on mobile, 3 at `md`, and 4 at `lg`. Cart, checkout, and order detail use a `1fr + 20–22rem` layout with a sticky summary on desktop.

The applicant dashboard uses a fixed 16rem sidebar above `lg`; admin uses a 17rem sidebar with two plain workspaces (“Layanan ISBN” and “Toko Unpam Press”). Both use a 3.5rem top bar, a plain breadcrumb, and a `max-w-[1400px]` content column. Mobile navigation is a left-side sheet with 44px rows.

## Elevation & Depth

Flat by default. Cards may carry a 1px border and a barely-there shadow (`0 1px 2px` at 4% ink) to separate them from paper. Interactive cards can lift slightly on hover. There are no ambient glows, glass panels, gradients, or decorative shadows.

### Named Rules

**The Spacing-Before-Border Rule.** First try whitespace and type hierarchy. Add a border only when two adjacent surfaces genuinely need separation.

**The One-Motion Rule.** A gentle fade-and-rise (`.rise-in`) may greet the hero; everything else is a colour or border transition. Respect `prefers-reduced-motion`.

## Shapes

Rounded but restrained. The base radius is `--radius: 0.375rem` (6px); `rounded-md` is the default for controls, `rounded-lg` for cards and panels, and `rounded-full` only for avatars and status dots. Book covers keep a 3:4 trim. No square-cornered slabs and no oversized pill buttons.

## Components

### Buttons

- **Shape:** `rounded-md`, 1px transparent border; `cta` is 44px on mobile and 48px on desktop.
- **Primary:** Unpam blue fill, white text, slightly darker on hover.
- **Outline:** 1px input border, white sheet fill; hover fills with muted gray.
- **Ghost:** muted gray on hover only.
- **Destructive:** red tint background with red text; red is not used for ordinary cancel links.
- **Focus:** 2px blue ring with a 2px offset.

### Badges

- **Style:** `rounded-md`, no border, tinted semantic background, 12px medium text, sentence case.
- **Variants:** blue tint for active/approved, amber for attention, indigo for processing, emerald for completed, muted for neutral, red for destructive.
- **Use:** status and metadata only. Badges do not sit over a cover as decoration.

### Cards / Containers

- **Corner style:** `rounded-lg` (8–10px).
- **Background:** white sheet; paper for inset empty states.
- **Border:** 1px press-line, optional 1px shadow.
- **Internal padding:** 1.25rem default, 1rem compact.
- **Header rule:** panels with a title strip use a bottom border, not a tinted header.

### Inputs / Fields

- **Style:** `h-10`, `rounded-md`, white sheet, 1px input stroke, 0.75rem padding.
- **Focus:** blue border plus 2px ring and paper offset.
- **Error:** destructive border and ring; disabled at 50% opacity.
- **Selects:** match input height. Never pre-select a shipping zone on the buyer's behalf.

### Navigation

- **Public header:** sticky white row, 1px bottom rule, lockup + nav + cart + account. Active nav link uses a soft gray pill, not an underline or uppercase label.
- **Lockup:** blue rounded square with an open-book glyph, `LPTI-ISBN` above `Unpam Press`; no utility strip above it.
- **Admin / applicant:** white sidebar, plain workspace heading, `rounded-md` active item with a soft blue tint, plain breadcrumb in the top bar.
- **Footer:** publisher identity, mandatory disclaimer, two plain link columns, and a copyright line.

### Book Cover (signature)

- **Style:** 3:4 trim. When no cover art exists, show a solid field (blue, ink, soft gray, or secondary) with the title, author, and Unpam Press wordmark — never an empty gray box or broken-image icon.
- **Text:** white on blue/ink, ink on light fields.
- **Compact variant:** thumbnails keep only the book glyph so 3.25rem covers stay legible.

### Product Card

- **Style:** white card, `rounded-lg`, 1px border, 3:4 cover, category, 2-line title, author, and a price/stock row.
- **State:** out-of-stock is stated in the footer in red.
- **Hover:** tiny lift plus a slightly stronger border; no sticker overlay.
- **Focus:** 2px blue ring with offset.

### Order Surface

- **Style:** paper page, plain order heading, status badge, progress steps drawn as numbered blue circles on a hairline.
- **Guest token:** the save-link alert pairs plain copy with a compact “Salin tautan pesanan” action; the link is also recoverable from `/lacak`.
- **Payment:** manual transfer details sit in a soft blue-tinted panel; proof upload is a plain bordered field.

## Do's and Don'ts

### Do:

- **Do** lead with real content: book titles, application status, next action.
- **Do** keep body copy at 14px or larger and functional text at 12px or larger.
- **Do** use Archivo for labels and headings; reserve Geist Mono for codes and numbers.
- **Do** use the typographic cover when art is missing; it is the designed state, not a fallback.
- **Do** keep guest checkout, manual transfer, flat zones, and order tracking visible and plain.
- **Do** preserve `formatRupiah`, `formatTanggal`, and the status-label helpers.
- **Do** use sentence case in polite Indonesian (`kamu` / `Anda`, never `lo`/`gua`).
- **Do** keep primary actions at 40px+ and give every icon-only control an accessible name.

### Don't:

- **Don't** reintroduce press grids, registration marks, edition numbers, mono uppercase strips, or square slabs with a border on every side.
- **Don't** use more than one accent colour or turn red into a brand accent.
- **Don't** set navigation, labels, or breadcrumbs in mono or all caps.
- **Don't** make the landing a generic hero + feature-card + logo-wall sequence.
- **Don't** use warm cream, beige, or “bookish” serif clichés.
- **Don't** pre-select shipping zones, hide total costs, or bury the guest-token warning.
- **Don't** add a second decorative motion or ambient shadows.
