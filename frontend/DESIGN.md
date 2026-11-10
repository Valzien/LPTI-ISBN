---
name: LPTI-ISBN × Unpam Press
description: Lembar Cetak — a publisher's proof sheet for ISBN registration and the campus bookshop.
colors:
  paper: "oklch(0.925 0.006 110)"
  sheet: "oklch(0.975 0.004 100)"
  ink: "oklch(0.205 0.006 180)"
  press-blue: "oklch(0.49 0.22 264)"
  press-red: "oklch(0.51 0.2 29)"
  press-line: "oklch(0.79 0.01 120)"
  muted-foreground: "oklch(0.42 0.012 145)"
  background: "oklch(0.925 0.006 110)"
  foreground: "oklch(0.205 0.006 180)"
  card: "oklch(0.975 0.004 100)"
  primary: "oklch(0.205 0.006 180)"
  primary-foreground: "oklch(0.985 0.004 100)"
  secondary: "oklch(0.885 0.008 110)"
  muted: "oklch(0.9 0.006 110)"
  border: "oklch(0.79 0.01 120)"
  input: "oklch(0.58 0.012 120)"
  ring: "oklch(0.49 0.22 264)"
  destructive: "oklch(0.52 0.2 28)"
typography:
  display:
    fontFamily: "Bricolage Grotesque, Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(2.75rem, 5.1vw, 5rem)"
    fontWeight: 600
    lineHeight: 0.92
    letterSpacing: "-0.04em"
  headline:
    fontFamily: "Bricolage Grotesque, Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "2.25rem"
    fontWeight: 600
    lineHeight: 1.02
    letterSpacing: "-0.03em"
  title:
    fontFamily: "Bricolage Grotesque, Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 600
    lineHeight: 1.15
    letterSpacing: "-0.01em"
  body:
    fontFamily: "Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: "Geist Mono, ui-monospace, SFMono-Regular, Menlo, monospace"
    fontSize: "0.6875rem"
    fontWeight: 400
    lineHeight: 1.4
    letterSpacing: "0.1em"
rounded:
  sm: "0.0625rem"
  md: "0.1rem"
  lg: "0.125rem"
  xl: "0.175rem"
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
    rounded: "{rounded.lg}"
    height: "2rem"
  button-cta:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.primary-foreground}"
    rounded: "{rounded.lg}"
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
    rounded: "{rounded.lg}"
    height: "2.5rem"
  badge:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.primary-foreground}"
    rounded: "0"
    height: "1.5rem"
---

# Design System: LPTI-ISBN × Unpam Press

> **Status:** Shipping. This replaces the incumbent neutral shadcn/ui baseline recorded in the earlier revision of this file. Public store surfaces (`/`, `/toko`, `/toko/[slug]`, `/keranjang`, `/checkout`, `/pesanan/[nomor]`, `/lacak`) follow this system. The admin dashboard and `/ajukan-isbn` still carry the older surface treatment and are the next migration.

## Overview

**Creative North Star: "Lembar Cetak / The Press Sheet"**

The public site is one printed sheet folded into two pillars: the ISBN desk on the left, the bookshop on the right. It should feel like a campus publisher's proof sheet — cool paper, black ink, process blue and signal red, square corners, hairline rules, registration marks, and edition numbers. The book is an edition with a colophon, not an anonymous SKU.

The composition is editorial rather than card-mall: sections are separated by full-bleed rules, grids are whole cells, metadata sits in mono strips, and covers are typographic when art is missing. The interface should read as a working publisher at a desk in Tangerang Selatan, not as a marketplace template.

**Key Characteristics:**

- Cool paper ground and near-black ink; exactly two chromatic inks.
- Square corners, 1px rules, whole-cell grids, registration marks.
- Bricolage Grotesque display over Archivo text; Geist Mono for codes and numerals.
- A visible press-sheet masthead: edition line, lockup, and colophon.
- Functional micro-text never below 11px.
- Primary commerce actions are 44px on mobile and 48px on desktop.
- No stock product-card stickers, no rounded pills, no soft SaaS shadows.

**Anti-reference:** a generic multi-vendor marketplace grid, a cozy cream-and-serif library, or a neutral gray SaaS starter. None of those are the target.

## Colors

A four-ink system on paper. Color is information, not decoration.

### Paper & Ink

- **Paper** (`oklch(0.925 0.006 110)`): page ground, section fills, and the public header/footer.
- **Sheet** (`oklch(0.975 0.004 100)`): cards, inset panels, and catalogue surfaces that need to sit above paper.
- **Ink** (`oklch(0.205 0.006 180)`): body text, headings, primary buttons, and the dark closing band.
- **Press Line** (`oklch(0.79 0.01 120)`): every hairline rule, border, and grid cell.
- **Muted Ink** (`oklch(0.42 0.012 145)`): secondary copy and metadata. Keep it above 4.5:1 on paper.

