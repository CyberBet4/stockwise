# StockWise Component Inventory

A concise index of reusable components found in the Inventory section of Figma (`node-id=140-8235`), their variants, and where they appear. Node IDs are Figma node references and can be opened by appending `?node-id=<id with ->` to the file URL.

**File:** https://www.figma.com/design/3WSpJMPH2qr1nd5AIjEhtD/StockWise-Design

---

## 1. Screens inspected

| # | Figma frame | Node ID | Size | Role |
|---|---|---|---|---|
| 1 | Inventory- [Stock on Hand] | `140:7052` | 1280 × 810 | Primary inventory list |
| 2 | Inventory - [Stock Movements] | `153:8410` | 1280 × 810 | Transaction log |
| 3 | Inventory - [Batches & Expiry] | `153:8853` | 1280 × 810 | Batch/expiry list |
| 4 | Inventory - [Returned] | `289:9082` | 1280 × 810 | Returns + replacement status |
| 5 | Inventory - [Archived] | `1157:10755` | 1280 × 810 | Archived stock list |
| 6 | stock-detail-page (Overview) | `326:10628` | 1272 × 1966 | Item detail, timeline |
| 7 | stock-detail-page (History) | `523:12189` | 1272 × 1435 | Movement history |
| 8 | stock-detail-page (Batches) | `547:14135` | 1272 × 2083 | Batch detail |
| 9 | Edit Stock | `832:14243` | 1280 × 1393 | Edit/configuration form |
| 10 | Receive stock [Modal] | `140:8236` | 512 × 472 | Short receive modal |
| 11 | Receive stock [Modal] (full) | `644:12524` | 512 × 720 | Full receive form |
| 12 | Receive stock [Edit][Modal] | `167:14321` | 512 × 391 | Edit receipt |
| 13 | Transfer Stock Drawer (Empty) | `855:17744` | 402 × 725 | Empty transfer form |
| 14 | Transfer Stock Drawer (Filled) | `855:18277` | 402 × 725 | Filled transfer form |
| 15 | Return / Replace Stock drawer (Empty) | `865:18778` | 402 × 726 | Empty return form |
| 16 | Return / Replace Stock drawer (Filled) | `890:11234` | 402 × 726 | Filled return form |
| 17 | Return / Replace Stock drawer | `873:10459` | 402 × 725 | Alternate return form |
| 18 | Return Details — No replacement | `900:20354` | 402 × 1003 | Details drawer |
| 19 | Return Details — Partial replacement | `900:20473` | 402 × 1602 | Details drawer |
| 20 | Return Details — Completed replacement | `900:20646` | 402 × 1846 | Details drawer |
| 21 | Delete | `170:14395` | 384 × 243 | Destructive confirm |
| 22 | Archive | `847:17465` | 384 × 243 | Destructive confirm |
| 23 | Confirm Restore modal | `1157:11114` | 384 × 236 | Positive confirm |
| 24 | Confirm transfer modal | `855:18230` | 384 × 239 | Confirm action |
| 25 | More option dropdown (Stock Details) | `397:5064` | 253 × 442 | Action menu |
| 26 | Inventory list Filter | `622:9207` | 180 × 123 | Filter submenu |
| 27 | Status Filter | `625:9293` | 180 × 123 | Status filter |
| 28 | Expiry Filter | `625:10113` | 180 × 162 | Expiry filter |
| 29 | Location Filter | `625:10210` | 180 × 181 | Location filter |
| 30 | Activity Filter | `494:10295` | 180 × 123 | Timeline filter |
| 31 | Status dropdowns (Receive/Issue/Adjust/Return) | `790:9236`, `814:12771`, `790:11661`, `794:12075` | 402 × 720 | Form states |
| 32 | Issue stock modals | `790:9236`, `814:12771` | 402 × 720 | Issue forms |
| 33 | Adjust stock modals | `790:11661`, `794:12075` | 402 × 720 | Adjust forms |
| 34 | Existing Batches panels | `647:9854`, `855:18546`, `890:11423` | 368 × 182 | Inline batch lists |
| 35 | Item option lists | `840:17901`, `840:18030`, `840:18191`, `840:18272`, `840:18353`, `840:18434` | up to 925 × 396 | Select option lists |
| 36 | Stock status callout | `884:10198` | 402 × 312 | Current/damaged/reserved variants |
| 37 | Return for replacement callout | `888:10229` | 418 × 298 | Replacement info |
| 38 | Archive Stock Section | `832:14301` | 989 × 144 | Settings danger zone |

---

## 2. Navigation components

