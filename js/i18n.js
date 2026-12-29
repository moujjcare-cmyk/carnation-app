/**
 * Carnation By Hina — Bilingual Dictionary (Urdu RTL default / English LTR)
 */
(function () {
  const TRANSLATIONS = {
    ur: {
      appTitle: 'Carnation',
      appSubtitle: 'کڑھائی اور ٹیلرنگ بوٹیک',
      installBtn: 'انسٹال',
      langToggle: 'EN',
      privacyTitle: 'رقم چھپائیں / دکھائیں',

      // Bottom Nav Tabs
      navDashboard: 'ڈیش بورڈ',
      navOrders: 'آرڈرز',
      navPeople: 'لوگ',
      navKhata: 'کھاتہ و ڈیزائن',
      navSettings: 'سیٹنگز',

      // Dashboard
      dashGreetingTitle: 'خوش آمدید کارنیشن',
      dashGreetingSub: '',
      statTotalOrders: 'کل آرڈرز',
      statWithKarigar: 'کاریگر کے پاس',
      statWithTailor: 'درزی کے پاس',
      statPendingBalance: 'بقایا رقم',
      currencyPrefix: 'Rs ',

      // Quick Actions
      quickActionsTitle: 'فوری ایکشنز',
      btnBackupQuick: 'JSON بیک اپ',
      btnOpenSettings: 'سیٹنگز کھولیں',
      btnPreviewSlips: '3 پرچیوں کا اصول',

      // Roadmap Card
      roadmapTitle: 'تیاری کے مراحل (4 مراحل)',
      roadmapBadge: 'مرحلہ 1 مکمل',
      phase1Title: 'مرحلہ 1: بنیاد، نیا آئیکن، میموری فائلیں',
      phase1Status: 'مکمل',
      phase2Title: 'مرحلہ 2: لوگ، ڈیزائن لائبریری اور آرڈرز',
      phase2Status: 'اگلا مرحلہ',
      phase3Title: 'مرحلہ 3: آرڈر ڈائری اور 3 الگ پرچیاں',
      phase3Status: 'باقی',
      phase4Title: 'مرحلہ 4: خودکار کھاتہ، الرٹس اور فائنل پالش',
      phase4Status: 'باقی',

      // Orders Preview
      ordersTitle: 'آرڈرز (سسٹم کا مرکز)',
      ordersSub: 'ہر آرڈر اپنی مکمل فائل ہو گا — ناپ، ڈیزائن، ہدایات اور 3 الگ پرچیاں ایک ہی جگہ۔',
      stageNew: 'نیا آرڈر',
      stageFabric: 'کپڑا',
      stageKarigar: 'کاریگر',
      stageTailor: 'درزی',
      stageReady: 'تیار',
      stageDelivered: 'ڈیلیور',
      ordersPhaseNoteTitle: 'مرحلہ 2 اور 3 میں یہاں شامل ہو گا:',
      ordersBullet1: 'گاہک چنتے ہی اس کا پرانا ناپ خودبخود بھر جائے گا',
      ordersBullet2: 'آرڈر ڈائری: تاریخ، ٹیگ (گاہک / کاریگر / درزی / ڈیٹ تبدیلی) اور Pin نوٹس',
      ordersBullet3: 'ایک کلک پر 3 الگ واٹس ایپ / پرنٹ پرچیاں',
      slipsStripTitle: '3 الگ پرچیوں کا نظام',
      slipCustomerTitle: 'گاہک کی پرچی',
      slipCustomerDesc: 'آرڈر، قیمت، ایڈوانس، بقایا، ڈیٹ اور طے شدہ ہدایات۔',
      slipKarigarTitle: 'کاریگر کی پرچی',
      slipKarigarDesc: 'ڈیزائن تصویر، کپڑا اور کاریگر کی ہدایات (نام یا قیمت نہیں)۔',
      slipTailorTitle: 'درزی کی پرچی',
      slipTailorDesc: 'ناپ، فٹنگ، لیس اور درزی کی ہدایات (قیمت یا کاریگر ریٹ نہیں)۔',

      // People Preview
      peopleTitle: 'لوگ (کسٹمرز، کاریگر، درزی)',
      peopleSub: 'ہر بندے پر کلک کرنے سے اس کے تمام آرڈرز اور کھاتہ ایک ساتھ نظر آئے گا۔',
      subCustomers: 'کسٹمرز',
      subKarigars: 'کاریگر',
      subTailors: 'درزی',
      peopleCustomersDesc: 'گاہک کا نام، واٹس ایپ نمبر، اور محفوظ شدہ ناپ تاکہ ہر آرڈر میں دوبارہ لکھنا نہ پڑے۔',
      peopleKarigarsDesc: 'کاریگر کی معلومات، کام کی قسم (زردوزی، اڈہ ورک، پینٹ) اور اس کے ذمے آرڈرز۔',
      peopleTailorsDesc: 'درزی کا رابطہ، خاصیت اور اس کے پاس زیرِ سلائی آرڈرز کا حساب۔',
      comingInPhase2: 'مرحلہ 2 میں فعال ہو گا',

      // Khata & Designs Preview
      khataTitle: 'کھاتہ اور ڈیزائن لائبریری',
      khataSub: 'آرڈر میں ایڈوانس یا ادائیگی لکھتے ہی کھاتہ خود اپڈیٹ ہو گا — دو بار انٹری نہیں۔',
      subKhata: 'کھاتہ',
      subDesigns: 'ڈیزائن لائبریری',
      khataTabDesc: 'گاہک سے وصول طلب، کاریگر/درزی/کپڑے کے واجبات اور منافع کا خودکار حساب (مرحلہ 4)۔',
      designsTabDesc: 'اپنے خاص ڈیزائن تصاویر اور تخمینہ لاگت کے ساتھ محفوظ کریں اور ایک کلک میں نئے آرڈر پر لگائیں (مرحلہ 2)۔',
      comingInPhase4: 'مرحلہ 4 میں فعال ہو گا',

      // Settings
      settingsTitle: 'سیٹنگز اور بیک اپ',
      settingsSub: 'زبان، تھیم، اسٹوریج اور ڈیٹا بیک اپ یہیں سے کنٹرول کریں۔',
      settingLangLabel: 'زبان (Language)',
      settingLangHint: 'اردو (RTL) اور انگلش (LTR) کے درمیان بدلیں',
      settingThemeLabel: 'تھیم (Theme)',
      settingThemeHint: 'روشنی یا ڈارک موڈ منتخب کریں',
      themeLight: 'لائٹ',
      themeDark: 'ڈارک',
      settingPrivacyLabel: 'پرائیویسی موڈ',
      settingPrivacyHint: 'اسکرین پر پیسوں کے نمبر چھپائیں یا دکھائیں',
      privacyOn: 'چھپے ہوئے',
      privacyOff: 'ظاہر',
      storageTitle: 'موبائل اسٹوریج (IndexedDB)',
      storageOk: 'محفوظ اور فعال',
      storageRecordsLabel: 'کل محفوظ ریکارڈز:',
      storageUsageLabel: 'استعمال شدہ جگہ:',
      backupTitle: 'ڈیٹا بیک اپ اور ریسٹور',
      backupHint: 'آپ کا ڈیٹا صرف آپ کے موبائل میں محفوظ ہے — وقفے وقفے سے JSON بیک اپ ڈاؤن لوڈ کرتے رہیں۔',
      btnExportJson: 'JSON بیک اپ ڈاؤن لوڈ کریں',
      btnImportJson: 'JSON بیک اپ ریسٹور کریں',
      appInfoTitle: 'ایپ کی معلومات',
      appInfoVersion: 'ورژن: v1.0.3 (مرحلہ 1 — بنیاد)',
      appInfoMemory: 'پروجیکٹ پلان اور چیک لسٹ GitHub ریپوزٹری میں محفوظ ہیں۔',

      // Drawer & Floating Nav
      menuTitle: 'مینیو',
      drawerControlsTitle: 'فوری کنٹرولز',
      drawerThemeLabel: 'لائٹ / ڈارک تھیم',
      drawerLangLabel: 'زبان بدلیں (EN)',
      drawerPrivacyLabel: 'پرائیویسی آن / آف',
      drawerCloseTitle: 'مینیو بند کریں',
      drawerOpenTitle: 'مینیو کھولیں',
      btnBackTitle: 'واپس جائیں',
      btnTopTitle: 'اوپر جائیں',

      // Toasts
      toastExportSuccess: 'بیک اپ فائل ڈاؤن لوڈ ہو گئی',
      toastExportError: 'بیک اپ بنانے میں مسئلہ پیش آیا',
      toastImportSuccess: 'بیک اپ کامیابی سے ریسٹور ہو گیا',
      toastImportError: 'درست JSON بیک اپ فائل منتخب کریں',
      toastStorageError: 'اسٹوریج شروع نہیں ہو سکا',
      toastInstalled: 'Carnation ایپ انسٹال ہو رہی ہے',
      toastPrivacyOn: 'پرائیویسی موڈ آن — رقم چھپ گئی',
      toastPrivacyOff: 'پرائیویسی موڈ آف — رقم ظاہر ہے',
      toastOfflineReady: 'ایپ آف لائن استعمال کے لیے تیار ہے'
    },

    en: {
      appTitle: 'Carnation',
      appSubtitle: 'Embroidery & Tailoring Atelier',
      installBtn: 'Install',
      langToggle: 'اردو',
      privacyTitle: 'Hide / Show Amounts',

      // Bottom Nav Tabs
      navDashboard: 'Dashboard',
      navOrders: 'Orders',
      navPeople: 'People',
      navKhata: 'Khata & Designs',
      navSettings: 'Settings',

      // Dashboard
      dashGreetingTitle: 'Welcome Carnation',
      dashGreetingSub: '',
      statTotalOrders: 'Total Orders',
      statWithKarigar: 'With Karigar',
      statWithTailor: 'With Tailor',
      statPendingBalance: 'Pending Balance',
      currencyPrefix: 'Rs ',

      // Quick Actions
      quickActionsTitle: 'Quick Actions',
      btnBackupQuick: 'JSON Backup',
      btnOpenSettings: 'Open Settings',
      btnPreviewSlips: '3-Slip System',

      // Roadmap Card
      roadmapTitle: 'Build Roadmap (4 Phases)',
      roadmapBadge: 'Phase 1 Done',
      phase1Title: 'Phase 1: Foundation, New Icon & Memory Files',
      phase1Status: 'Done',
      phase2Title: 'Phase 2: People, Design Library & Orders',
      phase2Status: 'Next',
      phase3Title: 'Phase 3: Order Diary & 3 Role-Based Slips',
      phase3Status: 'Pending',
      phase4Title: 'Phase 4: Auto-Linked Khata, Alerts & Polish',
      phase4Status: 'Pending',

      // Orders Preview
      ordersTitle: 'Orders (Core Hub)',
      ordersSub: 'Each order is one complete file — measurements, design, instructions, and 3 separate slips.',
      stageNew: 'New',
      stageFabric: 'Fabric',
      stageKarigar: 'Karigar',
      stageTailor: 'Tailor',
      stageReady: 'Ready',
      stageDelivered: 'Delivered',
      ordersPhaseNoteTitle: 'Coming in Phase 2 & 3:',
      ordersBullet1: 'Auto-fill saved measurements when selecting a customer',
      ordersBullet2: 'Order Diary: dated notes with tags (Customer / Karigar / Tailor / Date Change) & Pin',
      ordersBullet3: 'One-click 3 separate WhatsApp / Print slips',
      slipsStripTitle: '3 Role-Based Slips',
      slipCustomerTitle: 'Customer Slip',
      slipCustomerDesc: 'Order details, price, advance, balance, date, and agreed instructions.',
      slipKarigarTitle: 'Karigar Slip',
      slipKarigarDesc: 'Design photo, fabric, and Karigar instructions (NO customer name or price).',
      slipTailorTitle: 'Tailor Slip',
      slipTailorDesc: 'Measurements, fit, trims, and Tailor instructions (NO price or Karigar rate).',

      // People Preview
      peopleTitle: 'People (Customers, Karigars, Tailors)',
      peopleSub: 'Tap any person to view all their linked orders and pending balance together.',
      subCustomers: 'Customers',
      subKarigars: 'Karigars',
      subTailors: 'Tailors',
      peopleCustomersDesc: 'Store client name, WhatsApp number, and saved measurements to reuse on future orders.',
      peopleKarigarsDesc: 'Artisan contacts, craft specialty (Zardozi, Adda, Paint), and assigned orders.',
      peopleTailorsDesc: 'Tailor contact details, specialty notes, and active stitching queue.',
      comingInPhase2: 'Active in Phase 2',

      // Khata & Designs Preview
      khataTitle: 'Khata & Design Library',
      khataSub: 'Recording an advance or payout inside an order updates Khata automatically — zero double entry.',
      subKhata: 'Khata',
      subDesigns: 'Design Library',
      khataTabDesc: 'Receivables, payables (Karigar / Tailor / Fabric), and profit summary (Phase 4).',
      designsTabDesc: 'Save signature designs with photos & cost estimates and apply to new orders in 1 tap (Phase 2).',
      comingInPhase4: 'Active in Phase 4',

      // Settings
      settingsTitle: 'Settings & Backup',
      settingsSub: 'Manage language, theme, storage health, and JSON backups here.',
      settingLangLabel: 'Language (زبان)',
      settingLangHint: 'Switch between Urdu (RTL) and English (LTR)',
      settingThemeLabel: 'Theme',
      settingThemeHint: 'Switch between Light and Dark mode',
      themeLight: 'Light',
      themeDark: 'Dark',
      settingPrivacyLabel: 'Privacy Mode',
      settingPrivacyHint: 'Hide or show monetary figures across screens',
      privacyOn: 'Hidden',
      privacyOff: 'Visible',
      storageTitle: 'Device Storage (IndexedDB)',
      storageOk: 'Active & Private',
      storageRecordsLabel: 'Total Saved Records:',
      storageUsageLabel: 'Storage Used:',
      backupTitle: 'Data Backup & Restore',
      backupHint: 'Your data stays strictly on this device — download a JSON backup regularly.',
      btnExportJson: 'Download JSON Backup',
      btnImportJson: 'Restore JSON Backup',
      appInfoTitle: 'App Info',
      appInfoVersion: 'Version: v1.0.3 (Phase 1 — Foundation)',
      appInfoMemory: 'Master plan and live checklist are tracked in GitHub.',

      // Drawer & Floating Nav
      menuTitle: 'Menu',
      drawerControlsTitle: 'Quick Controls',
      drawerThemeLabel: 'Light / Dark Theme',
      drawerLangLabel: 'Switch Language (اردو)',
      drawerPrivacyLabel: 'Privacy ON / OFF',
      drawerCloseTitle: 'Close Menu',
      drawerOpenTitle: 'Open Menu',
      btnBackTitle: 'Go Back',
      btnTopTitle: 'Scroll to Top',

      // Toasts
      toastExportSuccess: 'Backup JSON downloaded',
      toastExportError: 'Could not create backup',
      toastImportSuccess: 'Backup restored successfully',
      toastImportError: 'Please choose a valid JSON backup file',
      toastStorageError: 'Could not initialize device storage',
      toastInstalled: 'Installing Carnation app',
      toastPrivacyOn: 'Privacy mode ON — amounts hidden',
      toastPrivacyOff: 'Privacy mode OFF — amounts visible',
      toastOfflineReady: 'App is ready for offline use'
    }
  };

  let currentLang = 'ur';

  function t(key) {
    const dict = TRANSLATIONS[currentLang] || TRANSLATIONS.ur;
    return dict[key] || TRANSLATIONS.en[key] || key;
  }

  function applyLanguage(lang) {
    currentLang = lang === 'en' ? 'en' : 'ur';
    const isRtl = currentLang === 'ur';

    document.documentElement.lang = currentLang;
    document.documentElement.dir = isRtl ? 'rtl' : 'ltr';

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (key) {
        el.textContent = t(key);
      }
    });

    document.querySelectorAll('[data-i18n-title]').forEach((el) => {
      const key = el.getAttribute('data-i18n-title');
      if (key) {
        el.setAttribute('title', t(key));
        el.setAttribute('aria-label', t(key));
      }
    });

    return currentLang;
  }

  window.CarnationI18n = {
    TRANSLATIONS,
    t,
    applyLanguage,
    getLang: () => currentLang
  };
})();