### Process Inks

- **Process Blue** (`oklch(0.49 0.22 264)`): the ISBN desk field, focus rings, links, and the primary hover state. White text on blue passes AA.
- **Signal Red** (`oklch(0.51 0.2 29)`): the shop-side accent, edition numbers, stock warnings, the active nav underline, and the registration dot. Darkened from the first draft so small red text on paper clears 4.5:1.

### Named Rules

**The Two-Ink Rule.** Blue belongs to the ISBN side; red marks the shop side and states that need attention. If a surface needs a third accent, it is using the wrong surface.

**The Paper-Not-Cream Rule.** The ground is a cool proof-sheet gray, never warm cream, beige, or parchment.

## Typography

**Display / Heading Font:** Bricolage Grotesque (fallback: Archivo, `ui-sans-serif`, `system-ui`, `sans-serif`)
**Body Font:** Archivo (fallback: `ui-sans-serif`, `system-ui`, `sans-serif`)
**Code / Numeral Font:** Geist Mono (fallback: `ui-monospace`, `SFMono-Regular`, Menlo, monospace)

**Character:** Bricolage gives headings a slightly engineered, ink-trap silhouette; Archivo keeps long Indonesian copy plain and readable; Geist Mono makes order numbers, ISBNs, edition numbers, prices, and zone codes feel stamped rather than typed.

### Hierarchy

- **Display** (Bricolage 600, `clamp(2.75rem, 5.1vw, 5rem)` / 0.92, -0.04em): landing hero only.
- **Headline** (Bricolage 600, 2.25rem / 1.02, -0.03em): page and section titles.
- **Title** (Bricolage 600, 1.125rem / 1.15): card and panel titles.
- **Body** (Archivo 400, 0.875rem / 1.55): default copy; hero copy may step up to 1rem.
- **Label** (Geist Mono 400, 0.6875rem / 1.4, 0.08–0.14em uppercase): edition lines, spec keys, stock, order codes, footer meta.
- **Legal smallprint** (Archivo 400, 0.75rem): the disclaimer only. It is still not a home for functional labels.

### Named Rules

**The 11px Floor Rule.** Functional text — links, nav, labels, table cells, metadata rows, edition lines, stock, order codes — never goes below 0.6875rem (11px). Decorative micro-labels are still functional; there is no exemption.

**The Mono-Is-Stamped Rule.** Mono is reserved for codes, numerals, edition lines, and spec keys. It is not a body face and it is never used just to look technical.

**The Pretty-Text Rule.** Body paragraphs use `text-wrap: pretty`; headings use `text-wrap: balance`. Avoid one-word stragglers at the end of a paragraph.

## Layout

The public site uses a `max-w-7xl` (80rem) container with 1rem gutters and full-bleed section rules. Sections breathe at 3.5–4rem vertical padding; inner panels use 1–1.5rem gaps. The landing opens with a two-column folded sheet (`0.94fr / 1.06fr`) and the catalogue stacks as edition rows. Product grids are 2 columns on mobile, 3 at `md`, and 4 at `lg`. Cart, checkout, and order detail use `1fr + 20rem` / `1fr + 22rem` layouts with a sticky summary on desktop.

The `.press-grid` utility draws a 32px proof grid at 5% ink for hero and empty surfaces. Use it as a ground, never as a texture behind body copy.

## Elevation & Depth

Flat by default. Depth is drawn with rules, paper/sheet contrast, and overlapping registration marks — not with rounded cards or ambient shadows. The only resting shadow is the misregistration hover on product cards.

### Shadow Vocabulary

- **Misregister Lift** (`transform: translate(1px, -1px); box-shadow: 0 10px 24px color-mix(in oklab, var(--ink) 12%, transparent)`): product cards on hover only.
- **Registration Entrance** (`press-register`, 700ms `cubic-bezier(0.16, 1, 0.3, 1)`): hero panels settle into register with a 10px rise and -0.35deg rotation. Disabled under `prefers-reduced-motion`.

### Named Rules

**The Rule-Not-Card Rule.** Structure comes from full-width hairlines and whole-cell borders. A card is a sheet, not a floating tile.

**The One-Motion Rule.** One entrance (the hero registering) and one hover (the card misregistering). Everything else is a colour or border transition.

## Shapes

Square by default: `--radius: 0.125rem` (2px), with sm/md/lg derived at 1–2px. Cards, inputs, buttons, alerts, and badges are effectively square. Badges are sharp rectangles with a 1px border. Covers keep a strict 3:4 book trim. No rounded-full pills, no soft blobs, no cut corners.

