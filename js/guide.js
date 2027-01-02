/**
 * Carnation By Hina — Complete Offline Bilingual App Manual (12 Chapters / v2.1.0)
 * Has its OWN independent Urdu / English language toggle (saved in localStorage['carnation_guide_lang'],
 * defaulting to Urdu 'ur') so you can read the manual in Urdu even when the rest of the app runs in English!
 */
(function () {
  'use strict';

  const GUIDE_LANG_KEY = 'carnation_guide_lang';
  const getApp = () => window.CarnationApp;

  const esc = (str) => {
    const app = getApp();
    if (app && typeof app.escapeHtml === 'function') return app.escapeHtml(str);
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  };

  const UI_STRINGS = {
    ur: {
      modalTitle: 'کارنیشن مکمل مینول (12 ابواب)',
      langNote: 'ایپ کی زبان نہیں بدلے گی — صرف اس مینول کی زبان بدلے گی',
      searchPlaceholder: 'مینول میں تلاش کریں (مثلاً ڈائنگ، بیک اپ، کیمرہ، پرچی)...',
      expandAll: 'سب کھولیں',
      collapseAll: 'سب بند کریں',
      noResults: 'اس لفظ سے متعلق کوئی باب نہیں ملا۔ دوسرا لفظ لکھ کر دیکھیں۔',
      chaptersLabel: 'ابواب'
    },
    en: {
      modalTitle: 'Carnation Complete Manual (12 Chapters)',
      langNote: 'Does not change app language — switches only this manual',
      searchPlaceholder: 'Search manual (e.g. dyeing, backup, camera, slip)...',
      expandAll: 'Expand All',
      collapseAll: 'Collapse All',
      noResults: 'No matching chapters found. Try another keyword.',
      chaptersLabel: 'Chapters'
    }
  };

  const GUIDE_SECTIONS = {
    ur: [
      {
        id: 'setup',
        title: '1. پہلی بار سیٹ اپ، تھیم، پرائیویسی اور ورکنگ کیپیٹل',
        summary: 'ایپ کو اپنی پسند کے مطابق سیٹ کرنا، ڈارک/لائٹ تھیم، رقم چھپانے کا موڈ اور ابتدائی نقد بیلنس۔',
        open: true,
        steps: [
          'نیچے والے "سیٹنگز" ٹیب میں جائیں — وہاں ایپ کی زبان (اردو / EN)، تھیم (ڈارک / لائٹ) اور پرائیویسی موڈ (آنکھ کا آئیکن) سیٹ کریں۔',
          'پرائیویسی موڈ آن ہونے پر گاہک کے سامنے اسکرین پر تمام رقمیں چھپ جاتی ہیں۔',
          '"ورکنگ کیپیٹل / ابتدائی بیلنس" میں وہ نقد رقم لکھیں جو کاروبار میں پہلے سے موجود ہے — یہ کھاتے کے موجودہ کیش (Live Cash) سے خودکار جڑ جاتی ہے۔',
          '"ڈراپ ڈاؤن لسٹیں (Master Lists)" میں کپڑے، گرام/ورائٹیز، کڑھائی/رولز، گارمنٹس، رنگ، درزی خاصیت، مارکیٹس، کپڑے کے حصے (garmentPieces) اور کام کے مراحل (workProcesses) اور اضافی آئٹمز / اخراجات کی لسٹ (extraCostHeads) شامل یا ایڈٹ/ڈیلیٹ کریں۔',
          'پرانی تیاری کی فہرست (Build Roadmap) اب ڈیش بورڈ کے بجائے سیٹنگز → ایپ کی معلومات کے اندر ایک بند سیکشن میں محفوظ ہے۔'
        ]
      },
      {
        id: 'people',
        title: '2. لوگ: کسٹمرز، آؤٹ سورسڈ کاریگر، درزی، وینڈرز اور رول چپس',
        summary: 'ہر کام والے بندے کا ریکارڈ، ڈائر/رفوگر/چھپائی/پیکو ایک جگہ، اور 1-ٹَیپ فلٹر۔',
        steps: [
          '"لوگ" ٹیب میں 4 حصے ہیں: کسٹمرز، کاریگر، درزی اور وینڈرز۔',
          'کسٹمرز میں نام، فون/واٹس ایپ، پتہ اور مکمل ناپ محفوظ کریں — ہر نئے آرڈر میں یہ ناپ خودکار بھر جاتا ہے۔',
          'آپ کے تمام باہر کے ماہرین — ڈائنگ (Dyeing)، رفوگر (Rafoogar)، چھپائی/ٹریسنگ (Tracing / Chhapai)، پیکو/فنشنگ (Pico / Finishing)، ڈرائی کلین/اسٹیم پریس، مشین ایمبرائیڈری، لیس/ٹسلز — سب "کاریگر" ٹیب میں اپنے رول کے ساتھ محفوظ ہوتے ہیں۔',
          'کاریگروں کی لسٹ کے اوپر ڈائنامک "رول فلٹر چپس" (All, Dyeing, Rafoogar وغیرہ) نظر آتے ہیں — 1 ٹیپ میں صرف ڈائر یا صرف رفوگر تلاش کریں۔ کارڈز پر محفوظ نوٹس کی 1 لائن جھلک بھی دکھتی ہے اور سرچ بار نوٹس کے اندر سے بھی تلاش کرتی ہے۔',
          'کاریگر/درزی کی پروفائل میں "حوالہ شدہ حصے (پائپ لائن)" اور "منسلک ڈیزائنز" کی الگ لسٹ نظر آتی ہے (ٹیپ کر کے سیدھا ڈیزائن کھولیں)۔',
          '"وینڈرز" ٹیب میں ہر دکاندار کا نام، مارکیٹ، دکان نمبر/ایڈریس، واٹس ایپ، خاصیت، منسلک ڈیزائنز اور آرڈرز + ڈیزائنز کے تمام پچھلے ریٹس محفوظ اور نظر آتے ہیں۔'
        ]
      },
      {
        id: 'designs',
        title: '3. ڈیزائن لائبریری بلیو پرنٹ، اسمارٹ نام، رنگ ویرینٹس اور مکمل لاگت',
        summary: 'اپنے دستخط شدہ ڈیزائن ایک بار محفوظ کریں، آسان نام تجویز کروائیں، نئے رنگ بنائیں اور ہر خرچ ٹریک کریں۔',
        steps: [
          '"کھاتہ و ڈیزائن" → "ڈیزائن لائبریری" → "+ نیا" کھولیں۔',
          'ڈیزائن کی متعدد تصاویر (8 تک)، کوڈ، نام، معیاری رنگ، تیاری کے دن، معیاری کپڑے کی تفصیل (Recipe)، اختیاری معیاری کاریگر/درزی اور تخمینہ لاگت محفوظ کریں۔ لاگت لکھتے وقت چھوٹے "Compare" بٹن سے فوراً پچھلے ریٹ چیک کریں۔',
          'نام کے ساتھ "✨ نام تجویز" دبا کر 4 طریقوں (رنگ/فلورل، شاہی اردو 128+، کام+لباس، کلیکشن) سے صرف نئے اور غیر استعمال شدہ نام چنیں۔ کور تصویر سے رنگ خودکار پہچانا جاتا ہے، اور ملتے جلتے نام لکھنے پر فوراً الرٹ آتا ہے۔',
          '"اضافی پروڈکشن اخراجات" میں سلپ/استر، پلتا/فنشنگ، کرن/گوٹا/لیس، بیڈز/موتی/میٹیریل، بیڈز ڈائنگ، ڈائنگ (پیور/عام)، پیچ، رائیڈر/ٹریولنگ، پیکو/رفوگر یا الگ ٹریسنگ درج کریں۔ "⚙ لسٹ" سے نئی کیٹگریز ایڈ/ایڈٹ/ڈیلیٹ کریں، رقم میں سیدھا حساب (1000+2000+2000) لکھیں، اور ہر لائن پر چنیں کہ نام درزی پرچی / کاریگر پرچی / صرف اندرونی میں سے کس پر جائے۔ اگر میکنگ میں سلائی شامل ہو تو "سلائی بھی شامل ہے" پر ٹِک کریں۔ گیلری کارڈ پر بُک شدہ آرڈرز کی گنتی، سیلنگ پرائس (گولڈ) اور نیچے چھوٹی لاگت (نیلا/ٹیل) نظر آتی ہے۔',
          'ایک ہی ڈیزائن کو 2–3 رنگوں میں بنانے کے لیے کارڈ پر "+ نیا رنگ / Variant" دبائیں — کپڑا، ریٹس اور اخراجات خود کاپی ہو جاتے ہیں، نیا رنگ اور نئی تصاویر لگائیں (مثلاً DSN-03 → DSN-03B)۔',
          'نئے آرڈر میں ڈیزائن منتخب کرنے پر تمام تفصیل، تصاویر، معیاری کاریگر/درزی اور اضافی اخراجات خودکار آ جاتے ہیں۔ کسی پرانے آرڈر کو ڈیزائن بنانے کے لیے آرڈر ڈیٹیل میں "+ ڈیزائن لائبریری میں محفوظ کریں" دبائیں۔'
        ]
      },
      {
        id: 'orders-fabric',
        title: '4. نیا آرڈر، فیبرک گز × ریٹ کیلکولیٹر، اضافی اخراجات اور گرام',
        summary: 'کپڑے کا درست تخمینہ، اضافی اخراجات (ڈائنگ/لیس/رائیڈر)، گرام کے حساب سے ریٹ اور گاہک کی تبدیلیاں۔',
        steps: [
          'ڈیش بورڈ یا آرڈرز ٹیب سے "+ نیا آرڈر" دبائیں۔ گاہک چنیں (یا "+" سے فوری ایڈ کریں) اور اوپر گولڈ باکس میں کل قیمت اور گاہک ایڈوانس درج کریں۔',
          '"کپڑے کا تخمینہ و حساب" میں گارمنٹ پری سیٹ لگائیں، مقدار × ریٹ لکھیں یا بغیر گز کے سیدھا کل رقم (مثلاً 1180+1180) درج کریں — کل رقم اور گز دونوں ہوں تو ریٹ/گز خود نکل آتا ہے۔ اوپر "🧮 کیلکولیٹر" سے ریورس فی گز اور فوری جمع کریں۔ ڈیزائن کے اضافی اخراجات اور "سلائی شامل ہے" خود آرڈر میں آتے ہیں اور ہر آئٹم کا درزی ↔ کاریگر پرچی تبادلہ ممکن ہے۔',
          'کپڑے کے ساتھ اس کی "ورائٹی / گرام" (جیسے Raw Silk → 80 Gram یا 200g Imported) لازمی منتخب کریں تاکہ قیمتوں کا موازنہ بالکل درست ہو۔',
          'وینڈر منتخب کرتے وقت آرڈر فارم سے "+" دبا کر سب-ماڈل میں نیا دکاندار شامل کر سکتے ہیں — آپ کا بھرا ہوا فارم ضائع نہیں ہوگا۔',
          'اگر آرڈر کا رنگ، کپڑا، گارمنٹ، گز یا اضافی آئٹم نام (صفر قیمت) ماسٹر ڈیزائن سے بدلے جائیں تو ایپ خودکار "تبدیلیاں (Customizations)" کا باکس دکھاتی ہے۔'
        ]
      },
      {
        id: 'photos',
        title: '5. ملٹی فوٹو، ڈائریکٹ کیمرہ کمپریشن، مین تصویر (★) اور زوم',
        summary: 'ہر جگہ کئی تصاویر لگائیں اور موبائل کی بھاری تصاویر خودکار چھوٹی کروائیں۔',
        steps: [
          'اب آرڈر (8 تصاویر)، ڈیزائن لائبریری (8 تصاویر) اور آرڈر ڈائری کے ہر نوٹ (6 تصاویر) میں ایک سے زیادہ تصاویر لگائی جا سکتی ہیں۔',
          '"کیمرہ" بٹن سے موبائل کا بیک کیمرہ سیدھا کھلتا ہے اور لگاتار کئی تصویریں کھینچی جا سکتی ہیں۔ "گیلری (کئی)" سے ایک ساتھ کئی تصاویر منتخب کریں۔',
          'ایپ کیمرے کی 5–15 MB بھاری تصاویر کو خودکار طور پر ایک ایک کر کے (تاکہ موبائل ہینگ نہ ہو) ~80–120 KB JPEG میں چھوٹا کر دیتی ہے اور نیچے کل سائز دکھاتی ہے۔',
          'پہلی تصویر "مین (Cover)" ہوتی ہے؛ کسی بھی دوسری تصویر پر "★" دبا کر اسے مین بنائیں اور "×" سے ہٹائیں۔',
          'کہیں بھی (آرڈر، ڈیزائن، ڈائری یا پرچی میں) کسی تصویر پر ٹیپ کر کے فل اسکرین لائٹ باکس میں زوم کریں اور سوائپ یا ‹ / › سے باقی تصاویر دیکھیں۔',
          'آپ کی پرانی سنگل تصویر والی انٹریز بالکل محفوظ ہیں اور نئے سسٹم میں درست کھلتی ہیں۔'
        ]
      },
      {
        id: 'pipeline',
        title: '6. 10 مراحل، اسٹیج ٹائم لائن، پیس-بائے-پیس پائپ لائن اور ڈیش بورڈ لائیو ویو',
        summary: 'ایک ہی سوٹ کے الگ الگ حصوں (دوپٹہ ڈائنگ پر، قمیض اڈے پر، بارڈر رفوگر پر) کو الگ الگ ٹریک کریں۔',
        steps: [
          'ہر آرڈر کے 8 فعال مراحل ہیں: نیا آرڈر → کپڑا → ڈیزائننگ / ڈائنگ → کاریگر → درزی → فنشنگ / ٹرائل → تیار → ڈیلیور، اس کے علاوہ 2 خصوصی اسٹیٹس: ہولڈ (On Hold) اور کینسل (Cancelled)۔',
          'آرڈر ڈیٹیل میں مرحلہ بدلتے ہی نیچے "مراحل کی تاریخ (Stage Timeline)" میں تاریخ خودکار محفوظ ہو جاتی ہے۔ ہولڈ یا کینسل آرڈرز الرٹس اور بقایا سے الگ رہتے ہیں (جبکہ حقیقی کیش لیجر ہمیشہ محفوظ رہتا ہے)۔',
          'آرڈر کے اندر "+ حصہ بھیجیں" دبا کر ہر الگ حصے کا ریکارڈ رکھیں: کون سا حصہ (Dupatta/Shirt/Border)، کون سا کام (Dyeing/Rafoogar/Adda)، کس بندے کے پاس گیا، دینے کی تاریخ، متوقع واپسی، وصولی کی تاریخ، اختیاری خرچ اور نوٹ۔',
          'پائپ لائن کا خرچ براہِ راست آرڈر کی کل لاگت اور خالص منافع میں شامل ہوتا ہے — "کھاتے میں درج کریں" بٹن یا سب-ماڈل چیک باکس سے اسے 1 ٹیپ میں کھاتے (کیش باکس) میں بھی درج کریں۔',
          'جیسے ہی چیز واپس آئے، صرف "✓ وصول ہوا" دبائیں۔ آرڈر "تیار" ہونے پر اوپر سنہری بینر سے 1 ٹیپ میں گاہک کو واٹس ایپ پر "آرڈر تیار ہے + بقایا" کا پیغام بھیجیں۔',
          'ڈیش بورڈ پر اب دو لائیو کارڈز ہیں: "لائیو آرڈر پائپ لائن" (8 کلک ایبل مراحل + ہولڈ/کینسل پلز) اور "اس وقت باہر پڑے ہوئے کام" (جہاں سے 1-ٹَیپ ✓ پر وصول مارک بھی ہو سکتا ہے)۔'
        ]
      },
      {
        id: 'notes-reminders',
        title: '7. اسمارٹ کوئک نوٹس بینک (108+ اور خاص خوبیاں) اور یاد دہانی کارڈز',
        summary: 'ایک ہی بات بار بار لکھنے کے بجائے 1-ٹَیپ میں چنیں اور ہر بندے کی خاصیت فوراً یاد رکھیں۔',
        steps: [
          'ہر نوٹس باکس کے ساتھ "تیز نوٹس ▾" بٹن ہوتا ہے جو عام طور پر بند رہتا ہے تاکہ اسکرین پر رش نہ بنے۔ کھول کر 2، 3 یا 4 خوبیاں ٹیپ کر کے جوڑیں اور دوبارہ ٹیپ کر کے ہٹائیں۔',
          'کسٹمر، کاریگر، درزی، وینڈر، آرڈر اور پیمنٹ کے لیے 108 سے زائد ریڈی میڈ عملی نوٹس پہلے سے موجود ہیں۔ "+" سے اپنا نیا نوٹ محفوظ کریں اور "⚙" (یا سیٹنگز) سے ایڈ/ایڈٹ/ڈیلیٹ کریں۔',
          'مختصر نئے جملے فارم سیو کرنے پر خودکار اسی ہیڈ میں شامل ہو جاتے ہیں (Auto-Learn)۔',
          'خاصیت کے مطابق نوٹس: جب آپ کاریگر فارم یا "+ حصہ بھیجیں" میں Dyeing، Rafoogar، Tracing / Chhapai، Pico / Finishing، Dry Clean، Machine یا Paint چنتے ہیں تو سب سے اوپر اسی کام کی خاص خوبیاں الگ سنہری باکس میں خودکار آ جاتی ہیں۔',
          '"+ حصہ بھیجیں" میں کام چننے پر نیچے "✨ متعلقہ ماہرین" کے 1-ٹَیپ چپس آ جاتے ہیں (جیسے Saleem (Dyeing))، اور آرڈر فارم یا پائپ لائن میں کوئی بھی کاریگر/درزی چنتے ہی اس کا "خاصیت اور یاد دہانی کارڈ" فوراً کھل جاتا ہے۔'
        ]
      },
      {
        id: 'diary',
        title: '8. آرڈر ڈائری و ہدایات، وائس ٹائپنگ اور ڈیٹ تبدیلی ریکارڈ',
        summary: 'لمبے 2 ماہ کے آرڈرز میں گاہک، کاریگر اور درزی کی ہر بات تاریخ کے ساتھ محفوظ رکھیں۔',
        steps: [
          'آرڈر کھولنے پر ڈائری میں دو الگ قطاریں ہوتی ہیں:',
          'اوپر والی 4 بٹنوں والی قطار ("نیا نوٹ کس کا ہے؟"): نیا نوٹ لکھتے وقت منتخب کریں کہ بات گاہک، کاریگر، درزی یا ڈیٹ تبدیلی سے متعلق ہے۔',
          'نیچے والی 5 بٹنوں والی قطار ("محفوظ نوٹس فلٹر کریں"): پرانے نوٹس کو سب / گاہک / کاریگر / درزی / ڈیٹ تبدیلی کے لحاظ سے الگ کر کے دیکھنے کے لیے۔',
          'اہم بات کو "اوپر Pin کریں" پر ٹِک کر دیں تاکہ ہمیشہ سب سے اوپر واضح نظر آئے۔',
          'مائیک بٹن سے بول کر لکھیں اور کیمرہ/گیلری بٹن سے واٹس ایپ اسکرین شاٹس (6 تک) جوڑیں۔ "ڈیٹ تبدیلی" پر پرانی → نئی تاریخ کا پورا ریکارڈ خود محفوظ ہو جاتا ہے۔'
        ]
      },
      {
        id: 'slips',
        title: '9. 3 الگ پرچیاں (گاہک / کاریگر / درزی)، تصویر والی پرچی اور سخت رازداری',
        summary: 'ہر کسی کو صرف اس کے کام کی معلومات جائیں — قیمت اور گاہک کا راز مکمل محفوظ۔',
        steps: [
          'ہر آرڈر سے 3 الگ واٹس ایپ / پرنٹ پرچیاں بنتی ہیں: گاہک پرچی، کاریگر پرچی اور درزی پرچی۔',
          'گاہک پرچی: صرف آرڈر کی ریفرنس تصاویر، قیمت، ایڈوانس، بقایا، موجودہ مرحلہ اور گاہک کی ادائیگیوں کا ثبوت (کوئی اضافی سامان یا اندرونی اخراجات نہیں)۔',
          'کاریگر پرچی: تصاویر (آرڈر + کاریگر/پِن نوٹس)، مقدار و گرام، "کاریگر کا سامان / کام" (مثلاً بیڈز/موتی — صرف نام و نوٹ، صفر قیمت/حساب)، ٹِک ہو تو "سلائی شامل ہے" بیج، کاریگر نوٹس، ڈیڈلائن اور صرف اس کا اپنا ریٹ/ادائیگی — گاہک کا نام اور بیچنے کی قیمت کبھی نہیں جاتی۔',
          'درزی پرچی: تصاویر، ناپ، مقدار و گرام، "درزی کا سامان / فنشنگ" (مثلاً سلپ/استر، پلتا، کرن/گوٹا/لیس، پیچ — صرف نام و نوٹ، صفر قیمت/حساب)، درزی نوٹس، ڈیڈلائن اور صرف اس کا اپنا ریٹ/ادائیگی — قیمت، ڈائنگ/رائیڈر، وینڈر اور کاریگر ریٹ کبھی نہیں جاتا۔',
          'اب آپ "تصویر والی پرچی شیئر کریں (واٹس ایپ)" بٹن سے مکمل آف لائن پرچی (تصاویر سمیت) ایک صاف ہائی ریز JPEG امیج کے طور پر سیدھا واٹس ایپ پر بھیج سکتے ہیں یا ڈاؤن لوڈ کر سکتے ہیں۔',
          'پائپ لائن کے اخراجات اور دوسرے کاریگروں کی تفصیل بھی پرچیوں اور تصویر پرچیوں پر کبھی لیک نہیں ہوتی۔ پرچی میں کسی بھی تصویر پر ٹیپ کر کے زوم کیا جا سکتا ہے۔'
        ]
      },
      {
        id: 'khata',
        title: '10. کھاتہ، رنگ دار پیمنٹس، ماہانہ کاروباری خلاصہ اور لائیو کیش باکس',
        summary: 'ہر آنے جانے والے روپے کا واضح حساب، ماہانہ نفع نقصان اور فوری واٹس ایپ رسید۔',
        steps: [
          'آرڈر یا کھاتہ ٹیب سے ہر ادائیگی اس کے ذریعے (Cash / JazzCash / EasyPaisa / Bank / Other) اور اس وقت کے کام کے مرحلے کے ساتھ درج کریں۔',
          'آسان پہچان کے لیے الگ رنگ ہیں: گاہک سے وصولی (سبز)، کپڑا ادائیگی (نیلا)، کاریگر ادائیگی (گولڈ)، درزی ادائیگی (جامنی)، پائپ لائن اخراجات جیسے ڈائنگ/رفوگر (عنابی/ٹیل)۔',
          'لائیو کیش فارمولا: ابتدائی ورکنگ کیپیٹل + کل وصولی − کل ادائیگی = موجودہ کیش (Live Cash in Hand)۔ کینسل آرڈرز بقایا اور منافع سے الگ رکھے جاتے ہیں۔',
          'کھاتہ میں "ماہانہ کاروباری خلاصہ" کھولیں اور ‹ / › سے کسی بھی مہینے کے نئے/ڈیلیور/کینسل آرڈرز، کل سیل، آرڈر لاگت (پائپ لائن سمیت)، تخمینہ منافع اور نقد وصولی/اخراجات دیکھیں۔',
          'ہر پارٹی کی پروفائل میں اس کا کل بیلنس اور پیمنٹ ہسٹری خودکار اپڈیٹ ہوتی ہے، اور "WA" بٹن سے فوراً رازداری سے محفوظ رسید بھیجی جا سکتی ہے۔'
        ]
      },
      {
        id: 'compare',
        title: '11. کمپیریزن اور ریٹ بُک (4 ٹیبز: کپڑا، کاریگر، درزی، ڈائنگ/اضافی)',
        summary: 'آرڈرز، ڈیزائنز اور دستی کوٹس سب ایک جگہ — سورس فلٹر اور 1-ٹَیپ جمپ کے ساتھ۔',
        steps: [
          '"کھاتہ و ڈیزائن" → "کمپیریزن / ریٹس" کھولیں (یا مینیو ڈراؤر سے سیدھا جائیں)۔',
          'اب 4 ٹیبز ہیں: کپڑا و مارکیٹ ریٹس (کپڑا + گرام + گز)، کاریگر کمپیریزن، درزی کمپیریزن، اور نیا "ڈائنگ / اضافی" ٹیب (پیور/عام ڈائنگ، لیس، پیچ، رائیڈر)۔',
          'آرڈرز (CRN-XX)، ڈیزائن لائبریری (DSN-XX — الگ نیلا بیج) اور پائپ لائن کے ریٹس خودکار آ جاتے ہیں۔ اوپر "سب / صرف آرڈرز / صرف ڈیزائنز" فلٹر سے کسی ایک کو الگ کر کے دیکھیں۔',
          'کسی بھی آرڈر یا ڈیزائن لائن پر ٹیپ کر کے سیدھا وہی آرڈر یا ڈیزائن کھولیں۔ نیا بازار ریٹ درج کرنے کے لیے "+ ریٹ کوٹ شامل کریں" دبائیں۔'
        ]
      },
      {
        id: 'offline-backup',
        title: '12. آف لائن IndexedDB، سنگل فائل بیک اپ اور ہفتہ وار گوگل ڈرائیو',
        summary: 'انٹرنیٹ کے بغیر مکمل حفاظت، ایک ہی مقررہ فائل اور ہفتہ وار گوگل ڈرائیو یاد دہانی۔',
        steps: [
          'آپ کا تمام ڈیٹا (آرڈرز، تصاویر، کسٹمرز، کھاتہ، نوٹس، ریٹ کوٹس) آپ کے موبائل کے اندر محفوظ IndexedDB ڈیٹا بیس میں رہتا ہے اور انٹرنیٹ کے بغیر چلتا ہے۔',
          'GitHub پر ایپ کا نیا ورژن آنے سے آپ کا IndexedDB ڈیٹا کبھی ختم نہیں ہوتا۔',
          'بار بار نئی تاریخ والی فائلیں جمع نہ ہوں، اس لیے اب ایک ہی مقررہ فائل نام استعمال ہوتا ہے: carnation-backup.json۔',
          'کمپیوٹر / لیپ ٹاپ (Chrome / Edge) پر سیٹنگز میں ایک بار مقامی فائل لنک کر دیں — اس کے بعد ہر تبدیلی پر وہی فائل خاموشی سے آٹو اپڈیٹ ہوتی رہتی ہے۔',
          'موبائل پر ہر تبدیلی فوراً IndexedDB میں آٹو سیو ہوتی ہے۔ ہفتے میں ایک بار ڈیش بورڈ کی یاد دہانی یا سیٹنگز سے "گوگل ڈرائیو / فولڈر میں شیئر کریں" دبا کر فائل اپنے Carnation Backups فولڈر میں محفوظ کر لیں۔'
        ]
      }
    ],
    en: [
      {
        id: 'setup',
        title: '1. First-Time Setup, Theme, Privacy Mode & Working Capital',
        summary: 'Configure language, dark/light theme, hide-money privacy toggle, opening cash, and master lists.',
        open: true,
        steps: [
          'Open the Settings tab at the bottom to configure app Language (Urdu / EN), Theme (Dark / Light), and Privacy mode (eye icon).',
          'When Privacy mode is ON, all monetary amounts are hidden on screen when speaking with clients.',
          'Enter your existing cash in "Working Capital / Opening Cash" — it auto-links to Live Cash in Khata.',
          'Use "Dropdown Lists (Master Lists)" to edit garments, fabric varieties/grams, crafts/roles, colors, tailor specialties, markets, garmentPieces, workProcesses, and extraCostHeads (Editable Extra Items / Cost Heads).',
          'The old Build Roadmap (4 Phases) is neatly tucked inside a collapsed section under Settings → App Info.'
        ]
      },
      {
        id: 'people',
        title: '2. People: Customers, Outsourced Karigars, Tailors, Vendors & Role Chips',
        summary: 'Manage clients, all outsourced specialists (Dyeing, Rafoogar, Tracing, Pico, Dry Clean), tailors, and shopkeepers.',
        steps: [
          'The People tab has 4 subtabs: Customers, Karigars, Tailors, and Vendors.',
          'Customers store name, WhatsApp phone, address, and full measurements that auto-fill into every new order.',
          'All outsourced specialists — Dyeing, Rafoogar, Tracing / Chhapai, Pico / Finishing, Dry Clean / Steam Press, Machine Embroidery, Lace / Tassels — live inside Karigars with their specific role.',
          'Dynamic Role Filter Chips (All, Dyeing, Rafoogar, etc.) appear above the Karigars list for 1-tap lookup. Worker cards show a 1-line preview of saved notes, and search also matches inside notes.',
          'Karigar and Tailor detail modals show "Assigned Pieces (Pipeline)" and "Linked Designs" (tap any design to open it directly).',
          'Vendors store shopkeeper name, market, shop #/address, WhatsApp, specialty, Linked Designs, and combined Order + Design rate history.'
        ]
      },
      {
        id: 'designs',
        title: '3. Design Library Blueprints, Smart Naming, Color Variants & Full Costing',
        summary: 'Save master designs once with unique name suggestions, color variants, and full production costs.',
        steps: [
          'Open Khata & Designs → Design Library and tap "+ New".',
          'Save up to 8 photos, code, name, default color, lead days, standard fabric recipe, optional Default Karigar/Tailor, and estimated costs (use inline Compare buttons beside cost fields).',
          'Tap "✨ Suggest Name" next to Design Name to browse 4 unique styles (Color / Floral, 128+ Couture Urdu names, Craft + Outfit formula, Collection tags). Cover Photo shade is auto-detected offline, and fuzzy similarity alerts warn before saving near-duplicates.',
          'Use "Extra Production Costs" (editable via "⚙ List") for Slip / Lining, Palta, Kiran / Gota / Lace, Beads / Material, Beads Dyeing, Dyeing, Patchwork, Rider, Pico / Rafoogar, or Tracing. Enter quick math (1000+2000+2000), pick Tailor Slip / Karigar Slip / Internal Only per row, and tick "Stitching Included (Making + Stitching combined)" when applicable. Cards show booked Orders, Selling Price (Gold), and smaller Cost Price (Sky-Teal).',
          'Tap "+ Color Variant" on any card to clone garment, fabric, workers, rates & extra costs into a new shade (e.g. DSN-03 → DSN-03B) with fresh photos and color.',
          'Selecting a design in a new order auto-fills recipe, default Karigar/Tailor, and extra costs. Inside Order Detail, tap "+ Save to Design Library" to promote a custom order into a reusable design.'
        ]
      },
      {
        id: 'orders-fabric',
        title: '4. Creating an Order, Fabric Yardage × Rate Calc, Extra Costs & Grams',
        summary: 'Accurate yardage estimates, extra production costs, grade-aware pricing (80g/200g), and customizations.',
        steps: [
          'Tap "+ New Order" from Dashboard or Orders. Pick a customer (or "+" to quick-add) and enter Total Price & Customer Advance in the gold box.',
          'Open "Fabric Estimate & Calc" to enter qty × rate OR direct Total Cost without yards (e.g., 1180+1180) — filling both Total Cost & Yards auto-computes Rate / yd. Use the collapsible "🧮 Calc" for reverse per-yard & quick sum. Extra costs and "Stitching Included" auto-copy from the design and can be swapped Tailor ↔ Karigar per order.',
          'Always select Fabric Variety / Grams (e.g., Raw Silk → 80 Gram or 200g Imported) for accurate rate comparisons.',
          'Tap "+" next to Vendor inside the Order Form to add a new shopkeeper in a sub-modal without losing unsaved order fields.',
          'Changes from the master design (color, garment, fabric, yardage, and added/removed extra item names — zero prices) are automatically summarized inside Customizations.'
        ]
      },
      {
        id: 'photos',
        title: '5. Multi-Photo, Direct Camera Compression, Cover (★) & Lightbox',
        summary: 'Attach multiple photos everywhere with automatic shrinking for fast offline storage.',
        steps: [
          'Attach multiple photos in Orders (8 max), Design Library (8 max), and every Order Diary note (6 max).',
          'Tap "Camera" to open the rear phone camera directly (resets automatically for consecutive shots) or "Gallery (Multi)" to select several photos at once.',
          'Large 5–15 MB camera shots are compressed sequentially to ~80–120 KB JPEGs to prevent mobile slowdowns, showing total size underneath.',
          'The first image is the Cover; tap "★" on any other thumbnail to promote it to Cover, or "×" to remove it.',
          'Tap any photo across Orders, Designs, Diary, or Slips to open the fullscreen swipeable Lightbox with ‹ / › navigation.',
          'Legacy single-photo entries remain 100% compatible.'
        ]
      },
      {
        id: 'pipeline',
        title: '6. 10 Stages, Stage Timeline, Piece-by-Piece Pipeline & Live Dashboard',
        summary: 'Track parallel movement of individual pieces (Dupatta at Dyeing, Shirt at Adda, Border at Rafoogar).',
        steps: [
          'Orders move through 8 active stages: New → Fabric → Designing / Dyeing → Karigar → Tailor → Finishing / Trial → Ready → Delivered, plus 2 special statuses: On Hold and Cancelled.',
          'Every stage change automatically records a timestamped entry inside the Stage Timeline. On-Hold and Cancelled orders stay excluded from alerts & receivables (while real ledger cash truth stays intact).',
          'Inside Order Detail, tap "+ Send Piece" to log individual pieces with Process, Worker (Name + Role), Sent Date, Expected Return, Received Date, optional Cost, and Quick Notes.',
          'Pipeline costs automatically feed into Order Total Cost & Net Profit — use the "Log in Khata" button or sub-modal checkbox to sync them into the Cashbox in 1 tap.',
          'Tap "✓ Mark Received" the moment a piece returns. When an order reaches "Ready", a prominent gold banner lets you send a 1-tap "Order Ready + Balance" WhatsApp message.',
          'The Dashboard shows two live cards: "Live Order Pipeline" (clickable 8-stage counters + On-Hold/Cancelled pills) and "Currently Out with Workers" with 1-tap ✓ receive.'
        ]
      },
      {
        id: 'notes-reminders',
        title: '7. Smart Quick Notes Bank (108+ & Specialty Qualities) & Worker Reminders',
        summary: 'Zero-clutter multi-select notes tailored to each role, plus instant reminder cards.',
        steps: [
          'Every Notes box includes a collapsed "Quick Notes ▾" button. Open it to toggle 2–4+ reusable qualities with 1 tap (tap again to remove).',
          '108+ practical boutique defaults are pre-fed across Customer, Karigar, Tailor, Vendor, Order, and Payment. Tap "+" to save a new phrase and "⚙" (or Settings) to edit/delete.',
          'Short new phrases auto-learn silently into the matching head when saved.',
          'Specialty-Aware Notes: picking Dyeing, Rafoogar, Tracing / Chhapai, Pico / Finishing, Dry Clean, Machine, or Paint in Karigar Form or "+ Send Piece" surfaces role-specific qualities at the top live!',
          'In "+ Send Piece", picking a Process shows 1-tap "✨ Matching specialists" chips. Selecting any Karigar/Tailor in "+ Send Piece" or Order Form instantly displays their Specialty & Notes Reminder Card.'
        ]
      },
      {
        id: 'diary',
        title: '8. Order Diary & Instructions, Voice Dictation & Date History',
        summary: 'Keep a permanent timestamped trail for long 2-month bridal and formal orders.',
        steps: [
          'Order Diary has two clearly labeled pill rows:',
          'TOP 4 buttons ("Who is this note for?"): tag a NEW note as Customer, Karigar, Tailor, or Date Change.',
          'BOTTOM 5 buttons ("Filter saved notes"): filter older notes by All / Customer / Karigar / Tailor / Date Change.',
          'Check "Pin to top" for critical instructions so they remain visible months later.',
          'Use Voice dictation and attach up to 6 photos via Camera/Gallery. Date Changes automatically log old → new delivery dates.'
        ]
      },
      {
        id: 'slips',
        title: '9. 3 Role-Based Slips (Customer / Karigar / Tailor), Image Slips & Strict Privacy',
        summary: 'Every role sees only what belongs to them — selling prices and client info never leak.',
        steps: [
          'Every order generates 3 WhatsApp/print slips: Customer, Karigar, and Tailor.',
          'Customer Slip: order reference photos only, selling price, advance, balance, current work stage, and customer payment history (no extra materials/internal costs).',
          'Karigar Slip: photos (order + Karigar/pinned notes), qty/variety-only fabric, Karigar Materials / Work (names & notes ONLY — zero prices or calc expressions), optional "Stitching Incl." badge, Karigar notes, deadline, and own rate/payments — NO customer info or selling price.',
          'Tailor Slip: photos, measurements, qty/variety-only fabric, Tailor Trims / Finishing (names & notes ONLY — zero prices or calc expressions), Tailor notes, deadline, and own rate/payments — NO internal dyeing/rider costs, selling price, vendor, or Karigar rate.',
          'Tap "Share Slip as Image (WhatsApp)" to generate an offline high-res JPEG slip complete with attached photos — ready to share directly or download.',
          'Pipeline extra costs and other workers never leak onto slips or generated slip images. Tap any slip photo to zoom fullscreen.'
        ]
      },
      {
        id: 'khata',
        title: '10. Auto-Linked Khata, Color-Coded Payments, Monthly Summary & Live Cashbox',
        summary: 'Track cash in/out with payment methods, monthly profit reports, and WhatsApp receipts.',
        steps: [
          'Record every payment with method (Cash / JazzCash / EasyPaisa / Bank / Other) and the order work stage at payment time.',
          'Color coding makes scanning effortless: Customer In (Emerald), Fabric Out (Sky Blue), Karigar Out (Gold), Tailor Out (Plum), Pipeline Out (Dyeing/Rafoo).',
          'Formula: Opening Working Capital + Total In − Total Out = Live Cash in Hand. Cancelled orders stay excluded from receivables & profit.',
          'Open "Monthly Business Summary" in Khata and use ‹ / › to view any month\'s Booked / Delivered / Cancelled orders, Total Sales, Order Costs (incl. pipeline), Est. Net Profit, Cash In, and Cash Out.',
          'Worker and customer profiles auto-update balances and payment history, with 1-tap role-safe WhatsApp receipts.'
        ]
      },
      {
        id: 'compare',
        title: '11. Comparison & Rate Book (4 Tabs: Fabric, Karigars, Tailors, Dyeing/Extras)',
        summary: 'Combined Orders, Designs, Pipeline & Quotes with All/Orders/Designs filtering and 1-tap jump.',
        steps: [
          'Open Khata & Designs → Compare / Rates (or jump directly from the Hamburger Drawer).',
          '4 tabs: Fabric & Markets (grouped by fabric + variety/grams with yardage), Karigars, Tailors, and Dyeing / Extras (pure vs regular dyeing, lace, patch, rider).',
          'Orders (CRN-XX), Design Library (teal DSN-XX badges), and Pipeline costs all flow in automatically. Use "All / Orders Only / Designs Only" to filter.',
          'Tap any Order or Design row to open it straight away. Tap "+ Add Quote" to record market quotes without creating an order.'
        ]
      },
      {
        id: 'offline-backup',
        title: '12. Offline IndexedDB, Single-File Backup & Weekly Google Drive',
        summary: 'Private on-device storage, fixed filename carnation-backup.json, auto-save, and Drive reminders.',
        steps: [
          'All records (orders, photos, clients, khata, notes, quotes) stay privately on your device inside IndexedDB and work completely offline.',
          'App updates from GitHub NEVER erase your saved IndexedDB data.',
          'One fixed filename is always used to avoid duplicate clutter: carnation-backup.json.',
          'On Desktop / Laptop (Chrome / Edge), link a local backup file once in Settings — every change silently auto-overwrites that same file.',
          'On Mobile, every change instant auto-saves to IndexedDB. Once a week, use the Dashboard reminder or Settings → "Share to Google Drive / Folder" to save carnation-backup.json into your Carnation Backups folder.'
        ]
      }
    ]
  };

  function getGuideLang() {
    try {
      const saved = typeof localStorage !== 'undefined' ? localStorage.getItem(GUIDE_LANG_KEY) : null;
      return saved === 'en' ? 'en' : 'ur';
    } catch (_) {
      return 'ur';
    }
  }

  function setGuideLang(lang) {
    const normalized = lang === 'en' ? 'en' : 'ur';
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(GUIDE_LANG_KEY, normalized);
      }
    } catch (_) {}
    return normalized;
  }

  function getSections(lang) {
    const useLang = lang === 'en' ? 'en' : 'ur';
    return GUIDE_SECTIONS[useLang] || GUIDE_SECTIONS.ur;
  }

  function filterSections(lang, query = '') {
    const all = getSections(lang);
    const q = String(query || '').trim().toLowerCase();
    if (!q) return all;
    return all.filter((sec) => {
      const hay = [sec.title, sec.summary || '', ...(sec.steps || [])].join(' ').toLowerCase();
      return hay.includes(q);
    });
  }

  function renderChaptersHtml(lang, query = '', forceOpenAll = null) {
    const ui = UI_STRINGS[lang === 'en' ? 'en' : 'ur'];
    const filtered = filterSections(lang, query);
    const hasQuery = Boolean(String(query || '').trim());

    if (!filtered.length) {
      return `<div class="guide-empty-msg">${esc(ui.noResults)}</div>`;
    }

    return filtered
      .map((sec) => {
        const isOpen = forceOpenAll === true ? true : forceOpenAll === false ? false : (hasQuery || Boolean(sec.open));
        return `
          <details class="collapsible-section guide-card" ${isOpen ? 'open' : ''}>
            <summary>
              <span>${esc(sec.title)}</span>
              <span>▾</span>
            </summary>
            <div class="collapsible-content">
              ${sec.summary ? `<p class="guide-summary-line">${esc(sec.summary)}</p>` : ''}
              <ol class="guide-steps-list">
                ${sec.steps.map((s) => `<li>${esc(s)}</li>`).join('')}
              </ol>
            </div>
          </details>`;
      })
      .join('');
  }

  function renderGuideHtml(lang, query = '') {
    const useLang = lang === 'en' ? 'en' : 'ur';
    const ui = UI_STRINGS[useLang];
    const dir = useLang === 'ur' ? 'rtl' : 'ltr';
    const total = getSections(useLang).length;

    return `
      <div class="guide-shell" id="guide-shell" dir="${dir}" lang="${useLang}">
        <div class="guide-toolbar">
          <div class="guide-lang-bar">
            <div class="guide-lang-switch" role="group" aria-label="Manual Language">
              <button type="button" class="guide-lang-btn ${useLang === 'ur' ? 'active' : ''}" data-guide-lang="ur">اردو</button>
              <button type="button" class="guide-lang-btn ${useLang === 'en' ? 'active' : ''}" data-guide-lang="en">English</button>
            </div>
            <span class="badge badge-gold">${total} ${esc(ui.chaptersLabel)}</span>
          </div>
          <div class="guide-lang-note">${esc(ui.langNote)}</div>
          <div class="guide-search-row">
            <input type="search" id="guide-search-input" class="form-input" value="${esc(query)}" placeholder="${esc(ui.searchPlaceholder)}" autocomplete="off">
            <button type="button" id="guide-toggle-all" class="btn btn-outline btn-sm">${esc(ui.expandAll)}</button>
          </div>
        </div>
        <div id="guide-content-wrap" class="form-stack">
          ${renderChaptersHtml(useLang, query, null)}
        </div>
      </div>`;
  }

  function openGuide() {
    const App = getApp();
    if (!App || typeof App.openModal !== 'function') return;

    let currentLang = getGuideLang();
    let currentQuery = '';
    let allExpanded = false;

    const mountInteractions = (body) => {
      const titleEl = document.getElementById('modal-title');
      const setModalTitle = () => {
        if (titleEl) titleEl.textContent = UI_STRINGS[currentLang].modalTitle;
      };
      setModalTitle();

      const rerenderWhole = () => {
        body.innerHTML = renderGuideHtml(currentLang, currentQuery);
        allExpanded = false;
        mountInteractions(body);
      };

      const contentWrap = body.querySelector('#guide-content-wrap');
      const searchInput = body.querySelector('#guide-search-input');
      const toggleAllBtn = body.querySelector('#guide-toggle-all');

      body.querySelectorAll('[data-guide-lang]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const picked = btn.dataset.guideLang;
          if (picked === currentLang) return;
          currentLang = setGuideLang(picked);
          rerenderWhole();
        });
      });

      if (searchInput && contentWrap) {
        searchInput.addEventListener('input', () => {
          currentQuery = searchInput.value || '';
          contentWrap.innerHTML = renderChaptersHtml(currentLang, currentQuery, null);
        });
      }

      if (toggleAllBtn && contentWrap) {
        toggleAllBtn.addEventListener('click', () => {
          allExpanded = !allExpanded;
          contentWrap.querySelectorAll('details.guide-card').forEach((d) => {
            d.open = allExpanded;
          });
          toggleAllBtn.textContent = UI_STRINGS[currentLang][allExpanded ? 'collapseAll' : 'expandAll'];
        });
      }
    };

    App.openModal(UI_STRINGS[currentLang].modalTitle, renderGuideHtml(currentLang, ''), mountInteractions);
  }

  window.CarnationGuide = {
    GUIDE_LANG_KEY,
    getGuideLang,
    setGuideLang,
    getSections,
    filterSections,
    renderGuideHtml,
    openGuide
  };
})();
