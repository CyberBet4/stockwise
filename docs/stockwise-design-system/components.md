# StockWise Components

Component specifications extracted from the Inventory section of the StockWise Figma file. Each entry gives the actual Figma values, variants, states, and where it appears. Values marked **observed** were read from screenshots; everything else was read from Figma design context or variables.

Use the existing components before creating anything new. Component names below follow the Figma layer names where useful.

---

## 1. Navigation

### 1.1 Application sidebar

**Figma:** `New Side Bar Navigation (Facility Officer)` — instance `140:7571` (and repeated on every list screen)

| Property | Value |
|---|---|
| Width | **235px** |
| Height | 720px in the 810px frame (visually full height) |
| Background | Dark-green gradient + concentric ring artwork; range approx `#0A4822` → `#0E5730` |
| Logo area | 64px tall, bottom border `rgba(255,255,255,0.1)` |
| Logo mark | 32 × 32px white rounded square, radius 8, with a dark “T” monogram |
| Organization text | `Thesigner Inc` 13px/600 white; role 10px/500 `rgba(255,255,255,0.5)` |
| Logo gap | 8px between mark and text block |
| Horizontal padding | 16px |
| Nav area | Starts at y=64 |
| Footer | 61px tall, “Sign Out” button at 16px inset |
| Section label | 10px/600 `#B9B9B9`, uppercase, 16px left inset, 16px top |
| Nav item | 203 × 36px |
| Nav item spacing | 12px vertical (48px pitch) |
| Nav item padding | 10px × 8px |
| Nav icon | 16px |
| Icon-to-label | 12px |
| Nav label | 13px/500, line-height 20px, `#E9E9E9` |
| Nav radius | 12px |

**States**

| State | Appearance | Evidence |
|---|---|---|
| Default | Transparent; `#E9E9E9` icon + label | Exact |
| Active (Inventory) | Translucent light overlay fill (approx `rgba(255,255,255,0.14)`), 1px `rgba(255,255,255,0.35)` border, radius 12; icon and label stay white-ish | Observed |
| Hover | No hover variant exists in the component set | Not evidenced |
| Disabled | Not defined | Not evidenced |

The base `Btn` component is identical for all items; the active treatment is applied at instance level. There is **no left indicator bar** and **no green highlight**; the active state is a “frosted” lighter panel over the green artwork.

**Sidebar items:** Dashboard, Inventory, Requisition, Transfers, Forecasting, Admin, Report, Profile. Section header `OVERVIEW`. Footer `Sign Out` with logout icon.

### 1.2 Top navigation bar (`Main Header`)

**Figma:** `338:10728` / `338:10430`

| Property | Value |
|---|---|
| Height | **64px** |
| Background | `#FFFFFF` |
| Border bottom | 1px `#EEEFF2` |
| Padding | 16px horizontal |
| Layout | Space-between: location selector left, search + notifications right |

**Left cluster — location selector**

- White container, 1px `#ECECF0` border, radius 12, padding 12 × 8, subtle 1px drop shadow.
- Location icon 18px `#686868`, label `Central Store` 14px/500 `#686868`, gap 12px.
- Organization chip: `#E8F0EB`, radius 6, padding 8px left / 6px right / 4px vertical, gap 4px, text `FCT SMOH` 14px/500 `#166534`, chevron 18px `#166534`.

**Right cluster**

- Search field: 265 × 38px, radius 14, border `#E5E7EB`, padding 17px × 11px, 16px search icon, placeholder 12px/500 `#B9B9B9`, shadow `0 1px 4px rgba(0,0,0,0.03)`.
- Notification control: same secondary-button anatomy, 39px tall, padding 12 × 10, bell icon 18px, label 14px/500 `#686868`.

### 1.3 Breadcrumb (detail pages)

**Figma:** `326:11489`

- Inside a 53px secondary header bar directly under the main header.
- Height 16px content, 24px left inset (matches detail page padding), 18px top.
- Items 12px/500 `#686868`, gap 8px, chevron 12px.
- Current page 12px/600 `#166534`.
- Example: `Inventory › Stock On Hand › Amoxicillin 250mg`.

### 1.4 Page-level tab navigation (`Inventory Tab`)

**Figma:** `170:15012` (tab bar), `170:15004` (Tab variants)

| Property | Value |
|---|---|
| Container | White, 1px `#E5E7EB`, radius 12, padding 4px, gap 4px |
| Height | 42px total (content 34px) |
| Tab (inactive) | Padding 16px × 8px, radius 8px, text 13px/500 `#686868` |
| Tab (hover) | `#F5F5F5`, radius 12px, text `#1E1E1E` |
| Tab (active) | Fill `#1E1E1E`, radius 12px, white text, `drop-shadow(0 1px 1px rgba(0,0,0,0.23))` + inset `0 4px 4px rgba(255,255,255,0.07)` |
| Gap between tabs | 4px |
| Labels | Stock on Hand / Stock Movements / Batches & Expiry / Returned / Archived |

**Inconsistency to preserve/document:** the Stock on Hand screen renders **“Stock on hand”** (lowercase “h”), while other screens and the detail page use **“Stock on Hand”**. The Returned screen labels the tab **“Returns”** while the tab bar component's default label is **“Returned”**. Standardise copy only when the design owner approves.

### 1.5 Segmented tabs (detail page)

**Figma:** `Inventory-Tabs_Bar` `546:14100`; `Tab` `170:15004`

