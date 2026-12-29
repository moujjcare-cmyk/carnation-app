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
│   └── app.js          # App controller (tabs, theme, privacy, backup, SW)
├── icons/
│   ├── icon-192.png
│   ├── icon-512.png
│   └── icon-maskable-512.png
├── PROJECT_PLAN.md     # Master blueprint (this file)
├── NEXT_TASKS.md       # Live checklist & user reminders
├── CHANGELOG.md        # Versioned release log
└── README.md           # Overview & live link
```

### Technical Rules
- **NO root-relative paths** (`/`): Every URL/asset path must be relative (`./...`) so GitHub Pages (`/carnation-app/`) works seamlessly online and offline.
- **No `localStorage` for heavy data or photos:** Always use `IndexedDB` (`CarnationDB`).
- **Keep files modular:** Future phases add focused modules (e.g., `js/people.js`, `js/orders.js`, `js/slips.js`, `js/khata.js`) rather than bloating one giant file.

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
- **Database:** `IndexedDB` (`CarnationDB`, v1) with JSON backup/restore.
- **Build Strategy:** 4 clean phases across multiple sessions.
- **UI/UX Style (v1.0.3):** Default **Dark Theme** (Light mode optional in Settings/Drawer), restrained velvet-burgundy & champagne-gold palette, larger embossed Dashboard stat cards, Hamburger slide-out drawer, floating Back + Scroll-to-Top buttons, Android Back (`popstate`) support, and horizontal swipe gestures.
