# Changelog (تبدیلیوں کی تاریخ)

All notable updates to **Carnation By Hina (`carnation-app`)** are recorded here.

---

## [v2.1.0] — 2027-01-02 (Editable Extra Cost Heads, Role-Swappable Slips, Reverse Per-Yard Calc, Quick Sum & Making+Stitching)
### Added & Improved
- **Editable `extraCostHeads` Master List (`js/masterdata.js`, `js/design-studio.js`, `js/compare.js`):**
  - Bumped `SEED_VERSION = 3` with non-destructive merge adding 14 boutique defaults (`Slip / Lining`, `Palta / Facing`, `Kiran / Gota / Lace`, `Beads / Moti / Material`, `Beads / Material Dyeing`, `Dyeing — Pure/Regular`, `Patchwork`, `Travel / Rider`, `Tracing`, `Pico / Rafoogar`, `Packing`, `Other`).
  - Added inline `⚙ List` manager inside Extra Costs editor (Add/Edit/Delete + duplicate check).
  - Updated `js/compare.js` `Dyeing / Extras` tab to dynamically group built-in and custom user heads while preserving exact names.
- **Role-Swappable Slip Items with Strict Privacy (`js/design-studio.js`, `js/slips.js`):**
  - Every extra item carries a per-row swappable `slipFor: 'tailor' | 'karigar' | 'none'` selector (e.g., move a trim between Karigar & Tailor per order).
  - **Strict Privacy:** Tailor & Karigar slips (HTML preview, WhatsApp text, and offline `<canvas>` JPEG image) display **names & notes ONLY** — NEVER `amount`, NEVER `calcExpr`, NEVER `slipFor === 'none'` internal costs. Customer slip receives `[]`.
- **Direct-Amount Fabric Rows, Reverse Per-Yard Auto-Calc & Mini Boutique Calculator (`js/fabric.js`):**
  - Fabric rows now allow entering Total Cost directly without yards (leaves `rate` empty so Rate Book stays accurate).
  - Two-way reactive calculator computes `Rate / yd` (`Math.round(cost / yards)`) when Total Cost & Yards are both filled.
  - Added collapsible **`🧮 Calc`** inside Fabric Calculator for instant reverse `Total Rs ÷ Yards = Rate / yd` and quick sum/math.
- **Safe Zero-`eval` Quick Sum / Math (`js/design-studio.js`, `js/fabric.js`):**
  - Enter arithmetic like `1000+2000+2000` (`5000`) or `1180+1180` (`2360`) inside Extra Costs and Fabric Total Cost inputs using a pure two-pass tokenizer/parser. Expression saves separately in `calcExpr` — never inside `note`.
- **`Making + Stitching Included` Checkbox (`js/designs.js`, `js/orders.js`, `js/slips.js`):**
  - Toggle on Designs & Orders (auto-copies when switching design), displayed on **Karigar Slip** (`workScopeLabel`) and as a subtle pill on **Order Detail Finance Summary**.
- **Extra-Item Name Diff (`js/fabric.js`):**
  - `computeCustomizations` now highlights added/removed extra/trim items by name between Master Design & Order (zero prices).
- Updated `js/guide.js`, `USER_GUIDE.md`, `PROJECT_PLAN.md`, `NEXT_TASKS.md`, bumped `sw.js` to `carnation-v2.1.0` (24 assets), and maintained 100% `ur`/`en` i18n parity.

---

## [v2.0.0] — 2026-12-31 (Full App Integration: Design Library ↔ Compare / Rates ↔ People ↔ Orders)
### Added & Improved
- **Unified Comparison & Rate Book (`js/compare.js`):**
  - Now automatically mines **Design Library** blueprints (`fabricItems`, `defaultKarigarId` / `estKarigarRate`, `defaultTailorId` / `estTailorRate`, `extraCostItems`) and **Order Pipeline** costs alongside non-cancelled **Orders** and manual **Quotes**.
  - Added a **4th tab: `Dyeing / Extras`** comparing itemized extra production costs (Dyeing Pure vs Regular, Lace, Patchwork, Rider/Travel, Finishing, etc.) with lowest & average rate highlights.
  - Added **`All / Orders Only / Designs Only`** source filter pills with distinct teal **`DSN-XX`** badges.
  - Fixed fabric yardage display bug (`item.yards || item.qty`), excluded `cancelled` orders from rates & late stats, and made rows clickable to jump straight to the Order or Design.
  - Updated inline `openQuickCompare` to include Design Library rates too.
- **Bidirectional Design ↔ Order Integration (`js/designs.js`, `js/orders.js`):**
  - Added optional **`Default Karigar`** and **`Default Tailor`** dropdowns inside Design Form (with live worker reminder card) — auto-selected when using that design in a new order.
  - Added inline **`Compare`** buttons beside Est. Fabric, Est. Karigar, and Est. Tailor inside Design Form.
  - Added green **booked order count badge** (`N Orders`) on Design Gallery cards (excluding cancelled orders).
  - Added **`Open Master Design`** or **`+ Save to Design Library`** button inside Order Detail (clones photos, fabric, extra costs, workers, rates & links the originating order back automatically).
- **People Profiles Linked to Designs (`js/people.js`):**
  - Vendor cards show linked design counts; Vendor profiles include **Linked Designs** and Design fabric rate history rows (clickable to jump straight to the design).
  - Karigar & Tailor profiles now show a clickable **Linked Designs** section with their default rate.
- Updated `js/guide.js` & `USER_GUIDE.md`, bumped `sw.js` to `carnation-v2.0.0` (24 assets), and maintained 100% `ur`/`en` i18n parity.

---

