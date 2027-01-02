# Next Tasks & Live Checklist (کام کی چیک لسٹ)

> **Instructions:** Update `[ ]` → `[x]` as each feature is built and verified.
> Whenever the user mentions a missing feature, tweak, or reminder mid-chat, **add it immediately under "User Reminders & Missed Items" below**.

---

## Phase 1 — Foundation, Icon, Memory Files & GitHub Pages (`v1.0.0`)
- [x] Create public GitHub repository `moujjcare-cmyk/carnation-app`
- [x] Generate luxury text-free Carnation icon (`icon-192.png`, `icon-512.png`, `icon-maskable-512.png`)
- [x] Write living memory files (`PROJECT_PLAN.md`, `NEXT_TASKS.md`, `CHANGELOG.md`, `README.md`)
- [x] Build clean mobile-first 5-tab PWA shell (`index.html`, `css/style.css`, `js/app.js`)
- [x] Build bilingual Urdu (RTL default) / English (LTR) switcher (`js/i18n.js`)
- [x] Build `IndexedDB` storage engine (`js/storage.js`) with JSON Export & Import
- [x] Configure GitHub Pages-safe `manifest.json` (`short_name: "Carnation"`) and relative `sw.js`
- [x] Verify JS syntax, JSON validity, and PNG dimensions
- [x] Push to GitHub `main` and enable GitHub Pages

---

## Phase 2 — People, Design Library & Orders Core (`v1.1.0`)
- [x] Build **People** module (`js/people.js`):
  - [x] Customers CRUD (name, phone/WhatsApp, address, saved garment measurements)
  - [x] Karigars CRUD (name, phone, craft specialty: Zardozi, Adda, Paint, etc.)
  - [x] Tailors CRUD (name, phone, specialty/notes)
  - [x] Person profile view showing linked orders & pending balance
- [x] Build **Design Library** inside Khata & Designs (`js/designs.js`):
  - [x] Add/edit/delete designs with compressed photo (stored in IndexedDB)
  - [x] Store default garment type, craft, fabric & pre-costing estimate
- [x] Build **Orders Core** (`js/orders.js`):
  - [x] `+ New Order` form (auto-numbered, e.g., `CRN-0001`)
  - [x] Auto-fill saved measurements when selecting a Customer
  - [x] Auto-fill photo & estimate when selecting a Design
  - [x] 6-stage pipeline filter & quick status advancement (`New` → `Fabric` → `Karigar` → `Tailor` → `Ready` → `Delivered`)
  - [x] Assign Karigar, Tailor, deadlines, fabric & vendor notes, total/advance/balance
- [x] Master data quick lists in Settings + inline smart combos with Add/Edit/Delete & duplicate checks (`js/masterdata.js`)

---

## Phase 3 — Order Diary Timeline & 3 Role-Based Slips (`v1.3.0`)
- [x] Build **Order Instructions & Diary Timeline** inside every order (`js/diary.js`):
  - [x] Add note with role tag: `Customer` (`گاہک`), `Karigar` (`کاریگر`), `Tailor` (`درزی`), `Date Change` (`ڈیٹ تبدیلی`)
  - [x] Pin/Unpin critical instructions to stay visible at top of order
  - [x] Attach reference photos / WhatsApp screenshots to notes (IndexedDB + zoom modal)
  - [x] Voice-to-Text dictation button (Urdu/English Web Speech API where supported)
  - [x] Delivery Date History log (old date → new date → reason) + auto-log on Order edit
