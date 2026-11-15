---
name: Academic Index & Press
colors:
  surface: "#faf8ff"
  surface-dim: "#d2d9f4"
  surface-bright: "#faf8ff"
  surface-container-lowest: "#ffffff"
  surface-container-low: "#f2f3ff"
  surface-container: "#eaedff"
  surface-container-high: "#e2e7ff"
  surface-container-highest: "#dae2fd"
  on-surface: "#131b2e"
  on-surface-variant: "#444653"
  inverse-surface: "#283044"
  inverse-on-surface: "#eef0ff"
  outline: "#757684"
  outline-variant: "#c4c5d5"
  surface-tint: "#3755c3"
  primary: "#00288e"
  on-primary: "#ffffff"
  primary-container: "#1e40af"
  on-primary-container: "#a8b8ff"
  inverse-primary: "#b8c4ff"
  secondary: "#515f74"
  on-secondary: "#ffffff"
  secondary-container: "#d5e3fd"
  on-secondary-container: "#57657b"
  tertiary: "#003d28"
  on-tertiary: "#ffffff"
  tertiary-container: "#00563a"
  on-tertiary-container: "#5bcf9e"
  error: "#ba1a1a"
  on-error: "#ffffff"
  error-container: "#ffdad6"
  on-error-container: "#93000a"
  primary-fixed: "#dde1ff"
  primary-fixed-dim: "#b8c4ff"
  on-primary-fixed: "#001453"
  on-primary-fixed-variant: "#173bab"
  secondary-fixed: "#d5e3fd"
  secondary-fixed-dim: "#b9c7e0"
  on-secondary-fixed: "#0d1c2f"
  on-secondary-fixed-variant: "#3a485c"
  tertiary-fixed: "#85f8c4"
  tertiary-fixed-dim: "#68dba9"
  on-tertiary-fixed: "#002114"
  on-tertiary-fixed-variant: "#005137"
  background: "#faf8ff"
  on-background: "#131b2e"
  surface-variant: "#dae2fd"
typography:
  headline-xl:
    fontFamily: Hanken Grotesk
    fontSize: 32px
    fontWeight: "600"
    lineHeight: 40px
    letterSpacing: -0.02em
  headline-xl-mobile:
    fontFamily: Hanken Grotesk
    fontSize: 26px
    fontWeight: "600"
    lineHeight: 34px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Hanken Grotesk
    fontSize: 24px
    fontWeight: "600"
    lineHeight: 32px
    letterSpacing: -0.015em
  headline-md:
    fontFamily: Hanken Grotesk
    fontSize: 20px
    fontWeight: "600"
    lineHeight: 28px
    letterSpacing: -0.01em
  headline-sm:
    fontFamily: Hanken Grotesk
    fontSize: 16px
    fontWeight: "600"
    lineHeight: 24px
    letterSpacing: -0.005em
  body-lg:
    fontFamily: Geist
    fontSize: 16px
    fontWeight: "400"
    lineHeight: 26px
  body-md:
    fontFamily: Geist
    fontSize: 14px
    fontWeight: "400"
    lineHeight: 22px
  body-sm:
    fontFamily: Geist
    fontSize: 13px
    fontWeight: "400"
    lineHeight: 20px
  label-md:
    fontFamily: Geist
    fontSize: 14px
    fontWeight: "500"
    lineHeight: 20px
  label-sm:
    fontFamily: Geist
    fontSize: 12px
    fontWeight: "500"
    lineHeight: 16px
  code-md:
    fontFamily: monospace
    fontSize: 13px
    fontWeight: "500"
    lineHeight: 18px
    letterSpacing: 0.02em
rounded:
  sm: 0.125rem
  DEFAULT: 0.25rem
  md: 0.375rem
  lg: 0.5rem
  xl: 0.75rem
  full: 9999px
spacing:
  gutter: 1rem
  gutter-lg: 1.5rem
  margin: 1rem
  margin-md: 1.5rem
  margin-lg: 2.5rem
  space-xxs: 0.125rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 0.75rem
  space-base: 1rem
  space-lg: 1.5rem
  space-xl: 2rem
  space-2xl: 3rem
---

> **Catatan status.** Dokumen ini adalah draf alternatif ("Academic Index & Press",
> sistem token gaya Material/Stitch dengan Hanken Grotesk). Draf ini **belum
> diterapkan** di kode. Sistem yang dipakai aplikasi ada di [`DESIGN.md`](./DESIGN.md):
> permukaan putih/abu dingin, Archivo, satu aksen biru Unpam, radius 6–10px.
> Simpan berkas ini hanya sebagai rujukan bila arah visual tersebut ingin
> dipertimbangkan nanti.

## Brand & Style

This design system establishes a unified visual and operational architecture for two institutional academic services: institutional ISBN registration/tracking and the university press storefront. The core tone is utilitarian, calm, authoritative, and structurally rigorous. It explicitly rejects commercial noise, promotional urgency, gamified badges, and decorative embellishment in favor of an archival, documentarian precision.

### Personality & Demeanor