- Three tabs: Overview, History, Batches.
- Same anatomy as page tabs but compact (284 × 43px for three items, 8px vertical padding, 13px text).
- Active: dark `#1E1E1E` pill, radius 12, white text.
- Used inside the stock detail page, directly above the health card.

### 1.6 Return mode tabs

**Figma:** `873:10467`

- Container white, 1px `#E5E7EB`, radius 12, padding 4px, gap 4px, 38px tall.
- Tabs 30px tall, radius 8px (inactive) / 12px (active), 13px/500.
- Active is `#1E1E1E` with white text, same inset highlight as the global tab.
- Labels: “Return Stock” and “Return for Replacement”.

### 1.7 Sticky behaviour

- Modal and drawer **headers and footers are fixed**; only the body scrolls (`overflow-y: auto`).
- The top header is visually fixed inside the content panel.
- List page page-title/tabs are not evidenced as sticky; they sit in normal flow. There is no sticky table header or sticky first column in Figma.

---

## 2. Buttons

### 2.1 Primary button (`Primary`)

**Figma:** `398:4984`; instances `140:8317`, `633:11081`, `409:5604`

Two sizes exist. Both are the **same visual treatment**.

| Property | Default | Compact |
|---|---|---|
| Height | **39px** | **36px** |
| Padding | 16px × 10px | 16px × 10px |
| Radius | **12px** | 12px |
| Background | **`#166534`** | `#166534` |
| Border | **1px `#145C2F`** | 1px `#145C2F` |
| Text | **16px/500 white** | **12px/500 white** |
| Icon | 18px | 14px |
| Gap | 8px | 8px |
| Shadow | `0 1px 1px rgba(0,0,0,0.23)` + inset `0 4px 4px rgba(255,255,255,0.07)` | same |
| Leading icon | Optional (`+`, save, etc.) | Optional |
| Trailing icon | Optional, hidden by default | Optional |

**Where each size appears**
- Default 39px: list page toolbar (“Receive Stock”), confirmation dialogs (“Transfer”, “Restore”).
- Compact 36px: modal/drawer footers (“Save item”, “Return Stock”), detail page header (“Receive Stock”, 36px).

**States**
- Default: as above.
- Hover/pressed/focus: **not defined** in the inspected Figma.
- Disabled: not defined as a standalone variant.
- **Loading:** see 2.6.

Do not use the primary button for every action. On list screens it is reserved for the main create action (`Receive Stock`). Secondary actions use white buttons or icon-only controls.

### 2.2 Secondary button (`Secondary` / `Btn_Secondary`)

**Figma:** `140:7067` (default 39px), `633:11071` (compact 36px)

| Property | Default | Compact |
|---|---|---|
| Height | 39px | 36px |
| Padding | 12px × 10px | 16px × 10px |
| Radius | 12px | 12px |
| Background | **`#FFFFFF`** | `#FFFFFF` |
| Border | **1px `#ECECF0`** | 1px `#ECECF0` (sometimes ring `#E5E7EB`) |
| Text | **16px/500 `#686868`** | **12px/500 `#686868`** |
| Icon | 18px | 14px |
| Shadow | `drop-shadow(0 1px 1px rgba(0,0,0,0.03))` | same |

The secondary button is deliberately **white with a light gray border and gray text**, not a green outline. This is the main distinction from primary: primary = filled dark green + white text; secondary = white + gray border + gray text. Never invert this.

Used for: Filter, Cancel, Adjust Stock, All Activity, and other non-primary actions.

### 2.3 Table row action button (`Secondary Button`)

**Figma:** instance `I140:7091;8:9687`

| Property | Value |
|---|---|
| Height | **27px** |
| Padding | 9px × 6px |
| Radius | 12px |
| Background | `#FFFFFF` |
| Border | 1px `#E8E8E8` |
| Text | 12px/500 **Inter** `#475569` |
| Icon | 15px |
| Gap | 4px |

Used as `View` in tables and `Restore` in Archived. This is smaller and flatter than the standard secondary button. Do not use the 39px secondary button inside table rows.

### 2.4 Destructive button

**Figma:** `170:14405`, `847:17475`

| Property | Value |
|---|---|
| Height | 39px (confirm dialogs) |
| Padding | 12px × 10px |
| Radius | 12px |
| Background | **`#DC2626`** |
| Border | none |
| Text | 16px/500 white |
| Shadow | `drop-shadow(0 1px 1px rgba(0,0,0,0.03))` |

Appears only in destructive confirmation dialogs (“Delete”, “Archive”), always paired with a secondary Cancel of equal width. There is no red outline/ghost destructive button in the inspected screens.

### 2.5 Icon-only buttons

| Variant | Size | Anatomy |
|---|---|---|
| Close (modal/drawer) | 28 × 28px | Transparent background, radius 8, 2px padding, 24px X icon, color `#0F172A` |
| More (`...`) | 36 × 36px | White, 1px `#E5E7EB`/`#ECECF0` border, radius 12, 16px `more-horizontal` icon, centered |
| Quantity ± | 46 × 34px inside stepper | White, radius 12, shadow `0 1px 4px rgba(0,0,0,0.09), 0 0 0 1px #E5E7EB`, 14px minus/plus |
| Back | inline | Arrow-left 16px + “Back” 13px/500 `#686868`, no border |

Icon-only buttons always need an accessible label in implementation.

### 2.6 Loading state

**Figma:** `761:8741` (footer, `State=Loading`)