- [x] Build **3 Role-Based Slips** (`js/slips.js`) — Share to WhatsApp, Copy & Print/PDF:
  - [x] **Customer Confirmation Slip** (Order #, design, color, price/advance/balance, delivery date, customer notes)
  - [x] **Karigar Work Slip** (Photo, fabric, Karigar-tagged notes, deadline — NO customer name/price)
  - [x] **Tailor Slip** (Measurements, fabric, Tailor-tagged notes, deadline — NO price/Karigar rate)
- [ ] *(Optional future idea)* Lightweight paste-chat splitter helper (without heavy standalone Vault tab)

---

## Phase 4A — Fabric Calculator, Blueprint Diff, Two-Sided Payments & Working Capital (`v1.4.0`)
- [x] Build **Fabric Estimate & Yardage Calculator** (`js/fabric.js`):
  - [x] Garment yardage presets (`Anarkali`, `Lehenga`, `Maxi/Pishwas`, `Sharara/Gharara`, `Shalwar Kameez`, `Saree`, `Kaftan`, `Sherwani`, `Waistcoat`)
  - [x] Editable per-piece breakdown (part, fabric, vendor/market, qty, yds/m, rate/unit, auto cost)
  - [x] Auto-syncs total fabric cost into Order `fabricCost`, `Total Cost` & `Est. Profit`
- [x] Upgrade **Master Design Blueprint & Customization Diff** (`js/designs.js`, `js/orders.js`):
  - [x] Designs save default color, lead time days, standard fabric recipe, and est. fabric/karigar/tailor costs
  - [x] Selecting a design in Order clones the recipe without modifying the master design
  - [x] Automatic **Customizations from Master Design** diff box + custom notes saved on Order
  - [x] Safe non-price customizations & qty-only fabric breakdown included on all 3 role-based slips (`js/slips.js`)
- [x] Add **Two-Sided Order Payments** (`fabricPaid`, `karigarAdvance`, `tailorAdvance`, clarified Customer Advance Received) + split Finance Summary in Order Detail
- [x] Add **Working Capital / Opening Cash** setting (`meta.workingCapital`) in Settings ready for Phase 4B cashbox auto-linking

---

## Phase 4B — Auto-Linked Khata, Working Capital Cashbox & Dashboard Alerts (`v1.5.0`)
- [x] Build **Auto-Linked Khata / Ledger** (`js/khata.js`):
  - [x] Cashbox summary: Opening Cash (Working Capital) + Customer Received − (Fabric Paid + Karigar/Tailor Paid + Manual Expenses) = **Live Cash in Hand**
  - [x] Customer advance & balance payments auto-synced with Orders (with Payment Method: Cash/JazzCash/EasyPaisa/Bank/Other & Work Stage at Payment)
  - [x] Karigar, Tailor & Fabric/Vendor cost payouts (cash/credit due) auto-synced with Orders + idempotent legacy seed
  - [x] Color-coded financial rows & summary views (Customer Emerald, Fabric Sky Blue, Karigar Gold, Tailor Plum) honoring Privacy mode
  - [x] Simple payment receipt share to WhatsApp + role-safe own payment proof on all 3 Slips (`js/slips.js`)
  - [x] Accurate per-role balance & payment history on Person Profiles (`js/people.js`)
- [x] Upgrade **Dashboard**:
  - [x] Live counts (Active, With Karigar, With Tailor, Pending Balance) + Cashbox bar
  - [x] Upcoming deliveries (next 7 days) & overdue alerts (`deliveryDate`, `karigarDeadline`, `tailorDeadline`)
  - [x] Quick `+ New Order` floating/prominent button
- [ ] Full **Legacy JSON Import** (optional mapper for old `Carnation By Hina` v51 backup if needed)
- [ ] End-to-end mobile & offline verification on GitHub Pages

---

## Phase 4C — Dedicated Comparison & Rate Book System (`js/compare.js`) & Built-in Guide (`v1.6.0`)
- [x] Build 3-tab **Comparison & Rate Book** module (`js/compare.js`, auto-fed from Order history + manual quotes in `meta.rateQuotes`):
  - [x] **Fabric & Market Rate Compare:** Select fabric → compare rates across Azam Cloth Market / Liberty / vendors with lowest rate highlighted
  - [x] **Karigar Compare:** Compare artisans by craft (avg rate, completed orders, on-time vs late, quality notes)
  - [x] **Tailor Compare:** Compare tailors by garment type (stitching rate, turnaround, notes)
- [x] Inline quick **"Compare"** helper buttons inside Order Form for Fabric, Karigar, and Tailor selection (preserves unsaved form state)
- [x] Built-in offline bilingual **Step-by-Step User Guide** (`js/guide.js` + `USER_GUIDE.md`) accessible from Drawer & Settings
- [x] Diary mini-labels distinguishing new-note tag picker (4 buttons) vs saved-notes filter (5 buttons) + `Last backup` timestamp in Settings

---

## User Reminders & Missed Items (صارف کی یادداشتیں)
> Any point the user notices is missing or wants adjusted goes right here immediately.

- [x] `v1.0.1` — Storage size `4.08 MB` دکھا رہا تھا (دیگر `github.io` ایپس کے مشترکہ کیش کی وجہ سے)؛ درست کر دیا گیا تاکہ صرف **CarnationDB** کا اپنا سائز دکھے (`0 KB`)۔
- [x] `v1.0.1` — ڈیش بورڈ پر صرف **"Welcome Carnation"** (`خوش آمدید کارنیشن`) رکھا گیا، اضافی ٹیکسٹ ہٹا دیا گیا۔
- [x] `v1.0.1` — موبائل Chrome پر Light mode کے لیے `color-scheme` فکس شامل کر دیا گیا۔
- [x] `v1.0.2` — ڈیش بورڈ سے اضافی "Welcome Carnation" بینر مکمل ہٹا دیا گیا تاکہ 4 کارڈز سیدھا اوپر نظر آئیں۔
- [x] `v1.0.3` — ڈارک تھیم کو ڈیفالٹ بنا دیا گیا، ڈیش بورڈ کے 4 کارڈز بڑے اور ایمبوزڈ کر دیے گئے، ہیم برگر مینیو ڈراؤر، فلوٹنگ بیک اور اسکرول-ٹو-ٹاپ بٹنز، اور سوائپ جیسچرز شامل کر دیے گئے۔
- [x] `v1.1.0` — اوپر والی ہیڈر لائن کو مزید ایمبوز کر دیا گیا اور ڈیش بورڈ کے 4 کارڈز کو اسکرول کرنے پر بھی اوپر **اسٹکی (Sticky)** رکھ کر ہلکا کمپیکٹ کر دیا گیا۔
- [x] `v1.1.1` — **اہم فکس:** کسٹمر اور آرڈر فارم میں `name="length"` کا `form.elements.length` سے ٹکراؤ ختم کر دیا گیا، سیو/منسوخ بٹن موبائل فارم کے نیچے **اسٹکی** کر دیے گئے، اور ٹوسٹ میسج کا `z-index` فارم سے اوپر کر دیا گیا۔
- [x] `v1.2.0` — **پہلے سے بھری ڈراپ ڈاؤن لسٹیں (Add/Edit/Delete)**، تمام انٹریز پر **ڈپلیکیٹ چیک**، آرڈر میں **کپڑا لاگت + کل لاگت + بقایا + منافع**، کاریگر/درزی کا **`+` فوری ایڈ بٹن**، اور واٹس ایپ بٹن / کسٹمر لیبل فکس مکمل۔
- [x] `v1.3.0` — **لائیو ٹائپ-اَہیڈ ڈپلیکیٹ الرٹ** (2-3 حروف یا فون کے 4 ہندسوں پر فوراً موجودہ ریکارڈ دکھائیں) تمام فارمز (کسٹمر، کاریگر، درزی، ڈیزائن، آرڈر، ماسٹر لسٹیں) میں شامل + مکمل **مرحلہ 3 (آرڈر ڈائری اور 3 الگ واٹس ایپ/پرنٹ پرچیاں)**۔
- [x] `v1.4.0` — **مرحلہ 4A مکمل:** کپڑے کا **گز × ریٹ کیلکولیٹر** (گارمنٹ ٹیمپلیٹس کے ساتھ)، **ماسٹر ڈیزائن بلیو پرنٹ و تبدیلیوں کا موازنہ (Customization Diff)**، دو طرفہ ادائیگیاں (**کپڑا ادا / کاریگر ایڈوانس / درزی ایڈوانس**)، اور سیٹنگز میں **ورکنگ کیپیٹل / ابتدائی نقد بیلنس** شامل۔
- [x] `v1.4.1` — **موبائل UI پالش:** کسٹمر ایڈوانس اور قیمت والا باکس فارم کے اوپر منتقل + آرڈر ڈیٹیل میں **1-ٹَیپ ایڈوانس/ادائیگی اپڈیٹ** بٹن، فیبرک کیلکولیٹر کا ڈبل ہیڈر ختم اور سمری بیج اوپر منتقل، وینڈر آٹو سنک + مختصر ڈراپ ڈاؤن لیبل، کاریگر/درزی کے 2-کالم گرڈ، اور `Lenhagh` جیسے املا پر بھی لہنگا پری سیٹ میچ۔
- [x] `v1.5.0` — **مرحلہ 4B مکمل:** **آٹو لنک کھاتہ و ورکنگ کیپیٹل کیش باکس** (`js/khata.js`)، **رنگ دار فنانشل قطاریں** (گاہک سبز، فیبرک نیلا، کاریگر گولڈ، درزی جامنی)، **ادائیگی کا ذریعہ (`Cash / JazzCash / EasyPaisa / Bank / Other`)** اور **ادائیگی کے وقت کام کا مرحلہ**، تینوں پرچیوں میں صرف متعلقہ پارٹی کا پیمنٹ ثبوت (مکمل رازداری کے ساتھ)، واٹس ایپ رسید، پروفائل بیلنس/ہسٹری، اور **ڈیش بورڈ ڈلیوری الرٹس**۔
- [x] `v1.5.1` — **فوری فکس:** ڈیزائن ایڈٹ کرتے وقت **منسلک آرڈرز پر نام/لباس آٹو اپڈیٹ** چیک باکس، کاریگر/درزی پروفائل میں **ان کی اپنی ڈیڈلائن** (گاہک ڈلیوری ڈیٹ کی بجائے)، اور ڈیزائن کارڈز پر بہتر ٹیکسٹ ریپ۔
- [x] `v1.5.2` — ایپ اسٹارٹ اپ اور JSON ریسٹور پر منسلک آرڈرز کا ڈیزائن نام خودکار سنک (`syncLinkedOrders`).
- [x] `v1.6.0` — **مرحلہ 4C مکمل (تمام 4 مراحل مکمل!):** الگ **کمپیریزن اور ریٹ بُک سسٹم** (`js/compare.js`) + آرڈر فارم میں فوری **موازنہ** بٹن، ایپ کے اندر آف لائن **مرحلہ وار گائیڈ** (`js/guide.js` + `USER_GUIDE.md`)، ڈائری ٹیگز و فلٹرز کی واضح لیبلز، اور سیٹنگز میں **آخری بیک اپ** کی تاریخ۔
- [x] `v1.6.1` — **مکمل وینڈرز (دکاندار + مارکیٹ + ایڈریس + فون) اور کپڑے کی ورائٹیز/گرام:** `People` میں چوتھا **`وینڈرز`** ٹیب + آرڈر فارم میں **`+`** فوری ایڈ سب-ماڈل، `masterData.markets` (پرانے `vendors` سے خودکار مائیگریشن)، `masterData.fabricVarieties` (`60g`–`250g`, `Pakistani`, `Imported`, وغیرہ)، فیبرک کیلکولیٹر/ڈیزائن/آرڈر/پرچیوں/کمپیریزن میں گرام کے حساب سے الگ موازنہ (اور پرچیوں میں مکمل رازداری برقرار)۔
- [x] `v1.6.2` — **اسمارٹ ری یوزیبل نوٹس بینک (`js/notes.js`):** 6 الگ ہیڈز (`کسٹمر / کاریگر / درزی / وینڈر / آرڈر / پیمنٹ`)، صفر کلسٹر بند رہنے والا **`تیز نوٹس ▾`** ملٹی سلیکٹ ٹرے (2–4+ خوبیاں ٹَیپ کر کے جوڑیں/ہٹائیں)، لکھتے وقت لائیو تجویز، مختصر جملوں کی **خودکار سیکھنے (Auto-Learn)** کی سہولت، **`+`** 1-ٹَیپ سیو اور **`⚙`** ایڈ/ایڈٹ/ڈیلیٹ منیجر (سیٹنگز کارڈ سمیت)۔
- [x] `v1.6.3` — **108 بھرپور بوٹیک نوٹس آپشنز + `.,` فکس:** چھوں ہیڈز میں 108 عملی پاکستانی کڑھائی/ٹیلرنگ آپشنز شامل (`SEED_VERSION = 2` نان-ڈسٹرکٹو مرج تاکہ پرانے کسٹم نوٹس ضائع نہ ہوں)، ٹرے اسکرول ایبل (`max-height: 220px`)، اور `"Good work done."` کے ساتھ `.,` کی صفائی۔
- [x] `v1.6.3` — **ایک ہی مستقل بیک اپ فائل مخصوص فولڈر میں اور آٹو سیو (`js/backup.js`):** بار بار تاریخ والی نئی فائلیں ختم، اب مستقل نام `carnation-backup.json`۔ ڈیسک ٹاپ/سپورٹڈ براؤزرز پر File System Access API (`showSaveFilePicker` + محفوظ handle) سے اسی ایک فائل میں خودکار overwrite (ڈیباؤنسڈ آٹو سیو)، اور موبائل پر IndexedDB instant آٹو سیو + Share Sheet۔
- [x] `v1.6.3` — **ہفتہ وار گوگل ڈرائیو فولڈر بیک اپ:** 7 دن بعد ڈیش بورڈ پر یاد دہانی بینر + مخصوص `Carnation Backups` گوگل ڈرائیو فولڈر سیٹنگز اور 1-ٹَیپ **`گوگل ڈرائیو / فولڈر میں شیئر کریں`** بٹن۔
- [x] `v1.6.4` — **ملٹی فوٹو، ڈائریکٹ کیمرہ اور اسمارٹ کمپریشن (`js/photos.js`):** آرڈر فارم/ڈیٹیل (8)، ڈیزائن لائبریری (8)، آرڈر ڈائری (6)، اور تینوں پرچیوں (مکمل رازداری کے ساتھ) میں کئی تصاویر، **`کیمرہ`** سے براہ راست تصویر، **`گیلری (کئی)`** ملٹی سلیکٹ، خودکار ایڈاپٹیو JPEG کمپریشن (~80–120 KB)، **`مین` (Cover)** سیٹنگ، گنتی بیجز، اور فل اسکرین **Lightbox** زوم شامل کر دیا گیا۔
- [x] `v1.7.0` — **پیس-بائے-پیس آرڈر پائپ لائن، آؤٹ سورسڈ کاریگر رولز، 8 مراحل و اسٹیج ٹائم لائن (`js/pipeline.js`):** ڈیش بورڈ سے **`Build Roadmap`** کو سیٹنگز → ایپ کی معلومات (بند سیکشن) میں منتقل کر کے ڈیش بورڈ پر **لائیو آرڈر پائپ لائن (8 مراحل)** اور **اس وقت باہر پڑے ہوئے کام (`Currently Out`)** کارڈز لگا دیے گئے۔ `masterData.crafts` میں `Dyeing`, `Rafoogar`, `Tracing / Chhapai`, `Pico / Finishing`, `Dry Clean / Steam Press`, `Machine Embroidery`, `Lace / Tassels / Finishing` شامل + نئی لسٹیں `garmentPieces` اور `workProcesses`۔ ہر آرڈر میں دوپٹہ/قمیض/بارڈر وغیرہ کی الگ الگ دینے، متوقع واپسی اور وصولی کی تاریخیں، **`✓ وصول ہوا`**، فوری نیا کاریگر ایڈ، اور خودکار **Stage History**۔
- [x] `v1.7.1` — **رول کے مطابق اسمارٹ کوئک نوٹس، فلٹر چپس اور یاد دہانی کارڈ:** `Dyeing`, `Rafoogar`, `Tracing / Chhapai`, `Pico / Finishing`, `Dry Clean`, `Machine`, اور `Paint` منتخب کرتے ہی **`تیز نوٹس ▾`** میں سب سے اوپر اسی کام کی **خاص خوبیاں** خودکار آ جاتی ہیں۔ **`لوگ → کاریگر`** میں ڈائنامک رول فلٹر چپس اور کارڈز پر مختصر نوٹس پریویو، **`+ حصہ بھیجیں`** میں **متعلقہ ماہرین کے چپس**، اور آرڈر و پائپ لائن دونوں میں بندہ چنتے ہی اس کا **خاصیت اور یاد دہانی کارڈ** شامل + ڈیش بورڈ اسٹیج لیبلز کی 2-لائن سیٹنگ اور نیچے فلوٹنگ بٹنز کا فاصلہ بہتر کیا گیا۔
- [x] `v1.7.2` — **مکمل 12 ابواب کا آف لائن ایپ مینول + الگ `اردو` / `English` موڈ (`js/guide.js` + `USER_GUIDE.md`):** مینیو ڈراؤر (`☰`) اور سیٹنگز سے کھلنے والا مکمل مینول جس کا اپنا آزاد **`اردو` | `English`** سوئچ ہے (پوری ایپ انگلش میں ہونے کے باوجود بھی مینول صاف اردو `RTL` میں پڑھا جا سکتا ہے) + لائیو **سرچ بار** اور **`سب کھولیں / سب بند کریں`** بٹن۔
- [x] `v1.8.0` — **5 بڑی سہولیات یکجا شامل:** (1) پائپ لائن اخراجات کی کل لاگت/خالص منافع میں شمولیت + 1-ٹَیپ کھاتہ (`partyType: 'pipeline'`) سنک، (2) آف لائن `<canvas>` سے **تصاویر والی ہائی ریز پرچی (JPEG)** واٹس ایپ پر شیئر/ڈاؤن لوڈ (`js/slips.js` — سخت رازداری برقرار)، (3) آرڈر **`تیار`** ہونے پر 1-ٹَیپ **"تیار ہے + بقایا" واٹس ایپ پیغام** بینر (`buildReadyMessage`)، (4) کھاتہ میں کھلنے والا **ماہانہ کاروباری خلاصہ** (`‹ / ›` ماہانہ سوئچ)، اور (5) **`ہولڈ (hold)`** و **`کینسل (cancelled)`** آرڈر اسٹیٹس (الارٹس/بقایا/منافع سے الگ، حقیقی کیش ہسٹری محفوظ)۔
- [x] `v1.9.0` — **اسمارٹ ڈیزائن نام، رنگ ویرینٹس، مکمل پروڈکشن لاگت اور کارڈ پر کاسٹ پرائس (`js/design-studio.js`):** `✨ نام تجویز` (4 اسٹائلز: رنگ/فلورل، 128+ شاہی اردو نام، کام+لباس، کلیکشن؛ صفر ڈپلیکیٹ)، کور تصویر سے آف لائن رنگ کی پہچان، ملتے جلتے ناموں کا فزی الرٹ، کلژن فری کوڈ + **`+ نیا رنگ / Variant`** کلوننگ (`DSN-03 → DSN-03B`)، 10 کیٹگریز کے **اضافی پروڈکشن اخراجات** (ڈائنگ پیور/عام، لیس، پیچ، رائیڈر، ٹریسنگ وغیرہ — ڈیزائن/آرڈر/کھاتہ میں مکمل سنک، پرچیوں میں مکمل رازداری برقرار)، لائیو پرافٹ/مارجن پریویو، اور ڈیزائن کارڈ پر سیلنگ پرائس کے نیچے چھوٹی الگ رنگ (ٹیل/نیلی) کاسٹ پرائس۔
- [x] `v2.0.0` — **مکمل ایپ انٹیگریشن (ڈیزائن ↔ کمپیریزن ↔ لوگ ↔ آرڈرز):** `js/compare.js` میں ڈیزائن ریٹس (`DSN-XX` بیج)، **چوتھا ٹیب (`ڈائنگ / اضافی`)**، **`سب / صرف آرڈرز / صرف ڈیزائنز`** فلٹر، گز (`yards`) ڈسپلے فکس، کینسل آرڈرز سے تحفظ، اور کلک کر کے سیدھا آرڈر/ڈیزائن کھولنے کی سہولت۔ ڈیزائن فارم میں اختیاری **`معیاری کاریگر / درزی`**، اندرونی **`Compare`** بٹن، کارڈ پر **`آرڈرز` کی گنتی**، آرڈر ڈیٹیل میں **`ڈیزائن لائبریری میں محفوظ کریں` / `اصل ڈیزائن کھولیں`**، اور وینڈر/کاریگر/درزی پروفائلز میں **منسلک ڈیزائنز اور ریٹس**۔
- [x] `v2.1.0` — **ایڈٹ ایبل اضافی اخراجات (`extraCostHeads`)، رول کے مطابق پرچی آئٹمز، ریورس فی گز کیلکولیٹر، فوری جمع اور `سلائی شامل ہے`:** `masterData.extraCostHeads` (`SEED_VERSION = 3`، 14 بوٹیک ڈیفالٹس: `سلپ/استر`, `پلتا`, `کرن/گوٹا/لیس`, `بیڈز/موتی/میٹیریل`, `بیڈز ڈائنگ` وغیرہ + `⚙` ایڈ/ایڈٹ/ڈیلیٹ)، ہر لائن کے ساتھ بدلنے کے قابل **`درزی پرچی / کاریگر پرچی / صرف اندرونی`** ٹیگ (**سخت رازداری:** صرف نام و نوٹ، صفر قیمت یا `calcExpr`)، محفوظ صفر-`eval` جمع/حساب (`1000+2000+2000` → `5000`, `1180+1180` → `2360`)، بغیر گز سیدھی کل رقم + **ریورس `Rate / yd`** خودکار کیلکولیشن + منی بوٹیک **`🧮 کیلکولیٹر`**، **`سلائی بھی شامل ہے (Making + Stitching اکٹھا)`** چیک باکس، اور ڈیزائن بمقابلہ آرڈر اضافی آئٹم ناموں کا **صفر قیمت Diff**۔
- [ ] *(مستقبل کا اختیاری خیال)* اگر صارف چاہے تو ڈیزائن تصویر اپلوڈ کرتے ہی AI سے خودکار تفصیل تجویز کرنے والا آن لائن آپشن۔