- **Institutional & Sober:** Built to reflect rigorous academic governance, peer review workflows, and official documentation standards.
- **Systematic & Archival:** Data, status markers, metadata arrays, and cataloging indices take visual priority over hero banners or emotional marketing visuals.
- **Restrained Utility:** Interactions are predictable, non-animated or subtly transitioned, prioritizing data entry throughput, review clarity, and catalog readability.

### Target Audience & Mental Model

- **Users:** Academic faculty, student authors, book reviewers, library administrators, and academic buyers.
- **Mental Model:** A digitized university registrar or reference desk: clean ledgers, unambiguous form fields, deterministic filing states, and zero-distraction itemization.

## Colors

The palette is engineered around high legibility, strict contrast ratios, and deliberate functional discipline. Backgrounds remain crisp and cool to minimize eye fatigue during extended record review.

### Functional Palette Structure

- **Canvas & Layer Surfaces:**
  - Base canvas: `#FFFFFF`
  - Subtle background fill: `#F8FAFC` (Slate 50)
  - Secondary containers & table headers: `#F1F5F9` (Slate 100)
  - Structural divider & structural borders: `#E2E8F0` (Slate 200)
  - Focused interactive borders: `#CBD5E1` (Slate 300)

- **Typography & Content Hierarchy:**
  - Primary text / Headings: `#0F172A` (Slate 900)
  - Regular body copy: `#334155` (Slate 700)
  - Secondary metadata & field labels: `#64748B` (Slate 500)
  - Inactive / Disabled state: `#94A3B8` (Slate 400)

- **Institutional Primary (`#1E40AF`):**
  - Reserved strictly for primary state actions, authoritative confirmations, active navigation markers, and focus halos.
  - Hover variant: `#1D4ED8`. Active pressed variant: `#1E3A8A`.

- **Semantic Status Signals:**
  - **Success / Approved:** Base text `#059669`, background tint `#D1FAE5`, border `#A7F3D0`. Used for granted ISBNs, verified payments, and active catalog titles.
  - **Warning / Pending / Revision:** Base text `#D97706`, background tint `#FEF3C7`, border `#FDE68A`. Used for documents in queue, required editorial edits, and low stock.
  - **Critical / Error / Out of Stock:** Base text `#DC2626`, background tint `#FEE2E2`, border `#FECACA`. Used for submission rejections, critical validation breaks, and inventory depletion.

## Typography

The typographic hierarchy prioritizes rapid scanning and dense bibliographic data presentation.

### Typographic Rules

- **Font Roles:** Hanken Grotesk provides neutral, sharp clarity for headers, titles, and section dividers without appearing decorative. Geist delivers crisp legibility across high-density data tables, form definitions, and book abstracts.
- **Monospace Enforcement:** System `monospace` (or Geist Mono) is mandated for ISBN-13 strings, transaction tokens, catalog classification numbers (DDC/UDC), batch submission codes, and order tracking numbers.
- **Casing Convention:** Strictly sentence case across all headings, badges, actions, buttons, and navigation elements. All-caps styling is prohibited across both platforms to preserve an understated institutional voice.
- **Tabular Numerals:** All numeric listings, stock quantities, and currency amounts (`Rp`) must utilize tabular layout properties (`font-variant-numeric: tabular-nums`) to maintain column alignments.

## Layout & Spacing

The layout model is anchored to a structured 12-column grid designed for administrative forms, dossier tracking sidebars, and catalog listings.

### Responsive Breakpoints & Grids

- **Mobile (< 640px):** 4-column layout, `margin: 1rem` (16px), `gutter: 1rem` (16px). Form layouts collapse into a single column. Sidebars become top-anchored tab selectors or stacked accordions.
- **Tablet (640px – 1023px):** 8-column layout, `margin: 1.5rem` (24px), `gutter: 1.25rem` (20px). Detail panels support a 2-column or 3-column split.
- **Desktop (>= 1024px):** 12-column fixed-max layout (maximum width constrained to `1280px`), centered, `margin: 2.5rem` (40px), `gutter: 1.5rem` (24px). Accommodates persistent left-hand administrative navigation or catalog filter rails alongside tabular data sheets.

### Density and Padding Logic

Components prioritize vertical compactness over airy white space to minimize scrolling inside administrative queues:

- Table cell padding: `0.625rem 0.875rem`.
- Field padding: `0.5rem 0.75rem`.
- Card container internal padding: `1.25rem` to `1.5rem`.

## Elevation & Depth

This system avoids expressive drop shadows, physical skeuomorphism, colored glow ambiances, and glassmorphic blurs. Elevation is conveyed strictly through high-definition planar boundaries and single-pixel borders.

### Surface Hierarchy