- The primary button becomes `#99B8A6` with 1px `#79A177` border and **70% opacity**.
- Label changes to a present-participle (“Receiving stock”).
- Leading icon is replaced by a 14px loader/spinner.
- The secondary Cancel remains active.
- Width and height do not change.

### 2.7 Button sizing rules

| Context | Size |
|---|---|
| List page toolbar | 39px default |
| Detail page header | 36px compact |
| Modal footer | 36px compact |
| Drawer footer | 36px compact |
| Confirmation dialog | 39px default |
| Table row | 27px table action |
| Toolbar icon-only | 36px |

Mixing 39px and 36px on the same row is not evidenced; keep one size per region.

---

## 3. Form elements

All form fields share: **white background, 1px `#D0D2D6` border, radius 14, shadow `0 1px 4px rgba(0,0,0,0.03)`**, 46px height, 17px × 13px padding, 13px/500 text. Labels sit above with 6px gap.

### 3.1 Text input (`Text Input`)

**Figma:** `644:12371`, `140:8259`, `644:12804`

| Property | Value |
|---|---|
| Height | **46px** |
| Width | Fills container (e.g. 370px in drawer, 478px in modal) |
| Radius | **14px** |
| Border | 1px `#D0D2D6` |
| Background | `#FFFFFF` |
| Padding | 17px × 13px |
| Icon | 16px leading and/or trailing, gap 8px |
| Text | 13px/500 `#1E1E1E` when filled |
| Placeholder | 13px/500 `#B9B9B9` |
| Shadow | `0 1px 4px rgba(0,0,0,0.03)` |

**Focused state** (example `644:12804`): replace border with double ring `0 0 0 1px #097031, 0 0 0 2px rgba(8,107,46,0.16)`. The ring is green, not blue.

**Read-only / disabled:** background `#F5F5F7`, border `#D0D2D6`, text `#4B4B4B` (e.g. prefilled Source/Item fields in the transfer drawer). The design uses tinted fill rather than reduced opacity.

**Invalid/error:** no error styling exists in the inspected section. Do not invent red borders without a design decision; the only red form-adjacent treatment is the destructive confirm dialog.

### 3.2 Searchable select / dropdown

**Figma:** `Dropdown` (`855:18308`), `Text Input` with chevron

- Same box as a text input: 46px, radius 14, border `#D0D2D6`, 17px × 13px.
- Leading 16px `search-02` icon when searchable; trailing 16px `arrow-down-01` chevron.
- Placeholder “Select reason…”, “Search or enter batch number…”, “e.g. Amoxicillin 250mg”.
- Filled value 13px/500 `#1E1E1E` or `#4B4B4B` depending on context.
- Disabled/read-only variant uses `#F5F5F7` background.
- **No open dropdown panel is shown attached to the input**; separate floating menu frames exist for filters. If implementing, reuse the menu surface (section 9).

### 3.3 Date input

- Same 46px input box with 16px `calendar-04` icon on the right.
- Placeholder is `dd-mm-yyyy` or `dd - mm - yyyy`.
- Filled example `23 Oct 2026` (13px `#1E1E1E`).
- **No calendar popover is designed** in the inspected section. A date picker implementation is a gap.

### 3.4 Textarea

**Figma:** notes field `890:11267`

| Property | Value |
|---|---|
| Height | **142px** (notes) |
| Radius | 14px |
| Border | 1px `#D0D2D6` |
| Padding | 17px × 13px |
| Placeholder | 13px/500 `#B9B9B9` |
| Alignment | Text starts at top-left |

A shorter multi-line field (40px empty notes state) also exists in the Return/Replace drawer.

### 3.5 Number input / quantity stepper (`Quantity Input`)

**Figma:** `645:8643`, states `645:8641` Filled, `645:8640` Empty, `645:8642` Active

| Property | Value |
|---|---|
| Outer | 235px wide (fills drawer width), 42px tall |
| Outer radius | 14px |
| Outer padding | 4px |
| Gap | 4px |
| ± buttons | 46 × 34px, white, radius 12, 14px icon, shadow ring `#E5E7EB` |
| Value field | Fills middle, `#EFEFF3`, radius 10, padding 12/8, value 14px/600 `#4B4B4B` |
| Unit | 13px/500 `#4B4B4B`, 12px chevron, gap 4px |
| Empty state | ± buttons `#F9FAFB`, 50% opacity, 1px `#EEF0F3`; value text 13px `#B9B9B9` “Enter quantity” |
| Active state | Uses white ± buttons and normal value field; exact active ring not exposed |

The stepper is used in Receive, Issue, Adjust, Transfer, and Return forms. In the transfer drawer it expands to the full 370px content width.

### 3.6 Toggle switch

**Figma:** `890:11263` “Return for replacement”

- Track **36 × 20px**, fully rounded, green when on.
- Label 12px/500 `#1E1E1E`, gap 8px, left of the toggle in the inspected instance.
- Vertical padding 4px around the row.
- Off state and disabled state were not present in this section.

### 3.7 Labels, helper text, required/validation

| Element | Style | Evidence |
|---|---|---|
| Form label | **Plus Jakarta Sans 12px/600**, line-height 18px, `#3D4F5B` | Exact |
| Label spacing | 6px above control | Exact |
| Helper text | General Sans 11px/500 `#686868`, 6px below control | Exact (e.g. reorder-level helper) |
| Suffix inside input | 13px/500 `#686868` (“tablets”) right-aligned | Exact |
| Required indicator | Not used — optional fields are labelled “(optional)” instead | Exact |
| Error text | Not present | Not evidenced |
| Success text | Not present | Not evidenced |

