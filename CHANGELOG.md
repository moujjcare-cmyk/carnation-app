# Changelog (تبدیلیوں کی تاریخ)

All notable updates to **Carnation By Hina (`carnation-app`)** are recorded here.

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