## [v1.9.0] — 2026-12-31 (Smart Design Naming, Color Variants, Complete Production Costing & Card Cost Price)
### Added & Improved
- **Smart Design Studio Helper (`js/design-studio.js`):**
  - **4-Style Name Suggester (`✨ Suggest Name`):** Zero-duplicate suggestions across *Color / Floral*, *128+ Couture Urdu names*, *Craft + Outfit formula*, and *Collection/Season tags* with `↻ More` rotation.
  - **Offline Cover Photo Shade Detection:** Samples the Cover photo on an offscreen `32×32` `<canvas>` to detect the dominant boutique shade (1-tap apply to Default Color & refresh suggestions).
  - **Live Fuzzy Similar-Design Guard:** Warns in amber for near-matches (token overlap or Levenshtein ≥ 0.72, e.g., `Green Bloom` vs `Green Blooms` / `Green Blossom`) and red for exact duplicates.
  - **Collision-Free Codes & Family Variants:** Scans max `DSN-XX` suffix + 1; `nextVariantCode` generates `DSN-03B`, `DSN-03C`, etc.
- **Color Variants (`js/designs.js`):**
  - Added **`+ Color Variant`** button on every Design Gallery card to clone garment, craft, fabric recipe, rates, extra costs & notes with fresh empty photos, fresh color picker, auto-updated `Base — Color` title, and `Variant • DSN-XX` badge.
- **Complete Production Costing Breakdown (`js/design-studio.js`, `js/designs.js`, `js/orders.js`, `js/khata.js`):**
  - Itemized collapsible **Extra Production Costs** editor with 10 real-world categories (`Dyeing — Pure Fabric`, `Dyeing — Regular`, `Lace / Edging`, `Patchwork / Border`, `Travel / Rider`, `Lining / Can-Can / Tassels`, `Tracing / Chhapai (separate)`, `Pico / Rafoogar / Steam`, `Packing / Box / Potli`, `Other Cost`) + quick-add chips and atelier hints (tracing usually in Adda; pipeline double-count reminder on Orders).
  - Propagates from Design → Order → Order Detail (distinct `.party-extra` breakdown row) → Khata Cashbox & Monthly Summary (`extraCost`), while strictly **never leaking** onto Customer/Karigar/Tailor slips.
- **Design Gallery Card Cost Price & Profit Preview (`js/designs.js`, `css/style.css`):**
  - Displays small Sky-Teal **`Cost: Rs X`** right below bold gold Selling Price (`.money-value` so Privacy Mode hides both).
  - Added live **Total Cost / Est. Profit / Margin %** preview bar inside Design Form.
- Updated `js/guide.js` & `USER_GUIDE.md` Chapters 3 & 4, bumped `sw.js` to `carnation-v1.9.0` (24 assets), and maintained 100% `ur`/`en` i18n parity.

---

## [v1.8.0] — 2026-12-31 (Pipeline Khata Sync, Canvas Image Slips, Ready WA Reminder, Monthly Summary & Hold/Cancelled)
### Added & Improved
- **Pipeline Costs → Order Profit & 1-Tap Khata Sync (`js/pipeline.js`, `js/khata.js`, `js/orders.js`):**
  - Pipeline item costs now feed directly into Order Total Cost & Net Profit across Orders and Khata Cashbox.
  - Added `partyType: 'pipeline'` (`partyPipeline`) with distinct styling, a `logToKhata` checkbox in `+ Send Piece`, a 1-tap `Log in Khata` button / `✓ In Khata` badge on piece cards, and automatic Khata tx update/deletion when editing or deleting linked pipeline pieces.
- **Share Complete Slip (with Photos) as High-Res JPEG (`js/slips.js`):**
  - Built an offline HTML5 `<canvas>` slip renderer (`renderSlipToCanvas`) producing clean privacy-filtered JPEG images (0.90 quality) complete with attached photos, shared via `navigator.share({ files })` with automatic download fallback.
  - Strictly preserves role privacy across Customer, Karigar, and Tailor slip images.
- **1-Tap "Order Ready + Balance" WhatsApp Message (`js/orders.js`):**
  - Added `buildReadyMessage` and a prominent gold banner (`#od-ready-banner`) inside Order Detail when `status === 'ready'` to notify the customer with order code, outfit name, and remaining balance (or paid-in-full note) in 1 tap.
- **Monthly Business Summary in Khata (`js/khata.js`):**
  - Added collapsible `computeMonthlySummary` card with `‹ / ›` month switcher tracking Booked / Delivered / Cancelled orders, Total Sales, Order Costs (incl. pipeline), Est. Net Profit, Cash In (excl. capital), and Cash Out.
- **Order `On Hold` & `Cancelled` Statuses (`js/orders.js`, `js/khata.js`, `js/pipeline.js`, `js/slips.js`, `js/app.js`, `js/people.js`):**
  - Added `hold` and `cancelled` statuses across Orders, Khata, Slips, Dashboard (clickable exception pills below the 8-stage grid), People balances, and Alerts.
  - Cancelled orders are excluded from receivables, payables, profit, overdue alerts, and active counters while keeping real ledger cash history intact.
- Updated `js/guide.js` and `USER_GUIDE.md` Chapters 6, 9, and 10, bumped `sw.js` cache to `carnation-v1.8.0` (23 assets), and kept 100% bilingual `ur`/`en` parity.

---

