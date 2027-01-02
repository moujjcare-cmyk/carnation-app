/**
 * Carnation By Hina — Design Studio Helper (v1.9.0)
 * 100% offline:
 *  - Smart Design Name Suggester (4 luxury boutique styles + zero duplicates)
 *  - Cover Photo dominant shade detector (<canvas> 32×32)
 *  - Fuzzy Similar-Design Duplicate Guard (token overlap + Levenshtein)
 *  - Collision-free DSN-XX & Family Color Variant codes (DSN-03 → DSN-03B)
 *  - Reusable Itemized Extra Production Costs editor (Dyeing Pure/Regular, Lace, Patch, Rider, etc.)
 */
(function () {
  'use strict';

  const I18N = window.CarnationI18n;
  const App = window.CarnationApp;

  const esc = (str) => {
    if (App && typeof App.escapeHtml === 'function') return App.escapeHtml(str);
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  };

  const norm = (str) => {
    if (App && typeof App.normalizeText === 'function') return App.normalizeText(str);
    return String(str == null ? '' : str).trim().toLowerCase().replace(/\s+/g, ' ');
  };

  const money = (amt) => {
    if (App && typeof App.formatMoney === 'function') return App.formatMoney(amt);
    return `Rs ${(Number(amt) || 0).toLocaleString('en-US')}`;
  };

  const t = (key, fallback = '') => {
    if (I18N && typeof I18N.t === 'function') {
      const val = I18N.t(key);
      if (val && val !== key) return val;
    }
    return fallback || key;
  };

  const makeId = (prefix = 'ext') => {
    if (App && typeof App.generateId === 'function') return App.generateId(prefix);
    return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  };

  /* ---------- 128+ Curated Pakistani Couture Names ---------- */

  const COUTURE_NAMES = [
    'Zarnish', 'Gulbahar', 'Mehrunisa', 'Zarqash', 'Noor-e-Sahar', 'Firoza', 'Mahnoor', 'Sitara',
    'Dilruba', 'Bahar-e-Noor', 'Mahira', 'Shehnaz', 'Gulrukh', 'Zoha', 'Nargis', 'Shabnam',
    'Zarmina', 'Chandan', 'Marjaan', 'Afsana', 'Nazneen', 'Suhana', 'Hoorain', 'Aina-e-Gul',
    'Pakeeza', 'Laleh', 'Rukhsar', 'Mehreen', 'Sadaf', 'Kiran', 'Zehra', 'Alizeh',
    'Haniya', 'Ambar', 'Qamar', 'Naheed', 'Tabeer', 'Gulkand', 'Shamim', 'Mahwash',
    'Raheel', 'Zoya', 'Inaya', 'Pareesa', 'Shama', 'Resham-e-Gul', 'Mehfil', 'Dastaan',
    'Nagma', 'Roshni', 'Sanam', 'Bano', 'Begum', 'Sultana', 'Malka', 'Shehzadi',
    'Komal', 'Zainab', 'Areeba', 'Nimra', 'Sahar', 'Jahanara', 'Mumtaz', 'Arjumand',
    'Shalimar', 'Kohinoor', 'Zari', 'Rano', 'Ranjha', 'Heer', 'Anjum', 'Falak',
    'Saba', 'Sabeen', 'Shafq', 'Shafaq', 'Ujala', 'Noorie', 'Pari', 'Zulfa',
    'Ghausia', 'Mahpara', 'Nausheen', 'Rubab', 'Fariha', 'Saira', 'Tania', 'Zubaida',
    'Aiman', 'Bisma', 'Durdana', 'Eshal', 'Farzana', 'Ghazal', 'Huma', 'Iram',
    'Jannat', 'Kanza', 'Lubna', 'Madiha', 'Nadia', 'Orus', 'Palwasha', 'Quratulain',
    'Rida', 'Samina', 'Tooba', 'Urooj', 'Wajeeha', 'Yusra', 'Zunaira', 'Aarzu',
    'Bahaar', 'Chandni', 'Deeba', 'Eman', 'Fiza', 'Gohar', 'Hira', 'Ishq-e-Gul',
    'Jaweria', 'Kashaf', 'Laiba', 'Meerab', 'Nayab', 'Reema', 'Seema', 'Tashfeen',
    'Noor-e-Jahan', 'Gul-e-Rana', 'Champa', 'Motiya', 'Yasmin', 'Nilofer', 'Sumbul', 'Zafraan'
  ];

  /* ---------- Color / Floral Suggestion Pools ---------- */

  const COLOR_WORDS = {
    green: {
      keywords: ['green', 'mint', 'emerald', 'sage', 'pistachio', 'pista', 'olive', 'jade', 'sea', 'bottle', 'firozi', 'sabz', 'mehndi', 'parrot'],
      adjectives: ['Mint', 'Sage', 'Emerald', 'Jade', 'Pistachio', 'Olive', 'Seafoam', 'Meadow', 'Zamarud', 'Verdant', 'Botanical', 'Fern'],
      nouns: ['Bloom', 'Petal', 'Dew', 'Mist', 'Garden', 'Carnation', 'Vines', 'Blossom', 'Breez', 'Sprig', 'Meadow', 'Foliage', 'Leaf', 'Silk', 'Bahaar', 'Flora']
    },
    red: {
      keywords: ['red', 'maroon', 'crimson', 'burgundy', 'ruby', 'wine', 'plum', 'cherry', 'surkh', 'lal', 'mehroon', 'anari', 'rust', 'oxblood'],
      adjectives: ['Crimson', 'Ruby', 'Maroon', 'Velvet', 'Scarlet', 'Anari', 'Garnet', 'Wine', 'Plum', 'Rosewood', 'Carnation', 'Saffron'],
      nouns: ['Rose', 'Velvet', 'Flame', 'Bloom', 'Royal', 'Heritage', 'Bride', 'Petal', 'Noor', 'Aura', 'Dusk', 'Charm', 'Zari', 'Grace', 'Sultana', 'Blossom']
    },
    pink: {
      keywords: ['pink', 'rose', 'peach', 'blush', 'tea', 'coral', 'salmon', 'magenta', 'gulabi', 'falsa', 'onion', 'mauve', 'lilac'],
      adjectives: ['Blush', 'Dusty Rose', 'Peach', 'Tea Pink', 'Coral', 'Petal', 'Gulab', 'Rosewater', 'Soft Rose', 'Orchid', 'Sakura', 'Flamingo'],
      nouns: ['Bloom', 'Whisper', 'Petal', 'Carnation', 'Dew', 'Silk', 'Charm', 'Blossom', 'Aura', 'Noor', 'Grace', 'Dawn', 'Breez', 'Glow', 'Veil', 'Flora']
    },
    blue: {
      keywords: ['blue', 'ice', 'royal', 'navy', 'sky', 'teal', 'aqua', 'turquoise', 'neela', 'firoza', 'indigo', 'cobalt', 'powder', 'slate'],
      adjectives: ['Ice Blue', 'Azure', 'Royal', 'Sapphire', 'Teal', 'Firoza', 'Sky', 'Indigo', 'Aqua', 'Cobalt', 'Ocean', 'Frost'],
      nouns: ['Mist', 'Wave', 'Bloom', 'Dew', 'Horizon', 'Silk', 'Star', 'Pearl', 'Noor', 'Aura', 'Breeze', 'Petal', 'Dusk', 'Charm', 'Shimmer', 'Grace']
    },
    gold: {
      keywords: ['ivory', 'white', 'cream', 'off-white', 'gold', 'champagne', 'beige', 'fawn', 'skin', 'biscuit', 'mustard', 'yellow', 'haldi', 'sun', 'safed', 'zard', 'amber'],
      adjectives: ['Ivory', 'Champagne', 'Pearl', 'Saffron', 'Amber', 'Golden', 'Moonlight', 'Creme', 'Sandstone', 'Sunlit', 'Opal', 'Alabaster'],
      nouns: ['Glow', 'Noor', 'Radiance', 'Pearl', 'Bloom', 'Zari', 'Aura', 'Silk', 'Dawn', 'Grace', 'Star', 'Charm', 'Petal', 'Mist', 'Shimmer', 'Royale']
    },
    neutral: {
      keywords: ['black', 'grey', 'gray', 'silver', 'charcoal', 'ash', 'smoke', 'graphite', 'siyah', 'kala', 'slati', 'purple', 'lavender', 'violet', 'jamni'],
      adjectives: ['Obsidian', 'Silver', 'Misty', 'Charcoal', 'Starlit', 'Velvet', 'Moonlit', 'Lavender', 'Violet', 'Twilight', 'Smoked', 'Graphite'],
      nouns: ['Noor', 'Noir', 'Aura', 'Star', 'Grace', 'Bloom', 'Silk', 'Shadow', 'Mist', 'Charm', 'Pearl', 'Shimmer', 'Dusk', 'Velvet', 'Royale', 'Petal']
    },
    default: {
      keywords: [],
      adjectives: ['Carnation', 'Royal', 'Silk', 'Velvet', 'Golden', 'Pearl', 'Garden', 'Morning', 'Spring', 'Heritage', 'Imperial', 'Atelier'],
      nouns: ['Bloom', 'Petal', 'Noor', 'Blossom', 'Aura', 'Grace', 'Charm', 'Dew', 'Mist', 'Bahaar', 'Zari', 'Star', 'Flora', 'Radiance', 'Garden', 'Carnation']
    }
  };

  // Fix typo cleanly inside list: 'Breez' -> 'Breeze'
  COLOR_WORDS.green.nouns = COLOR_WORDS.green.nouns.map((n) => (n === 'Breez' ? 'Breeze' : n));
  COLOR_WORDS.pink.nouns = COLOR_WORDS.pink.nouns.map((n) => (n === 'Breez' ? 'Breeze' : n));

  const SEASONS = ['Eid', 'Bridal', 'Festive', 'Formal', 'Nikkah', 'Walima'];

  /* ---------- Boutique Shade RGB Palette for Offline Cover Photo Color Detection ---------- */

  const SHADE_PALETTE = [
    { name: 'Ivory / Off-White', rgb: [238, 232, 220] },
    { name: 'Champagne Gold', rgb: [212, 182, 122] },
    { name: 'Mustard / Mehndi', rgb: [184, 146, 52] },
    { name: 'Peach', rgb: [232, 176, 142] },
    { name: 'Blush Pink', rgb: [228, 176, 186] },
    { name: 'Tea Pink', rgb: [208, 142, 152] },
    { name: 'Dusty Rose', rgb: [178, 114, 124] },
    { name: 'Crimson Red', rgb: [168, 36, 48] },
    { name: 'Deep Maroon', rgb: [108, 28, 42] },
    { name: 'Plum / Wine', rgb: [98, 46, 78] },
    { name: 'Mint Green', rgb: [160, 198, 184] },
    { name: 'Emerald Green', rgb: [34, 112, 82] },
    { name: 'Ice Blue', rgb: [162, 190, 210] },
    { name: 'Royal Blue', rgb: [42, 74, 148] },
    { name: 'Silver Grey', rgb: [152, 156, 162] },
    { name: 'Jet Black', rgb: [38, 34, 38] }
  ];

  /* ---------- 14 Canonical Extra Production Cost / Trim Heads ---------- */

  const EXTRA_COST_CATEGORIES = [
    { key: 'Dyeing — Pure Fabric', legacy: 'dyeing_pure', labelKey: 'extraCatDyeingPure', fallback: 'Dyeing — Pure Fabric', quickAdd: true, slipFor: 'none' },
    { key: 'Dyeing — Regular', legacy: 'dyeing_regular', labelKey: 'extraCatDyeingRegular', fallback: 'Dyeing — Regular', quickAdd: true, slipFor: 'none' },
    { key: 'Slip / Lining', legacy: '', labelKey: 'extraCatSlipLining', fallback: 'Slip / Lining', quickAdd: true, slipFor: 'tailor' },
    { key: 'Palta / Facing', legacy: '', labelKey: 'extraCatPalta', fallback: 'Palta / Facing', quickAdd: true, slipFor: 'tailor' },
    { key: 'Kiran / Gota / Lace', legacy: 'lace', labelKey: 'extraCatLace', fallback: 'Kiran / Gota / Lace', quickAdd: true, slipFor: 'tailor' },
    { key: 'Patchwork / Border', legacy: 'patch', labelKey: 'extraCatPatch', fallback: 'Patchwork / Border', quickAdd: false, slipFor: 'tailor' },
    { key: 'Beads / Moti / Material', legacy: '', labelKey: 'extraCatBeads', fallback: 'Beads / Moti / Material', quickAdd: true, slipFor: 'karigar' },
    { key: 'Beads / Material Dyeing', legacy: '', labelKey: 'extraCatBeadsDye', fallback: 'Beads / Material Dyeing', quickAdd: true, slipFor: 'none' },
    { key: 'Tassels / Buttons / Can-Can', legacy: 'trims', labelKey: 'extraCatTrims', fallback: 'Tassels / Buttons / Can-Can', quickAdd: false, slipFor: 'tailor' },
    { key: 'Travel / Rider', legacy: 'rider', labelKey: 'extraCatRider', fallback: 'Travel / Rider', quickAdd: true, slipFor: 'none' },
    { key: 'Tracing / Chhapai (Separate)', legacy: 'tracing', labelKey: 'extraCatTracing', fallback: 'Tracing / Chhapai (Separate)', quickAdd: false, slipFor: 'karigar' },
    { key: 'Pico / Rafoogar / Steam', legacy: 'finishing', labelKey: 'extraCatFinishing', fallback: 'Pico / Rafoogar / Steam', quickAdd: false, slipFor: 'none' },
    { key: 'Packing / Box / Potli', legacy: 'packing', labelKey: 'extraCatPacking', fallback: 'Packing / Box / Potli', quickAdd: false, slipFor: 'none' },
    { key: 'Other Cost', legacy: 'other', labelKey: 'extraCatOther', fallback: 'Other Cost', quickAdd: true, slipFor: 'none' }
  ];

  const LEGACY_CAT_MAP = {
    dyeing_pure: 'Dyeing — Pure Fabric',
    dyeing_regular: 'Dyeing — Regular',
    lace: 'Kiran / Gota / Lace',
    patch: 'Patchwork / Border',
    rider: 'Travel / Rider',
    trims: 'Tassels / Buttons / Can-Can',
    tracing: 'Tracing / Chhapai (Separate)',
    finishing: 'Pico / Rafoogar / Steam',
    packing: 'Packing / Box / Potli',
    other: 'Other Cost'
  };

  /* ---------- Safe Zero-eval Arithmetic Evaluator ---------- */

  function evaluateAmountExpr(raw) {
    if (typeof raw === 'number') {
      return { value: Math.max(0, Math.round(raw)), expr: '' };
    }
    const str = String(raw == null ? '' : raw).replace(/,/g, '').replace(/\s+/g, '');
    if (!str) return { value: 0, expr: '' };
    if (/^[0-9]+(?:\.[0-9]+)?$/.test(str)) {
      return { value: Math.max(0, Math.round(parseFloat(str) || 0)), expr: '' };
    }
    if (!/^[0-9.+\-*/]+$/.test(str)) {
      const fallback = parseFloat(str.replace(/[^0-9.]/g, '')) || 0;
      return { value: Math.max(0, Math.round(fallback)), expr: '' };
    }
    try {
      // Tokenize numbers & operators safely (handles unary + / -)
      const tokens = [];
      let i = 0;
      while (i < str.length) {
        const ch = str[i];
        const prev = tokens.length ? tokens[tokens.length - 1] : null;
        if ((ch === '+' || ch === '-') && (prev === null || typeof prev === 'string')) {
          let numStr = ch;
          i += 1;
          while (i < str.length && /[0-9.]/.test(str[i])) {
            numStr += str[i];
            i += 1;
          }
          if (numStr === '+' || numStr === '-') return { value: 0, expr: '' };
          tokens.push(parseFloat(numStr));
        } else if (/[0-9.]/.test(ch)) {
          let numStr = '';
          while (i < str.length && /[0-9.]/.test(str[i])) {
            numStr += str[i];
            i += 1;
          }
          tokens.push(parseFloat(numStr));
        } else if ('+-*/'.includes(ch)) {
          tokens.push(ch);
          i += 1;
        } else {
          return { value: 0, expr: '' };
        }
      }
      if (!tokens.length || typeof tokens[0] !== 'number' || typeof tokens[tokens.length - 1] !== 'number') {
        return { value: 0, expr: '' };
      }
      // Pass 1: * and /
      const pass1 = [tokens[0]];
      for (let tIdx = 1; tIdx < tokens.length; tIdx += 2) {
        const op = tokens[tIdx];
        const rhs = tokens[tIdx + 1];
        if (typeof rhs !== 'number' || !Number.isFinite(rhs)) return { value: 0, expr: '' };
        if (op === '*') {
          pass1[pass1.length - 1] = pass1[pass1.length - 1] * rhs;
        } else if (op === '/') {
          pass1[pass1.length - 1] = rhs === 0 ? 0 : pass1[pass1.length - 1] / rhs;
        } else {
          pass1.push(op, rhs);
        }
      }
      // Pass 2: + and -
      let acc = pass1[0];
      for (let tIdx = 1; tIdx < pass1.length; tIdx += 2) {
        const op = pass1[tIdx];
        const rhs = pass1[tIdx + 1];
        acc = op === '+' ? acc + rhs : acc - rhs;
      }
      if (!Number.isFinite(acc)) return { value: 0, expr: '' };
      const hasOp = /[+\-*/]/.test(str.slice(str[0] === '+' ? 1 : 0));
      return { value: Math.max(0, Math.round(acc)), expr: hasOp ? str : '' };
    } catch (_) {
      return { value: 0, expr: '' };
    }
  }

  function normalizeCategoryName(raw) {
    const clean = String(raw == null ? '' : raw).trim().replace(/\s+/g, ' ');
    if (!clean) return 'Other Cost';
    if (LEGACY_CAT_MAP[clean]) return LEGACY_CAT_MAP[clean];
    const lower = clean.toLowerCase();
    const byKey = EXTRA_COST_CATEGORIES.find((c) => c.key.toLowerCase() === lower || c.legacy === lower);
    return byKey ? byKey.key : clean;
  }

  function getCategoryMeta(raw) {
    const name = normalizeCategoryName(raw);
    const lower = name.toLowerCase();
    return EXTRA_COST_CATEGORIES.find((c) => c.key.toLowerCase() === lower) || null;
  }

  function getCategoryLabel(raw) {
    const name = normalizeCategoryName(raw);
    const meta = getCategoryMeta(name);
    return meta ? t(meta.labelKey, meta.fallback) : name;
  }

  function defaultSlipForCategory(raw) {
    const name = normalizeCategoryName(raw);
    const meta = getCategoryMeta(name);
    if (meta && meta.slipFor) return meta.slipFor;
    const low = name.toLowerCase();
    if (/dye|rider|travel|pico|rafoo|dry|steam|pack|box|potli|other/.test(low)) return 'none';
    if (/slip|lining|palta|facing|kiran|gota|lace|patch|border|tassel|button|can-can|latkan|dori|piping|edging|kinari/.test(low)) return 'tailor';
    if (/bead|moti|material|trac|chhapai|stone|sequin|sitara|dabka|kora|tilla/.test(low)) return 'karigar';
    return 'none';
  }

  /* ---------- Code & Variant Naming Helpers ---------- */

  function nextDesignCode(existingDesigns = []) {
    let maxNum = 0;
    (existingDesigns || []).forEach((d) => {
      if (!d || !d.code) return;
      const m = String(d.code).trim().toUpperCase().match(/^DSN-(\d+)/);
      if (m) {
        const n = parseInt(m[1], 10);
        if (Number.isFinite(n) && n > maxNum) maxNum = n;
      }
    });
    return `DSN-${String(maxNum + 1).padStart(2, '0')}`;
  }

  function getBaseCode(code) {
    const raw = String(code || '').trim().toUpperCase();
    if (!raw) return 'DSN-01';
    const dsn = raw.match(/^(DSN-\d+)(?:[A-Z]|-\d+)?$/);
    if (dsn) return dsn[1];
    return raw.replace(/(?:-\d+|[A-Z])$/, '') || raw;
  }

  function nextVariantCode(parentCode, existingDesigns = []) {
    const base = getBaseCode(parentCode);
    const used = new Set(
      (existingDesigns || [])
        .map((d) => (d && d.code ? String(d.code).trim().toUpperCase() : ''))
        .filter(Boolean)
    );
    const letters = 'BCDEFGHIJKLMNOPQRSTUVWXYZ';
    for (let i = 0; i < letters.length; i += 1) {
      const candidate = `${base}${letters[i]}`;
      if (!used.has(candidate)) return candidate;
    }
    for (let n = 2; n <= 99; n += 1) {
      const candidate = `${base}-${n}`;
      if (!used.has(candidate)) return candidate;
    }
    return `${base}-${Date.now().toString().slice(-3)}`;
  }

  function shortenColor(color) {
    const raw = String(color || '').trim();
    if (!raw) return '';
    return raw.split('/')[0].trim();
  }

  function buildVariantName(parentName, color) {
    const rawBase = String(parentName || '').trim();
    const base = rawBase.split(/\s*[—–]\s*/)[0].trim() || rawBase || 'Design';
    const shortC = shortenColor(color);
    return shortC ? `${base} — ${shortC}` : base;
  }

  /* ---------- Name Suggestion Engine (Zero Duplicates) ---------- */

  function detectBucket(text) {
    const hay = norm(text);
    if (!hay) return 'default';
    const keys = ['green', 'red', 'pink', 'blue', 'gold', 'neutral'];
    for (const k of keys) {
      if (COLOR_WORDS[k].keywords.some((kw) => hay.includes(kw))) return k;
    }
    return 'default';
  }

  function rotateSlice(arr, offset, count) {
    if (!arr.length) return [];
    const out = [];
    const start = ((Number(offset) || 0) % arr.length + arr.length) % arr.length;
    for (let i = 0; i < arr.length && out.length < count; i += 1) {
      out.push(arr[(start + i) % arr.length]);
    }
    return out;
  }

  function shortenGarment(garment) {
    const g = String(garment || '').trim();
    if (!g) return '';
    if (/3-?piece/i.test(g)) return 'Suit';
    if (/shalwar/i.test(g)) return 'Shalwar Kameez';
    if (/saree/i.test(g)) return 'Saree';
    if (/lehenga choli/i.test(g)) return 'Lehenga';
    return g.split('/')[0].trim();
  }

  function shortenCraft(craft) {
    const c = String(craft || '').trim();
    if (!c) return '';
    return c.split('/')[0].replace(/\s*work$/i, '').trim();
  }

  function generateNameSuggestions(opts = {}) {
    const style = ['color', 'couture', 'formula', 'collection'].includes(opts.style) ? opts.style : 'color';
    const count = Math.max(1, Number(opts.count) || 6);
    const offset = Number(opts.offset) || 0;
    const excludeId = opts.excludeId || null;

    const usedNames = new Set(
      (opts.existingDesigns || [])
        .filter((d) => d && d.id !== excludeId && d.name)
        .map((d) => norm(d.name))
    );

    const colorRaw = String(opts.color || '').trim();
    const typedRaw = String(opts.typed || '').trim();
    const shortColor = shortenColor(colorRaw);
    const bucket = detectBucket(`${colorRaw} ${typedRaw}`);
    const pool = COLOR_WORDS[bucket] || COLOR_WORDS.default;
    const garmentShort = shortenGarment(opts.garment);
    const craftShort = shortenCraft(opts.craft);
    const fabricShort = String(opts.fabric || '').split('/')[0].trim();
    const yy = String(new Date().getFullYear()).slice(-2);

    const candidates = [];
    const seen = new Set();
    const pushIfFresh = (raw) => {
      const name = String(raw || '').trim().replace(/\s+/g, ' ');
      if (!name) return;
      const n = norm(name);
      if (usedNames.has(n) || seen.has(n)) return;
      seen.add(n);
      candidates.push(name);
    };

    if (style === 'color') {
      // Interleave adjectives + nouns so each page has variety
      const adjList = pool.adjectives;
      const nounList = pool.nouns;
      if (shortColor && !adjList.some((a) => norm(a) === norm(shortColor))) {
        nounList.forEach((n) => pushIfFresh(`${shortColor} ${n}`));
      }
      if (typedRaw && typedRaw.length >= 3 && typedRaw.length <= 16 && /^[A-Za-z ]+$/.test(typedRaw)) {
        const cleanTyped = typedRaw.replace(/\b\w/g, (ch) => ch.toUpperCase()).trim();
        nounList.forEach((n) => {
          if (norm(n) !== norm(cleanTyped)) pushIfFresh(`${cleanTyped} ${n}`);
        });
      }
      for (let i = 0; i < adjList.length; i += 1) {
        for (let j = 0; j < nounList.length; j += 1) {
          pushIfFresh(`${adjList[(i + j) % adjList.length]} ${nounList[(i * 3 + j) % nounList.length]}`);
          if (candidates.length >= 60) break;
        }
        if (candidates.length >= 60) break;
      }
    } else if (style === 'couture') {
      COUTURE_NAMES.forEach((cName) => {
        pushIfFresh(cName);
      });
      if (shortColor) {
        COUTURE_NAMES.slice(0, 40).forEach((cName) => pushIfFresh(`${cName} — ${shortColor}`));
      }
    } else if (style === 'formula') {
      const cOpts = [shortColor, ...pool.adjectives.slice(0, 6)].filter(Boolean);
      const wOpts = [craftShort, fabricShort, 'Zardozi', 'Adda', 'Silk', 'Organza', 'Resham', 'Tilla'].filter(Boolean);
      const gOpts = [garmentShort, 'Suit', 'Pishwas', 'Lehenga', 'Maxi', 'Jora', 'Ensemble'].filter(Boolean);
      const uniqC = [...new Set(cOpts)];
      const uniqW = [...new Set(wOpts)];
      const uniqG = [...new Set(gOpts)];
      for (let i = 0; i < uniqC.length; i += 1) {
        for (let j = 0; j < uniqW.length; j += 1) {
          const g = uniqG[(i + j) % uniqG.length];
          pushIfFresh(`${uniqC[i]} ${uniqW[j]} ${g}`);
          if (candidates.length >= 60) break;
        }
        if (candidates.length >= 60) break;
      }
    } else if (style === 'collection') {
      const basePool = [
        ...(shortColor ? [`${shortColor} Bloom`, `${shortColor} Noor`] : []),
        ...COUTURE_NAMES.slice(0, 24)
      ];
      for (let i = 0; i < basePool.length; i += 1) {
        for (let s = 0; s < SEASONS.length; s += 1) {
          pushIfFresh(`${SEASONS[(i + s) % SEASONS.length]}-${yy} ${basePool[(i + s * 2) % basePool.length]}`);
          if (candidates.length >= 60) break;
        }
        if (candidates.length >= 60) break;
      }
    }

    // Fallback safety if all candidates in a narrow pool are already taken
    if (candidates.length < count) {
      for (const n of COUTURE_NAMES) {
        pushIfFresh(n);
        if (candidates.length >= 40) break;
      }
    }

    return rotateSlice(candidates, offset * count, count);
  }

  /* ---------- Live Fuzzy Similar-Design Guard ---------- */

  function levenshtein(a, b) {
    const s = String(a || '');
    const tStr = String(b || '');
    const m = s.length;
    const n = tStr.length;
    if (!m) return n;
    if (!n) return m;
    const prev = new Array(n + 1);
    const curr = new Array(n + 1);
    for (let j = 0; j <= n; j += 1) prev[j] = j;
    for (let i = 1; i <= m; i += 1) {
      curr[0] = i;
      for (let j = 1; j <= n; j += 1) {
        const cost = s[i - 1] === tStr[j - 1] ? 0 : 1;
        curr[j] = Math.min(curr[j - 1] + 1, prev[j] + 1, prev[j - 1] + cost);
      }
      for (let j = 0; j <= n; j += 1) prev[j] = curr[j];
    }
    return prev[n];
  }

  function findSimilarDesigns(name, existingDesigns = [], excludeId = null) {
    const q = norm(name);
    if (q.length < 2) return [];
    const qTokens = q.split(/[^a-z0-9\u0600-\u06ff]+/).filter((w) => w.length >= 2);
    const matches = [];

    (existingDesigns || []).forEach((d) => {
      if (!d || d.id === excludeId || !d.name) return;
      const dn = norm(d.name);
      if (!dn) return;
      if (dn === q) {
        matches.push({ design: d, kind: 'exact', score: 1 });
        return;
      }
      const maxLen = Math.max(q.length, dn.length);
      const levRatio = maxLen > 0 ? 1 - levenshtein(q, dn) / maxLen : 0;

      // Token overlap (helpful for "Green Bloom" vs "Green Blossom" or "Green Bloom — Rose")
      const dTokens = dn.split(/[^a-z0-9\u0600-\u06ff]+/).filter((w) => w.length >= 2);
      let shared = 0;
      qTokens.forEach((qt) => {
        if (dTokens.some((dt) => dt === qt || (qt.length >= 4 && dt.length >= 4 && (dt.startsWith(qt.slice(0, 4)) || qt.startsWith(dt.slice(0, 4)))))) {
          shared += 1;
        }
      });
      const tokenRatio = qTokens.length > 0 && dTokens.length > 0
        ? shared / Math.min(qTokens.length, dTokens.length)
        : 0;

      if (dn.includes(q) || q.includes(dn)) {
        const subScore = Math.max(0.75, Math.min(q.length, dn.length) / maxLen);
        matches.push({ design: d, kind: 'similar', score: Math.max(subScore, levRatio) });
      } else if (levRatio >= 0.72) {
        matches.push({ design: d, kind: 'similar', score: levRatio });
      } else if (qTokens.length >= 2 && shared >= 2 && tokenRatio >= 0.72) {
        matches.push({ design: d, kind: 'similar', score: 0.74 });
      }
    });

    return matches
      .sort((a, b) => {
        if (a.kind !== b.kind) return a.kind === 'exact' ? -1 : 1;
        return b.score - a.score;
      })
      .slice(0, 3);
  }

  /* ---------- Offline Cover Photo Color Detection ---------- */

  function closestShade(r, g, b) {
    let best = SHADE_PALETTE[0];
    let bestDist = Infinity;
    for (const s of SHADE_PALETTE) {
      const dr = r - s.rgb[0];
      const dg = g - s.rgb[1];
      const db = b - s.rgb[2];
      // Weighted perceptual RGB distance
      const dist = 2 * dr * dr + 4 * dg * dg + 3 * db * db;
      if (dist < bestDist) {
        bestDist = dist;
        best = s;
      }
    }
    return best;
  }

  function rgbToHex(r, g, b) {
    const h = (v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0');
    return `#${h(r)}${h(g)}${h(b)}`;
  }

  function detectColorFromDataUrl(dataUrl) {
    if (!dataUrl || typeof document === 'undefined' || typeof Image === 'undefined') {
      return Promise.resolve(null);
    }
    return new Promise((resolve) => {
      try {
        const img = new Image();
        img.onload = () => {
          try {
            const size = 32;
            const canvas = document.createElement('canvas');
            canvas.width = size;
            canvas.height = size;
            const ctx = canvas.getContext && canvas.getContext('2d');
            if (!ctx) {
              resolve(null);
              return;
            }
            ctx.drawImage(img, 0, 0, size, size);
            const start = Math.floor(size * 0.15);
            const span = Math.max(1, Math.floor(size * 0.7));
            const data = ctx.getImageData(start, start, span, span).data;

            let rSum = 0;
            let gSum = 0;
            let bSum = 0;
            let weightSum = 0;

            for (let i = 0; i < data.length; i += 4) {
              const r = data[i];
              const g = data[i + 1];
              const b = data[i + 2];
              const a = data[i + 3];
              if (a < 180) continue;
              const maxC = Math.max(r, g, b);
              const minC = Math.min(r, g, b);
              const sat = maxC > 0 ? (maxC - minC) / maxC : 0;
              // Skip pure white glare and deep black shadows; slightly favor saturated garment fabric
              if (maxC > 246 && sat < 0.08) continue;
              if (maxC < 18) continue;
              const weight = 0.6 + sat * 2.2;
              rSum += r * weight;
              gSum += g * weight;
              bSum += b * weight;
              weightSum += weight;
            }

            if (weightSum <= 0) {
              resolve(null);
              return;
            }
            const avgR = rSum / weightSum;
            const avgG = gSum / weightSum;
            const avgB = bSum / weightSum;
            const shade = closestShade(avgR, avgG, avgB);
            resolve({
              colorName: shade.name,
              hex: rgbToHex(avgR, avgG, avgB)
            });
          } catch (_) {
            resolve(null);
          }
        };
        img.onerror = () => resolve(null);
        img.src = dataUrl;
      } catch (_) {
        resolve(null);
      }
    });
  }

  /* ---------- Extra Production Costs (Editable Master Heads + Math + Role Slips) ---------- */

  function getHeadsList() {
    if (window.CarnationMaster && typeof window.CarnationMaster.getList === 'function') {
      const list = window.CarnationMaster.getList('extraCostHeads');
      if (Array.isArray(list) && list.length > 0) return list;
    }
    return EXTRA_COST_CATEGORIES.map((c) => c.key);
  }

  function cloneExtraCostItems(items) {
    if (!Array.isArray(items)) return [];
    return items
      .filter((it) => it && typeof it === 'object')
      .map((it) => {
        const category = normalizeCategoryName(it.category);
        const rawAmt = typeof it.amount === 'string' ? evaluateAmountExpr(it.amount).value : (Number(it.amount) || 0);
        const slipFor = ['tailor', 'karigar', 'none'].includes(it.slipFor)
          ? it.slipFor
          : defaultSlipForCategory(category);
        return {
          id: makeId('ext'),
          category,
          amount: Math.max(0, Math.round(rawAmt)),
          calcExpr: String(it.calcExpr || '').trim(),
          note: String(it.note || '').trim(),
          slipFor
        };
      });
  }

  function getExtraCostsTotal(record) {
    if (!record) return 0;
    if (Array.isArray(record.extraCostItems)) {
      return record.extraCostItems.reduce((sum, it) => sum + (it ? Math.max(0, Number(it.amount) || 0) : 0), 0);
    }
    return Math.max(0, Number(record.estExtraCosts ?? record.otherCosts) || 0);
  }

  function formatExtraCostsSummary(items) {
    if (!Array.isArray(items) || !items.length) return '';
    return items
      .filter((it) => it && (Number(it.amount) || 0) > 0)
      .map((it) => {
        const lbl = getCategoryLabel(it.category);
        return `${lbl}: ${money(Number(it.amount) || 0)}`;
      })
      .join(' • ');
  }

  // Strictly names & notes ONLY — ZERO prices, amounts, or calcExpr!
  function getRoleSlipItems(order, role) {
    if (role !== 'tailor' && role !== 'karigar') return [];
    if (!order || !Array.isArray(order.extraCostItems)) return [];
    const out = [];
    order.extraCostItems.forEach((it) => {
      if (!it || typeof it !== 'object') return;
      const cat = normalizeCategoryName(it.category);
      const effectiveRole = ['tailor', 'karigar', 'none'].includes(it.slipFor)
        ? it.slipFor
        : defaultSlipForCategory(cat);
      if (effectiveRole !== role) return;
      const lbl = getCategoryLabel(cat);
      const note = String(it.note || '').trim();
      out.push(note ? `${lbl}: ${note}` : lbl);
    });
    return out;
  }

  function renderExtraCostsSummaryBadge(prefix, items) {
    const total = Array.isArray(items)
      ? items.reduce((s, it) => s + (it ? Math.max(0, Number(it.amount) || 0) : 0), 0)
      : 0;
    return `<span class="badge badge-gold money-value" id="${esc(prefix)}-summary">${esc(money(total))}</span>`;
  }

  function buildCategoryOptions(selectedRaw) {
    const selected = normalizeCategoryName(selectedRaw);
    const selLow = selected.toLowerCase();
    const heads = [...getHeadsList()];
    const hasSelected = heads.some((h) => String(h).trim().toLowerCase() === selLow);
    if (selected && !hasSelected) heads.push(selected);
    return heads
      .map((head) => {
        const isSel = String(head).trim().toLowerCase() === selLow;
        return `<option value="${esc(head)}" ${isSel ? 'selected' : ''}>${esc(getCategoryLabel(head))}</option>`;
      })
      .join('');
  }

  function renderExtraCostRowHtml(row) {
    const cat = normalizeCategoryName(row.category);
    const slipFor = ['tailor', 'karigar', 'none'].includes(row.slipFor)
      ? row.slipFor
      : defaultSlipForCategory(cat);
    const amt = Number(row.amount) > 0 ? row.amount : '';
    const expr = String(row.calcExpr || '').trim();
    return `
      <div class="extra-cost-row" data-ext-id="${esc(row.id || makeId('ext'))}" data-calc-expr="${esc(expr)}" data-slip-manual="${row.slipFor ? '1' : '0'}">
        <div class="extra-cost-row-top">
          <select class="form-select" data-e="category" data-master-select="extraCostHeads" aria-label="Cost category">
            ${buildCategoryOptions(cat)}
          </select>
          <div class="extra-amt-wrap">
            <input type="text" inputmode="text" class="form-input extra-amt-input" data-e="amount" placeholder="0 / 1000+500" value="${esc(amt)}">
            <span class="extra-expr-preview ${expr ? '' : 'hidden'}" data-e-expr>${expr ? `${esc(expr)} = ${esc(money(amt))}` : ''}</span>
          </div>
          <button type="button" class="fabric-remove-btn" data-remove-ext title="${esc(t('delete', 'Delete'))}" aria-label="${esc(t('delete', 'Delete'))}">×</button>
        </div>
        <div class="extra-cost-row-bottom">
          <input type="text" class="form-input extra-note-input" data-e="note" placeholder="${esc(t('extraNotePlaceholder', 'Note (e.g. dupatta pure, 2 rider trips, border lace)...'))}" value="${esc(row.note || '')}">
          <select class="form-select extra-slip-select" data-e="slipFor" aria-label="Show on slip">
            <option value="none" ${slipFor === 'none' ? 'selected' : ''}>${esc(t('slipRoleNone', 'Internal Only'))}</option>
            <option value="tailor" ${slipFor === 'tailor' ? 'selected' : ''}>${esc(t('slipRoleTailor', 'Tailor Slip'))}</option>
            <option value="karigar" ${slipFor === 'karigar' ? 'selected' : ''}>${esc(t('slipRoleKarigar', 'Karigar Slip'))}</option>
          </select>
        </div>
      </div>`;
  }

  function renderExtraCostsHtml(prefix, items, opts = {}) {
    const clean = cloneExtraCostItems(items);
    const total = clean.reduce((s, it) => s + (Number(it.amount) || 0), 0);
    const quickChips = EXTRA_COST_CATEGORIES.filter((c) => c.quickAdd)
      .map((c) => `<button type="button" class="extra-quick-chip" data-quick-ext="${esc(c.key)}">+ ${esc(getCategoryLabel(c.key))}</button>`)
      .join('');
    const hintText = opts.isOrder
      ? t('extraCostsOrderHint', 'If actual Dyeing/Rafoo cost is later logged in Pipeline, remove that estimate here to avoid double-counting.')
      : t('extraCostsTracingHint', 'Tracing is usually included in Adda/Karigar rate — add here only if paid separately.');

    return `
      <div class="extra-costs-box" id="${esc(prefix)}-box">
        <div class="extra-costs-head-bar">
          <p class="extra-costs-hint">${esc(hintText)}</p>
          <button type="button" class="btn btn-outline btn-sm extra-manage-btn" id="${esc(prefix)}-manage-heads" title="${esc(t('manageListTitle', 'Manage List'))}">⚙ ${esc(t('manageExtraHeadsBtn', 'List'))}</button>
        </div>
        <div class="extra-quick-chips">${quickChips}</div>
        <div class="fabric-rows-stack" id="${esc(prefix)}-rows">
          ${clean.map((r) => renderExtraCostRowHtml(r)).join('')}
        </div>
        <div class="extra-cost-total-bar">
          <span>${esc(t('extraCostsTotalLabel', 'Extra Costs Total'))}</span>
          <strong class="money-value" id="${esc(prefix)}-subtotal">${esc(money(total))}</strong>
        </div>
      </div>`;
  }

  function mountExtraCostsEditor(container, opts = {}) {
    const prefix = opts.prefix || 'ext';
    const onChange = typeof opts.onChange === 'function' ? opts.onChange : null;

    const box = container.querySelector(`#${prefix}-box`);
    const rowsWrap = container.querySelector(`#${prefix}-rows`);
    const summaryEl = container.querySelector(`#${prefix}-summary`);
    const subtotalEl = container.querySelector(`#${prefix}-subtotal`);
    const manageBtn = container.querySelector(`#${prefix}-manage-heads`);

    const readItems = () => {
      if (!rowsWrap) return [];
      const list = [];
      rowsWrap.querySelectorAll('.extra-cost-row').forEach((rowEl) => {
        const cat = normalizeCategoryName(rowEl.querySelector('[data-e="category"]')?.value || 'Other Cost');
        const amtInput = rowEl.querySelector('[data-e="amount"]');
        const parsed = evaluateAmountExpr(amtInput ? amtInput.value : '');
        const storedExpr = rowEl.dataset.calcExpr || '';
        const note = (rowEl.querySelector('[data-e="note"]')?.value || '').trim();
        const slipVal = rowEl.querySelector('[data-e="slipFor"]')?.value;
        const slipFor = ['tailor', 'karigar', 'none'].includes(slipVal) ? slipVal : defaultSlipForCategory(cat);
        list.push({
          id: rowEl.dataset.extId || makeId('ext'),
          category: cat,
          amount: parsed.value,
          calcExpr: parsed.expr || storedExpr,
          note,
          slipFor
        });
      });
      return list;
    };

    const syncTotals = () => {
      const items = readItems();
      const total = items.reduce((s, it) => s + (Number(it.amount) || 0), 0);
      if (summaryEl) summaryEl.textContent = money(total);
      if (subtotalEl) subtotalEl.textContent = money(total);
      if (onChange) onChange({ total, items });
    };

    const bindRow = (rowEl) => {
      const catEl = rowEl.querySelector('[data-e="category"]');
      const amtEl = rowEl.querySelector('[data-e="amount"]');
      const exprEl = rowEl.querySelector('[data-e-expr]');
      const slipEl = rowEl.querySelector('[data-e="slipFor"]');
      const noteEl = rowEl.querySelector('[data-e="note"]');

      catEl?.addEventListener('change', () => {
        if (rowEl.dataset.slipManual !== '1' && slipEl) {
          slipEl.value = defaultSlipForCategory(catEl.value);
        }
        syncTotals();
      });

      slipEl?.addEventListener('change', () => {
        rowEl.dataset.slipManual = '1';
        syncTotals();
      });

      amtEl?.addEventListener('input', () => {
        const parsed = evaluateAmountExpr(amtEl.value);
        if (parsed.expr) {
          rowEl.dataset.calcExpr = parsed.expr;
          if (exprEl) {
            exprEl.textContent = `= ${money(parsed.value)}`;
            exprEl.classList.remove('hidden');
          }
        } else {
          rowEl.dataset.calcExpr = '';
          if (exprEl) {
            exprEl.textContent = '';
            exprEl.classList.add('hidden');
          }
        }
        syncTotals();
      });

      amtEl?.addEventListener('blur', () => {
        const parsed = evaluateAmountExpr(amtEl.value);
        if (parsed.expr && parsed.value > 0) {
          rowEl.dataset.calcExpr = parsed.expr;
          amtEl.value = String(parsed.value);
          if (exprEl) {
            exprEl.textContent = `${parsed.expr} = ${money(parsed.value)}`;
            exprEl.classList.remove('hidden');
          }
          syncTotals();
        }
      });

      noteEl?.addEventListener('input', syncTotals);

      rowEl.querySelector('[data-remove-ext]')?.addEventListener('click', () => {
        rowEl.remove();
        syncTotals();
      });
    };

    if (rowsWrap) {
      rowsWrap.querySelectorAll('.extra-cost-row').forEach(bindRow);
    }

    const syncHeadDropdowns = () => {
      if (!rowsWrap) return;
      rowsWrap.querySelectorAll('[data-e="category"]').forEach((sel) => {
        const prev = sel.value;
        sel.innerHTML = buildCategoryOptions(prev);
      });
    };

    manageBtn?.addEventListener('click', () => {
      if (window.CarnationMaster && typeof window.CarnationMaster.openManager === 'function') {
        window.CarnationMaster.openManager('extraCostHeads', null, () => {
          syncHeadDropdowns();
          syncTotals();
        });
      }
    });

    const addRow = (category = 'Other Cost', focusAmt = true) => {
      if (!rowsWrap) return;
      const normCat = normalizeCategoryName(category);
      const tmp = document.createElement('div');
      tmp.innerHTML = renderExtraCostRowHtml({
        id: makeId('ext'),
        category: normCat,
        amount: 0,
        calcExpr: '',
        note: '',
        slipFor: defaultSlipForCategory(normCat)
      });
      const rowEl = tmp.firstElementChild;
      if (!rowEl) return;
      rowEl.dataset.slipManual = '0';
      rowsWrap.appendChild(rowEl);
      bindRow(rowEl);
      if (focusAmt) rowEl.querySelector('[data-e="amount"]')?.focus();
      syncTotals();
    };

    if (box) {
      box.querySelectorAll('[data-quick-ext]').forEach((chip) => {
        chip.addEventListener('click', () => {
          addRow(chip.dataset.quickExt || 'Other Cost', true);
        });
      });
    }

    return {
      getItems: readItems,
      getTotal: () => readItems().reduce((s, it) => s + (Number(it.amount) || 0), 0),
      setItems: (items) => {
        if (!rowsWrap) return;
        const cloned = cloneExtraCostItems(items);
        rowsWrap.innerHTML = cloned.map((r) => renderExtraCostRowHtml(r)).join('');
        rowsWrap.querySelectorAll('.extra-cost-row').forEach(bindRow);
        syncTotals();
      },
      addRow,
      syncHeadDropdowns
    };
  }

  window.CarnationDesignStudio = {
    COUTURE_NAMES,
    EXTRA_COST_CATEGORIES,
    evaluateAmountExpr,
    normalizeCategoryName,
    getCategoryLabel,
    defaultSlipForCategory,
    getRoleSlipItems,
    nextDesignCode,
    nextVariantCode,
    buildVariantName,
    generateNameSuggestions,
    findSimilarDesigns,
    detectColorFromDataUrl,
    getExtraCostsTotal,
    cloneExtraCostItems,
    formatExtraCostsSummary,
    renderExtraCostsSummaryBadge,
    renderExtraCostsHtml,
    mountExtraCostsEditor
  };
})();
