# StockWise Design System

The visual source of truth for StockWise, extracted from the **Inventory** section of the StockWise Figma file.

This documentation exists so that new StockWise screens can be designed and implemented **without introducing inconsistent colors, typography, spacing, components, or layout patterns**. It is an extraction, not a redesign.

- **Figma:** [StockWise Design — Inventory](https://www.figma.com/design/3WSpJMPH2qr1nd5AIjEhtD/StockWise-Design?node-id=140-8235)
- **File key:** `3WSpJMPH2qr1nd5AIjEhtD`
- **Section node:** `140:8235`
- **Reference viewport:** 1280 × 810 desktop
- **Extraction date:** 2026-12-02

---

## 1. What was inspected

The linked section contains **75 top-level layers**, including more than 40 screens, overlays, and component specimens: five inventory list screens, three stock-detail screens, the Edit Stock page, Receive/Issue/Adjust modals in empty and filled states, Transfer and Return/Replace drawers, three Return Details drawers, four confirmation dialogs, action and filter menus, option lists, batch panels, status callouts, and the activity timeline.

The component rules below are cross-checked across those screens. Where a value was only available visually, it is labelled **observed** or **estimated** in the detailed docs. Where the design is internally inconsistent, the inconsistency is documented rather than silently resolved.

> The project folder was empty when this system was extracted; there was no existing token format or documentation convention to preserve. This folder therefore establishes the project convention: Markdown for guidance plus `design-tokens.json` for machine-readable values. No application source or Figma file was modified.

---

## 2. The StockWise visual language

**Enterprise inventory management, not a marketing site.** The interface is operational, structured, and quiet. It should feel like a tool a facility officer uses for a full shift: familiar, legible, fast, and predictable.

### Core principles

1. **White and light-neutral surfaces.** The content panel is `#FAFCFA`; cards and tables are white. The only large color field is the dark-green sidebar.
2. **Green is the functional brand color.** `#166534` is used for primary actions, active pagination, links, and positive values — not for decoration.
3. **Borders over shadows.** Cards and tables are defined by 1px borders. Shadows are reserved for floating layers (menus, modals, drawers) and a 1px lift on buttons.
4. **Clear hierarchy through type and spacing**, not through color blocks. Page title → section title → body → metadata.
5. **Consistent operational patterns.** Tables, forms, drawers, and confirmation dialogs repeat the same anatomy on every screen.
6. **Status colors are semantic.** Green = healthy/complete, amber = attention, red = failed/expired/destructive, blue = informational expectation, gray = not applicable.
7. **Minimal decoration.** No gradients, glass, neumorphism, illustrations, or ornamental icons inside product surfaces. The sidebar artwork is the single brand expression.
8. **Reusable components first.** New screens are compositions of documented components, not new visual treatments.

### What not to introduce

- New fonts. The system is General Sans (+ Plus Jakarta Sans for form labels).
- New greens or arbitrary hex values.
- Gradients, glassmorphism, neumorphism, colored glows.
- Large or multiple shadows.
- New corner-radius values (use 8 / 10 / 12 / 14 / 16 / 100).
- Decorative illustrations, empty-state art, or background patterns.
- Pill-shaped buttons or fully rounded cards.
- A green active tab (the active tab is dark `#1E1E1E`).

---

## 3. How to use this system when designing a new screen

### Step 1 — Identify the page archetype

| Archetype | Reference | Use when |
|---|---|---|
| **List page** | Stock on Hand (`140:7052`) | A filterable/paginated table is the primary content. |
| **Detail page** | Stock Detail Overview (`326:10628`) | A single record with summary, health, batches, and activity. |
| **Form / settings page** | Edit Stock (`832:14243`) | Multi-section configuration with a fixed save action. |
| **Modal form** | Receive Stock (`140:8236`) | A short, focused create/edit flow (≤ 6 fields). |
| **Drawer form** | Transfer Stock (`855:18277`) | A side-panel create/edit flow that preserves page context. |
| **Confirmation** | Delete (`170:14395`) | A destructive or irreversible action. |

Reuse the archetype's layout before inventing a new one.

### Step 2 — Compose from the inventory

Use `component-inventory.md` to find the existing component and its variants. Use `components.md` for exact dimensions, colors, and states. Do not create a similar component with different values.

### Step 3 — Apply tokens, not raw values

Read `design-tokens.md` or `design-tokens.json`. If a needed value is missing, decide whether it is:
- a genuine gap (document it and add it deliberately), or
- an existing token under a different name (reuse it).

Do not silently approximate.

### Step 4 — Follow the layout

Use `layouts.md`. Match:
- sidebar 235px, header 64px, content panel 1037px
- 16px padding on list pages, 24px on detail/edit
- title → tabs 12px, tabs → table 13px
- 12px card gaps, 16–24px section gaps
- fixed drawer/modal header and footer

### Step 5 — Verify against the reference

Before handing off, compare your screen to the closest reference frame at 1280px wide. Check:
- Are the primary and secondary buttons visually distinct?
- Are inputs 46px / radius 14 and buttons radius 12?
- Is the table 45px header + 47px rows + 57px footer?
- Are status badges 22px pills and transaction chips 17px / radius 4?
- Is the active tab dark, not green?
- Are cards border-only?
- Does the content align to the same 16/24px edge as the reference?

---

## 4. Quick token reference

```css
:root {
  /* Brand */
  --sw-primary-900: #092A16;
  --sw-primary-800: #0C381D;
  --sw-primary-600: #145C2F;
  --sw-primary-500: #166534;
  --sw-primary-100: #B7CFC0;
  --sw-primary-50:  #E8F0EB;

  /* Neutrals */
  --sw-ink-900: #0F172A;
  --sw-ink-800: #1E1E1E;
  --sw-ink-700: #4B4B4B;
  --sw-ink-600: #686868;
  --sw-ink-400: #989898;
  --sw-ink-300: #B9B9B9;

  /* Surfaces */
  --sw-page: #FAFCFA;
  --sw-surface: #FFFFFF;
  --sw-surface-subtle: #FBFBFB;
  --sw-surface-table-head: #FCFCFC;
  --sw-surface-chip: #F7F7F7;
  --sw-surface-disabled: #F5F5F7;

  /* Borders */
  --sw-border: #EEEFF2;
  --sw-border-strong: #D0D2D6;
  --sw-border-table: #E2E8F0;
  --sw-border-divider: #EFEFF3;

  /* Status */
  --sw-success-bg: #DCFCE7;
  --sw-success-text: #008236;
  --sw-warning-bg: #FEF3C7;
  --sw-warning-text: #A16207;
  --sw-danger-bg: #FEE2E2;
  --sw-danger-text: #B91C1C;
  --sw-danger: #DC2626;
  --sw-info-bg: #DBEAFE;
  --sw-info-text: #1D4ED8;
  --sw-neutral-bg: #F3F4F6;
  --sw-neutral-text: #4B5563;

  /* Type */
  --sw-font: "General Sans", system-ui, sans-serif;
  --sw-font-label: "Plus Jakarta Sans", system-ui, sans-serif;

  /* Radii */
  --sw-radius-chip: 4px;
  --sw-radius-sm: 8px;
  --sw-radius-control: 12px;
  --sw-radius-input: 14px;
  --sw-radius-card: 16px;
  --sw-radius-pill: 100px;

  /* Shadows */
  --sw-shadow-button: 0 1px 1px rgba(0,0,0,0.03);
  --sw-shadow-input: 0 1px 4px rgba(0,0,0,0.03);
  --sw-shadow-menu: 0 4px 12px 4px rgba(0,0,0,0.04);
  --sw-shadow-overlay: 0 9px 50px -12px rgba(0,0,0,0.25);
}
```

The complete machine-readable set is in [`design-tokens.json`](./design-tokens.json).

---

## 5. Component cheat sheet

| Element | Must match |
|---|---|
| **Primary button** | `#166534` fill, 1px `#145C2F`, white text, radius 12, 39px (default) or 36px (compact) |
| **Secondary button** | White fill, 1px `#ECECF0`, `#686868` text — never green |
| **Destructive button** | `#DC2626` fill, white text, only in confirm dialogs |
| **Input / select** | 46px, radius 14, 1px `#D0D2D6`, 13px text, `#B9B9B9` placeholder |
| **Form label** | Plus Jakarta Sans 12px/600 `#3D4F5B` |
| **Table** | 1px `#E2E8F0`, radius 12, 45px header `#FCFCFC`, 47px rows, 57px footer, 16px cells |
| **Status badge** | 22px pill, radius 100, 10×3 padding, 12px/500 |
| **Transaction chip** | 17px, radius 4, 11px/600 Plus Jakarta Sans |
| **Card** | White, 1px `#EEEFF2`, radius 16, 16–20px padding, no shadow |
| **Modal** | 512px form / 384px confirm, radius 16, 61px header, 69px footer, 16px padding |
| **Drawer** | 402px, right side, radius 16 on left corners, 61px header, 69px footer |
| **Menu** | White, 1px `#D3DCE8`, radius 12, 39px items, 10px group labels |
| **Timeline** | 989px card, 12-radius entries, 40px icon circles, 8px gaps |

---

## 6. Document map

| File | What it contains |
|---|---|
| [`README.md`](./README.md) | This overview, principles, workflows, quick reference. |
| [`design-tokens.md`](./design-tokens.md) | Full color, typography, spacing, radius, shadow, and dimension reference with confidence labels. |
| [`components.md`](./components.md) | Detailed component anatomy, variants, states, and usage rules. |
| [`layouts.md`](./layouts.md) | Application shell, page templates, alignment, spacing rhythm, overlay positioning, responsive notes. |
| [`component-inventory.md`](./component-inventory.md) | Index of components with Figma node IDs and screen usage. |
| [`design-tokens.json`](./design-tokens.json) | Machine-readable token values. |

---

## 7. Known inconsistencies in the source file

These are real differences in Figma. They are documented, not "fixed" here. Choose one deliberately when implementing, and record the decision.

| Area | Inconsistency |
|---|---|
| **Tab copy** | “Stock on hand” on the Stock on Hand screen vs “Stock on Hand” elsewhere. “Returns” on the Returned screen vs “Returned” in the tab component. |
| **Font families** | General Sans dominates, but form labels and transaction chips use Plus Jakarta Sans; some table actions, menu items, and pagination controls use Inter. |
| **Button sizes** | 39px default vs 36px compact. Primary labels are 16px on default and 12px on compact. |
| **Button padding** | Primary always 16px x-padding; secondary uses 12px in the 39px size and 16px in the 36px size. |
| **Input heights** | 46px form fields, 42px quantity steppers, 38px header search. |
| **Card borders** | `#EEEFF2` for most cards, `#E2E4E9` for the summary card, `#E9E9E9` for nested blocks. |
| **Table outer border** | `#E2E8F0`, one step cooler than the `#EEEFF2` used elsewhere. |
| **Page padding** | 16px on list screens, 24px on detail/edit screens. |
| **Page title size** | 19px on list pages, 28px on detail pages. |
| **Modal widths** | 512px for forms, 384px for confirmations. |
| **Active tab color** | Dark `#1E1E1E`, while the brand action color is green `#166534`. |
| **Sidebar height** | The sidebar instance is 720px tall inside an 810px frame, but visually extends full height in the screenshot. |
| **Date formats** | `dd-mm-yyyy`, `2024-10-15`, and `23 Oct 2026` all appear. |
| **Breadcrumb case** | “Stock On Hand” (title case) in the breadcrumb vs “Stock on Hand” elsewhere. |
| **Pagination type** | 16px page controls vs 13px table text. |

---

## 8. Gaps and implementation decisions

These were not defined in the inspected section and require an explicit decision:

- Modal/drawer overlay color and opacity.
- Table row hover, selected, and focus-visible states.
- Checkbox and radio components.
- Date-picker popover.
- Form validation/error styling.
- Empty, loading, and error states for tables.
- Toasts, tooltips, and skeleton loaders.
- Responsive breakpoints and mobile behaviour.
- Motion durations/easing.
- Z-index scale.

When extending the system, add the decision to these docs and use the existing visual grammar: white surfaces, 1px borders, restrained shadows, green for primary actions, and semantic status tints.

---

## 9. Verification summary

- ✅ All six documentation files exist.
- ✅ `design-tokens.json` is valid JSON.
- ✅ More than 40 Figma frames across five lists, three detail views, Edit Stock, form modals/drawers, confirmations, menus/filters, and supporting patterns were inspected.
- ✅ Exact values were cross-checked across repeated components (buttons, badges, inputs, cards, table rows) on multiple screens.
- ⚠️ Values that could only be observed (sidebar active fill, Receipt/Invoice chip tints, overlay) are labelled as such.
- ⚠️ The component inventory distinguishes what is fully specified, partially specified, and absent.

**The Figma file and application source were not modified.** This folder contains documentation only.
