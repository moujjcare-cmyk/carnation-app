# Carnation By Hina — Master Project Plan (ماسٹر پلان)

> **Single Source of Truth for Users & AI Sessions**
> اس فائل میں پورے سسٹم کا نقشہ، طے شدہ اصول، اور تمام اہم فیصلے محفوظ ہیں۔ ہر نئے سیشن کے آغاز میں AI سب سے پہلے `PROJECT_PLAN.md` اور `NEXT_TASKS.md` پڑھے گا۔

---

## 1. Vision & Goal (مقصد)
A **simple, compact, interrelated, mobile-first Progressive Web App (PWA)** for **Carnation By Hina** — a bespoke Pakistani haute embroidery & tailoring atelier.
- Designed primarily for **mobile use** (and clean on desktop/laptop).
- Bilingual: **Urdu (`ur`, RTL, default)** and **English (`en`, LTR)** with 1-tap switching.
- Home-screen shortcut displays **`Carnation`** with a bespoke burgundy & gold carnation emblem (no text clutter inside the icon).
- **100% Private Local Data:** GitHub hosts only app code; all customer, order, photo, and ledger data stays on the user's device in **IndexedDB** with full **JSON Backup & Restore**.

---

## 2. Core Rule: Never Lose an Instruction (بات نہ بھولنے کا اصول)
In embroidery/tailoring orders that take 1–2+ months, instructions easily get lost between **Customer → Atelier → Karigar → Tailor**.

### Order-Centric Single Source of Truth
Every order owns its own chronological **Instructions & Diary Timeline**:
- Quick notes with **role tags**: `Customer` (`گاہک`), `Karigar` (`کاریگر`), `Tailor` (`درزی`), `Date Change` (`ڈیٹ تبدیلی`).
- **Pin important instructions** (stay highlighted at the top of the order even 2 months later).
- **Reference photos** (e.g., WhatsApp screenshots, fabric/motif photos) stored safely in IndexedDB.
- **Voice-to-Text input** for fast mobile entry in Urdu or English.
- **Automatic Delivery Date History** (tracks old date → new date → reason whenever an order is postponed).

### 3 Role-Based Slips (One-Click WhatsApp / Print)
From a single order, generate three separate role-specific slips so everyone sees **only what they need**:
1. **Customer Confirmation Slip (گاہک کی پرچی):**
   - Order #, design, color, total / advance / balance, delivery date, customer-facing instructions.
2. **Karigar Work Slip (کاریگر کی پرچی):**
   - Design photo, fabric details, `Karigar`-tagged instructions, Karigar deadline.
   - **Strict Rule:** NO customer name, NO selling price.
3. **Tailor Slip (درزی کی پرچی):**
   - Saved garment measurements, style/fit notes, trims/accessories, `Tailor`-tagged instructions, Tailor deadline.
   - **Strict Rule:** NO selling price, NO Karigar rate.

---

## 3. Clean 5-Tab Architecture (5 صاف حصے)
Instead of 8 heavy disconnected tabs, the app uses 5 interrelated tabs:

1. **Dashboard (آج کا کام):**
   - Summary counters (Active Orders, With Karigar, With Tailor, Pending Balance with Privacy toggle).
   - Upcoming & overdue delivery alerts (Phase 4).
   - Quick `+ New Order` action and live build progress indicator during development.
2. **Orders (آرڈرز — سسٹم کا مرکز):**
   - Clear 6-stage pipeline: `New` (`نیا`) → `Fabric` (`کپڑا`) → `Karigar` (`کاریگر`) → `Tailor` (`درزی`) → `Ready` (`تیار`) → `Delivered` (`ڈیلیور`).
   - Selecting a customer auto-fills their saved measurements; selecting a design from the library auto-fills photo & pre-costing.
   - Houses the **Instructions Timeline** and **3 Role-Based Slips**.
3. **People (لوگ):**
   - 3 sub-tabs: **Customers (`کسٹمرز`)**, **Karigars (`کاریگر`)**, **Tailors (`درزی`)**.
   - Opening any person shows all linked orders and their ledger balance.