| Component | Variants / states | Node | Used in |
|---|---|---|---|
| Sidebar navigation | Default, active (observed) | `140:7571`, base `138:4957` | All list/detail/edit screens |
| Sidebar logo block | — | `138:4944` | All screens |
| Sidebar section label | — | `138:4952` | All screens |
| Sidebar footer / Sign Out | — | `138:4938` | All screens |
| Main header | — | `338:10728`, `338:10430` | All screens |
| Location selector | — | `338:10405` | All screens |
| Organization chip | — | `338:10409` | All screens |
| Header search field | — | `338:10413` | All screens |
| Notification control | — | `338:10414` | All screens |
| Breadcrumb | Two/three-level | `326:11489` | Detail, Edit |
| Page tabs (`Inventory Tab`) | Inactive, Hover, Active | `170:15012`, `170:15004` | All list screens |
| Detail segmented tabs | Inactive, Active | `546:14100`, `170:15004` | Detail pages |
| Return mode tabs | Return Stock, Return for Replacement | `873:10467` | Return/Replace drawer |
| Page meta pills | Category + location | `326:11498` | Detail page |

---

## 3. Buttons

| Component | Variants / sizes | Node | Used in |
|---|---|---|---|
| Primary button | Default 39px, Compact 36px, loading | `398:4984`, `633:11081`, `761:8741` | Toolbars, modals, drawers, confirms, detail header |
| Secondary button | Default 39px, Compact 36px | `140:7067`, `633:11071` | Filter, Cancel, Adjust Stock, All Activity |
| Table action button | View, Restore (27px) | `I140:7091;8:9687` (instance) | All tables |
| Destructive button | Delete, Archive (39px) | `170:14405`, `847:17475` | Confirm dialogs |
| Icon-only close | 28px | `140:8240`, `855:18281` | Modal/drawer headers |
| Icon-only more | 36px | Observed in header actions `409:5604` | Detail header |
| Quantity ± button | 34px | `644:12200`, `644:12183` | Quantity stepper |
| Back control | text + arrow | Observed in `832:14243` | Edit Stock |
| Loading primary | 36px, 70% opacity | `761:8741` | Modal/drawer footers |

---

## 4. Form components

| Component | Variants / states | Node | Used in |
|---|---|---|---|
| Text input | Default, filled, focused | `644:12371`, `644:12804`, `140:8259` | All forms |
| Searchable input | With leading search + trailing chevron | `644:12371`, `644:12435` | Receive, Transfer, Return |
| Read-only input | Tinted `#F5F5F7` | `855:18290`, `890:11246` | Transfer/Return prefilled fields |
| Dropdown / select | Placeholder, filled | `855:18308`, `890:11250` | Reason, category, unit, etc. |
| Date input | Placeholder, filled | `140:8259`, `855:18311` | Expiry, expected delivery/replacement |
| Textarea | Empty, filled | `890:11267` | Notes |
| Quantity stepper | Filled, Empty, Active | `645:8641`, `645:8640`, `645:8642` | All stock forms |
| Toggle | On | Observed in `890:11234` | Return for replacement |
| Form label | — | `140:8249` | All forms |
| Helper text | — | `832:14243` section | Edit Stock |
| Option list row | Selected, unselected | `840:*` | Edit Stock selects |

Checkbox, radio, and native date-picker popovers are **not present**.

---

## 5. Table components

| Component | Variants | Node | Used in |
|---|---|---|---|
| Table container | 10-row list | `140:7068` | All list screens |
| Table header | Column labels | `140:7070` | All list screens |
| Table row | Standard row | `140:7091` | All list screens |
| Batch cell pattern | Batch ID chip | `633:10929` | Stock on Hand, Batches, detail |
| Status cell | In/Low/Out | `140:7092` | Stock on Hand |
| Action cell | View button | `I140:7091;8:9687` (instance) | Stock on Hand, Archived |
| Pagination footer | Page size + pages | `140:7101` | All list screens |
| Nested batch table | Active batches | `448:11407` | Detail page |
| History table | — | `523:12189` | Detail History tab |

Table hover, selected, empty, and loading states are **not defined**.

---

## 6. Badges and chips

