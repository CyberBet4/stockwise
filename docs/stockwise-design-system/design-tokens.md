# StockWise Design Tokens

Extracted from the **Inventory** section of the StockWise Figma file (`node-id=140-8235`), cross-checked across Stock on Hand, Stock Movements, Batches & Expiry, Returned, Archived, Stock Detail (Overview / History / Batches), Edit Stock, the Inventory modals, drawers, menus, filters, and confirmation dialogs.

- **Source file:** StockWise Design — `3WSpJMPH2qr1nd5AIjEhtD`
- **Reference frame:** 1280 × 810 (desktop)
- **Token confidence:** `Exact` = read from Figma variables, layer styles, or design-context CSS. `Observed` = measured from the rendered frame/screenshot. `Estimated` = inferred where Figma contains artwork or the value is not exposed.

> Most values below are exact. Anything approximate is labelled. Do not promote an `Estimated` value to a hard token without re-checking Figma.

---

## 1. Color

### 1.1 Brand / primary

| Token | HEX | Usage | Confidence |
|---|---|---|---|
| `primary-900` | `#092A16` | Deepest green, dark text on light green surfaces | Exact (variable) |
| `primary-800` | `#0C381D` | Icon/text on green-tinted callouts | Exact (variable) |
| `primary-600` | `#145C2F` | Primary button border | Exact (variable) |
| `primary-500` | `#166534` | Primary button fill, pagination active, links, selected breadcrumb | Exact (variable) |
| `primary-100` | `#B7CFC0` | Soft green border for stock callouts | Exact (variable) |
| `primary-50` | `#E8F0EB` | Organization chip, selected/safe surfaces, timeline icon background | Exact (variable) |
| `sidebar-base` | `#245737` | Dark green frame behind the sidebar and content panel | Exact (frame fill) |

**Sidebar artwork.** The sidebar is not a flat fill. It uses a dark-green gradient with large concentric ring shapes. Sampled range is approximately `#0A4822` → `#0E5730`. Treat this as **Estimated / artwork**, not a token. Preserve the existing exported sidebar artwork rather than recreating it with a flat color.

### 1.2 Neutral / secondary

| Token | HEX | Usage | Confidence |
|---|---|---|---|
| `secondary-600` | `#1B1B1B` | Near-black text | Exact (variable) |
| `secondary-500` | `#1E1E1E` | Body values, card values, active segmented tab fill | Exact (variable) |
| `secondary-400` | `#4B4B4B` | Table headers, select values, card titles | Exact (variable) |
| `secondary-300` | `#686868` | Table cells, descriptions, secondary button text, timestamps | Exact (variable) |
| `secondary-200` | `#989898` | Menu group labels, page-meta labels | Exact (variable) |
| `secondary-100` | `#B9B9B9` | Placeholders, disabled text, sidebar section labels | Exact (variable) |
| `secondary-50` | `#E9E9E9` | Sidebar nav text and icons | Exact (variable) |

### 1.3 Text

| Token | HEX | Usage | Confidence |
|---|---|---|---|
| `text-primary` | `#0F172A` | Page titles, modal titles | Exact |
| `text-heading` | `#0D0D0D` | Detail drawer section headings | Exact |
| `text-body` | `#1E1E1E` | Card values, detail headings | Exact |
| `text-body-secondary` | `#4B4B4B` | Table header cells, filled select values | Exact |
| `text-secondary` | `#686868` | Table body, helper/description copy, secondary actions | Exact |
| `text-muted` | `#989898` | Group labels, meta labels | Exact |
| `text-placeholder` | `#B9B9B9` | Input and search placeholders | Exact |
| `text-on-brand` | `#FFFFFF` | Primary/destructive button labels | Exact |
| `text-on-sidebar` | `#E9E9E9` | Sidebar navigation labels/icons | Exact |
| `text-on-sidebar-muted` | `rgba(255,255,255,0.5)` | Role label under organization name | Exact |

### 1.4 Surface / background

