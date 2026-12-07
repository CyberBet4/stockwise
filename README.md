# StockWise — Admin: User Management & Master Data

A browser-renderable React + TypeScript prototype of the StockWise User Management and Master Data Management modules, built to the existing StockWise design system.

## Run locally

```bash
npm install
npm run dev
```

Open the printed local URL (default `http://localhost:5173`).

```bash
npm run build
```

## What is included

### Admin navigation
The sidebar adds an **Admin** section with five destinations:

1. **Master Data Management** (fully designed)
2. **User Management** (fully designed)
3. Warehouse & Quality Management (placeholder)
4. Inventory Intelligence & Action Management (placeholder)
5. Integration & Offline Sync Management (placeholder)

### Master Data Management sections
- **Item Catalogue** — healthcare item records with SKU, category, unit of measurement, item type and status. Search by name/code, unified Status/Category/Item Type/Unit filter, summary cards, pagination and a unified Add/Edit/View/Deactivate/Activate modal set.
- **Categories & Classifications** — parent categories and subcategories with unique codes, item and subcategory counts, Status/Parent Category filters, and a deactivation guard that blocks categories with linked items until they are reassigned.
- **Units of Measurement** — base and packaging units with classification and a separate conversion rule model. Configure Conversion shows a live preview and blocks circular, reverse and self-referencing rules; each unit has one outgoing rule.
- **Organisation & Facilities** — organisations own facilities. Facility records group Facility, Location, Contact and Additional information, support parent-child facilities with cycle prevention, and expose Organisation Details from both the table and the facility modal.
- All four screens share the same search + chips + unified Filter layout as Users, including searchable long option lists.

### User Management sections
- **Users** — search, unified Status/Role/Facility filter with removable chips, summary cards, table, pagination, row actions.
- **Roles & Permissions** — system/custom roles, permission matrix, role detail and deletion rules.
- **Facility Access** — user-to-facility assignments, primary/additional facilities, access status.
- **Activity Logs** — read-only audit table with a unified User/Activity/Date/Status filter, searchable users and custom date ranges.
- **Security Policies** — password, authentication, session and account-protection settings with save/reset confirmations.

### Dropdowns, filters and icons
- All table action menus use one shared dropdown component: compact StockWise surface, divider between every item, visible hover, destructive actions last, no section headings.
- Users and Activity Logs share the same two-level unified filter: category menu with right chevrons and adjacent options panel with search where needed.
- The shared filter toolbar keeps search left and the Filter selector anchored right. Applied chips sit directly beside the Filter selector and stay on one line; when they exceed the available width only the chip area scrolls horizontally, so the toolbar height and the rest of the page never shift.
- The Assign/Edit Facility Assignment modals use a searchable user selector with avatar, name and email results.
- Icons use **Hugeicons Free** outlined variants only via `@hugeicons/react` and `@hugeicons/core-free-icons`. Lucide is not used.

### Modals
All required interactions are implemented as centered modals.

User Management: Add User · User Details · Edit User · Manage User Access · Deactivate User · Activate User · Resend Invitation · Create Role · Edit Role · Role Details · Delete Role · Assign Facility Access · Edit Facility Assignment · Remove Facility Access · Activity Details · Save Security Changes · Reset Security Policies.

Master Data Management: Add/Edit Item · Item Details · Add/Edit Category · Category Details · Add/Edit Unit · Unit Details · Configure Conversion · Add/Edit Facility · Facility Details · Add/Edit Organisation · Organisation Details · Deactivate/Activate confirmations for items, categories, units and facilities.

Additional supporting dialogs: discard-changes guard for forms and the security tab, and a role-deletion blocked state.

## Design system

The implementation follows [docs/stockwise-design-system/README.md](docs/stockwise-design-system/README.md):

- General Sans for product UI, Plus Jakarta Sans 12px/600 for form labels.
- `#166534` primary, `#145C2F` primary border, `#1E1E1E` body, `#686868` secondary, `#989898` muted.
- 46px inputs with 14px radii; 39px/36px buttons with 12px radii.
- 45px table headers, 47px rows, 16px cell padding, 57px pagination footer.
- 12px-radius cards/containers; 16px-radius summary cards and modals; border-led surfaces, minimal shadows.
- Status pills are 22px; role/type tags use the smaller 6px tag style.

## Structure

```
src/
  components/
    layout/       AppShell, PageHeader, SummaryCard
    navigation/   Sidebar, TopHeader
    tables/       Table primitives, Pagination
    ui/           Button, Badge, Avatar, Field, Modal, ConfirmModal, ActionMenu, Tabs, Hugeicons wrapper
    filters/      Unified FilterSelector, categories, options, date panel, chips
    forms/        SearchableUserSelect
    feedback/     ToastProvider
  features/
    user-management/
      users/      Users screen + user modals
      roles/      Roles screen + role modals
      facilities/ Facility access screen + assignment modals
      activity/   Activity logs + detail modal
      security/   Security policies + confirmation dialogs
    master-data/
      catalogue/  Item catalogue screen + item modals
      categories/ Categories screen + category modals
      units/      Units screen + conversion modal
      registry/   Organisation & facilities screen + registry modals
    placeholder/  Other Admin sections
  data/           Seeded users, roles, facilities, activity, policies and master data
  types/          Shared TypeScript models
  lib/            Utilities
  index.css       Global styles
```

## Prototype assumptions

These are frontend assumptions, not confirmed backend requirements:

- All data is local React state and resets on page reload.
- Invitations are simulated — no email is sent. Invited users receive **Pending Invitation** status and never a password field.
- Deactivating or suspending a user changes status only; authentication enforcement is out of scope.
- Security policy controls update the prototype configuration only. No authentication, MFA, session or lockout enforcement is implemented, and the screen says so.
- New administrative actions append entries to the in-memory activity log. Seeded activity history is read-only.
- A user has one primary facility. Removing a primary facility requires selecting a replacement primary; users can also have additional facilities.
- System roles are protected: their name and permission matrix are read-only. They cannot be deleted.
- Custom roles with assigned users cannot be deleted until those users are reassigned.
- Form and security-page unsaved changes are protected by discard confirmation.
- Master data is seeded with realistic FCT/Nasarawa healthcare records and held in local React state; inventory quantities, batches and expiry dates are intentionally excluded from the catalogue.
- Category item counts include all descendant subcategories. Categories with linked items cannot be deactivated until the items are reassigned.
- A unit has at most one outgoing conversion rule. Reverse and circular rules are blocked, and switching a unit to Base removes its outgoing rule.
- Facilities belong to one organisation and may optionally belong to a parent facility. Facility and organisation codes are unique.
- The layout is desktop-first at a 1280px reference width. No mobile breakpoints are implemented.
- There is no backend, authentication, database, or API layer.