Note the label font exception: labels are the only standard form element using Plus Jakarta Sans.

### 3.8 Checkbox, radio, switch lists

- **No checkbox or radio component exists** in the inspected Inventory section.
- Selection lists (Category, Unit, Status, etc.) are rendered as floating menus with rows and check marks, not native checkboxes. A `check` icon appears in the Edit Stock option lists.
- The only binary control is the toggle in 3.6.

---

## 4. Tables

### 4.1 Table container

**Figma:** `140:7068` (Stock on Hand), `153:8428` (Movements), `153:8853` (Batches), `289:9082` (Returned), `1157:10755` (Archived)

| Property | Value |
|---|---|
| Width | 1005px outer (1003px inner content) |
| Radius | **12px** |
| Background | `#FFFFFF` |
| Border | 1px `#E2E8F0` |
| Padding | 1px (so inner content sits inside the border) |
| Shadow | none |
| Overflow | clipped; horizontal scroll not evidenced |

### 4.2 Header row

| Property | Value |
|---|---|
| Height | **45px** |
| Background | **`#FCFCFC`** |
| Bottom border | 1px `#EFEFF3` |
| Cell divider | 1px `#EFEFF3` right border on every cell except the last |
| Alignment | Left-aligned by default; S/n, Expiry, Status, Action are centered in their cells |
| Padding | 16px horizontal, 14px vertical |
| Typography | **14px/500 `#4B4B4B`** |

Header labels are sentence case (`S/n`, `Item`, `SKU`, `Batch`, `Quantity`, `Unit`, `Expiry`, `Location`, `Status`, `Action`).

### 4.3 Body rows

| Property | Value |
|---|---|
| Height | **47px** |
| Background | `#FFFFFF` |
| Bottom border | 1px `#EFEFF3` |
| Cell divider | 1px `#EFEFF3` right border |
| Padding | 16px × 14px |
| Typography | **13px/500 `#686868`** |
| Overflow | Long text truncates with ellipsis; `white-space: nowrap` |
| Numeric alignment | Left for quantity figures; S/n centered |
| Selected state | Not defined |
| Hover state | Not defined |

**Row anatomy (Stock on Hand):** checkbox-free; S/n, Item, SKU, Batch chip, Quantity, Unit, Expiry, Location, Status badge, View button. Alternate screens change columns but keep the same row rhythm.

**Special cells**
- Batch cell uses the Batch ID chip (section 11.1) with 12px left padding instead of 16px.
- Status cell centers the badge.
- Action cell centers the 27px table action button.

### 4.4 Pagination footer

**Figma:** `140:7101`

| Property | Value |
|---|---|
| Height | **57px** |
| Background | `#FFFFFF` |
| Top border | 1px `#EFEFF3` |
| Padding | 16px horizontal, 13px top, 12px bottom |
| Layout | Space-between: “Showing [10] of 100” left, page buttons right |

Left side:
- “Showing” and “of 100” are 16px/500 `#475569`.
- Page-size control: 32px tall, white, 1px `#EFEFF3`, radius 10, padding 9px, value 14px/500 **Inter** `#475569`, 15px chevron.
- Gap 8px.

Right side:
- Buttons 32px tall, radius 10, padding 0 12px, gap 4px.
- Active page: `#166534` fill, white 16px/500 text.
- Inactive: transparent, `#475569` 16px/500.
- Ellipsis is a text button.

The 16px pagination text is larger than table body text; keep this as-is unless the design owner approves a change.

### 4.5 Table states

| State | Status |
|---|---|
| Default | Defined |
| Hover row | **Not defined** |
| Selected row | **Not defined** |
| Focus-visible row | **Not defined** |
| Empty table | **Not defined** — no empty-state illustration/copy in the section |
| Loading table | **Not defined** — only button loading exists |
| Error table | **Not defined** |
| Horizontal overflow | Not evidenced; all tables fit 1003px |
| Vertical scrolling | Tables show 10 rows and paginate instead of scrolling |

When implementing the missing states, follow the border-first, low-decoration language and reuse `#FAFCFA`, `#FFFFFF`, `#686868`, and status tints.

### 4.6 Table variants observed

| Screen | Columns | Notes |
|---|---|---|
| Stock on Hand | S/n, Item, SKU, Batch, Quantity, Unit, Expiry, Location, Status, Action | 10 rows + pagination |
| Stock Movements | Date, Reference, Type, Item, Qty, User, Source, Destination | Type chip, signed quantities (`+480`, `−50`), no status badge |
| Batches & Expiry | Batch Number, SKU, Item, Qty, Expiry | 3 rows, no pagination footer close button; expiry badges |
| Returned | Return ID, Item, Batch Number, Quantity, Reason, Return Status, Replacement Status, Action | Two status columns; `...` action menu |
| Archived | Item, SKU, Category, Batch, Quantity, Unit, Facility, Date archived, Action | Restore action button |
| Detail Active Batches | Batch Number, Quantity, Available, Expiry, Status, Actions | Compact nested table, 12px padding |
| Detail History | date/reference/type/etc. | Uses the same table rhythm inside the detail page |

---

## 5. Status badges

**Figma:** `Badge` component (`335:4801`, variants `625:10506`, `900:10177`, etc.)

### 5.1 Common anatomy