## [v1.7.2] — 2026-12-31 (Complete 12-Chapter Offline App Manual with Independent Urdu/English Mode)
### Added & Improved
- **Upgraded App Manual (`js/guide.js`, `USER_GUIDE.md`, `css/style.css`):**
  - Expanded from 8 to **12 detailed chapters** documenting every feature through `v1.7.1` (Setup, Outsourced Karigars & Vendors, Design Blueprints, Orders & Fabric Grams, Multi-Photo & Camera Compression, 8 Stages & Piece-by-Piece Pipeline, 108+ & Specialty Quick Notes + Worker Reminders, Order Diary, 3 Role-Based Slips, Khata & Cashbox, Compare & Rate Book, Offline IndexedDB & Single-File/Weekly Google Drive Backup).
  - Added an **independent `اردو` | `English` language toggle** inside the manual (`localStorage['carnation_guide_lang']`, defaulting to Urdu RTL) so you can read the manual in Urdu even while the rest of the app stays in English — without changing the app's language!
  - Added a live **Search bar** (auto-expands matching chapters) and **Expand All / Collapse All** button.
  - Kept cleanly accessible from **Hamburger Menu Drawer (`☰`)** and **Settings** (header stays uncluttered).
- Bumped Service Worker cache to `carnation-v1.7.2` (23 assets total).

---

## [v1.7.1] — 2026-12-31 (Specialty-Aware Quick Notes, Smart Role Filter Chips & Worker Reminder Cards)
### Added & Improved
- **Specialty-Aware Quick Notes (`js/notes.js`):**
  - Added curated specialty quality pools for `Dyeing`, `Rafoogar`, `Tracing / Chhapai`, `Pico / Finishing`, `Dry Clean / Steam Press`, `Machine Embroidery`, and `Hand Paint / Block Print`.
  - Selecting a specialty in Karigar Form or Process in `+ Send Piece` live-updates the `Quick Notes ▾` tray and type-ahead pool to surface role-specific qualities at the top.
- **Role Filter Chips & Card Preview (`js/people.js`, `index.html`):**
  - Added dynamic horizontal role filter chips (`All`, `Dyeing`, `Rafoogar`, `Tracing / Chhapai`, etc.) above `#karigars-list` + 1-line saved notes preview on Karigar/Tailor cards + search matching inside saved notes.
- **Matching Specialist Chips & Instant Worker Reminders (`js/pipeline.js`, `js/orders.js`):**
  - In `+ Send Piece`: choosing a Process surfaces 1-tap chips of matching specialists (e.g., `✨ Saleem (Dyeing)`), and the Quick Add Worker box pre-fills the inferred specialty.
  - Selecting any Karigar or Tailor in `+ Send Piece` or `Order Form` immediately displays a compact **Specialty & Notes Reminder Card** so you always recall their strengths & cautions.
- **Dashboard Visual Polish (`css/style.css`):**
  - Allowed `.dash-stage-label` to wrap cleanly to 2 lines (no more `Designing / ...` or `Finishing / Tr...` truncation) and added bottom scroll padding on `.view` so floating scroll buttons never overlap bottom badges.
- Bumped Service Worker cache to `carnation-v1.7.1` (23 assets total).

---

## [v1.7.0] — 2026-12-31 (Piece-by-Piece Order Pipeline, Outsourced Karigar Roles, 8 Stages + Stage History)
### Added & Improved
- **Piece-by-Piece Handover Pipeline (`js/pipeline.js`):**
  - Tracks parallel movement of individual garment pieces (e.g., Dupatta at Dyeing, Shirt at Adda/Karigar, Border at Rafoogar) inside every Order Detail with **Piece**, **Process**, **Worker (Name + Role)**, **Sent Date**, **Expected Return**, **Received Date**, optional **Cost**, and **Quick Notes**.
  - 1-tap **`✓ Mark Received`** / **`Reopen`**, overdue red highlighting, inline **`+`** Quick Add Karigar/Dyer/Rafoogar inside the sub-modal, and summary `Out: N` pills on Orders list cards.
- **Outsourced Karigar Roles & New Master Lists (`js/masterdata.js`, `js/people.js`):**
  - Non-destructive `SEED_VERSION = 2` upgrade expands `crafts` with `Dyeing`, `Rafoogar`, `Tracing / Chhapai`, `Pico / Finishing`, `Dry Clean / Steam Press`, `Machine Embroidery`, and `Lace / Tassels / Finishing` without removing custom items.
  - Added `garmentPieces` and `workProcesses` editable master lists.
  - Added **`Assigned Pieces (Pipeline)`** section on Karigar & Tailor profile modals + `formatWorkerLabel`.
- **8 Stages & Automatic Stage History (`js/orders.js`, `js/khata.js`, `js/slips.js`):**
  - Expanded stages to `New → Fabric → Designing/Dyeing → Karigar → Tailor → Finishing/Trial → Ready → Delivered`.
  - Records `{ stage, at }` timestamps on every order save/quick stage switch and renders a compact **Stage Timeline** trail inside Order Detail.
- **Dashboard Live Pipeline & Cleanup (`index.html`, `js/app.js`):**
  - Moved **Build Roadmap (4 Phases)** off the Dashboard into a collapsed section inside **Settings → App Info**.
  - Added **Live Order Pipeline** (clickable 8-stage counters) and **Currently Out with Workers** card with 1-tap **`✓`** receive right from the Dashboard.
- Bumped Service Worker cache to `carnation-v1.7.0` and precached `./js/pipeline.js` (23 assets total).

---

