# StockWise Layouts

How the StockWise application is assembled at the frame level. All measurements come from the 1280 × 810 Inventory frames in Figma (`node-id=140-8235`).

---

## 1. Application shell

```
┌──────────────────────────────────────────────────────────────────────┐
│  #245737 screen background                                           │
│ ┌───────────────┐  ┌───────────────────────────────────────────────┐ │
│ │  Sidebar      │  │  Content panel  #FAFCFA  radius 16            │ │
│ │  235 × 720    │  │  1037 wide, 8px top / 8px right               │ │
│ │               │  │ ┌───────────────────────────────────────────┐ │ │
│ │  logo 64      │  │ │ Main Header 64  (#FFF, bottom border)     │ │ │
│ │  nav          │  │ ├───────────────────────────────────────────┤ │ │
│ │  ...          │  │ │ Page content padding 16 / 24            │ │ │
│ │  footer 61    │  │ │                                         │ │ │
│ └───────────────┘  │ └───────────────────────────────────────────┘ │ │
│                    └───────────────────────────────────────────────┘ │
└──────────────────────────────────────────────────────────────────────┘
```

| Element | Value |
|---|---|
| Frame background | `#245737` |
| Sidebar | 235px wide, full visual height, dark green artwork |
| Content panel | 1037px wide, 775px tall, `#FAFCFA`, radius 16px |
| Panel offsets | left 235px, top 8px, right 8px |
| Top header | 64px, white, 1px `#EEEFF2` bottom border |
| Content area | begins at y=64 inside the panel |

The content panel sits **flush against the sidebar** (no gutter at x=235) and has an 8px gap at the top and right. The rounded top-left corner overlaps the sidebar artwork slightly; this is intentional in the frame.

### 1.1 Alignment grid

- Sidebar content is inset **16px** from the sidebar edges.
- Content is inset **16px** on list screens and **24px** on detail/edit screens.
- The resulting content width is **1005px** (list) or **989px** (detail) inside the 1037px panel.
- All page sections share the same left edge; nothing is centered independently.
- Header content uses 16px padding, so the location control aligns with page content at 16px on list screens.

---

## 2. Inventory list page template

Screens using this template:

- Inventory — Stock on Hand (`140:7052`)
- Inventory — Stock Movements (`153:8410`)
- Inventory — Batches & Expiry (`153:8853`)
- Inventory — Returned (`289:9082`)
- Inventory — Archived (`1157:10755`)

### 2.1 Vertical structure

| Region | Y offset (from panel top) | Height | Gap after |
|---|---|---|---|
| Top header | 0 | 64 | — |
| Page title block | 80 | 43 | 12 |
| Tab row | 135 | 42 | 13 |
| Table container | 189 (varies ±1) | 574 | — |

- Page title block: title 19px/600 `#0F172A`; subtitle 13px/500 `#475569`; 4px gap.
- Page title starts at 16px from the panel left.
- Tab row is left-aligned. The toolbar (Filter + Receive Stock) is right-aligned on the same row, top-aligned to the tab bar.
- Table spans the full 1005px content width.

### 2.2 Horizontal structure of the page header row

```
[ Page title + description ]                         [ Filter ] [ Receive Stock ]
[ Tab bar ................................................ ]   (toolbar on same line as tabs)
```

- The toolbar is a 285px cluster: Filter 114px + 8px gap + Receive Stock 163px.
- Toolbar buttons are 39px tall; the tab bar is 42px; they are vertically centered against each other.
- Tabs never stretch to fill the row; they hug their labels.

### 2.3 Table region

- Container 1005px wide, 574px tall.
- Inner table area 1003px (1px border/padding).
- Ten visible rows of 47px + 45px header = 515px.
- Pagination footer 57px.
- The table is **not** inside a separate card; the table container itself is the card.
- No vertical scroll: pagination handles volume.

### 2.4 Content below the table

The list screens leave the remainder of the panel empty `#FAFCFA`. Do not fill it with decorative cards. The table is the page.

---

## 3. Stock detail page template

**Figma:** `stock-detail-page (Overview)` `326:10628`; History `523:12189`; Batches `547:14135`

This page is taller than the viewport and scrolls (1966px, 1435px, 2083px). It uses 24px side padding.

### 3.1 Vertical structure

| Region | Y (page top) | Height | Gap |
|---|---|---|---|
| Main header | 0 | 64 | — |
| Breadcrumb bar | 64 | 53 | — |
| Page header (SKU, title, meta) | 133 | 90 | 12 |
| Alert banner (when out of stock) | 235 | 74 | 12 |
| Inventory summary card | 321 | 280 | 12 |
| Tabs + health + metrics + batches | 613 | 561 | — |
| Activity timeline | 1186 | 672 | — |

The content frame begins at y=117, immediately after the 53px breadcrumb bar, and adds its own 16px top inset before the page header. Actual gaps: page header ends at 223; alert starts at 235 (12px); alert ends at 309; summary card starts at 321 (12px); summary ends at 601; detail tabs start at 613 (12px).

### 3.2 Page header

- Breadcrumb bar is a separate 53px white strip with 1px bottom border; breadcrumb text is 12px.
- SKU line 13px/500 `#686868`.
- Title 28px/600 `#1E1E1E` with a 24px edit icon, gap 12px.
- Meta row 26px tall: Category pill, 4px dot, location icon + text.
- Header actions right-aligned: stock status badge (22px), primary `Receive Stock` (135 × 36), secondary `Adjust Stock` (119 × 36), icon-only more (36 × 36). 12px gaps.
- Actions align with the bottom of the header (items-end).

### 3.3 Detail content rhythm