## Components

### Buttons

- **Shape:** square (2px), 1px transparent border, `cta` is 44px on mobile and 48px on desktop.
- **Primary:** ink fill, paper text; hover shifts to process blue and white.
- **Outline:** 30% ink border; hover fills with ink and flips text to paper.
- **Ghost:** muted fill on hover only.
- **Destructive:** red tint background with red text.
- **Focus:** 2px process-blue ring with a 2px paper offset.

### Badges

- **Style:** sharp rectangle, 1px border, `h-6`, 11px uppercase mono-ish tracking, 0.5rem horizontal padding.
- **Variants:** ink/paper default, bordered secondary, red destructive, outline, ghost, link.
- **Use:** status and metadata only. Do not use badges as decoration over a cover.

### Cards / Containers

- **Corner Style:** 2px square.
- **Background:** sheet, with paper used for inset empty states.
- **Border:** 1px press-line; no rings, no resting shadow.
- **Internal Padding:** 1.25rem default, 1rem compact.
- **Header rule:** panels that need a title strip use a bottom border, not a tinted header.

### Inputs / Fields

- **Style:** `h-10`, square, sheet background, 1px input stroke, 0.75rem padding.
- **Focus:** process-blue border plus 2px ring and paper offset.
- **Error:** destructive border and ring; disabled at 50% opacity.
- **Selects:** match the input height; the native arrow is acceptable. Never pre-select a shipping zone on the buyer's behalf.

### Navigation

- **Header:** sticky, paper ground, 1px bottom rule, utility strip (11px mono) above the 4rem lockup row.
- **Lockup:** registration mark + `LPTI-ISBN` in Bricolage + `Unpam Press` in mono caps, 11px minimum.
- **Desktop nav:** 12px uppercase Archivo links; active state is ink text plus a red rule sitting on the header border.
- **Mobile:** full-height sheet from the right; 44px rows, red active label, cart count visible.
- **Footer:** colophon grid — lockup, disclaimer, Jelajahi, Bantuan, and an edition line.

### Edition Cover (signature)

- **Style:** 3:4 trim with a solid process field (blue, red, ink, or secondary), a top lockup + registration mark, a Bricolage title, the author, and a bottom colophon row with category and ISBN/edition.
- **Text:** white or paper at full opacity; no translucent author lines on red.
- **Compact variant:** thumbnails drop the lockup and metadata, keeping only the registration mark and edition number so 3.25rem thumbnails stay legible.
- **Missing art:** the typographic edition is the designed state, never a broken-image icon or empty gray box.

### Product Card (signature)

- **Style:** edition sheet — square border, 3:4 cover, mono category/edition strip, 2-line Bricolage title, author, ruled footer with price and stock.
- **State:** out-of-stock is stated in the footer in red. No stickers overlay the cover.
- **Hover:** 1px misregister shift and a soft ink shadow; no scale on the whole card.
- **Focus:** 2px blue ring with paper offset.

### Order Surface

- **Style:** paper page, mono order number strip, status badge, six-step progress drawn as numbered squares on a rule.
- **Guest token:** the save-link alert pairs plain copy with a 44px “Salin tautan pesanan” action; the link is also recoverable from `/lacak`.
- **Payment:** manual transfer details sit in a sheet panel with mono account numbers; proof upload is a bordered drop zone, not a floating card.

## Do's and Don'ts

### Do:

- **Do** treat every page as a sheet: full-bleed rules, whole cells, aligned trim.
- **Do** keep functional text at 11px or larger, and body copy at 14px or larger.
- **Do** use mono for edition numbers, ISBNs, order numbers, prices, weights, and zone codes.
- **Do** use the typographic edition cover when art is missing; it is the brand state, not a fallback.
- **Do** keep guest checkout, manual transfer, flat zones, and order tracking visible and plain.
- **Do** preserve `formatRupiah`, `formatTanggal`, and the status-label helpers.
- **Do** keep primary commerce actions at 44px+ and give every icon-only control an accessible name.

### Don't:

- **Don't** reintroduce rounded-lg cards, pill badges, gradients, glass, or ambient shadows.
- **Don't** use promotional stickers over a cover or micro-text under 11px.
- **Don't** use warm cream, beige, or “bookish” serif clichés.
- **Don't** make the landing a generic hero + feature-card + logo-wall sequence.
- **Don't** use translucent white text on process fields; use full white or paper.
- **Don't** pre-select shipping zones, hide total costs, or bury the guest-token warning.
- **Don't** add a third chromatic accent; the system has exactly two inks.