| Token | HEX | Usage | Confidence |
|---|---|---|---|
| `surface-page` | `#FAFCFA` | Main application content panel | Exact (variable `background-300`) |
| `surface-card` | `#FFFFFF` | Cards, table body, header controls, drawers, modals | Exact |
| `surface-subtle` | `#FBFBFB` | Modal/drawer header + footer, menu header, nested table header | Exact |
| `surface-table-header` | `#FCFCFC` | Main table header row | Exact |
| `surface-table-row` | `#FFFFFF` | Table body rows | Exact |
| `surface-chip` | `#F7F7F7` | Batch ID chip | Exact |
| `surface-hover` | `#F5F5F5` | Tab hover state | Exact |
| `surface-disabled` | `#F5F5F7` | Read-only/disabled select/input | Exact |
| `surface-quantity` | `#EFEFF3` | Quantity stepper value field | Exact |
| `surface-group-divider` | `#F1F1F4` | 4px divider between menu groups | Exact |

There are **no gradients in product UI surfaces**. The only gradient is the sidebar artwork. White cards on `#FAFCFA` are the norm; shadows are minimal.

### 1.5 Borders and dividers

| Token | HEX | Usage | Confidence |
|---|---|---|---|
| `border-300` | `#EEEFF2` | General card border, header bottom border, timeline borders | Exact (variable) |
| `border-500` | `#E5E7EB` | Tab bar container, header search, secondary controls | Exact (variable) |
| `border-600` | `#D0D2D6` | Inputs and selects | Exact (variable) |
| `table-outer` | `#E2E8F0` | Table container outer border | Exact |
| `table-divider` | `#EFEFF3` | Header cell right border, row right borders, row bottom border | Exact |
| `card` | `#E2E4E9` | Summary/detail card border | Exact |
| `card-soft` | `#E9E9E9` | Nested summary block, batch table border | Exact |
| `menu` | `#D3DCE8` | Dropdown menu, modal and drawer outer border | Exact |
| `secondary-button` | `#ECECF0` | Standard secondary button border | Exact |
| `table-action-button` | `#E8E8E8` | Table row action (View/Restore) border | Exact |
| `input` | `#D0D2D6` | Input/select border | Exact |
| `input-focus` | `#097031` + `rgba(8,107,46,0.16)` | Focused input 1px + 2px rings | Exact |
| `header` | `#EEEFF2` | Top header bottom border | Exact |
| `menu-item` | `#E5E5EB` | Divider between menu items | Exact |
| `modal-divider` | `#E2E2E9` | Modal/drawer header and footer border | Exact |

Key principle: **1px borders, not shadows.** The table container is `1px #E2E8F0`, cards are `1px #EEEFF2` or `#E2E4E9`. Shadow is reserved for floating elements (menus, modals, drawers) and subtle 1px button lift.

### 1.6 Status colors

Status colors are applied as **tinted background + darker text**, never as a solid saturated fill, except destructive buttons.

| Semantic | Background | Text | Typical label | Confidence |
|---|---|---|---|---|
| Success | `#DCFCE7` | `#008236` | In Stock, Active, Returned, Received | Exact |
| Success soft surface | `#E8F6ED` | — | Stock health safe tint | Exact (variable) |
| Warning | `#FEF3C7` | `#A16207` | Low Stock, Partially Received | Exact |
| Warning orange | `#FFEDD5` | `#B45309` | Expires in N days (with info icon) | Exact |
| Warning amber | `#FEF3C7` | `#92400E` | Awaiting Return | Exact |
| Warning muted | `#FEF3C7` | `#927000` | Monitor (stock health badge) | Exact |
| Danger | `#FEE2E2` | `#B91C1C` | Out of Stock, Cancelled | Exact |
| Danger expired | `#FECACA` | `#991B1B` | Expired | Exact |
| Danger strong | `#DC2626` | `#FFFFFF` | Destructive button fill | Exact (variable) |
| Info | `#DBEAFE` | `#1D4ED8` | Replacement Expected | Exact |
| Neutral | `#F3F4F6` | `#4B5563` | Not Required | Exact |
| Purple soft | `#F3E8FF` | — | Supplier Return timeline icon | Exact |