| Property | Value |
|---|---|
| Height | **22px** |
| Padding | **10px horizontal, 3px vertical** |
| Radius | **100px** (full pill) |
| Typography | General Sans **12px/500**, `line-height: normal` |
| Icon | Optional 12px leading icon (near-expiry only), gap 4px |
| Border | none |

### 5.2 Inventory statuses

| Label | Background | Text | Notes |
|---|---|---|---|
| In Stock | `#DCFCE7` | `#008236` | Success |
| Low Stock | `#FEF3C7` | `#A16207` | Warning |
| Out of Stock | `#FEE2E2` | `#B91C1C` | Danger |
| Active | `#DCFCE7` | `#008236` | Edit Stock page |
| Expired | `#FECACA` | `#991B1B` | Batches |
| Expires in 12 days | `#FFEDD5` | `#B45309` | Includes 12px info icon; **600 weight** |
| Expires in 4 days | `#FFEDD5` | `#B45309` | Same component, text override |

### 5.3 Return / replacement statuses

| Label | Background | Text |
|---|---|---|
| Returned | `#DCFCE7` | `#008236` |
| Received | `#DCFCE7` | `#008236` |
| Awaiting Return | `#FEF3C7` | `#92400E` |
| Cancelled | `#FEE2E2` | `#B91C1C` |
| Replacement Expected | `#DBEAFE` | `#1D4ED8` |
| Partially Received | `#FEF3C7` | `#A16207` |
| Not Required | `#F3F4F6` | `#4B5563` |

These are **different business concepts** that share a component. Keep the labels exact; do not merge “Return Status” and “Replacement Status” into one column or one badge family. The Returned table deliberately shows two status columns.

### 5.4 Stock health badge

**Figma:** `Stock_Health_Card` `330:10319`

- Smaller, rectangular badge: padding 8px × 2px, radius 6, 11px/600.
- Safe: `#E8F0EB` background, `#166534` text.
- Monitor: `#FEF3C7` background, `#927000` text.

This is a distinct badge variant from the pill status badge; do not use pill styling here.

### 5.5 Transaction type chips

**Figma:** `156:10861`, `156:10882`, `156:10903`

| Property | Value |
|---|---|
| Height | 17px |
| Radius | **4px** |
| Padding | 8px horizontal (text starts at x=8) |
| Typography | **Plus Jakarta Sans 11px/600**, line-height 16.5px |
| Receipt | observed green tint (`#DCFCE7` / `#008236`) |
| Transfer | `#EFF6FF` / `#1447E6` |
| Adjustment | `#FFF7ED` / `#CA3500` |
| Invoice | observed blue tint (`#EFF6FF` / `#1447E6`) |
| Dispense | `#EFF6FF` / `#1447E6` |

---

## 6. Cards and containers

### 6.1 Standard card

The default card is: white, 1px `#EEEFF2` (detail) or `#E2E4E9` (summary) border, radius **16px**, no shadow, padding 16–20px.

Do not add shadows to cards. Depth is communicated with borders and the `#FAFCFA` page behind them.

### 6.2 Inventory summary card

**Figma:** `Inventory_Summary_Card` `326:11620`

- 989px wide, white, 1px `#E2E4E9`, radius 16.
- Header “Overview” 14px/600 `#686868`, 16px padding top/sides.
- Current stock row: 66px icon tile (`#F5F5F5`, 1px `#E9E9E9`, radius 9) with 27px pill icon; label 12px/500 `#686868`; value 22px/600 `#1E1E1E`.
- Summary blocks row: three equal blocks, 12px gap, each white with 1px `#E9E9E9`, radius 12, padding 12, 16px gap; label 12px/500 `#686868`, value 16px/600 `#1E1E1E` (danger value `#DC2626`), sublabel 12px/500 `#686868`.
- Bottom lifecycle header: `#FFFFFF`, 16px × 12px, chevron 24px + “Inventory Lifecycle Summary” 12px/600 `#686868`.

### 6.3 Metric card row

**Figma:** `332:4375`

- Four equal cards, 16px gap.
- Each: white, 1px `#EEEFF2`, radius 16, padding 16, 6px gap.
- Label 12px/500 `#686868`.
- Value 18px/600: default `#1E1E1E`; positive/high `#166534`; warning/expiry `#B45309`.

### 6.4 Stock health card

**Figma:** `Stock_Health_Card` `330:10319`

- 989px wide, white, 1px `#EEEFF2`, radius 16, padding 20, 12px gap.
- Header: “Stock Level Status” 14px/600 `#1E1E1E`; badge (see 5.4); right meta “Reorder Level: 200 Tablets” 13px/500 `#686868`.
- Progress track 8px, `#EEEFF2`, radius 4; fill green `#166534` (safe) or amber `#CAA818` (monitor).
- Footer 12px: left current stock `#686868`; right status message 600 weight green `#166534` or amber `#927000`.

### 6.5 Active batches widget

**Figma:** `442:7437`

- White, 1px `#EEEFF2`, radius 16, padding 16, 12px gap.
- Title “Active Batches” 14px/600 `#4B4B4B`.
- Nested table: white, 1px `#E9E9E9`, radius 8.
- Nested header: `#FBFBFB`, bottom border `#DEDEDE`, padding 12 × 10, 12px/600 `#686868`.
- Nested rows: 12px padding, bottom border `#EEEFF2`; batch chip 28px; status badges; “View →” link in green.
- Footer link “View All Batches →” 12px/600 `#166534`.