4. **Khata & Designs (کھاتہ اور ڈیزائن):**
   - **Khata (`کھاتہ`):** Auto-linked ledger — recording an advance or artisan/tailor/fabric payment inside an order automatically updates the khata (zero double-entry).
   - **Design Library (`ڈیزائن لائبریری`):** Save reusable designs with photos and cost estimates.
5. **Settings (سیٹنگز):**
   - Language (`اردو` / `English`), Theme (`Light` / `Dark`).
   - IndexedDB storage health & record counts.
   - Full **JSON Backup Download** & **JSON Restore Import**.
   - Master lists (garment types, crafts, fabrics, trims) in Phase 2+.

---

## 4. Technical Structure (فائلوں کا صاف ڈھانچہ)
```text
carnation-app/
├── index.html          # Mobile-first 5-tab PWA shell
├── manifest.json       # App metadata (short_name: "Carnation", relative paths)
├── sw.js               # Relative-path Service Worker (GitHub Pages safe)
├── css/
│   └── style.css       # Carnation burgundy/gold theme, RTL/LTR safe, dark mode
├── js/
│   ├── storage.js      # IndexedDB wrapper (CarnationDB) + JSON export/import
│   ├── i18n.js         # Bilingual dictionary (ur default / en)
│   ├── app.js          # App controller (tabs, theme, privacy, working capital, SW)
│   ├── backup.js       # Single-file folder backup, auto-save & weekly Google Drive
│   ├── photos.js       # Multi-photo picker, direct camera capture, adaptive JPEG compression & lightbox
│   ├── masterdata.js   # Pre-fed smart combos with inline Add/Edit/Delete
│   ├── notes.js        # Smart Reusable Note Bank (zero-clutter per-head multi-select)
│   ├── fabric.js       # Garment yardage calculator & Master Design customization diff
│   ├── design-studio.js # Smart design naming, photo shade detection, variants & extra costs
│   ├── khata.js        # Auto-Linked Khata, Working Capital Cashbox & Payment History
│   ├── compare.js      # Dedicated 3-tab Comparison & Rate Book (Fabric/Karigar/Tailor)
│   ├── guide.js        # Built-in offline bilingual 8-section User Guide
│   ├── people.js       # Customers, Karigars, Tailors & Vendors CRUD
│   ├── designs.js      # Master Design Blueprint Library
│   ├── diary.js        # Order Instructions & Diary Timeline
│   ├── pipeline.js     # Piece-by-piece parallel handover pipeline & Dashboard live widgets
│   ├── slips.js        # 3 Role-Based Slips (privacy-filtered)
│   └── orders.js       # Orders core, 8-stage pipeline & Stage History
├── icons/
│   ├── icon-192.png
│   ├── icon-512.png
│   └── icon-maskable-512.png
├── USER_GUIDE.md       # Bilingual step-by-step user guide (matches in-app guide)
├── PROJECT_PLAN.md     # Master blueprint (this file)
├── NEXT_TASKS.md       # Live checklist & user reminders
├── CHANGELOG.md        # Versioned release log
└── README.md           # Overview & live link
```

### Technical Rules
- **NO root-relative paths** (`/`): Every URL/asset path must be relative (`./...`) so GitHub Pages (`/carnation-app/`) works seamlessly online and offline.
- **No `localStorage` for heavy data or photos:** Always use `IndexedDB` (`CarnationDB`).
- **Keep files modular:** Future features add focused modules rather than bloating one giant file.

---

## 5. Session Discipline Rule for AI (ہر سیشن کے اصول)
1. **Start of Session:** Read `PROJECT_PLAN.md` and `NEXT_TASKS.md` first before making changes.
2. **During Session:** Whenever the user mentions a missing detail, bug, or new idea, immediately add it to `## User Reminders & Missed Items (صارف کی یادداشتیں)` inside `NEXT_TASKS.md`.
3. **End of Milestone / Push:** Update checkmarks in `NEXT_TASKS.md`, log what changed in `CHANGELOG.md`, bump `CACHE_NAME` in `sw.js` when static assets change, and commit/push to GitHub.
4. **Always communicate with the user in Urdu** unless asked otherwise.