## [v1.6.4] — 2026-12-30 (Multi-Photo Support, Direct Camera Capture, Adaptive Compression & Lightbox)
### Added & Improved
- **Reusable Multi-Photo Module (`js/photos.js`):**
  - Backward-compatible helpers (`getList`, `getCover`, `toFields`, `estimateDataUrlBytes`, `formatBytes`) keeping legacy `photo` and new `photos` array seamlessly in sync.
  - **Adaptive Smart Camera/Gallery Compressor:** Handles large 5–15 MB phone camera shots via `URL.createObjectURL` (with `FileReader` fallback & Android empty MIME type tolerance), white canvas fill, progressive JPEG quality steps (`0.72 → 0.60 → 0.50 → 0.42`) and resize down to ~80–120 KB; processes multiple selections sequentially to prevent mobile RAM spikes.
  - **Fullscreen Multi-Photo Lightbox (`z-index: 200`):** Tap any photo across Orders, Designs, Diary, or Slips to zoom, swipe left/right, or navigate with `‹ / ›` buttons and `1 / N` counter.
- **Wired Everywhere:**
  - **Orders (`js/orders.js`):** Up to 8 photos with direct **Camera** & **Gallery (Multi)** buttons, **Cover (`★`)** promotion, smart replace/merge when switching Master Design, quick-add snapshot preservation, Order Detail gallery strip, and count badges on list cards.
  - **Design Library (`js/designs.js`):** Up to 8 photos per blueprint, count badges, and tap-to-lightbox on design cards.
  - **Order Diary (`js/diary.js`):** Up to 6 inline photos per note with direct Camera & Gallery buttons alongside Voice and Pin.
  - **Role-Based Slips (`js/slips.js`):** Deduplicated multi-photo collections preserving strict privacy (Customer gets only order reference photos; Karigar/Tailor get order + their own/pinned diary photos) + lightbox zoom on slip images.
- Bumped Service Worker cache to `carnation-v1.6.4` and precached `./js/photos.js` (22 assets total).

---

## [v1.6.3] — 2026-12-30 (108 Boutique Quick Notes + Single-File Folder Backup, Auto-Save & Weekly Google Drive)
### Added & Improved
- **Expanded Note Bank Defaults (`js/notes.js`):**
  - Expanded from 39 to **108 practical Pakistani haute embroidery & tailoring options** across all 6 heads (`Customer: 18`, `Karigar: 18`, `Tailor: 18`, `Vendor: 16`, `Order/Diary: 24`, `Payment: 14`).
  - Added one-time non-destructive seed upgrade (`meta.noteBankSeedVersion = 2`) so existing phones receive all new defaults without duplicating or deleting any custom user notes.
  - Made `.note-picker-tray` smoothly scrollable (`max-height: 220px`) to stay super clean and compact.
  - Fixed trailing-period punctuation join (`"Good work done."` + `"Add lining / can-can"` → `"Good work done, Add lining / can-can"`).
- **Single-File Folder Backup, Auto-Save & Weekly Google Drive (`js/backup.js`, `js/storage.js`, `js/app.js`, `index.html`):**
  - Replaced dated copies (`carnation-backup-YYYY-MM-DD.json`) with a single fixed filename **`carnation-backup.json`**.
  - **Desktop / Supported Browsers:** Link a single backup file via File System Access API (`showSaveFilePicker` stored in `meta.backupFileHandle`, excluded from JSON export/import) with silent debounced **Auto-Save** on every change.
  - **Mobile (Android Chrome):** Instant **IndexedDB** auto-save note + 1-tap **Share to Google Drive / Folder** button using Web Share API with files (`navigator.share({ files })`).
  - **Weekly Google Drive Reminder:** Tracks `meta.lastDriveBackupAt` and shows a sleek Dashboard reminder banner after 7 days with saved Drive folder name (`Carnation Backups`) and optional folder URL.
- Bumped Service Worker cache to `carnation-v1.6.3` and precached `./js/backup.js`.

---

## [v1.6.2] — 2026-12-30 (Smart Reusable Note Bank — Zero-Clutter Multi-Select, Type-Ahead & Auto-Learn)
### Added
- **Smart Reusable Note Bank (`js/notes.js`, `meta.noteBank`):**
  - 6 separate pre-fed heads: **Customer**, **Karigar**, **Tailor**, **Vendor**, **Order / Diary**, and **Payment** — automatically included in JSON Backup/Restore.
  - Zero-clutter design: NO permanent chips cluttering forms; each Notes field gets a compact label-row toolbar (**`Quick Notes ▾`**, **`+`**, and **`⚙`**).
  - **Multi-Select Tray (collapsed by default):** Opens on demand so you can tap 1, 2, 3, or 4+ qualities (`✓` toggle ON/OFF cleanly, comma-separated).
  - **Live Type-Ahead Suggestions:** Appears only when typing 2+ characters in the current phrase matching saved notes for that head.
  - **Auto-Learn Short Phrases:** Saving a form silently adds short new comma-separated phrases (3–45 chars, trailing-dot deduped so `"Good tailor."` matches `"Good tailor"`) into that head's bank. Long one-off notes stay clean unless saved manually with **`+`**.
  - **Saved Quick Notes Card in Settings** + inline **`⚙`** Add/Edit/Delete sub-modal manager with live duplicate hints.
- Wired across **Customers, Karigars, Tailors, Vendors, Design Library, Order Customizations, Order Notes, Order Diary, Khata Payments, and Rate Quotes**.
- Bumped Service Worker cache to `carnation-v1.6.2` and precached `./js/notes.js`.

---

## [v1.6.1] — 2026-12-30 (Structured Vendors & Fabric Varieties / Grams)
### Added & Improved
- **Structured Vendors / Shopkeepers (`js/people.js`, `index.html`):**
  - Added a 4th **Vendors** subtab inside **People** backed by `meta.vendorsCatalog` (`name`, `market`, `address`, `phone`, `specialty`, `notes`).
  - Unique duplicate check allows the same shop name in a different **Market** or different **Shop #/Address** (blocking only exact phone or exact `name + market + address`).
  - Vendor detail modal lists linked orders and historical fabric rates (from orders + manual quotes) with direct WhatsApp button.
  - Order Form now uses a full-width structured Vendor selector (`Saved Vendors` + `Markets` optgroups) plus an inline **`+`** quick-add sub-modal (with optional new market field) that preserves unsaved Order Form state.