### 6.6 Alert / warning banner

**Figma:** `Alert_Banner` `420:6813`

| Property | Value |
|---|---|
| Height | 74px |
| Background | `#FFFFFF` |
| Border | 1px `#E4C9C9` |
| Radius | 16px |
| Padding | left 20px, right 8px, vertical 12px |
| Gap | 16px |
| Icon | 48px round container `#FCE9E9`, 24px warning icon |
| Title | 12px/600 `#5C1010` |
| Description | 11px/500 `#686868` |
| Action pill | transparent, 1px `#DCDCE5`, radius 24, padding 12/8, text 11px/600 `#DC2626`, 16px chevron |
| Left accent | 2px vertical bar (as vector) — treat as decorative, not a token |

The banner is white with a tinted icon well, not a fully colored block. This is the pattern for all alert variants unless a solid status banner is explicitly designed.

### 6.7 Callout cards inside forms

| Variant | Background | Border | Icon | Title | Meta |
|---|---|---|---|---|---|
| Current stock (success) | `#F0F5F2` | 1px `#B7CFC0` | 34px white tile, radius 12, 14px package icon | 12px/600 `#0C381D` | 11px/500 `#686868` |
| Damaged stock (warning) | `#FFF7ED` | 1px `#F59E0B` | 34px white tile | 12px/600 `#38330C` | 11px/500 `#686868` |
| Info (replacement tracked) | `#F2F2F2` | 1px `#C3C3C3` | 34px `#E3E3E3` tile | 12px/600 `#4B4B4B` | 11px/500 `#686868`, wraps |

All are 58px minimum height, radius 12, padding 12, gap 8. The status callout sits directly under the Batch Number field.

### 6.8 Edit Stock section cards

- Full-width white cards, 1px `#EEEFF2` (observed), radius 16, padding ~20px.
- Section headings 16px/600 `#1E1E1E` with 16–20px bottom spacing.
- Two-column field grid with 24px gap; full-width fields span both columns.
- Field groups 16px apart inside a card; cards 16px apart.
- “Save Changes” is in a sticky footer aligned right (observed), not inside a card.

---

## 7. Modals

### 7.1 Form modal

**Figma:** `Receive stock [Modal]` `140:8236`; full variants `644:12524`, `756:16506`, `790:9236`, `790:11661`

| Property | Value |
|---|---|
| Width | **512px** |
| Height | 472px (short) or 720px (full form) |
| Background | `#FFFFFF` |
| Border | 1px `#D3DCE8` |
| Radius | **16px** |
| Shadow | `0 9px 50px -12px rgba(0,0,0,0.25)` |
| Overflow | clipped; body scrolls for the 720px variant |

**Header**
- 61px tall, background `#FBFBFB`, bottom border `#E2E2E9`, padding 16px.
- Title 16px/500 `#0F172A`.
- Close: 28px hit area, 24px X, radius 8, right aligned.

**Body**
- Padding 16px.
- Field groups stack with **8px** gap; label → control 6px.
- 2-column row uses 8px gap between columns.
- Short modal body 340px tall; full modal body scrolls.

**Footer**
- 69px tall, background `#FBFBFB`, top border `#E2E2E9`, padding 16px, gap 12px.
- Two equal-width buttons, 36px tall: secondary Cancel + primary Save.
- Footer is fixed; body scrolls behind it.

**Field order (Receive Stock):** Name (searchable select), Quantity stepper + Expiry date (two columns), Batch Number (searchable), Source/Supplier, then footer.

### 7.2 Confirmation modal (destructive / warning)

**Figma:** `Delete` `170:14395`, `Archive` `847:17465`, `Confirm Transfer` `855:18230`, `Confirm Restore` `1157:11114`

| Property | Value |
|---|---|
| Width | **384px** |
| Height | ~236–243px |
| Background | `#FFFFFF` |
| Border | none |
| Radius | **16px** |
| Shadow | `0 25px 25px rgba(0,0,0,0.25)` |
| Layout | Centered column |

**Body**
- Padding: top 24px, horizontal 16px, bottom 16px; 12px gap.
- Icon container: **48 × 48px**, radius 14, centered; 24px status icon.
  - Delete/Archive: background `#FFE2E2`, red warning icon.
  - Confirm Transfer: background `#FFF0D1`, amber warning icon.
  - Restore: background `#FFF0D1`, amber restore icon.
- Title: 16px/600 `#0F172A`, centered.
- Description: 13px/500 `#686868`, centered, max width 336px, 8px below title.
- Rich text may bold the item name (`Amoxicillin 250mg` 12px/600 `#1E1E1E` inside 13px copy).

**Footer**
- Top border `#EFEFF3`, padding 16px, gap 12px.
- Two equal buttons, 39px tall:
  - Cancel: white secondary, 16px text.
  - Confirm: primary green (`Transfer`, `Restore`) or red `#DC2626` (`Delete`, `Archive`), 16px white.
- Action label matches the verb; do not use “OK”.

### 7.3 Overlay

No scrim/overlay is defined in the Figma frames. Modal frames are presented on a neutral `#F0F0F0` canvas. When implementing, choose a restrained overlay (e.g. a dark neutral at low opacity) and record it as an implementation decision, not a StockWise token.

---

## 8. Side drawers

### 8.1 Form drawer

**Figma:** `Transfer Stock Drawer (Filled)` `855:18277`, `Return / Replace Stock drawer (Filled)` `890:11234`