| Component | Variants | Node | Used in |
|---|---|---|---|
| Status badge (pill) | In Stock, Low Stock, Out of Stock | `335:4801`, `625:10506` | Inventory table |
| Status badge (pill) | Active | `832:16994` | Edit Stock |
| Expiry badge | Expired | `421:5109`, `638:11115` | Batches |
| Expiry badge | Expires in N days (icon) | `638:11121`, `644:11997` | Batches |
| Return status | Returned, Awaiting Return, Cancelled | `900:10177`, `900:10175`, `900:10179` | Returned table |
| Replacement status | Replacement Expected, Partially Received, Received, Not Required | `900:10183`, `900:10185`, `900:10187`, `900:10181` | Returned table |
| Stock health badge | Safe, Monitor | `330:10319` | Detail |
| Transaction chip | Receipt, Transfer, Adjustment, Invoice, Dispense | `156:10861`, `156:10882`, `156:10903` | Stock Movements |
| Batch ID chip | Copyable chip | `633:10929` | Tables, timeline, details |
| Page meta pill | Category + location | `326:11498` | Detail header |
| Org/location chip | — | `338:10409` | Header |

---

## 7. Cards and containers

| Component | Variants | Node | Used in |
|---|---|---|---|
| Standard card | Detail section | `326:11620` family | Detail/Edit |
| Inventory summary card | — | `326:11620` | Detail Overview |
| Summary block | Available, Reserved, Damaged | `420:6786`, `420:6792`, `420:6797` | Detail Overview |
| Metric card | 4-up row | `332:4375` | Detail Overview |
| Stock health card | Safe, Monitor | `330:10319` | Detail Overview |
| Active batches widget | 3 rows, more than 3 | `442:7437` | Detail Overview |
| Alert banner | Out of stock (warning) | `420:6813` | Detail Overview |
| Success callout | Current stock | `883:11005` | Transfer drawer |
| Warning callout | Damaged stock | `884:10187` | Return drawer |
| Neutral callout | Replacement expected | Observed in `890:11234` | Return drawer |
| Edit section card | Item, Stock Config, Storage | `832:14243` | Edit Stock |
| Danger zone | Archive Stock | `832:14301` | Edit Stock |
| Empty-state container | **Not present** | — | — |

---

## 8. Overlays

| Component | Variants | Node | Used in |
|---|---|---|---|
| Form modal | Short 472, full 720 | `140:8236`, `644:12524` | Receive/Issue/Adjust |
| Form modal | Empty, Filled | `790:9236`, `814:12771` | Issue |
| Form modal | Empty, Filled | `790:11661`, `794:12075` | Adjust |
| Form modal | Edit | `167:14321` | Edit receipt |
| Confirmation modal | Delete, Archive | `170:14395`, `847:17465` | Destructive actions |
| Confirmation modal | Confirm Transfer, Restore | `855:18230`, `1157:11114` | Positive actions |
| Form drawer | Empty, Filled | `855:17744`, `855:18277` | Transfer |
| Form drawer | Empty, Filled | `865:18778`, `890:11234` | Return/Replace |
| Details drawer | No/Partial/Completed replacement | `900:20354`, `900:20473`, `900:20646` | Return details |
| Dropdown menu | More options | `397:5064` | Detail header |
| Filter menu | Root + status/expiry/location | `622:9207`, `625:9293`, `625:10113`, `625:10210` | Inventory list |
| Activity filter | — | `494:10295` | Timeline |
| Option lists | Category, UoM, Supplier, Location, Conditions, Item status | `840:17901`–`840:18434` | Edit Stock |

---

## 9. Timeline

| Component | Variants | Node | Used in |
|---|---|---|---|
| Activity timeline widget | — | `490:8828` | Detail Overview |
| Timeline item | Receipt, Stock Issued, Transfer Sent, Stock Adjusted, Supplier Return | `494:9314`, `496:4549`, `496:4571`, `496:4593`, `496:4615` | Detail Overview |
| Timeline filter | All Activity + event types | `494:10295` | Detail Overview |

---

## 10. Coverage summary

**Well specified:** shell and navigation, page tabs, primary/secondary/destructive buttons, inputs/selects, quantity stepper, toggle, table container/header/rows/footer, status badges, transaction chips, batch chips, standard/summary/metric/health cards, alert banner, form modals, confirmation modals, form/details drawers, action menus, filter menus, option lists, activity timeline.

**Partially specified:** hover and selected states, focus states beyond inputs, loading behaviour beyond the primary button, invalid/error form states, disabled buttons (only a 50% opacity quantity variant exists), date picker, pagination overflow beyond the visible ellipsis, exact overlay treatment.

**Not present in this section:** checkbox, radio, tooltip, toast/snackbar, skeleton loader, empty-state illustration, table empty/error states, responsive breakpoints, motion specs, multi-select chips, stepper validation messages.

If a new screen needs one of these, it should be treated as a design-system extension and documented here first, not invented inline.