- **Fabric Varieties / Grams (`js/masterdata.js`, `js/fabric.js`, `js/designs.js`, `js/orders.js`, `js/slips.js`, `js/compare.js`):**
  - Added pre-fed **Fabric Varieties / Grams** master list (`60 Gram`–`250 Gram`, `80g Pakistani`, `80g Imported`, `200g Pakistani`, `200g Imported`, `Pakistani`, `Imported`, `Pure`, `Chinese`, `Indian`, `Bamber`, `Crinkle`, `5000 Micro`, `9000 Micro`).
  - Renamed Settings `Vendors / Markets` list to **Markets** with automatic backward-compatible migration from legacy `saved.vendors`.
  - Integrated `fabricVariety` across Fabric Calculator rows, Design Library blueprints, Orders, automatic Customization Diff (`Raw Silk (80 Gram) → Raw Silk (200g Imported)`), and Role-Safe Slips (qty/variety only — strictly zero vendor/rate/cost leakage).
  - Upgraded **Comparison & Rate Book** to group fabric comparisons fairly by `fabric + variety`, enrich rows with Vendor Market/Shop#/WA link, and allow selecting Variety in manual quotes.
- **Mobile Select & 4-Tab Polish (`css/style.css`):** Made `.subtabs` cleanly scrollable for 4 tabs on narrow phones and slightly tightened `.form-select` horizontal padding so labels like `Select Garment` never clip.
- Bumped Service Worker cache to `carnation-v1.6.1`.

---

## [v1.6.0] — 2026-12-30 (Phase 4C Complete — Comparison & Rate Book, Offline User Guide, Diary Labels & Backup Status)
### Added
- **Dedicated 3-Tab Comparison & Rate Book (`js/compare.js`):**
  - Added **Compare / Rates** subtab inside **Khata & Designs** (plus quick link in Hamburger Drawer) with 3 tabs: **Fabric & Markets**, **Karigars**, and **Tailors**.
  - Auto-mines historical order rates (`fabricItems`, `karigarRate`, `tailorRate`) and combines them with optional manual market quotes saved in `meta.rateQuotes` (automatically included in JSON Backup/Restore).
  - Highlights the **Lowest Rate** / **Lowest Avg** with a green badge when 2+ rates exist, plus party stats (order count, completed count, on-time vs late, rate range, notes).
  - Added compact inline **Compare** buttons inside the Order Form next to Fabric Cost, Karigar, and Tailor opening a quick-compare sub-modal without losing unsaved form state.
- **Built-in Offline Bilingual User Guide (`js/guide.js`, `USER_GUIDE.md`):**
  - 8 collapsible Urdu/English step-by-step guide sections accessible offline anytime from both **Settings** and the **Hamburger Drawer**, including a clear explanation of Order Diary tag vs filter buttons, privacy rules, Khata cashbox, Comparison, and IndexedDB backup safety.
- **Backup Freshness Tracking (`js/app.js`, `index.html`):**
  - Saves `meta.lastBackupAt` on every JSON Export and displays a clear `Last backup: YYYY-MM-DD` (or `No backup downloaded yet`) indicator inside Settings.

### Improved & Fixed
- **Order Diary Clarity (`js/diary.js`):** Added clear mini-labels distinguishing the top 4-button **new-note tag picker** (`Who is this new note for?`) from the bottom 5-button **saved-notes filter** (`Filter saved notes below`).
- **Outdated Settings Subtitle (`js/i18n.js`, `index.html`):** Updated `workingCapitalSub` to reflect that Working Capital is already auto-linked to the Khata Live Cashbox.
- **Roadmap Complete (`index.html`, `js/i18n.js`):** Marked Phase 4 complete (`All 4 Phases Done`) and bumped version to `v1.6.0`.
- Bumped Service Worker cache to `carnation-v1.6.0` and precached `./js/compare.js` and `./js/guide.js`.

---

## [v1.5.2] — 2026-12-29 (Auto-Sync Linked Order Design Name on Startup)
### Fixed
- **Automatic Startup Design-to-Order Sync (`js/designs.js`, `js/app.js`, `js/orders.js`):** Added `CarnationDesigns.syncLinkedOrders()` running automatically on app startup and after JSON backup import. Any order linked via `designId` (without an intentional `customDesignName` override) automatically updates its `designName` to match the Master Design — immediately fixing `Blus chip` → `Blue chip` on existing orders with zero manual re-saving required.

---

## [v1.5.1] — 2026-12-29 (Quick Fix: Design-to-Order Sync, Role Deadlines & Card Wrap)
### Fixed
- **Sync Edited Design Name to Linked Orders (`js/designs.js`):** Editing a Design linked to orders now shows a checked-by-default `"Also update design name on linked orders (N)"` option. Saving updates `designName` (and matching `garmentType`) and recomputes `customizations` on all linked orders automatically.
- **Role-Specific Deadlines in Person Profiles (`js/people.js`):** Karigar profiles now show `karigarDeadline` (e.g., `2027-01-15`) and Tailor profiles show `tailorDeadline` (e.g., `2027-01-18`) instead of always displaying the Customer delivery date (`2027-01-31`).
- **Design Card Text Wrap (`css/style.css`):** Added `overflow-wrap: break-word` and cleaner line-height on `.design-card-title` / `.design-card-meta` so longer labels wrap cleanly on 2-column mobile cards.
- Bumped Service Worker cache to `carnation-v1.5.1`.