| Property | Value |
|---|---|
| Width | **402px** |
| Height | 725px |
| Background | `#FFFFFF` |
| Border | 1px `#D3DCE8` |
| Radius | **16px on left corners only** (`rounded-tl`, `rounded-bl`) |
| Shadow | `0 9px 50px -12px rgba(0,0,0,0.25)` |
| Position | Right-side sheet; flush to the right edge |

**Header**
- 61px tall, `#FBFBFB`, bottom border `#E2E2E9`, padding 16px.
- Title 16px/500 `#0F172A`; close 28px hit area / 24px icon.
- Details drawers use a stacked heading: title 16px/500 `#1E1E1E`, subtitle (e.g. `RET-0045`) 13px/500 `#686868`, 4px gap.

**Body**
- 595px tall, padding 16px, `overflow-y: auto`, `overflow-x: clip`.
- Fields stack with 8px gap; label → control 6px.
- Section groups (e.g. return info) separated by 24px.
- No internal section dividers in the form drawer; spacing alone separates sections.

**Footer**
- 69px tall, `#FBFBFB`, top border `#E2E2E9`, padding 16px, gap 12px.
- Two equal 36px buttons: Cancel (secondary) + action (primary, e.g. “Transfer Stock”, “Return Stock”).
- Footer is fixed; body scrolls.

**Form sequence (Transfer):** Source (read-only tinted), Destination, Item, Batch Number, current-stock callout, Quantity stepper, Reason dropdown, Expected Delivery date, Notes textarea.

**Form sequence (Return/Replace):** Item, Reason, Batch Number, damaged-stock callout, Quantity, Return To, “Return for replacement” toggle, expected replacement date + info callout, Notes.

### 8.2 Details drawer

**Figma:** `Return Details — Completed replacement` `900:20646`, `Partial replacement` `900:20473`, `No replacement` `900:20354`

- Same 402px shell, header, radius, shadow.
- Body padding 16px, **24px gap between sections**.
- Section title 16px/600 `#0D0D0D`; label 12px/500 `#686868`; value 14px/600 `#1E1E1E`; 4px label→value.
- Batch references reuse the 28px Batch ID chip.
- Long content scrolls; the footer (where present) stays fixed.
- No tabs inside the details drawer; sections stack vertically.

### 8.3 Empty drawers

“Empty” in Figma means **unfilled form**, not an empty-state message. The Transfer/Return drawers labelled `(Empty)` show empty inputs and a disabled/subdued summary; there is no illustration or “no data” panel. Do not interpret these as empty-state patterns.

---

## 9. Menus and dropdowns

### 9.1 More/action menu

**Figma:** `More option dropdown (Stock Details)` `397:5064`

| Property | Value |
|---|---|
| Width | **253px** |
| Background | `#FFFFFF` |
| Border | 1px `#D3DCE8` |
| Radius | **12px** |
| Padding | 1px |
| Shadow | `0 4px 12px 4px rgba(0,0,0,0.04)` |
| Header | 39px, `#FBFBFB`, bottom border `#EFEFF3`, label 10px/500 **Inter** `#989898`, 16px horizontal |
| Item height | **39px** |
| Item padding | 16px × 12px |
| Item divider | 1px `#E5E5EB` bottom border |
| Item icon | 15px |
| Icon → label | 6px |
| Item text | 12px/500 **Inter** `#475569` |
| Destructive text | `#DC2626` |
| Group label | 10px/500 `#989898`, 16px horizontal, 8px top |
| Group separator | **4px** solid `#F1F1F4` |

**Menu structure in the file:** header “More Options”; Request Stock, Transfer Stock, Return / Replace, Adjust Stock; groups “Item Management” (Edit, Duplicate Item), “Reports” (Export Item History), and Archive Item / Delete (destructive).

Hover/selected menu item states are **not defined**. If added, use `#F5F5F5` with no border change.

### 9.2 Filter submenu

**Figma:** `Inventory list Filter` `622:9207`, `Status Filter` `625:9293`, `Expiry Filter` `625:10113`, `Location Filter` `625:10210`

- Width **180px**.
- Same surface: white, 1px `#D3DCE8`, radius 12, padding 1px top/sides, shadow `0 4px 12px 4px rgba(0,0,0,0.04)`.
- Items 39px, 16px × 12px, divider `#E5E5EB`, icon 15px, label 12px Inter `#475569`, trailing 15px arrow.
- Status filter replaces the icon/label with full status badges (22px) inside 39px rows.
- No selected/checked state is shown; the menu is a navigation menu to a submenu.

### 9.3 Option lists (Edit Stock)

- Same menu surface and 39px rows.
- Option rows include a 16px check icon for the selected value (e.g. “Store below 25°C”).
- Group headers and destructive items follow 9.1.
- Long lists expand the menu height (up to 396px in the inspected frames).

---

## 10. Timeline / activity

**Figma:** `Activity Timeline Widget` `490:8828`

### 10.1 Container

| Property | Value |
|---|---|
| Width | 989px (fills content) |
| Background | `#FFFFFF` |
| Border | 1px `#EEEFF2` |
| Radius | 16px |
| Padding | 16px |
| Gap | 8px |

**Header:** “Activity Timeline” 14px/600 `#4B4B4B`; “All Activity” filter button 36px, white, 1px ring `#E5E7EB`, radius 12, 12px/500 text, 16px chevron.

### 10.2 Timeline entry