- 24px horizontal padding; 989px content width.
- Major sections separated by 12px (alert → summary) and 12–24px (summary → tabs → widgets).
- Inside the summary card: 16px padding, 8px gap between header, current-stock block, and lifecycle row.
- Quick metrics: 4 equal cards, 16px gap.
- Timeline is a full-width card below the batches widget.

### 3.4 Tabs

- Detail tabs sit at the start of the lower section, not under the page header.
- Three tabs: Overview, History, Batches.
- Active tab is dark `#1E1E1E`, not green.
- Tabs control the lower content (health card, batches, history table).

### 3.5 Sticky behaviour

The main header and breadcrumb bar are visually fixed at the top of the panel in the design. Page content scrolls beneath. The action buttons are in the breadcrumb/header region, so they remain available while scrolling. This is an observed layout intent; prototype scroll behavior is not encoded in the static frames.

---

## 4. Edit Stock page template

**Figma:** `Edit Stock` `832:14243`

- Same shell, header, and breadcrumb bar as the detail page.
- Content padding 24px, content width 989px.
- Page header: back link, title 28px/600 `Edit Stock` + `Active` badge, description 13px.
- Form is a vertical stack of full-width cards:
  1. **Item Information** — 2-column grid (Name / SKU, Category / Unit of Measure), full-width Description textarea.
  2. **Stock Configuration** — Reorder Level and Reorder Quantity, each full-width number field with inline suffix and helper text.
  3. **Storage & Supplier** — 2-column grid (Storage Location / Supplier), full-width Storage Conditions select.
- Cards are separated by 16px; fields inside a card are 16–20px apart.
- A fixed footer bar at the bottom of the panel holds a right-aligned primary `Save Changes`.
- The form is deliberately narrow in content density: two columns maximum, no three-column rows.

The Edit page is the reference for all future settings/configuration screens.

---

## 5. Modal and drawer positioning

### 5.1 Modal

- Centered in the viewport.
- 512px form modal or 384px confirmation modal.
- Header 61px / footer 69px fixed; body scrolls.
- Modals overlay the content panel, not the sidebar, in intent. The Figma frames are standalone and do not encode the overlay.
- Modals never dock to an edge.

### 5.2 Drawer

- Right-side sheet, 402px wide, full height of the viewport (725px in the design frame).
- Flush to the right edge with 16px radius on the left corners only.
- Header 61px and footer 69px fixed; body scrolls.
- Drawers overlay the page and can sit above the table/detail content.
- Drawer content is single-column; two-column field rows are not used inside drawers.

### 5.3 Stacking

No z-index tokens exist. The visual order is: page → menus/popovers → drawer → modal. Keep this order if implementing.

---

## 6. Menus and popovers

- Menus float above content with a 4px blur/12px spread shadow.
- More menu 253px, filter submenu 180px.
- Menus align to the trigger's right edge in the detail header; the filter submenu opens beneath the Filter button and aligned left.
- Menu rows are 39px; group separators are 4px solid bands, not 1px lines.
- Status filter rows contain full badges, so the row height stays 39px with the badge vertically centered.

---

## 7. Spacing and alignment rules across screens

1. **One left edge.** Page title, tabs, table, cards, and section headings all align to 16px (list) or 24px (detail).
2. **Title → tabs = 12px; tabs → table = 13px.** This is consistent across all five list screens.
3. **Table fills the content width.** It is never narrower than the page content or centered.
4. **Toolbar aligns right; tabs align left.** Do not center the toolbar or stretch tabs.
5. **Cards use 12px gaps** in dense groups (metrics, summary blocks) and 16–24px between major sections.
6. **Forms use 6px label spacing and 8px group spacing.** Do not use 16px between a label and its field.
7. **Drawers and modals use 16px padding everywhere.** Header, body, and footer share the same inset.
8. **Buttons in a footer are equal width.** Toolbar buttons hug content.
9. **Headers are 64px; drawer/modal headers are 61px.** These are intentionally different; do not unify them.
10. **Rounded content panel, square sidebar edge.** The panel radius is 16px; the sidebar artwork runs behind it.

---

## 8. Density and hierarchy

- The hierarchy is: page title (19/28) → section/card title (14–16) → body (13) → metadata (11–12).
- There is no oversized hero type. The largest type in the product area is the 28px detail item name.
- White space is generous but not airy: 16px is the default padding; 20–24px is used for detail cards and page gutters.
- Tables are the densest surface: 47px rows with 13px text.
- Forms are the least dense: 46px controls with 6px label spacing and 8px group spacing.

---

## 9. Responsive behaviour

**Not evidenced.** Every inspected frame is a fixed desktop 1280 × 810 (detail frames are 1272 × 1966). There are no tablet or mobile variants in the section.

If responsive behaviour is required:
- Preserve the desktop shell at ≥1280px.
- Collapse the sidebar to an icon rail or off-canvas drawer below ~1100px.
- Keep the form/drawer single-column at all widths.
- Allow the table to scroll horizontally rather than crushing columns below ~900px.
- Treat all breakpoints as new design decisions, not extracted tokens.

---

## 10. Layout anti-patterns

Do not:
- Add a second sidebar, a top mega-menu, or a floating action button.
- Center the page content or introduce a max-width narrower than 989px on desktop.
- Put the primary action in the far-right of the top header instead of the page toolbar/detail header.
- Stack filter chips above the table; filters live in the toolbar/menu.
- Add a shadow to the content panel or cards.
- Use a green active tab; tabs are dark `#1E1E1E`.
- Make drawers full-width or modals full-screen on desktop.
- Add decorative illustrations, gradients, or background patterns inside the content panel.