---

## [v1.5.0] — 2026-12-29 (Phase 4B: Auto-Linked Khata, Working Capital Cashbox, Color-Coded Payment History, Slip Proof & Delivery Alerts)
### Added
- **Auto-Linked Khata & Working Capital Cashbox (`js/khata.js`):**
  - Full Khata tab replacing placeholder: **Live Cash in Hand** (`Opening Capital + Total In − Total Out`), 4 color-coded KPI balance cards (**Customer Receivable**, **Karigar Payable**, **Tailor Payable**, **Fabric Due**), search, party filter chips, and **+ Record Payment / Expense** modal supporting Order-linked payments, General Expenses, and Capital Top-Ups.
  - Idempotent **legacy reconciliation** (`ensureOrderLedgerSynced`): existing order payments (`CRN-0001`, etc.) auto-seed into `ledger` with zero double-counting.
  - **Payment Method tracking** (`Cash`, `JazzCash`, `EasyPaisa`, `Bank Transfer`, `Other`) and **Order Work Stage at Payment** snapshot saved on every transaction.
  - **1-tap WhatsApp Payment Receipts** with role-safe totals (Customer receipt includes current Work Stage; Karigar/Tailor receipts exclude customer info & selling price).
- **Color-Coded Financial Rows (`js/orders.js`, `css/style.css`):** Distinct accent bars & soft tints differentiate **Customer (Emerald)**, **Fabric (Sky Blue)**, **Karigar (Gold)**, **Tailor (Plum)**, **Expense (Rose)**, and **Capital (Teal)** across Order Detail, Khata, and Person Profiles.
- **Role-Safe Payment Proof & Stage on All 3 Slips (`js/slips.js`):**
  - **Customer Slip** now includes **Current Work Stage** and customer's own payment history with method (`JazzCash`, `Bank`, etc.).
  - **Karigar & Tailor Slips** now include ONLY their own **Rate / Paid So Far / Remaining Due** + their own payment history with method (strictly zero cross-party or selling-price leakage).
- **Person Profile Balances & Payment Log (`js/people.js`):** Shows accurate per-role Agreed / Paid / Remaining summary and recent payment history for every Customer, Karigar, and Tailor.
- **Dashboard Live Cashbox Bar & 7-Day Delivery Alerts (`index.html`, `js/app.js`):** Shows Live Cash in Hand (honoring Privacy mode) and upcoming/overdue deadlines (`deliveryDate`, `karigarDeadline`, `tailorDeadline`) tapping straight into the Order.
- Bumped Service Worker cache to `carnation-v1.5.0` and precached `js/khata.js`.

---

## [v1.4.1] — 2026-12-29 (Phase 4A Mobile UX Polish)
### Fixed & Improved
- **Prominent Customer Advance & 1-Tap Quick Payments (`js/orders.js`):** Moved **Total Price**, **Customer Advance Received**, and the live **Cost / Balance / Profit** bar right up to the top of the Order Form in a gold-bordered highlight box. Added a 1-tap **`Update Advances`** button inside Order Detail Financial Summary to update Customer Advance, Fabric Paid, Karigar Advance, and Tailor Advance in seconds without scrolling the full Edit Order form.
- **No Duplicate Fabric Calculator Header (`js/fabric.js`, `js/designs.js`, `js/orders.js`):** Removed the redundant inner title/badge inside `.fabric-calc-box` and placed the live summary badge (`16.25 yds • Rs 3,110`) directly inside the collapsed `<summary>` bar. Both Fabric Calculator (and Measurements on Edit) now stay neatly collapsed by default.
- **Shorter Mobile Combo Placeholders & Auto-Sync Vendor (`js/i18n.js`, `js/orders.js`):** Shortened dropdown placeholders (`Select Vendor`, `Select Fabric`, etc.) so `-- Select Vend` never clips on narrow phones, renamed `"Fabric & Vendor Notes"` to `"Primary Fabric"`, and auto-synced the top **Vendor / Market** combo from Fabric Calculator rows when empty.
- **Balanced 2-Column Karigar & Tailor Grids (`js/orders.js`):** Replaced cramped 3-column mobile rows with clean `Deadline` + symmetric 2-column `Rate` / `Advance` rows.
- **Lehenga Typo Preset Match (`js/fabric.js`):** Added `'lehnga'` and `'lenha'` aliases so common spellings still match the Lehenga Choli yardage preset.
- Bumped Service Worker cache to `carnation-v1.4.1`.

---

## [v1.4.0] — 2026-12-29 (Phase 4A: Fabric Yardage Calculator, Blueprint Customization Diff, Two-Sided Payments & Working Capital)
### Added
- **Fabric Estimate & Yardage Calculator (`js/fabric.js`):**
  - Garment-specific approximate yardage presets (`Anarkali`, `Lehenga`, `Maxi/Pishwas`, `Sharara/Gharara`, `Shalwar Kameez`, `Saree`, `Kaftan`, `Sherwani`, `Waistcoat`).
  - Dynamic piece-by-piece breakdown (part, fabric, vendor/market, qty, `yds`/`m`, rate/unit, auto cost) that automatically feeds `fabricCost`, `Total Cost`, and `Est. Profit`.
- **Master Design Blueprint & Customization Diff (`js/designs.js`, `js/orders.js`):**
  - Designs now store default color, lead time days, standard fabric recipe, and estimated fabric/karigar/tailor costs (auto-summing into estimated cost).
  - Selecting a Design in `+ New Order` displays a **Master Blueprint banner**, clones the recipe safely without changing the original design, and auto-computes **Customizations from Master Design** (garment, color, fabric, total yards, and price).
  - Added **Customer Customizations / Changes** notes field on Orders.