| Property | Value |
|---|---|
| Background | white over `#FAFCFA` tint |
| Border | 1px `#E2E2E9` |
| Radius | 12px |
| Padding | 16px |
| Layout | icon + text block left, chevron + timestamp right |
| Gap | 16px |
| Entry spacing | 8px |
| Icon container | **40 × 40px**, radius 20, centered 16px icon |
| Title | 13px/600 `#1E1E1E` |
| Quantity chip | 28px tall, `#F7F7F7`, 1px `#E2E4E9`, radius 8, padding 10 × 4, 13px/500; green for positive `#166534`, red for negative `#DC2626` |
| Detail | 12px/500 `#686868` (“Received by John Doe”) |
| Timestamp | 12px/500 `#686868`, right aligned |
| Chevron | 16px, right |

### 10.3 Event colors

| Event | Icon container | Quantity |
|---|---|---|
| Stock Received | `#E8F0EB` | `+500` green `#166534` |
| Stock Issued | `#EFF6FF` | `−120` red `#DC2626` |
| Transfer Sent | `#ECFEFF` | `300` green `#166534` |
| Stock Adjusted | `#EFF6FF` | `−5` red `#DC2626` |
| Supplier Return | `#F3E8FF` | `+20` green `#166534` |

Icons: `arrow-down-left-01` (received), `package-sent` (issued), `circle-arrow-up-right` (transfer), `refresh-dot` (adjusted), `undo-03` (supplier return).

### 10.4 Footer and filter

- “Latest 5 Activities” 12px/500 `#686868`.
- “View Full History →” 12px/600 `#166534`.
- Activity filter menu: 180px, 123px tall, three options with 15px icons, 12px Inter labels (Edit, Archive Item, Delete).
- The design shows a flat list, **not** a connected vertical line. The “connector” is the 8px gap between cards. Do not add a drawn line.

---

## 11. Other reusable patterns

### 11.1 Batch ID chip

**Figma:** `Batch ID Chip` (46 instances)

| Property | Value |
|---|---|
| Height | **28px** |
| Padding | 10px × 4px |
| Radius | 8px |
| Background | `#F7F7F7` |
| Border | 1px `#E2E4E9` |
| Typography | 13px/500 `#4B4B4B` |
| Trailing icon | 12px `copy-01` (copy) |
| Gap | 8px |

Used in tables, timeline entries, return details, and batch lists. In the timeline the text is a quantity (`+500 Tablets`, green) but the container is the same chip.

### 11.2 Page meta pills

**Figma:** `326:11498`

- Container: white, 1px `#E8E8E8`, radius **16px**, height 26px.
- Leading block: `#F5F5F5`, right border `#E8E8E8`, 6px × 4px, 14px icon + 12px/500 `#989898` label.
- Value: 12px/500 `#166534` (category).
- Separator dot: 4px `#B9B9B9` (estimated).
- Location: 16px house icon + 12px/500 `#686868`.

### 11.3 Organization / location chip

- Organization chip in header: `#E8F0EB`, radius 6, 14px/500 `#166534`, 18px chevron.
- This is **not** the same as a status badge. Do not use the pill badge for the organization selector.

### 11.4 Search field

- 265 × 38px, radius 14, white, 1px `#E5E7EB`, shadow `0 1px 4px rgba(0,0,0,0.03)`.
- 16px search icon + 12px/500 `#B9B9B9` placeholder, 8px gap, 17px × 11px padding.
- Distinct from the 46px form input; do not use the form input height in the header.

### 11.5 Empty, loading, error, success patterns

| Pattern | Status |
|---|---|
| Button loading | Defined (section 2.6) |
| Form empty/unfilled | Defined (drawers/modals) |
| Table empty | Not defined |
| Table loading skeleton | Not defined |
| Page error | Not defined |
| Toasts/snackbars | Not defined |
| Success banner | Not defined as a separate component; success surfaces exist only as tints/callouts |
| Tooltip | Not defined |

### 11.6 Sticky footer action bar

- Used in Edit Stock: full-width white bar at the bottom of the form, right-aligned primary “Save Changes”.
- Height observed ~64px, 1px top border `#EEEFF2`, 16–24px horizontal padding.
- The drawer/modal footers are the stronger, fully specified pattern; reuse their anatomy (background `#FBFBFB`, top border, 16px padding, right-aligned or equal-width buttons).

---

## 12. Component rules for new screens

1. **One primary action per region.** The green filled button is the create/receive/save action; everything else is secondary or a row action.
2. **Never turn a secondary button green.** Secondary is white with a gray border and gray text.
3. **Inputs are 46px and radius 14; buttons are 12px radius.** Do not collapse these radii into one value.
4. **Cards use borders, not shadows.** Only menus, modals, drawers, and buttons get shadow.
5. **Badges are pills (22px); transaction chips are 4px-radius (17px).** Do not interchange them.
6. **Tables are 45px header + 47px rows + 57px footer.** Keep the 16px cell padding and 1px `#EFEFF3` dividers.
7. **Drawers are 402px and modals are 512px (forms) or 384px (confirmations).** Keep the 61/69px header/footer.
8. **Sidebar is 235px; top header is 64px; page panel is 1037px wide** at the 1280px reference.
9. **Labels use Plus Jakarta Sans 12px/600 `#3D4F5B`.** Everything else defaults to General Sans.
10. **Use status color semantically**, not decoratively. A green badge means a healthy/complete state; amber means attention; red means failed/expired/destructive; blue means informational expectation.