Additional callout surfaces:

| Token | HEX | Usage | Confidence |
|---|---|---|---|
| `danger-soft-icon` | `#FFE2E2` | 48px icon container in confirm modals | Exact |
| `danger-soft-banner` | `#FCE9E9` | 48px alert-banner icon container | Exact |
| `warning-soft-icon` | `#FFF0D1` | Restore confirmation icon container | Exact |
| `success-callout-bg` | `#F0F5F2` | Green stock callout (current stock) | Exact |
| `success-callout-border` | `#B7CFC0` | Green stock callout border | Exact |
| `warning-callout-bg` | `#FFF7ED` | Damaged-stock callout | Exact |
| `warning-callout-border` | `#F59E0B` | Damaged-stock callout border | Exact |
| `neutral-callout-bg` | `#F2F2F2` | Replacement info callout | Exact |
| `neutral-callout-border` | `#C3C3C3` | Replacement info callout border | Exact |

### 1.7 Transaction type chip colors

| Type | Background | Text | Confidence |
|---|---|---|---|
| Receipt | `#DCFCE7` (observed, matches success tint) | `#008236` (observed) | Observed |
| Transfer | `#EFF6FF` | `#1447E6` | Exact |
| Adjustment | `#FFF7ED` | `#CA3500` | Exact |
| Invoice | `#EFF6FF` (observed) | `#1447E6` (observed) | Observed |
| Dispense | `#EFF6FF` | `#1447E6` | Exact |

Receipt and Invoice chip colors could not be read directly because those cells are nested component instances. They visually match the success and info tints. Verify before shipping if exactness matters.

---

## 2. Typography

### 2.1 Families

| Role | Family | Confidence |
|---|---|---|
| Primary UI family | **General Sans** | Exact |
| Form labels (12px) and transaction chips (11px) | **Plus Jakarta Sans** | Exact |
| Some table actions, menu items, pagination size control | **Inter** | Exact |

The Plus Jakarta and Inter usage is a **real inconsistency in the file**, not a stylistic system. For new screens:
- Use General Sans as the default.
- Use Plus Jakarta Sans 12px / 600 only where matching the existing form-label look is required.
- Do not introduce Inter for new components unless replicating a specific legacy table action/menu.

### 2.2 Weights

Only two weights are used: **Medium (500)** and **Semibold (600)**. No regular 400, no bold 700.

Letter spacing is `0` for all named text styles.

### 2.3 Type scale

| Role | Size | Weight | Line height | Family | Example |
|---|---|---|---|---|---|
| Detail page title | 28px | 600 | normal (~34) | General Sans | “Amoxicillin 250mg Tablet” |
| Current stock stat | 22px | 600 | normal | General Sans | “1,240 Tablets” |
| Page title | 19px | 600 | 1.2 | General Sans | “Inventory” |
| Metric value | 18px | 600 | normal | General Sans | “320 Tablets”, “High” |
| Section / card title | 16px | 600 | normal | General Sans | “Item Information”, “Activity Timeline” |
| Modal/drawer title | 16px | 500 | 1.2 | General Sans | “Receive Stock” |
| Button (default size) | 16px | 500 | 1.2 or normal | General Sans | “Receive Stock”, “Filter” |
| Table header | 14px | 500 | 1.2 | General Sans | “Item”, “Status” |
| Body / table cell / tab | 13px | 500 | 1.2 | General Sans | “Amoxicillin 250mg” |
| Body strong | 13px | 600 | normal | General Sans | Timeline titles |
| Page subtitle | 13px | 500 | 1.2 | General Sans | “Monitor stock levels…” |
| Form label | 12px | 600 | 18px | Plus Jakarta Sans | “Batch Number” |
| Small text | 12px | 500 | normal | General Sans | Menu items, metadata, badge text |
| Caption / helper | 11px | 500/600 | 1.2 | General Sans | “Expires: 24 Dec 2026” |
| Sidebar section label | 10px | 600 | 1.2 | General Sans | “OVERVIEW” (uppercase) |
| Transaction chip | 11px | 600 | 16.5px | Plus Jakarta Sans | “Transfer” |