- **Privacy-Safe Slips Upgrade (`js/slips.js`):** All 3 role-based slips now include non-price **Customizations** and qty-only **Fabric Breakdown** (strictly excluding `rate`, `cost`, `vendor`, `paidAmount`, and price diffs from Karigar & Tailor slips).
- **Two-Sided Order Payments (`js/orders.js`):** Added **Fabric Paid**, **Karigar Advance**, and **Tailor Advance** inputs, clarified **Customer Advance Received**, and upgraded Order Detail with a split **Receivables vs Outgoing Costs & Advances** panel showing Cost / Paid / Due per party.
- **Working Capital / Opening Cash (`index.html`, `js/app.js`):** Added a Settings card saving `meta.workingCapital` (`openingCash`, `note`) with privacy-aware badge, ready to auto-link with the Khata cashbox in Phase 4B.
- Bumped Service Worker cache to `carnation-v1.4.0` and precached `js/fabric.js`.

---

## [v1.3.0] — 2026-12-29 (Phase 3: Live Duplicate Hints, Order Diary Timeline & 3 Role-Based Slips)
### Added
- **Live Type-Ahead Duplicate / Match Hints (`CarnationApp.attachLiveMatchHint`):** Shows existing matching items inline as you type (2+ characters / 4+ phone digits) across ALL forms: **Master Data lists** (tap chip to pick immediately!), **Customers**, **Karigars**, **Tailors**, **Designs** (name & code), and **Orders** (order #).
- **Order Instructions & Diary Timeline (`js/diary.js`):**
  - Chronological dated notes tagged as **`Customer`**, **`Karigar`**, **`Tailor`**, or **`Date Change`**.
  - **Pin / Unpin** critical instructions so they stay highlighted at the very top of the Order.
  - **Compressed Photo Attachments** with tap-to-zoom preview modal.
  - **Voice-to-Text Dictation** (Urdu `ur-PK` / English `en-US` via Web Speech API where supported).
  - **Automatic Delivery Date History** (logs old date → new date → reason via Diary `Date Change` tag OR editing the Order delivery date).
- **3 Role-Based Slips (`js/slips.js`):**
  - **Customer Confirmation Slip** (order, price/advance/balance, delivery date, customer/pinned notes — NO internal rates).
  - **Karigar Work Slip** (design photo, fabric, deadline, karigar/pinned notes — NO customer name/phone or selling price).
  - **Tailor Slip** (measurements, fabric, deadline, tailor/pinned notes — NO selling price or karigar rate).
  - Supports **Live Preview**, 1-click **WhatsApp Share** (auto-addressed to the right person), **Copy Text**, and clean **Print / Save PDF** (`@media print` rules).
- Bumped Service Worker cache to `carnation-v1.3.0` and precached `js/diary.js` and `js/slips.js`.

---

## [v1.2.0] — 2026-12-29 (Phase 2 Complete: Smart Master Data Combos, Duplicate Checks & Order Costing)
### Added
- **Pre-Fed Master Data & Smart Combo System (`js/masterdata.js`):** 6 pre-populated boutique lists (`garmentTypes`, `crafts`, `fabrics`, `colors`, `tailorSpecialties`, `vendors`). Every dropdown includes an inline **`⚙`** manager button (via a nested `#sub-modal` that never wipes the open parent form) plus a central **Master Lists** card in Settings to **Add / Edit / Delete** items safely.
- **Global Duplicate Prevention:** Normalized case/whitespace/phone duplicate checks enforced across all Master Data lists (Add & Edit), Customers, Karigars, Tailors, Designs (name & code), and Orders (order code).
- **Order Costing & Profit Summary:** Added **Vendor** combo dropdown and **Fabric / Material Cost (Rs)** input, plus live **Total Cost**, **Pending Balance**, and **Est. Profit** calculation bar in Order Form and Order Detail.
- **Inline Quick-Add `+` for Karigar & Tailor** inside the Order Form (matching Customer `+`, preserving full form snapshot).

### Fixed
- Blank numeric inputs (`placeholder="0"`) instead of prefilled `0` across Order & Design pricing fields so users never fight a stuck zero on mobile.
- Fixed Order Detail label from `"Select Customer"` to `"Customer"` (`کسٹمر`).
- Removed underline on anchor buttons (`.btn { text-decoration: none; }`) for a clean WhatsApp action button.
- Reloads `CarnationMaster` automatically after JSON backup restore.
- Bumped Service Worker cache to `carnation-v1.2.0` and precached `js/masterdata.js`.

---

## [v1.1.1] — 2026-12-29 (Critical Save Bugfix & Sticky Modal Actions)
### Fixed
- **Customer & Order Save Bug:** Replaced `form.elements[f.key]` with `form.querySelector('[name="..."]')` in `js/people.js` (`collectMeasurements`) and `js/orders.js` (measurement auto-fill). Previously, `form.elements['length']` returned the integer count of form controls on `HTMLFormControlsCollection` instead of `<input name="length">`, causing a silent `TypeError` on submit.
- **Error Visibility:** Wrapped form submit handlers in `people.js`, `orders.js`, and `designs.js` with `try/catch` + error toast, and raised `.toast` `z-index` to `120` so toasts render above open modals.
- **Guaranteed IndexedDB Commit:** Updated `withStore()` in `js/storage.js` so `readwrite` transactions resolve only on `tx.oncomplete` and reject on `abort`/`error`.
- **Sticky Modal Save/Cancel Bar:** Pinned `.modal-body .form-actions` to the bottom of the scrollable modal so Save & Cancel stay reachable without scrolling all the way down.
- Bumped Service Worker cache to `carnation-v1.1.1`.

---

## [v1.1.0] — 2026-12-29 (Phase 2: People, Design Library, Orders & Sticky Header/Stats)
### Added
- **People Module (`js/people.js`):** Full CRUD for **Customers** (with saved garment measurements & WhatsApp button), **Karigars**, and **Tailors** — tapping any person shows all linked orders and balances.
- **Design Library (`js/designs.js`):** Save signature designs with compressed photos stored in IndexedDB, pre-costing estimates, and 1-tap **"Use in Order"** action.
- **Orders Core (`js/orders.js`):** Full Order creation/edit (`CRN-0001` auto-numbering), clickable 6-stage pipeline filter (`New` → `Fabric` → `Karigar` → `Tailor` → `Ready` → `Delivered`), **auto-fill saved measurements** when picking a customer, **auto-fill design photo/price** when picking a design, inline quick-add customer `+`, overdue indicator, and 1-tap stage switcher in Order Detail view.
- **Reusable Bottom-Sheet Modal & Shared App API (`window.CarnationApp`):** Added image compression (`compressImage`), `escapeHtml`, `formatMoney`, `openModal`/`closeModal`, and `refreshAll()`.
- **Prominent `+ New Order` Quick Action** on the Dashboard.

### Changed
- **Embossed Sticky Top Header:** Upgraded `.app-header` and `.icon-btn` with velvet gradient, gold bottom border, inner bevel, and elevation shadow.
- **Sticky Dashboard 4-Card Bar:** Made `.stats-grid` stay pinned right below the top bar while scrolling, smoothly compacting (`.is-stuck`) so lower cards glide cleanly underneath. Changed `overflow-x: hidden` to `overflow-x: clip` for reliable mobile sticky behavior.
- Bumped Service Worker cache to `carnation-v1.1.0` and precached `people.js`, `designs.js`, and `orders.js`.

---

## [v1.0.3] — 2026-12-29 (Luxury Dark Dashboard, Drawer & Gestures)
### Added
- **Hamburger Menu Drawer:** Added slide-out navigation drawer with all 5 tabs, quick Dark/Light theme toggle, Urdu/EN language switch, Privacy toggle, JSON backup shortcut, and version footer.
- **Floating Back & Scroll-to-Top Buttons:** Added embossed circular floating controls at bottom inline-end (`#btn-scroll-top` appears when scrolled down; `#btn-nav-back` navigates back through tab history).
- **Gestures & Android Back Support:** Added horizontal swipe gestures (next/prev tab + edge swipe to open/close drawer, RTL-aware) and `popstate` integration so Android's Back gesture steps back through tabs.

### Changed
- **Dark Theme Default:** Set Dark mode as the default theme (Light mode remains toggleable in Settings and Drawer).
- **Embossed Larger Dashboard Cards:** Enlarged the 4 top stat cards (`min-height: 126px`, `28px` values, corner icon badges) with restrained velvet-burgundy & gold embossed gradients, bevel highlights, and increased spacing so the dashboard feels airy and refined.
- Bumped Service Worker cache to `carnation-v1.0.3`.

---

## [v1.0.2] — 2026-12-29 (Cleaner Dashboard)
### Changed
- Removed the redundant **Welcome Carnation** hero card from the top of the Dashboard so the 4 summary stat cards sit directly at the top for a cleaner, more compact mobile view.
- Bumped Service Worker cache to `carnation-v1.0.2`.

---

## [v1.0.1] — 2026-12-29 (Mobile Feedback Polish)
### Fixed
- **Accurate Storage Size:** Switched Settings storage readout from whole-origin `navigator.storage.estimate().usage` (which included other `github.io` repos on the same domain, showing `4.08 MB`) to actual `CarnationDB` record byte size (`0 KB` when empty).
- **Clean Dashboard Banner:** Simplified hero greeting to **`Welcome Carnation`** (`خوش آمدید کارنیشن`) and removed the extra subtext line.
- **Light/Dark Theme Respect on Android Chrome:** Added `color-scheme: light` / `dark` CSS rules and `<meta name="color-scheme" content="light dark">` so Light mode is no longer darkened by browser force-dark.
- Bumped Service Worker cache to `carnation-v1.0.1`.

---

## [v1.0.0] — 2026-12-29 (Phase 1: Foundation)
### Added
- Created clean, public GitHub repository `moujjcare-cmyk/carnation-app`.
- Created living project memory files: `PROJECT_PLAN.md`, `NEXT_TASKS.md`, `CHANGELOG.md`, and `README.md`.
- Generated bespoke luxury Carnation app icon (burgundy & gold, text-free artwork) and exported:
  - `icons/icon-192.png` (192×192)
  - `icons/icon-512.png` (512×512)
  - `icons/icon-maskable-512.png` (512×512 with safe-zone padding)
- Built mobile-first 5-tab PWA shell (`Dashboard`, `Orders`, `People`, `Khata & Designs`, `Settings`).
- Built bilingual engine (`js/i18n.js`) defaulting to **Urdu (RTL)** with 1-tap toggle to **English (LTR)**.
- Added Light/Dark theme support and Privacy toggle (hides/shows financial numbers).
- Built `IndexedDB` storage engine (`js/storage.js`, `CarnationDB` v1) with stores for `orders`, `customers`, `artisans`, `tailors`, `designs`, `ledger`, and `meta`.
- Implemented working **JSON Backup Download** and **JSON Restore Import** in Settings.
- Added GitHub Pages-safe relative `manifest.json` (`short_name: "Carnation"`) and relative Service Worker (`sw.js`).
- Added live in-app Phase 1–4 progress checklist on Dashboard so progress is visible right on mobile.
