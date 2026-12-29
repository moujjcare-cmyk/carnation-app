/**
 * Carnation By Hina — Bilingual Dictionary (Urdu RTL default / English LTR)
 * Updated for Phase 2 (v1.1.1): People, Design Library & Orders Core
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
      statTotalOrders: 'کل آرڈرز',
      statWithKarigar: 'کاریگر کے پاس',
      statWithTailor: 'درزی کے پاس',
      statPendingBalance: 'بقایا رقم',
      currencyPrefix: 'Rs ',

      // Quick Actions
      quickActionsTitle: 'فوری ایکشنز',
      btnNewOrder: 'نیا آرڈر',
      btnAddShort: 'نیا',
      btnBackupQuick: 'JSON بیک اپ',
      btnOpenSettings: 'سیٹنگز کھولیں',

      // Roadmap Card
      roadmapTitle: 'تیاری کے مراحل (4 مراحل)',
      roadmapBadge: 'مرحلہ 2 مکمل',
      phase1Title: 'مرحلہ 1: بنیاد، نیا آئیکن، میموری فائلیں',
      phase1Status: 'مکمل',
      phase2Title: 'مرحلہ 2: لوگ، ڈیزائن لائبریری اور آرڈرز',
      phase2Status: 'مکمل',
      phase3Title: 'مرحلہ 3: آرڈر ڈائری اور 3 الگ پرچیاں',
      phase3Status: 'اگلا مرحلہ',
      phase4Title: 'مرحلہ 4: خودکار کھاتہ، الرٹس اور فائنل پالش',
      phase4Status: 'باقی',

      // Common actions
      save: 'محفوظ کریں',
      cancel: 'منسوخ',
      edit: 'تبدیل کریں',
      delete: 'حذف کریں',
      whatsapp: 'واٹس ایپ',
      close: 'بند کریں',
      searchOrders: 'آرڈر نمبر، گاہک یا ڈیزائن تلاش کریں...',
      searchCustomers: 'کسٹمر تلاش کریں...',
      searchKarigars: 'کاریگر تلاش کریں...',
      searchTailors: 'درزی تلاش کریں...',
      searchDesigns: 'ڈیزائن تلاش کریں...',
      confirmDelete: 'کیا آپ واقعی یہ ریکارڈ حذف کرنا چاہتے ہیں؟',
      requiredName: 'نام لکھنا ضروری ہے',
      savedOk: 'محفوظ ہو گیا',
      deletedOk: 'حذف ہو گیا',

      // Orders & Pipeline
      stageAll: 'سب',
      stageNew: 'نیا آرڈر',
      stageFabric: 'کپڑا',
      stageKarigar: 'کاریگر',
      stageTailor: 'درزی',
      stageReady: 'تیار',
      stageDelivered: 'ڈیلیور',
      overdueBadge: 'لیٹ!',
      noOrdersTitle: 'ابھی کوئی آرڈر نہیں',
      noOrdersDesc: 'پہلا آرڈر درج کریں — ناپ اور ڈیزائن خودبخود شامل ہو جائیں گے۔',
      orderFormNewTitle: 'نیا آرڈر بنائیں',
      orderFormEditTitle: 'آرڈر تبدیل کریں',
      orderDetailTitle: 'آرڈر کی تفصیل',
      orderCodeLabel: 'آرڈر نمبر',
      orderStageLabel: 'مرحلہ (Stage)',
      orderCustomerLabel: 'کسٹمر منتخب کریں',
      selectCustomer: '-- کسٹمر چنیں --',
      orderDesignLabel: 'ڈیزائن لائبریری سے (اختیاری)',
      selectDesign: '-- کوئی ڈیزائن چنیں --',
      orderDesignNameLabel: 'ڈیزائن / لباس کا نام',
      orderGarmentTypeLabel: 'لباس کی قسم',
      orderColorLabel: 'رنگ / شیڈ',
      orderDeliveryDateLabel: 'ڈیلیوری تاریخ',
      orderFabricLabel: 'کپڑا اور وینڈر تفصیل',
      orderKarigarLabel: 'کاریگر',
      selectKarigar: '-- کاریگر چنیں --',
      orderKarigarDeadlineLabel: 'کاریگر ڈیڈلائن',
      orderKarigarRateLabel: 'کاریگر ریٹ (Rs)',
      orderTailorLabel: 'درزی',
      selectTailor: '-- درزی چنیں --',
      orderTailorDeadlineLabel: 'درزی ڈیڈلائن',
      orderTailorRateLabel: 'درزی ریٹ (Rs)',
      orderTotalLabel: 'کل قیمت (Rs)',
      orderAdvanceLabel: 'ایڈوانس وصول (Rs)',
      orderBalanceLabel: 'بقایا رقم',
      orderPhotoLabel: 'ریفرنس تصویر',
      choosePhoto: 'تصویر منتخب کریں',
      removePhoto: 'ہٹائیں',
      orderMeasurementsTitle: 'ناپ (Measurements)',
      saveMeasurementsToCustomer: 'یہ ناپ کسٹمر کے پروفائل میں بھی محفوظ رکھیں',
      orderNotesLabel: 'ابتدائی ہدایات / نوٹس',
      autoFilledMeasurements: 'کسٹمر کا محفوظ شدہ ناپ خودبخود بھر گیا',
      autoFilledDesign: 'ڈیزائن کی تفصیل اور تصویر شامل ہو گئی',
      stageUpdated: 'آرڈر کا مرحلہ اپڈیٹ ہو گیا',
      phase3DiaryNote: 'مرحلہ 3 میں یہاں آرڈر ڈائری (ٹیگز + Pin + آواز) اور 3 الگ واٹس ایپ پرچیاں شامل ہوں گی۔',
      financeSummaryTitle: 'پیسوں کا حساب',
      assignmentTitle: 'ذمہ داری (کاریگر و درزی)',
      quickStageSwitch: 'مرحلہ تبدیل کریں',
      noCustomerOrders: 'ابھی اس سے منسلک کوئی آرڈر نہیں۔',
      newOrderForCustomer: 'اس کسٹمر کا نیا آرڈر',
      linkedOrdersTitle: 'منسلک آرڈرز',
      totalAmountShort: 'کل',
      advanceShort: 'ایڈوانس',
      balanceShort: 'بقایا',
      dueLabel: 'ڈیلیوری:',
      unassigned: 'مقرر نہیں',
      orderNeedCustomer: 'کسٹمر منتخب کریں یا ڈیزائن کا نام لکھیں',

      // People
      subCustomers: 'کسٹمرز',
      subKarigars: 'کاریگر',
      subTailors: 'درزی',
      addCustomerTitle: 'نیا کسٹمر',
      editCustomerTitle: 'کسٹمر تبدیل کریں',
      addKarigarTitle: 'نیا کاریگر',
      editKarigarTitle: 'کاریگر تبدیل کریں',
      addTailorTitle: 'نیا درزی',
      editTailorTitle: 'درزی تبدیل کریں',
      fieldName: 'نام',
      fieldPhone: 'فون / واٹس ایپ نمبر',
      fieldAddress: 'شہر / پتہ',
      fieldSpecialty: 'کام کی قسم / خاصیت',
      fieldNotes: 'اضافی نوٹس',
      savedMeasurementsLabel: 'محفوظ ناپ',
      ordersCountLabel: 'آرڈرز',
      noCustomersTitle: 'ابھی کوئی کسٹمر نہیں',
      noCustomersDesc: 'کسٹمر اور ان کا ناپ محفوظ کریں تاکہ ہر آرڈر میں دوبارہ لکھنا نہ پڑے۔',
      noKarigarsTitle: 'ابھی کوئی کاریگر نہیں',
      noKarigarsDesc: 'اپنے کاریگروں کا نام، فون اور کام کی قسم (زردوزی، اڈہ ورک، پینٹ) درج کریں۔',
      noTailorsTitle: 'ابھی کوئی درزی نہیں',
      noTailorsDesc: 'اپنے درزیوں کی معلومات محفوظ کریں تاکہ آرڈر تفویض کرنا آسان ہو۔',
      specialtyPlaceholder: 'مثلاً زردوزی، اڈہ ورک، ہینڈ پینٹ',
      tailorSpecialtyPlaceholder: 'مثلاً برائیڈل، فارمل، شلوار قمیض',

      // Measurements
      mLength: 'لمبائی',
      mChest: 'چھاتی',
      mWaist: 'کمر',
      mHip: 'ہپ',
      mShoulder: 'تیرا / کندھا',
      mSleeve: 'آستین',
      mDaman: 'دامن',
      mNeck: 'گلا',
      mTrouserLength: 'ٹراؤزر لمبائی',
      mPaincha: 'پائنچہ',
      mDupattaNotes: 'دوپٹہ / فٹنگ نوٹس',

      // Khata & Designs
      subKhata: 'کھاتہ',
      subDesigns: 'ڈیزائن لائبریری',
      khataTabDesc: 'گاہک سے وصول طلب، کاریگر/درزی/کپڑے کے واجبات اور منافع کا خودکار حساب (مرحلہ 4)۔',
      comingInPhase4: 'مرحلہ 4 میں فعال ہو گا',
      addDesignTitle: 'نیا ڈیزائن',
      editDesignTitle: 'ڈیزائن تبدیل کریں',
      designNameLabel: 'ڈیزائن کا نام',
      designCodeLabel: 'کوڈ',
      designCraftLabel: 'کڑھائی / کام',
      designPriceLabel: 'تخمینہ قیمت فروخت (Rs)',
      designCostLabel: 'تخمینہ لاگت (Rs)',
      useInOrder: 'اس پر آرڈر بنائیں',
      noDesignsTitle: 'ڈیزائن لائبریری خالی ہے',
      noDesignsDesc: 'اپنے خاص ڈیزائن تصاویر اور تخمینہ قیمت کے ساتھ محفوظ کریں۔',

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
      appInfoVersion: 'ورژن: v1.1.1 (مرحلہ 2)',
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
      toastOfflineReady: 'ایپ آف لائن استعمال کے لیے تیار ہے',
      toastImageError: 'تصویر پروسیس کرنے میں مسئلہ آیا'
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
      statTotalOrders: 'Total Orders',
      statWithKarigar: 'With Karigar',
      statWithTailor: 'With Tailor',
      statPendingBalance: 'Pending Balance',
      currencyPrefix: 'Rs ',

      // Quick Actions
      quickActionsTitle: 'Quick Actions',
      btnNewOrder: 'New Order',
      btnAddShort: 'New',
      btnBackupQuick: 'JSON Backup',
      btnOpenSettings: 'Open Settings',

      // Roadmap Card
      roadmapTitle: 'Build Roadmap (4 Phases)',
      roadmapBadge: 'Phase 2 Done',
      phase1Title: 'Phase 1: Foundation, New Icon & Memory Files',
      phase1Status: 'Done',
      phase2Title: 'Phase 2: People, Design Library & Orders',
      phase2Status: 'Done',
      phase3Title: 'Phase 3: Order Diary & 3 Role-Based Slips',
      phase3Status: 'Next',
      phase4Title: 'Phase 4: Auto-Linked Khata, Alerts & Polish',
      phase4Status: 'Pending',

      // Common actions
      save: 'Save',
      cancel: 'Cancel',
      edit: 'Edit',
      delete: 'Delete',
      whatsapp: 'WhatsApp',
      close: 'Close',
      searchOrders: 'Search order #, customer, or design...',
      searchCustomers: 'Search customers...',
      searchKarigars: 'Search karigars...',
      searchTailors: 'Search tailors...',
      searchDesigns: 'Search designs...',
      confirmDelete: 'Are you sure you want to delete this record?',
      requiredName: 'Name is required',
      savedOk: 'Saved successfully',
      deletedOk: 'Deleted',

      // Orders & Pipeline
      stageAll: 'All',
      stageNew: 'New',
      stageFabric: 'Fabric',
      stageKarigar: 'Karigar',
      stageTailor: 'Tailor',
      stageReady: 'Ready',
      stageDelivered: 'Delivered',
      overdueBadge: 'Overdue',
      noOrdersTitle: 'No orders yet',
      noOrdersDesc: 'Create your first order — measurements & design presets auto-fill cleanly.',
      orderFormNewTitle: 'Create New Order',
      orderFormEditTitle: 'Edit Order',
      orderDetailTitle: 'Order Details',
      orderCodeLabel: 'Order #',
      orderStageLabel: 'Stage',
      orderCustomerLabel: 'Select Customer',
      selectCustomer: '-- Choose Customer --',
      orderDesignLabel: 'From Design Library (Optional)',
      selectDesign: '-- Choose Design --',
      orderDesignNameLabel: 'Design / Outfit Name',
      orderGarmentTypeLabel: 'Garment Type',
      orderColorLabel: 'Color / Shade',
      orderDeliveryDateLabel: 'Delivery Date',
      orderFabricLabel: 'Fabric & Vendor Notes',
      orderKarigarLabel: 'Karigar',
      selectKarigar: '-- Choose Karigar --',
      orderKarigarDeadlineLabel: 'Karigar Deadline',
      orderKarigarRateLabel: 'Karigar Rate (Rs)',
      orderTailorLabel: 'Tailor',
      selectTailor: '-- Choose Tailor --',
      orderTailorDeadlineLabel: 'Tailor Deadline',
      orderTailorRateLabel: 'Tailor Rate (Rs)',
      orderTotalLabel: 'Total Price (Rs)',
      orderAdvanceLabel: 'Advance Paid (Rs)',
      orderBalanceLabel: 'Pending Balance',
      orderPhotoLabel: 'Reference Photo',
      choosePhoto: 'Choose Photo',
      removePhoto: 'Remove',
      orderMeasurementsTitle: 'Measurements',
      saveMeasurementsToCustomer: 'Also save these measurements to Customer profile',
      orderNotesLabel: 'Initial Instructions / Notes',
      autoFilledMeasurements: 'Customer measurements auto-filled',
      autoFilledDesign: 'Design photo & details applied',
      stageUpdated: 'Order stage updated',
      phase3DiaryNote: 'Phase 3 will add the Order Diary (tags + pin + voice) and 3 role-based WhatsApp slips right here.',
      financeSummaryTitle: 'Financial Summary',
      assignmentTitle: 'Assignments (Karigar & Tailor)',
      quickStageSwitch: 'Change Stage',
      noCustomerOrders: 'No linked orders yet.',
      newOrderForCustomer: 'New Order for Customer',
      linkedOrdersTitle: 'Linked Orders',
      totalAmountShort: 'Total',
      advanceShort: 'Advance',
      balanceShort: 'Balance',
      dueLabel: 'Due:',
      unassigned: 'Unassigned',
      orderNeedCustomer: 'Please select a customer or enter a design name',

      // People
      subCustomers: 'Customers',
      subKarigars: 'Karigars',
      subTailors: 'Tailors',
      addCustomerTitle: 'New Customer',
      editCustomerTitle: 'Edit Customer',
      addKarigarTitle: 'New Karigar',
      editKarigarTitle: 'Edit Karigar',
      addTailorTitle: 'New Tailor',
      editTailorTitle: 'Edit Tailor',
      fieldName: 'Name',
      fieldPhone: 'Phone / WhatsApp',
      fieldAddress: 'City / Address',
      fieldSpecialty: 'Craft / Specialty',
      fieldNotes: 'Notes',
      savedMeasurementsLabel: 'Measurements',
      ordersCountLabel: 'Orders',
      noCustomersTitle: 'No customers yet',
      noCustomersDesc: 'Save customers and their measurements to reuse on every new order.',
      noKarigarsTitle: 'No karigars yet',
      noKarigarsDesc: 'Add your artisans with phone numbers and specialty (Zardozi, Adda, Paint).',
      noTailorsTitle: 'No tailors yet',
      noTailorsDesc: 'Add your tailors to easily assign stitching work.',
      specialtyPlaceholder: 'e.g. Zardozi, Adda Work, Hand Paint',
      tailorSpecialtyPlaceholder: 'e.g. Bridal, Formal, Shalwar Kameez',

      // Measurements
      mLength: 'Length',
      mChest: 'Chest',
      mWaist: 'Waist',
      mHip: 'Hip',
      mShoulder: 'Shoulder',
      mSleeve: 'Sleeve',
      mDaman: 'Daman',
      mNeck: 'Neck',
      mTrouserLength: 'Trouser Length',
      mPaincha: 'Paincha',
      mDupattaNotes: 'Dupatta / Fit Notes',

      // Khata & Designs
      subKhata: 'Khata',
      subDesigns: 'Design Library',
      khataTabDesc: 'Receivables, payables (Karigar / Tailor / Fabric), and profit summary (Phase 4).',
      comingInPhase4: 'Active in Phase 4',
      addDesignTitle: 'New Design',
      editDesignTitle: 'Edit Design',
      designNameLabel: 'Design Name',
      designCodeLabel: 'Code',
      designCraftLabel: 'Craft / Work',
      designPriceLabel: 'Est. Selling Price (Rs)',
      designCostLabel: 'Est. Cost (Rs)',
      useInOrder: 'Use in Order',
      noDesignsTitle: 'Design Library is empty',
      noDesignsDesc: 'Save signature designs with photos and price estimates.',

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
      appInfoVersion: 'Version: v1.1.1 (Phase 2)',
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
      toastOfflineReady: 'App is ready for offline use',
      toastImageError: 'Could not process image'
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

    document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
      const key = el.getAttribute('data-i18n-placeholder');
      if (key) {
        el.setAttribute('placeholder', t(key));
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