Notes:
- Badges use `line-height: normal`, not 1.2.
- Sidebar nav labels are 13px / 500 with a **20px** line height.
- Organization name is 13px / 600, role line is 10px / 500 at 50% white.
- Page meta pills and breadcrumb labels are 12px / 500.
- Buttons come in two typographic sizes: **default 16px** (39px tall) and **compact 12px** (36px tall). See `components.md`.

---

## 3. Spacing scale

Recurring values across the section:

| Step | Value | Common usage |
|---|---|---|
| 2xs | 2px | Card internal micro-gap, badge line offset |
| xs | 4px | Tab bar padding, chip icon gap, quantity stepper gap |
| sm | 6px | Form label → control gap |
| sm+ | 8px | Field groups, icon-to-text in buttons, header control group, card stacks |
| md | 12px | Button groups, toolbar gaps, card grids, page title → tabs |
| lg | 16px | Page padding, card padding, modal/drawer padding, table cell x-padding |
| xl | 20px | Detail section cards, alert banner left padding |
| 2xl | 24px | Detail page horizontal padding, drawer section gap, nav icon-to-label |
| 3xl | 32px | Timeline right-side vertical gap, icon container radius math |

The system is 4px-based. 6px and 10px occur only in specific text/label alignment (form label line-height, nav item padding).

---

## 4. Radii

| Token | Value | Applied to |
|---|---|---|
| `radius-4` | 4px | Transaction-type chips |
| `radius-6` | 6px | Organization chip in header |
| `radius-8` | 8px | Batch ID chips, inactive tabs, close button, menu item icon container |
| `radius-10` | 10px | Pagination buttons, quantity stepper inner value field |
| `radius-12` | 12px | Buttons, tab bar, menus, table container, callouts, quantity stepper outer |
| `radius-14` | 14px | All inputs/selects/search, modal icon container |
| `radius-16` | 16px | Cards, modals, drawers, content panel, page meta pill |
| `radius-20` | 20px | Circular timeline icon container (40px box) |
| `radius-100` | 100px | Status badges (full pill) |

Do **not** round every surface to 12px. The input (`14`), card/modal (`16`), and badge (`100`) tiers are visually distinct and consistent across screens.

---

## 5. Shadows and effects

| Element | Value | Notes |
|---|---|---|
| Secondary button | `drop-shadow(0 1px 1px rgba(0,0,0,0.03))` | Very subtle lift |
| Primary button | `drop-shadow(0 1px 1px rgba(0,0,0,0.23))` + `inset 0 4px 4px rgba(255,255,255,0.07)` | The inset creates a soft top highlight |
| Input | `0 1px 4px rgba(0,0,0,0.03)` | Plus 1px border |
| Focused input | `0 0 0 1px #097031, 0 0 0 2px rgba(8,107,46,0.16)` | Double ring |
| Menu | `0 4px 12px 4px rgba(0,0,0,0.04)` | Floating dropdown |
| Modal / drawer | `0 9px 50px -12px rgba(0,0,0,0.25)` | Large soft ambient shadow |
| Confirm modal | `0 25px 25px rgba(0,0,0,0.25)` | Heavier, compact dialog |
| Quantity ± buttons | `0 1px 4px rgba(0,0,0,0.09), 0 0 0 1px #E5E7EB` | White buttons on tinted track |
| Table container | none | Border only |
| Cards | none | Border only |

**No glassmorphism, neumorphism, colored glows, or large elevation on static cards.**

---

## 6. Layout dimensions

### 6.1 App shell

| Token | Value |
|---|---|
| Reference frame | 1280 × 810 |
| Sidebar width | 235px |
| Content panel width | 1037px |
| Content panel top/right offset | 8px |
| Content panel radius | 16px |
| Top header height | 64px |
| Sidebar logo area | 64px |
| Sidebar footer | 61px |

### 6.2 Content

| Context | Padding X | Content width |
|---|---|---|
| Inventory list screens | 16px | 1005px |
| Stock detail / Edit Stock | 24px | 989px |

