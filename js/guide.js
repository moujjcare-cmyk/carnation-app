/**
 * Carnation By Hina — Built-in Offline Bilingual User Guide (Phase 4C / v1.6.0)
 * Step-by-step instructions available anytime without internet.
 */
(function () {
  const I18N = window.CarnationI18n;
  const App = window.CarnationApp;

  const GUIDE_SECTIONS = {
    ur: [
      {
        title: '1. پہلی بار سیٹ اپ (شروعات کیسے کریں)',
        open: true,
        steps: [
          'نیچے والے "سیٹنگز" ٹیب میں جائیں۔',
          'اپنی پسند کے مطابق زبان (اردو / EN)، تھیم (ڈارک / لائٹ) اور پرائیویسی موڈ سیٹ کریں۔',
          '"ورکنگ کیپیٹل / ابتدائی بیلنس" میں وہ نقد رقم لکھیں جو کاروبار میں پہلے سے موجود ہے — یہ کھاتے کے Live Cash سے خودکار جڑ جائے گی۔',
          '"ڈراپ ڈاؤن لسٹیں (Master Lists)" کھول کر اپنے کپڑے، کڑھائی، گارمنٹس، رنگ اور وینڈرز کو حسبِ ضرورت شامل یا تبدیل کریں۔'
        ]
      },
      {
        title: '2. ڈیزائن لائبریری بلیو پرنٹ (ایک بار سیو، بار بار استعمال)',
        steps: [
          '"کھاتہ و ڈیزائن" ٹیب میں "ڈیزائن لائبریری" کھولیں اور "+ نیا" دبائیں۔',
          'ڈیزائن کی تصویر، کوڈ، نام، معیاری رنگ، تیاری کے دن، معیاری کپڑے کی تفصیل (Recipe) اور تخمینہ لاگت (کپڑا / کاریگر / درزی) محفوظ کریں۔',
          'جب کسی آرڈر میں یہ ڈیزائن منتخب ہوگا تو تصویر اور تمام تفصیل خودکار بھر جائے گی — اصل ڈیزائن کبھی خراب نہیں ہوگا۔',
          'اگر بعد میں آپ ڈیزائن کا نام تبدیل کریں تو "منسلک آرڈرز پر بھی نام اپڈیٹ کریں" والا چیک آن رکھیں تاکہ پچھلے آرڈرز خودکار اپڈیٹ ہو جائیں۔'
        ]
      },
      {
        title: '3. نیا آرڈر بنانے کا آسان مرحلہ وار طریقہ',
        steps: [
          'ڈیش بورڈ یا آرڈرز ٹیب سے "+ نیا آرڈر" دبائیں۔',
          'گاہک منتخب کریں (یا "+" بٹن سے فوراً نیا کسٹمر بنائیں) — اس کا پرانا ناپ خودکار آ جائے گا۔',
          'ڈیزائن منتخب کریں اور اوپر گولڈ باکس میں کل قیمت اور گاہک سے لیا ہوا ایڈوانس درج کریں۔',
          '"کپڑے کا تخمینہ و حساب" کھول کر "گارمنٹ گز بھریں" دبائیں اور مقدار × ریٹ لکھیں — کل کپڑے کی لاگت خودکار نکل آئے گی۔',
          'کاریگر اور درزی منتخب کریں، ان کی الگ الگ ڈیڈلائنز، ریٹ اور ایڈوانس درج کریں۔',
          'گاہک کی خاص تبدیلیاں "Customizations" باکس میں لکھیں اور محفوظ کر دیں۔'
        ]
      },
      {
        title: '4. آرڈر ڈائری و ہدایات (اوپر والے 4 اور نیچے والے 5 بٹنوں کا فرق)',
        steps: [
          'آرڈر کھولنے پر "آرڈر ڈائری و ہدایات" میں آپ کو دو قطاریں نظر آتی ہیں۔',
          'اوپر والی 4 بٹنوں والی قطار ("گاہک / کاریگر / درزی / ڈیٹ تبدیلی") نیا نوٹ لکھتے وقت یہ بتانے کے لیے ہے کہ یہ بات کس کی ہے یا کس کے لیے ہے۔',
          'نیچے والی 5 بٹنوں والی قطار ("سب / گاہک / کاریگر / درزی / ڈیٹ تبدیلی") پہلے سے محفوظ شدہ نوٹس کو فلٹر کر کے دیکھنے کے لیے ہے۔',
          'اہم باتوں کو "اوپر Pin کریں" پر ٹِک کر دیں تاکہ 2 ماہ بعد بھی سب سے اوپر واضح رہیں۔',
          'بول کر لکھنے کے لیے مائیک بٹن اور واٹس ایپ اسکرین شاٹ کے لیے تصویر والا بٹن استعمال کریں۔ "ڈیٹ تبدیلی" پر پرانی اور نئی تاریخ خود محفوظ ہو جاتی ہے۔'
        ]
      },
      {
        title: '5. 3 الگ پرچیاں اور رازداری (واٹس ایپ / پرنٹ)',
        steps: [
          'آرڈر کی تفصیل میں 3 الگ بٹن ہیں: "گاہک پرچی"، "کاریگر پرچی" اور "درزی پرچی"۔',
          'گاہک پرچی میں قیمت، ایڈوانس، بقایا، موجودہ کام کا مرحلہ اور اس کی پیمنٹس نظر آتی ہیں۔',
          'کاریگر پرچی میں صرف تصویر، کپڑے کی مقدار، کاریگر نوٹس، ڈیڈلائن اور اس کا اپنا ریٹ/ادائیگی ہوتی ہے — گاہک کا نام اور بیچنے کی قیمت کبھی نہیں جاتی۔',
          'درزی پرچی میں صرف ناپ، کپڑے کی مقدار، درزی نوٹس، ڈیڈلائن اور اس کا اپنا ریٹ/ادائیگی ہوتی ہے — قیمت اور کاریگر ریٹ کبھی نہیں جاتا۔'
        ]
      },
      {
        title: '6. پیمنٹس، کھاتہ اور ورکنگ کیپیٹل کیش باکس',
        steps: [
          'آرڈر سے یا کھاتہ ٹیب سے ہر ادائیگی (JazzCash / EasyPaisa / Bank / Cash) اور کام کے مرحلے کے ساتھ درج کریں۔',
          'آسان پہچان کے لیے ہر پارٹی کا الگ رنگ ہے: گاہک (سبز)، کپڑا (نیلا)، کاریگر (گولڈ)، درزی (جامنی)۔',
          'کیش باکس کا فارمولا: ابتدائی کیپیٹل + کل وصولی − کل ادائیگی = موجودہ کیش (Live Cash in Hand)۔',
          'کسی بھی ادائیگی پر "WA" بٹن دبا کر پارٹی کو فوراً رازداری سے محفوظ واٹس ایپ رسید بھیجیں۔'
        ]
      },
      {
        title: '7. کمپیریزن اور ریٹ بُک سسٹم',
        steps: [
          '"کھاتہ و ڈیزائن" ٹیب میں "کمپیریزن / ریٹس" کھولیں (یا مینیو ڈراؤر سے سیدھا جائیں)۔',
          'تین الگ ٹیبز ہیں: کپڑا و مارکیٹ ریٹس، کاریگر کمپیریزن، اور درزی کمپیریزن۔',
          'آرڈرز سے تمام ریٹس خودکار آ جاتے ہیں۔ بازار کا کوئی نیا ریٹ چیک کرنے کے لیے "+ ریٹ کوٹ شامل کریں" دبائیں۔',
          'سب سے سستے ریٹ یا اوسط ریٹ پر خودکار سبز "سب سے کم ریٹ" بیج لگ جاتا ہے۔ آرڈر بناتے وقت چھوٹے "موازنہ" بٹن سے فوراً پرانے ریٹس دیکھیں۔'
        ]
      },
      {
        title: '8. آف لائن استعمال، ڈیٹا بیس اور ہفتہ وار بیک اپ',
        steps: [
          'یہ ایپ آپ کے موبائل کے اندر محفوظ IndexedDB ڈیٹا بیس میں چلتی ہے — انٹرنیٹ نہ ہو تب بھی کھلتی اور کام کرتی ہے۔',
          'ایپ کے نئے ورژن یا کوڈ اپڈیٹ آنے سے آپ کا محفوظ ڈیٹا کبھی ڈیلیٹ نہیں ہوتا۔',
          'ہزاروں آرڈرز اور کمپریسڈ تصاویر آسانی سے موبائل میں محفوظ رہ سکتی ہیں۔',
          'حفاظت کے لیے ہفتے میں ایک بار سیٹنگز سے "JSON بیک اپ ڈاؤن لوڈ کریں" دبا کر فائل گوگل ڈرائیو یا واٹس ایپ خود کو بھیج لیں۔'
        ]
      }
    ],
    en: [
      {
        title: '1. First-Time Setup',
        open: true,
        steps: [
          'Open the Settings tab at the bottom.',
          'Set your preferred Language (Urdu / EN), Theme (Dark / Light), and Privacy mode.',
          'Enter your existing cash in "Working Capital / Opening Cash" — it auto-links to Live Cash in Khata.',
          'Use "Dropdown Lists (Master Lists)" to add, edit, or delete garments, crafts, fabrics, colors, and vendors.'
        ]
      },
      {
        title: '2. Design Library Blueprints',
        steps: [
          'Go to Khata & Designs → Design Library and tap "+ New".',
          'Save the photo, code, name, default color, lead days, standard fabric recipe, and estimated costs (Fabric / Karigar / Tailor).',
          'Selecting a design in a new order clones the blueprint safely without changing the original master design.',
          'When renaming a design, keep "Also update design name on linked orders" checked so older orders stay synced automatically.'
        ]
      },
      {
        title: '3. Creating an Order Step-by-Step',
        steps: [
          'Tap "+ New Order" from Dashboard or Orders.',
          'Select a customer (or tap "+" to quick-add) — their saved measurements auto-fill.',
          'Pick a design and enter Total Price & Customer Advance in the gold box near the top.',
          'Open "Fabric Estimate & Calc", apply a garment preset, and enter qty × rate — fabric cost updates automatically.',
          'Assign Karigar and Tailor with their own deadlines, rates, and advances.',
          'Record customer-specific tweaks in "Customizations" and save.'
        ]
      },
      {
        title: '4. Order Diary & Instructions (Top 4 Tags vs Bottom 5 Filters)',
        steps: [
          'Inside Order Diary, there are two separate pill rows.',
          'The TOP 4 buttons (Customer / Karigar / Tailor / Date Change) choose the tag for the NEW note you are adding.',
          'The BOTTOM 5 buttons (All / Customer / Karigar / Tailor / Date Change) filter previously saved notes below.',
          'Check "Pin to top" for critical instructions so they stay visible even 2 months later.',
          'Use Voice dictation and Photo attachment for fast entry. Date Changes log old → new delivery date automatically.'
        ]
      },
      {
        title: '5. 3 Role-Based Slips & Privacy',
        steps: [
          'Every order generates 3 tailored slips: Customer, Karigar, and Tailor.',
          'Customer Slip shows price, advance, balance, current work stage, and customer payment history.',
          'Karigar Slip shows only photo, qty-only fabric, Karigar notes, deadline, and Karigar own rate/payments — NO customer info or selling price.',
          'Tailor Slip shows only measurements, qty-only fabric, Tailor notes, deadline, and Tailor own rate/payments — NO selling price or Karigar rate.'
        ]
      },
      {
        title: '6. Payments, Khata & Live Cashbox',
        steps: [
          'Log every payment with method (Cash / JazzCash / EasyPaisa / Bank / Other) and work stage snapshot.',
          'Color coding makes scanning instant: Customer (Emerald), Fabric (Sky Blue), Karigar (Gold), Tailor (Plum).',
          'Formula: Opening Capital + Total In − Total Out = Live Cash in Hand.',
          'Tap the "WA" button beside any payment to send a role-safe WhatsApp receipt.'
        ]
      },
      {
        title: '7. Comparison & Rate Book',
        steps: [
          'Open Khata & Designs → Compare / Rates (or jump directly from the Hamburger Drawer).',
          'Compare across 3 tabs: Fabric & Markets, Karigars, and Tailors.',
          'Historical order rates appear automatically; use "+ Add Quote" to log extra market quotes without creating an order.',
          'The lowest rate / average is highlighted with a green badge. Use inline "Compare" buttons in the Order Form while pricing.'
        ]
      },
      {
        title: '8. Offline Mode, Storage & Weekly Backups',
        steps: [
          'Carnation runs offline using your device IndexedDB + Service Worker.',
          'Future code updates NEVER delete your saved IndexedDB records.',
          'Compressed photos and thousands of orders fit comfortably on your phone.',
          'Download a JSON Backup weekly in Settings and save a copy to Google Drive or WhatsApp for extra peace of mind.'
        ]
      }
    ]
  };

  function getSections(lang) {
    const useLang = lang === 'en' ? 'en' : 'ur';
    return GUIDE_SECTIONS[useLang] || GUIDE_SECTIONS.ur;
  }

  function renderGuideHtml(lang) {
    const sections = getSections(lang);
    return `
      <div class="form-stack">
        ${sections
          .map(
            (sec) => `
          <details class="collapsible-section guide-card" ${sec.open ? 'open' : ''}>
            <summary>
              <span>${App.escapeHtml(sec.title)}</span>
              <span>▾</span>
            </summary>
            <div class="collapsible-content">
              <ol class="guide-steps-list">
                ${sec.steps.map((s) => `<li>${App.escapeHtml(s)}</li>`).join('')}
              </ol>
            </div>
          </details>`
          )
          .join('')}
      </div>`;
  }

  function openGuide() {
    const lang = I18N.getLang();
    App.openModal(I18N.t('guideTitle'), renderGuideHtml(lang));
  }

  window.CarnationGuide = {
    getSections,
    renderGuideHtml,
    openGuide
  };
})();