---

## 6. Locked Decisions Log (طے شدہ فیصلے)
- **Repository:** `moujjcare-cmyk/carnation-app` (Public, GitHub Pages enabled).
- **Shortcut Name:** `Carnation` (icon artwork stays text-free).
- **Default Language:** Urdu (`ur`, RTL) with 1-tap toggle to English (`en`, LTR).
- **AI Vault Tab:** Removed as a heavy standalone tab; replaced by Order-Centric **Instructions & Diary Timeline** + **3 Role-Based Slips** (optional lightweight AI chat-splitter can be considered later if needed).
- **Database:** `IndexedDB` (`CarnationDB`, v1) with JSON backup/restore (`meta.lastBackupAt` freshness tracker).
- **Build Strategy:** 4 clean phases complete (`v1.6.0` — Phase 4A, 4B, 4C all done!).
- **UI/UX Style (v1.0.3):** Default **Dark Theme** (Light mode optional in Settings/Drawer), restrained velvet-burgundy & champagne-gold palette, larger embossed Dashboard stat cards, Hamburger slide-out drawer, floating Back + Scroll-to-Top buttons, Android Back (`popstate`) support, and horizontal swipe gestures.
- **Fabric Breakdown Calculator (v1.4.0 / 4A):** Every garment type has editable approximate yardage presets (`Anarkali`, `Lehenga`, `Maxi/Pishwas`, `Sharara/Gharara`, `Shalwar Kameez`, `Saree`, `Kaftan`, `Sherwani`, `Waistcoat`). Piece-by-piece `qty × rate` automatically feeds `fabricCost`, `Total Cost`, and `Est. Profit`.
- **Master Design Blueprint & Customization Diff (v1.4.0 / 4A):** Designs store a reusable recipe (default color, lead time, fabric recipe, estimated fabric/karigar/tailor costs). Creating an order clones the recipe without altering the master design, and automatically computes and highlights **Customizations from Master Design** (color, garment, fabric, yardage, plus custom notes). Non-price customizations and qty-only fabric breakdowns appear on Karigar/Tailor slips.
- **Auto-Linked Khata, Cashbox, Payment Methods & Work Stage Proof (v1.5.0 / 4B):** Every payment (Customer In, Fabric Out, Karigar Out, Tailor Out, Expense, Capital Top-Up) is recorded in `ledger` with **Payment Method** (`Cash / JazzCash / EasyPaisa / Bank / Other`), date, note, and **Order Work Stage at Payment**. Existing order totals auto-reconcile idempotently. Distinct color coding separates Customer (Emerald), Fabric (Sky Blue), Karigar (Gold), and Tailor (Plum). Each of the 3 slips displays ONLY that role's own payment summary & method proof (with Customer Slip showing current Work Stage). Dashboard shows live Cash in Hand & next-7-day/overdue delivery alerts.
- **Dedicated Comparison & Rate Book + Offline Guide (v1.6.0 / 4C):** Standalone 3-tab module (`js/compare.js`) comparing **Fabric & Market Rates** (lowest rate highlighted), **Karigars** (avg rate, range, orders, on-time/late, notes), and **Tailors** — populated automatically from order history plus manual quotes (`meta.rateQuotes`), with inline quick-compare helpers inside the Order Form. Paired with a built-in bilingual 8-section offline **User Guide** (`js/guide.js` & `USER_GUIDE.md`), clear Diary tag vs filter labels, and `Last backup` timestamp tracking.
- **Structured Vendors & Fabric Varieties/Grams (v1.6.1):** Shopkeepers are now stored in `meta.vendorsCatalog` with **Name, Market, Shop #/Address, Phone/WhatsApp, Specialty, Notes** (4th People subtab `Vendors` + inline `+` quick-add in Order Form; duplicate check allows same name in different market or different shop #). Fabric types now pair with **Variety / Grams** (`masterData.fabricVarieties`, e.g., `80 Gram`, `200g Imported`, `Pakistani`) across Fabric Calculator, Designs, Orders, Customization Diff, Role-Safe Slips (qty/variety only — zero vendor/price leakage), and Comparison (grouped fairly per grade).
- **Smart Reusable Note Bank (v1.6.2):** Per-head note banks (`meta.noteBank`: `customer`, `karigar`, `tailor`, `vendor`, `order`, `payment`) attached to every Notes field with **zero visual clutter** — a collapsed **`Quick Notes ▾`** multi-select tray (toggle 2–4+ qualities cleanly), live type-ahead suggestions while typing, 1-tap **`+`** save, silent **auto-learn** of short reusable phrases (≤ 45 chars, trailing-dot deduped), and **`⚙`** Add/Edit/Delete manager (also in Settings).
- **Expanded Note Bank & Single-File Smart Backup (v1.6.3):** Expanded `noteBank` defaults to **108 practical Pakistani boutique options** (`SEED_VERSION = 2` non-destructive merge for existing phones) + trailing-period join polish. Added `js/backup.js`: fixed filename `carnation-backup.json`, desktop **File System Access API** single-file link + debounced silent **Auto-Save**, mobile 1-tap **Share to Google Drive / Folder**, saved Drive folder prefs, and **7-day Dashboard reminder banner**.
- **Multi-Photo Support, Direct Camera & Adaptive Compression (v1.6.4):** Added `js/photos.js` with backward-compatible `getList`/`getCover`/`toFields` helpers, adaptive JPEG compression (~80–120 KB, sequential multi-shot, Android empty MIME tolerance), direct phone **Camera** (`capture="environment"`) & **Gallery (Multi)** buttons across Orders (8), Design Library (8), and Order Diary (6), cover promotion (`★`), count badges, multi-photo privacy-strict Slips, and fullscreen swipeable **Lightbox** (`z-index: 200`).
- **Piece-by-Piece Order Pipeline, Outsourced Karigar Roles & 8 Stages (v1.7.0):** Added `js/pipeline.js` tracking parallel garment piece movement (e.g., Dupatta at Dyeing, Shirt at Adda, Border at Rafoogar) with Sent/Expected/Received dates, optional cost, Quick Notes, 1-tap `✓ Mark Received`, inline `+` Quick Add worker, and Karigar/Tailor profile `Assigned Pieces` list. Expanded `masterData.crafts` (`SEED_VERSION = 2`) with outsourced roles + added `garmentPieces` & `workProcesses`. Expanded stages to 8 (`New → Fabric → Designing/Dyeing → Karigar → Tailor → Finishing/Trial → Ready → Delivered`) with automatic **Stage History** trail. Moved **Build Roadmap** into collapsed Settings → App Info and added Dashboard **Live Order Pipeline** + **Currently Out with Workers** cards.
- **Specialty-Aware Quick Notes, Role Filter Chips & Worker Reminders (v1.7.1):** Selecting `Dyeing`, `Rafoogar`, `Tracing / Chhapai`, `Pico / Finishing`, `Dry Clean / Steam Press`, `Machine Embroidery`, or `Hand Paint / Block Print` now surfaces **role-specific Quick Notes** at the top of the tray & type-ahead pool (live-updating when specialty/process changes). Added dynamic **role filter chips** & 1-line note preview in `People → Karigars`, **matching specialist chips** inside `+ Send Piece`, instant **Worker Specialty & Notes Reminder Cards** in `+ Send Piece` and `Order Form`, 2-line wrap on Dashboard stage labels, and extra bottom scroll clearance.
- **Complete 12-Chapter Offline App Manual with Independent Language Mode (v1.7.2):** Upgraded `js/guide.js` and `USER_GUIDE.md` into a full 12-chapter manual covering every feature through `v1.7.1`, accessible from **Menu Drawer (`☰`)** and **Settings**, featuring its **own independent `اردو` | `English` switcher** (`localStorage['carnation_guide_lang']`, defaulting to Urdu RTL even if the app runs in English), live search, and Expand/Collapse All.
- **Pipeline Khata Sync, Canvas Image Slips, Ready WA Reminder, Monthly Summary & Hold/Cancelled (v1.8.0):** (1) Optional pipeline costs auto-include in Order Total Cost & Net Profit with 1-tap `Log in Khata` sync (`partyType: 'pipeline'`), (2) offline HTML5 `<canvas>` renders privacy-strict JPEG slip images with photos (`navigator.share({ files })` + download fallback), (3) prominent 1-tap `"Order Ready + Balance"` WhatsApp message banner when `status === 'ready'`, (4) collapsible month-switcher **Monthly Business Summary** inside Khata, and (5) `On Hold` (`hold`) & `Cancelled` (`cancelled`) order statuses excluded from receivables/payables/profit/alerts while keeping real ledger cash history intact.
- **Smart Design Studio, Color Variants, Complete Production Costing & Card Cost Price (v1.9.0):** Added `js/design-studio.js` providing (1) 4-style zero-duplicate **Name Suggester** (`color`/`floral`, 128+ Urdu couture names, `formula`, `collection`), (2) offline `<canvas>` **Cover Photo shade detection**, (3) **fuzzy similar-design duplicate guard**, (4) collision-free `DSN-XX` & family **`+ Color Variant`** cloning (`DSN-03 → DSN-03B` with fresh photos & shade), (5) itemized 10-category **Extra Production Costs** (Dyeing Pure/Regular, Lace, Patchwork, Travel/Rider, Trims, separate Tracing, Finishing, Packing, Other) synced Design → Order → Khata Cashbox & Monthly Summary while strictly excluded from all 3 role-based slips, and (6) smaller distinct Sky-Teal **Cost Price** displayed under bold gold Selling Price on Design Gallery cards (both hidden under Privacy Mode).
- **Full App Integration: Designs ↔ Compare ↔ People ↔ Orders (v2.0.0):** `js/compare.js` now mines Design Library blueprints (`fabricItems`, `defaultKarigarId`/`estKarigarRate`, `defaultTailorId`/`estTailorRate`, `extraCostItems`) and Pipeline costs alongside non-cancelled Orders + Quotes, adds a **4th tab (`Dyeing / Extras`)**, adds **All / Orders / Designs** source filter pills, fixes fabric `yards` display, and supports 1-tap jump to Orders/Designs. `js/designs.js` adds optional **Default Karigar/Tailor**, inline **Compare** buttons, **booked order count** badges, and **`fromOrder`** creation (`Save to Design Library` / `Open Master Design` in `js/orders.js`). `js/people.js` shows **Linked Designs** on Vendor, Karigar, and Tailor profiles plus design fabric rates in Vendor Rate History.
- **Editable Extra Cost Heads, Role-Swappable Slips, Reverse Per-Yard Calc & Quick Sum (v2.1.0):** Added `masterData.extraCostHeads` (`SEED_VERSION = 3`, 14 boutique defaults, inline `⚙` Add/Edit/Delete manager) covering `Slip / Lining`, `Palta / Facing`, `Kiran / Gota / Lace`, `Beads / Moti / Material`, `Beads / Material Dyeing`, etc. Every extra cost row carries a swappable `slipFor: 'tailor' | 'karigar' | 'none'` tag — **names & notes ONLY** route to Tailor or Karigar slips (strictly zero `amount` or `calcExpr`, zero internal costs, and `[]` on Customer slip). Zero-`eval` quick-sum evaluator (`1000+2000+2000` → `5000`, `1180+1180` → `2360`) works inside Extra Costs & Fabric Total Cost (storing `calcExpr` separately). Fabric rows allow direct Total Cost without yards + two-way reverse `Rate / yd` auto-calculation + collapsible **Mini Boutique Calculator (`🧮`)**. Added **`Making + Stitching Included`** checkbox on Designs & Orders (auto-copies, shows on Karigar Slip & Finance Summary) and zero-price extra-item name diffing in `computeCustomizations`.