Vertical structure on list screens:
- Header 64px
- 16px gap
- Page title block (43px)
- 12px gap
- Tab row (42px)
- 13px gap
- Table container (574px)

### 6.3 Table

| Item | Value |
|---|---|
| Container | 1005px outer, 1px border, radius 12 |
| Header row | 45px |
| Body row | 47px |
| Footer | 57px |
| Cell padding | 16px × 14px |
| Visible rows | 10 |
| Vertical dividers | 1px `#EFEFF3` |
| Horizontal dividers | 1px `#EFEFF3` |

### 6.4 Buttons

| Variant | Height | Padding | Text | Icon |
|---|---|---|---|---|
| Default primary/secondary | 39px | 16px × 10px (secondary may use 12px x-padding) | 16px | 18px |
| Compact primary/secondary (modals, drawers, detail header) | 36px | 16px × 10px | 12px | 14px |
| Table row action | 27px | 9px × 6px | 12px | 15px |
| Icon-only close | 28px | 2px | — | 24px |
| Icon-only more | 36px | — | — | 16px |

### 6.5 Forms

| Item | Value |
|---|---|
| Input height | 46px |
| Input radius | 14px |
| Input padding | 17px × 13px |
| Select height | 46px |
| Search height | 38px |
| Search width | 265px |
| Quantity stepper | 235px × 42px (fills width in drawer) |
| Textarea | 46px minimum; notes variant 142px |
| Toggle | 36px × 20px |
| Label → control | 6px |
| Field group gap | 8px |

### 6.6 Modals and drawers

| Item | Value |
|---|---|
| Form modal | 512px wide; 472px or 720px tall |
| Confirmation modal | 384px wide; ~243px tall |
| Modal header/footer | 61px / 69px |
| Drawer | 402px wide × 725px |
| Drawer header/footer | 61px / 69px |
| Drawer body | 16px padding; scrolls independently |
| Drawer radius | 16px, left corners only |

### 6.7 Menus

| Item | Value |
|---|---|
| More/action menu | 253px |
| Filter submenu | 180px |
| Menu item height | 39px |
| Menu padding | 16px × 12px |
| Menu header | 39px, 10px Inter label |

---

## 7. Iconography

- **Library:** Lucide (icon names appear in layer names: `search-01`, `arrow-down-01`, `package-sent`, `refresh-dot`, `undo-03`, `more-horizontal`, `calendar-04`, `chevron-right`, `location-01`, `notification-01`, `house-04`, `plus-sign`, `minus-sign`).
- **Stroke style:** outline, consistent with Lucide default (~1.5–2px at 24px).
- **Sizes actually used:** 12, 14, 15, 16, 18, 24px.
  - 16px: sidebar nav, input leading/trailing icons, most inline icons.
  - 18px: default-size buttons, header controls.
  - 14px: compact buttons, quantity ± icons, menu actions.
  - 12px: chips, badge icons, breadcrumb chevrons.
  - 24px: modal close icon, modal icon container, detail title edit icon.
  - 15px: table row action icons, menu item icons.
- **Color:** inherits the adjacent text color in most cases. Sidebar icons are `#E9E9E9`. Status icons take the badge text color.
- Do not mix filled and outline icons. The design is outline-only.

---

## 8. Motion

No motion tokens were present in the inspected section. Node metadata did not mark animated layers. Do not invent durations/easing; if motion is added, keep it minimal and functional.

---

## 9. Not defined in Figma

The following are **not** evidenced and should not be invented as tokens:
- Overlay/scrim colour for modals and drawers (frames sit on a neutral `#F0F0F0` presentation background).
- Table row hover, selected, and focus states.
- Checkbox and radio components.
- Date-picker calendar popover.
- Toasts/snackbars, tooltips, skeleton loaders.
- Responsive breakpoints or mobile layouts.
- Focus-visible outlines for keyboard navigation (inputs have a focus ring; other controls do not show one).

Document these as decisions when implementing, and keep them visually restrained and consistent with the existing border-first language.