1. **Level 0 (Base Canvas):** `#F8FAFC` for page backgrounds, workspace framing, and sidebar containers.
2. **Level 1 (Working Panels & Cards):** `#FFFFFF` with a crisp 1px solid border `#E2E8F0`. Depth is affirmed by boundary contrast rather than shadow spread.
3. **Level 2 (Popovers, Tooltips, Dropdowns):** `#FFFFFF` with a 1px border in `#CBD5E1` and an exceptionally subtle ambient shadow: `box-shadow: 0 1px 2px 0 rgba(15, 23, 42, 0.05)`.
4. **Level 3 (Modal Dialogs & Review Overlays):** `#FFFFFF` surrounded by an opaque `#0F172A` backdrop mask at `40%` opacity (`rgba(15, 23, 42, 0.4)`), styled with `box-shadow: 0 4px 6px -1px rgba(15, 23, 42, 0.08), 0 2px 4px -2px rgba(15, 23, 42, 0.04)`.

## Shapes

The geometric contouring follows a restrained, disciplined architectural curve. Roundedness level `1` ensures components look constructed and precise, avoiding harsh boxy brutalism while entirely rejecting playful, oversized pill shapes.

### Shape Tokens

- **Interactive Controls (Inputs, Buttons, Checkboxes, Selects):** `rounded-md` (0.25rem to 0.375rem / 4px to 6px).
- **Cards, Modals, and Structural Containers:** `rounded-lg` (0.5rem / 8px).
- **Inline Badges & Indicators:** `rounded` (0.25rem / 4px).
- **Prohibited:** Full-pill radiuses (`rounded-full`) are strictly disallowed for buttons and filter chips. Only standard circular avatars or numerical item-count badges may use circular curvature.

## Components

Components are standardized for high data density, straightforward accessibility, and effortless interoperability across both LPTI-ISBN and Unpam Press Store.

### 1. Buttons

- **Primary Action:** Solid background `#1E40AF`, text `#FFFFFF`, border `transparent`, `border-radius: 0.375rem`. Hover: `#1D4ED8`. Focus: `2px` offset ring `#1E40AF`.
- **Secondary Action:** Background `#FFFFFF`, text `#334155`, border `1px solid #E2E8F0`. Hover: `#F8FAFC`, border `#CBD5E1`.
- **Subtle / Ghost:** Background `transparent`, text `#334155`. Hover: `#F1F5F9`.
- **Destructive Action:** Background `#FFFFFF`, text `#DC2626`, border `1px solid #FECACA`. Hover: `#FEE2E2`.
- **Sizing:** Default height is `38px` (padding `0.5rem 1rem`), compact/table height is `32px` (padding `0.25rem 0.75rem`).
- **Typography:** Sentence case, weight 500, no capital casing.

### 2. Status Chips & Badges

- Non-interactive indicators displaying file or publication status.
- Padding `0.125rem 0.5rem`, `border-radius: 0.25rem`, font `12px`, weight 500.
- **Approved / Published:** Text `#059669`, background `#D1FAE5`, border `1px solid #A7F3D0`.
- **In Review / Pending:** Text `#D97706`, background `#FEF3C7`, border `1px solid #FDE68A`.
- **Revision Required / Rejected:** Text `#DC2626`, background `#FEE2E2`, border `1px solid #FECACA`.
- **Draft / Neutral:** Text `#475569`, background `#F1F5F9`, border `1px solid #E2E8F0`.

### 3. Input Fields & Selects

- Height `38px`, background `#FFFFFF`, border `1px solid #CBD5E1`, text `#0F172A`, placeholder `#94A3B8`.
- Focus state: Border color `#1E40AF` with a `2px` concentric ring at 15% opacity (`rgba(30, 64, 175, 0.15)`).
- Error state: Border `#DC2626`, focus ring `rgba(220, 38, 38, 0.15)`.
- Helper and error text: Always positioned below the field in 12px type.

### 4. Cards

- **Publication Card (Press Store):** Clean `#FFFFFF` container, border `1px solid #E2E8F0`, `border-radius: 0.5rem`. Book covers sit flush within a top container padded with `#F8FAFC`. Minimal metadata list: Author, Category, Monospaced ISBN, and tabular Price.
- **Dossier / Submission Card (LPTI-ISBN):** Structured flat panel containing the tracking step list, manuscript title, submission timestamp, and status badge at top-right.

### 5. Checkboxes & Radio Buttons

- Square size: `16px x 16px`, `border-radius: 0.25rem` for checkboxes; circular `16px x 16px` for radios.
- Unchecked: `#FFFFFF` fill with `1px solid #CBD5E1`.
- Checked: `#1E40AF` fill with white checkmark or center pip. No decorative dropshadows.

### 6. Data Tables & Lists

- Table header: `#F8FAFC`, uppercase-free sentence case labels, 12px, weight 500, text `#64748B`, bottom border `1px solid #E2E8F0`.
- Rows: Background `#FFFFFF`, alternating hover state `#F8FAFC`, dividing line `1px solid #F1F5F9`.
- Column formats: ISBN numbers, SKUs, and dates must explicitly render in monospace typography.

### 7. Iconography

- Strict line icons (16px and 20px) with a uniform 1.5px stroke width (e.g., Lucide).
- Color follows contextual text color: `#64748B` for secondary/navigational metadata, matching status color for functional badges. Decorative solid/filled icons are forbidden.
