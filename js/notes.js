/**
 * Carnation By Hina — Smart Reusable Note Bank (v1.6.2)
 * Per-head note banks (Customer, Karigar, Tailor, Vendor, Order, Payment)
 * Zero visual clutter: collapsed Quick Notes multi-select tray, live type-ahead
 * suggestions, 1-tap save, auto-learn short phrases, and ⚙ Add/Edit/Delete manager.
 */
(function () {
  const DB = window.CarnationDB;
  const I18N = window.CarnationI18n;
  const App = window.CarnationApp;

  const HEAD_META = [
    { key: 'customer', titleKey: 'noteHeadCustomer' },
    { key: 'karigar', titleKey: 'noteHeadKarigar' },
    { key: 'tailor', titleKey: 'noteHeadTailor' },
    { key: 'vendor', titleKey: 'noteHeadVendor' },
    { key: 'order', titleKey: 'noteHeadOrder' },
    { key: 'payment', titleKey: 'noteHeadPayment' }
  ];

  const SEED_VERSION = 2;

  const DEFAULTS = {
    customer: [
      'VIP / Regular client',
      'Prefers loose fitting',
      'Prefers fitted style',
      'Strict on delivery date',
      'Overseas client',
      'Advance on time',
      'Requires trial before final delivery',
      'Prefers modest / covered neckline',
      'Prefers light weight embroidery',
      'Bridal / Wedding party client',
      'Referred client',
      'WhatsApp approval needed before stitching',
      'Custom dupatta styling',
      'Sensitive about exact color shade',
      'Courier / home delivery needed',
      'Pick-up from boutique',
      'Budget conscious',
      'Repeat measurements confirmed'
    ],
    karigar: [
      'Neat handwork',
      'Heavy bridal specialist',
      'Good work',
      'Fast delivery',
      'Needs follow-up',
      'Reasonable rate',
      'Quality check needed',
      'Fine dabka & kora',
      'Best for zardozi / adda',
      'Best for resham / thread',
      'Good gota & tilla work',
      'Clean finishing on motifs',
      'Sometimes delays — set early deadline',
      'Requires material / beads supplied',
      'Includes material in rate',
      'Trustworthy / reliable',
      'Verify motif placement first',
      'Good for urgent pieces'
    ],
    tailor: [
      'Good tailor',
      'Clean finishing',
      'Best for bridal / lehenga',
      'Good fitting',
      'On time',
      'Gets late — follow up',
      'Needs extra margin reminder',
      'Best for shalwar kameez / formal',
      'Expert in choli / blouse fitting',
      'Expert in sharara / gharara',
      'Neat piping & facing',
      'Good with heavy embroidered fabric',
      'Can-can & lining specialist',
      'Clean dupatta edging / finishing',
      'Needs clear measurement slip',
      'Double-check armhole & shoulder',
      'Pressing & final finishing included',
      'Reasonable stitching rate'
    ],
    vendor: [
      'Cash rate cheaper',
      'Credit available',
      'Original / pure fabric',
      'Wholesale rate',
      'Best dye matching',
      'Check yardage carefully',
      'Best for Raw Silk (80g / 200g)',
      'Best for Organza & Tissue',
      'Best for Velvet & Jamawar',
      'Best for Chiffon & Net',
      'Consistent fabric quality',
      'Fast restock / order on demand',
      'Exchange / return possible',
      'Fixed price — no bargaining',
      'Verify fabric flaw before cutting',
      'WhatsApp swatches available'
    ],
    order: [
      'Full sleeves',
      'Quarter / 3/4 sleeves',
      'Sleeveless',
      'Lighter dupatta',
      'Heavy bridal dupatta',
      '4-side kiran / gota edging',
      'No deep neck',
      'Boat neck / round neck',
      'Add lining / can-can',
      'Full lining (shirt + sleeves)',
      'Keep extra margin (2 inches)',
      'Confirm color shade first',
      'Dye to match sample',
      'Heavy border on daman',
      'Light spray / chhatta on shirt',
      'Matching pouch / potli',
      'Latkan / tassels required',
      'Side zip / back zip',
      'Padded choli / blouse',
      'Front open / slit style',
      'Trial fitting required',
      'Urgent delivery',
      'Send photo before dispatch',
      'Customer provided fabric'
    ],
    payment: [
      '1st Installment',
      '2nd Installment',
      'Final Settlement',
      'Advance Paid',
      'Fabric Bill',
      'Cash Handover',
      'JazzCash / EasyPaisa TID verified',
      'Bank transfer slip received',
      'Partial payment',
      'Balance cleared',
      'Dyeing / material expense',
      'Courier / delivery charges',
      'Wholesale cash quote',
      'Seasonal / peak rate'
    ]
  };

  let cache = {};
  const openPickers = []; // { head, refreshFn, trayEl }

  function tr(key) {
    return I18N && typeof I18N.t === 'function' ? I18N.t(key) : key;
  }

  function esc(str) {
    if (App && typeof App.escapeHtml === 'function') return App.escapeHtml(str);
    return String(str === undefined || str === null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getHeadMeta(headKey) {
    return HEAD_META.find((m) => m.key === headKey) || HEAD_META[0];
  }

  /**
   * Pure helper: normalize a note phrase for duplicate comparison.
   * Lowercases, collapses whitespace, and strips trailing English/Urdu full stops.
   */
  function normNote(str) {
    return String(str || '')
      .trim()
      .replace(/\s+/g, ' ')
      .replace(/[.۔]+$/, '')
      .trim()
      .toLowerCase();
  }

  /**
   * Pure helper: split multi-phrase text by English/Urdu comma or newline.
   */
  function splitPhrases(text) {
    return String(text || '')
      .split(/[,،\n]+/)
      .map((s) => s.trim())
      .filter(Boolean);
  }

  /**
   * Pure helper: toggle a phrase ON/OFF inside comma-separated notes text.
   * Handles trailing-dot duplicates cleanly so "Good tailor." matches "Good tailor".
   */
  function togglePhraseInText(currentText, phrase) {
    const cleanPhrase = String(phrase || '').trim().replace(/[.۔]+$/, '').trim();
    if (!cleanPhrase) return String(currentText || '');
    const targetNorm = normNote(cleanPhrase);
    const parts = splitPhrases(currentText);
    const idx = parts.findIndex((p) => normNote(p) === targetNorm);

    if (idx !== -1) {
      parts.splice(idx, 1);
      return parts.join(', ');
    }
    const base = String(currentText || '').trim().replace(/[,،.۔\s]+$/, '');
    return base ? `${base}, ${cleanPhrase}` : cleanPhrase;
  }

  /**
   * Pure helper: returns trimmed text currently being typed after the last comma/newline.
   */
  function getCurrentTypingSegment(text) {
    const str = String(text || '');
    const match = str.match(/[^,،\n]*$/);
    return match ? match[0].trim() : '';
  }

  /**
   * Pure helper: replaces ONLY the last typing segment with `suggestion`,
   * avoiding duplicates if `suggestion` is already present earlier.
   */
  function applySuggestionToText(currentText, suggestion) {
    const str = String(currentText || '');
    const cleanSug = String(suggestion || '').trim();
    if (!cleanSug) return str;
    const sugNorm = normNote(cleanSug);

    const lastSepIdx = Math.max(str.lastIndexOf(','), str.lastIndexOf('،'), str.lastIndexOf('\n'));
    const prefixRaw = lastSepIdx === -1 ? '' : str.slice(0, lastSepIdx);
    const earlierParts = splitPhrases(prefixRaw);
    if (earlierParts.some((p) => normNote(p) === sugNorm)) {
      return earlierParts.join(', ');
    }
    if (lastSepIdx === -1) return cleanSug;
    const sepChar = str[lastSepIdx] === '\n' ? '\n' : ', ';
    const trimmedPrefix = prefixRaw.trimEnd();
    return trimmedPrefix ? `${trimmedPrefix}${sepChar}${cleanSug}` : cleanSug;
  }

  /**
   * Pure helper: extracts short reusable phrases (3..maxLen chars) for auto-learning.
   */
  function extractLearnablePhrases(text, maxLen = 45) {
    const out = [];
    const seen = new Set();
    splitPhrases(text).forEach((raw) => {
      const cleaned = raw.replace(/\s+/g, ' ').replace(/[.۔]+$/, '').trim();
      if (cleaned.length < 3 || cleaned.length > maxLen) return;
      const n = normNote(cleaned);
      if (!n || seen.has(n)) return;
      seen.add(n);
      out.push(cleaned);
    });
    return out;
  }

  function cloneDefaults() {
    const out = {};
    Object.keys(DEFAULTS).forEach((k) => {
      out[k] = [...DEFAULTS[k]];
    });
    return out;
  }

  async function init() {
    try {
      const [saved, seedVerRaw] = await Promise.all([
        DB.getMeta('noteBank', null),
        DB.getMeta('noteBankSeedVersion', 1)
      ]);
      const seedVer = Number(seedVerRaw) || 1;
      if (!saved || typeof saved !== 'object') {
        cache = cloneDefaults();
        await DB.setMeta('noteBank', cache);
        await DB.setMeta('noteBankSeedVersion', SEED_VERSION);
      } else {
        let changed = false;
        cache = {};
        Object.keys(DEFAULTS).forEach((k) => {
          if (Array.isArray(saved[k])) {
            cache[k] = saved[k].map((v) => String(v || '').trim()).filter(Boolean);
          } else {
            cache[k] = [...DEFAULTS[k]];
            changed = true;
          }
          // One-time non-destructive merge of new v1.6.3 boutique defaults
          if (seedVer < SEED_VERSION) {
            const seenNorms = new Set(cache[k].map((item) => normNote(item)));
            DEFAULTS[k].forEach((defItem) => {
              const n = normNote(defItem);
              if (n && !seenNorms.has(n)) {
                seenNorms.add(n);
                cache[k].push(defItem);
                changed = true;
              }
            });
          }
        });
        if (changed) {
          await DB.setMeta('noteBank', cache);
        }
        if (seedVer < SEED_VERSION) {
          await DB.setMeta('noteBankSeedVersion', SEED_VERSION);
        }
      }
    } catch (err) {
      console.warn('[CarnationNotes] init fallback:', err);
      cache = cloneDefaults();
    }
    renderSettingsCard();
    return cache;
  }

  function getList(headKey) {
    const k = DEFAULTS[headKey] ? headKey : 'order';
    if (!Array.isArray(cache[k])) {
      cache[k] = [...DEFAULTS[k]];
    }
    return cache[k];
  }

  async function saveCache() {
    await DB.setMeta('noteBank', cache);
    renderSettingsCard();
  }

  async function addItem(headKey, rawValue) {
    const val = String(rawValue || '').trim().replace(/\s+/g, ' ').replace(/[.۔]+$/, '').trim();
    if (!val) return { ok: false, error: 'noteTypeFirst' };
    const n = normNote(val);
    const list = getList(headKey);
    if (list.some((item) => normNote(item) === n)) {
      return { ok: false, error: 'duplicateExists' };
    }
    list.push(val);
    await saveCache();
    refreshOpenPickers(headKey);
    return { ok: true, value: val };
  }

  async function editItem(headKey, oldVal, newRaw) {
    const nextVal = String(newRaw || '').trim().replace(/\s+/g, ' ').replace(/[.۔]+$/, '').trim();
    if (!nextVal) return { ok: false, error: 'noteTypeFirst' };
    const list = getList(headKey);
    const idx = list.findIndex((item) => item === oldVal);
    if (idx === -1) return { ok: false, error: 'noteTypeFirst' };
    const nNew = normNote(nextVal);
    if (list.some((item, i) => i !== idx && normNote(item) === nNew)) {
      return { ok: false, error: 'duplicateExists' };
    }
    list[idx] = nextVal;
    await saveCache();
    refreshOpenPickers(headKey);
    return { ok: true, value: nextVal };
  }

  async function deleteItem(headKey, val) {
    const k = DEFAULTS[headKey] ? headKey : 'order';
    const list = getList(k);
    cache[k] = list.filter((item) => item !== val);
    await saveCache();
    refreshOpenPickers(k);
    return { ok: true };
  }

  async function autoLearn(headKey, text) {
    const phrases = extractLearnablePhrases(text, 45);
    if (!phrases.length) return 0;
    const list = getList(headKey);
    const existingNorms = new Set(list.map((i) => normNote(i)));
    let added = 0;
    phrases.forEach((p) => {
      const n = normNote(p);
      if (!existingNorms.has(n)) {
        existingNorms.add(n);
        list.push(p);
        added += 1;
      }
    });
    if (added > 0) {
      await saveCache();
      refreshOpenPickers(headKey);
    }
    return added;
  }

  function refreshOpenPickers(headKey) {
    for (let i = openPickers.length - 1; i >= 0; i -= 1) {
      const entry = openPickers[i];
      if (!entry.trayEl || !entry.trayEl.isConnected) {
        openPickers.splice(i, 1);
        continue;
      }
      if (!headKey || entry.head === headKey) {
        entry.refreshFn();
      }
    }
  }

  function openManager(headKey) {
    const meta = getHeadMeta(headKey);
    let editingValue = null;

    const renderBody = (container) => {
      const items = getList(headKey);
      const rowsHtml = items.length
        ? items
            .map((item) => {
              const safe = esc(item);
              if (editingValue === item) {
                return `
                  <div class="master-item-row">
                    <form class="master-item-edit-row" data-note-edit-form="${safe}">
                      <input type="text" class="form-input" name="newVal" value="${safe}" required>
                      <button type="submit" class="btn btn-primary btn-sm">${esc(tr('save'))}</button>
                      <button type="button" class="btn btn-outline btn-sm" data-note-cancel-edit>${esc(tr('cancel'))}</button>
                    </form>
                  </div>`;
              }
              return `
                <div class="master-item-row">
                  <span class="master-item-label">${safe}</span>
                  <div class="master-item-actions">
                    <button type="button" class="btn btn-outline btn-sm" data-note-start-edit="${safe}">${esc(tr('edit'))}</button>
                    <button type="button" class="btn btn-danger btn-sm" data-note-delete="${safe}">${esc(tr('delete'))}</button>
                  </div>
                </div>`;
            })
            .join('')
        : `<p class="card-sub" style="text-align:center; padding:14px 0;">—</p>`;

      container.innerHTML = `
        <form id="note-bank-add-form" class="master-add-row" style="margin-bottom:6px;">
          <input type="text" id="note-bank-add-input" name="val" class="form-input" placeholder="${esc(tr('addNewItemPlaceholder'))}" autocomplete="off">
          <button type="submit" class="btn btn-primary">${esc(tr('addItemBtn'))}</button>
        </form>
        <div id="note-bank-add-hint" class="live-match-hint hidden" style="margin-bottom:12px;"></div>
        <div class="master-list" style="margin-top:8px;">${rowsHtml}</div>`;

      const addInput = container.querySelector('#note-bank-add-input');
      const addHint = container.querySelector('#note-bank-add-hint');
      if (App && App.attachLiveMatchHint) {
        App.attachLiveMatchHint(addInput, addHint, {
          getItems: () => getList(headKey),
          minChars: 2
        });
      }

      container.querySelector('#note-bank-add-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const res = await addItem(headKey, addInput.value);
        if (!res.ok) {
          App.showToast(tr(res.error), true);
          return;
        }
        App.showToast(tr('noteSavedToBank'));
        editingValue = null;
        renderBody(container);
      });

      container.querySelectorAll('[data-note-start-edit]').forEach((btn) => {
        btn.addEventListener('click', () => {
          editingValue = btn.dataset.noteStartEdit;
          renderBody(container);
          const editInp = container.querySelector('.master-item-edit-row input');
          if (editInp) {
            editInp.focus();
            editInp.select();
          }
        });
      });

      container.querySelectorAll('[data-note-cancel-edit]').forEach((btn) => {
        btn.addEventListener('click', () => {
          editingValue = null;
          renderBody(container);
        });
      });

      container.querySelectorAll('[data-note-edit-form]').forEach((form) => {
        form.addEventListener('submit', async (e) => {
          e.preventDefault();
          const oldVal = form.dataset.noteEditForm;
          const newVal = form.querySelector('[name="newVal"]')?.value || '';
          const res = await editItem(headKey, oldVal, newVal);
          if (!res.ok) {
            App.showToast(tr(res.error), true);
            return;
          }
          App.showToast(tr('itemUpdated'));
          editingValue = null;
          renderBody(container);
        });
      });

      container.querySelectorAll('[data-note-delete]').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const val = btn.dataset.noteDelete;
          if (!window.confirm(tr('confirmDeleteItem'))) return;
          await deleteItem(headKey, val);
          App.showToast(tr('itemDeleted'));
          editingValue = null;
          renderBody(container);
        });
      });
    };

    App.openSubModal(tr(meta.titleKey), '', (body) => {
      renderBody(body);
    });
  }

  function renderSettingsCard() {
    const grid = document.getElementById('settings-notes-grid');
    if (!grid) return;
    grid.innerHTML = HEAD_META.map((m) => {
      const count = getList(m.key).length;
      return `
        <button type="button" class="master-cat-btn" data-open-notebank="${esc(m.key)}">
          <span>${esc(tr(m.titleKey))}</span>
          <span class="count-pill">${count}</span>
        </button>`;
    }).join('');

    grid.querySelectorAll('[data-open-notebank]').forEach((btn) => {
      btn.addEventListener('click', () => openManager(btn.dataset.openNotebank));
    });
  }

  const SPECIALTY_GROUPS = [
    {
      key: 'dyeing',
      patterns: ['dye', 'رنگ', 'ڈائنگ'],
      items: [
        'Exact shade matching',
        'Two-tone / ombre dyeing',
        'Pure chiffon & raw silk safe',
        'Color-fast — no bleeding',
        'Best for dupatta dyeing',
        'Always test sample swatch first',
        'Handles delicate organza / net',
        'Tie-dye / chunri specialist'
      ]
    },
    {
      key: 'rafoogar',
      patterns: ['rafoo', 'رفو'],
      items: [
        'Invisible fine rafoogari',
        'Handles delicate chiffon / net',
        'Border & motif patching',
        'Burn / tear repair specialist',
        'Neat finishing on heavy work',
        'Same-day urgent repair'
      ]
    },
    {
      key: 'tracing',
      patterns: ['trac', 'chhapai', 'khaka', 'چھپائی'],
      items: [
        'Neat khaka / tracing',
        'Fine bridal border drafting',
        'Custom motif sketching',
        'Clean washable ink',
        'Accurate neck & daman symmetry',
        'Keeps master khaka safe'
      ]
    },
    {
      key: 'pico',
      patterns: ['pico', 'پیکو', 'turpai', 'lace', 'tassel'],
      items: [
        'Neat rolled pico',
        'Handmade tassels / latkans',
        'Clean kiran & gota edging',
        'Good dupatta finishing',
        'Hand turpai / hemming',
        'Fast same-day pico'
      ]
    },
    {
      key: 'dryclean',
      patterns: ['dry clean', 'steam', 'press', 'ڈرائی'],
      items: [
        'Safe for heavy zardozi / dabka',
        'Steam press — no iron shine',
        'Delicate bridal cleaning',
        'Stain removal specialist',
        'Returns neatly packed'
      ]
    },
    {
      key: 'machine',
      patterns: ['machine'],
      items: [
        'Clean computerized digitizing',
        'Neat tilla / resham machine work',
        'Consistent heavy borders',
        'Good for cutwork / appliqué',
        'Fast bulk turnaround'
      ]
    },
    {
      key: 'paint',
      patterns: ['paint', 'block'],
      items: [
        'Fine floral hand painting',
        'Color-fast fabric paint',
        'Neat traditional block print',
        'Custom bridal dupatta art'
      ]
    }
  ];

  function getSpecialtyNotes(contextLabel) {
    const raw = String(contextLabel || '').trim();
    if (!raw) return null;
    const norm = normNote(raw);
    for (let i = 0; i < SPECIALTY_GROUPS.length; i += 1) {
      const grp = SPECIALTY_GROUPS[i];
      if (grp.patterns.some((p) => norm.includes(normNote(p)))) {
        return { key: grp.key, label: raw, items: [...grp.items] };
      }
    }
    return null;
  }

  /**
   * Zero-clutter Note Bank attachment for any textarea or text input.
   * Renders a compact toolbar on the label row, a collapsed multi-select tray,
   * and a live type-ahead suggestion strip that shows only while typing.
   * Supports optional opts.contextEl / opts.getContext for specialty-aware notes!
   */
  function attach(rootEl, inputEl, opts = {}) {
    if (!rootEl || !inputEl) return;
    if (inputEl.dataset.notesAttached === '1') return;
    inputEl.dataset.notesAttached = '1';

    const head = opts.head && DEFAULTS[opts.head] ? opts.head : 'order';
    const allowManage = opts.allowManage !== false;
    const contextEl = opts.contextEl || null;
    const getContext = typeof opts.getContext === 'function'
      ? opts.getContext
      : () => (contextEl ? contextEl.value : '');
    const fieldWrap = inputEl.closest('.form-field');

    // Compact toolbar HTML
    const toolbar = document.createElement('div');
    toolbar.className = 'note-tools-bar';
    toolbar.innerHTML = `
      <button type="button" class="note-tool-btn note-picker-toggle" aria-expanded="false">
        <span>${esc(tr('quickNotesBtn'))}</span>
        <span class="note-caret">▾</span>
      </button>
      <button type="button" class="note-tool-btn note-save-btn" title="${esc(tr('noteSaveToListTitle'))}" aria-label="${esc(tr('noteSaveToListTitle'))}">+</button>
      ${allowManage ? `<button type="button" class="note-tool-btn note-manage-btn" title="${esc(tr('manageListTitle'))}" aria-label="${esc(tr('manageListTitle'))}">⚙</button>` : ''}`;

    if (fieldWrap) {
      const existingLabel = fieldWrap.querySelector(':scope > label.form-label');
      if (existingLabel) {
        const row = document.createElement('div');
        row.className = 'label-with-action';
        fieldWrap.insertBefore(row, existingLabel);
        row.appendChild(existingLabel);
        row.appendChild(toolbar);
      } else {
        fieldWrap.insertBefore(toolbar, inputEl);
      }
    } else {
      inputEl.parentNode.insertBefore(toolbar, inputEl);
    }

    // Live type-ahead suggestion strip (hidden unless typing 2+ chars with matches)
    const suggestBox = document.createElement('div');
    suggestBox.className = 'note-suggest-box hidden';

    // Collapsible multi-select tray (HIDDEN by default — zero clutter!)
    const trayEl = document.createElement('div');
    trayEl.className = 'note-picker-tray hidden';

    inputEl.insertAdjacentElement('afterend', suggestBox);
    suggestBox.insertAdjacentElement('afterend', trayEl);

    const toggleBtn = toolbar.querySelector('.note-picker-toggle');
    const saveBtn = toolbar.querySelector('.note-save-btn');
    const manageBtn = toolbar.querySelector('.note-manage-btn');

    const renderTray = () => {
      const items = getList(head);
      const spec = getSpecialtyNotes(getContext());
      const selectedNorms = new Set(splitPhrases(inputEl.value).map((p) => normNote(p)));

      const renderBtn = (item) => {
        const isSel = selectedNorms.has(normNote(item));
        return `<button type="button" class="note-pick-item ${isSel ? 'selected' : ''}" data-note-val="${esc(item)}">${isSel ? '✓ ' : ''}${esc(item)}</button>`;
      };

      if (!items.length && (!spec || !spec.items.length)) {
        trayEl.innerHTML = `<div class="note-picker-hint">—</div>`;
        return;
      }

      if (spec && spec.items.length) {
        const specNorms = new Set(spec.items.map((x) => normNote(x)));
        const generalFiltered = items.filter((item) => !specNorms.has(normNote(item)));
        trayEl.innerHTML = `
          <div class="note-picker-hint">${esc(tr('noteMultiHint'))}</div>
          <div class="note-spec-section">
            <div class="note-spec-head">✨ ${esc(spec.label)} — ${esc(tr('noteSpecQualitiesLabel'))}</div>
            <div class="note-picker-grid">${spec.items.map(renderBtn).join('')}</div>
          </div>
          ${
            generalFiltered.length
              ? `<div class="note-gen-head">${esc(tr('noteGeneralLabel'))}</div>
                 <div class="note-picker-grid">${generalFiltered.map(renderBtn).join('')}</div>`
              : ''
          }`;
      } else {
        trayEl.innerHTML = `
          <div class="note-picker-hint">${esc(tr('noteMultiHint'))}</div>
          <div class="note-picker-grid">
            ${items.map(renderBtn).join('')}
          </div>`;
      }

      trayEl.querySelectorAll('[data-note-val]').forEach((btn) => {
        btn.addEventListener('click', () => {
          inputEl.value = togglePhraseInText(inputEl.value, btn.dataset.noteVal);
          renderTray();
          updateSuggestions();
        });
      });
    };

    const updateSuggestions = () => {
      const seg = getCurrentTypingSegment(inputEl.value);
      const qNorm = normNote(seg);
      if (qNorm.length < 2) {
        suggestBox.classList.add('hidden');
        suggestBox.innerHTML = '';
        return;
      }
      const str = String(inputEl.value || '');
      const lastSepIdx = Math.max(str.lastIndexOf(','), str.lastIndexOf('،'), str.lastIndexOf('\n'));
      const earlierNorms = new Set(
        (lastSepIdx === -1 ? [] : splitPhrases(str.slice(0, lastSepIdx))).map((p) => normNote(p))
      );

      const spec = getSpecialtyNotes(getContext());
      const pool = [];
      const seenPool = new Set();
      [...(spec ? spec.items : []), ...getList(head)].forEach((item) => {
        const n = normNote(item);
        if (n && !seenPool.has(n)) {
          seenPool.add(n);
          pool.push(item);
        }
      });

      const matches = pool
        .filter((item) => {
          const n = normNote(item);
          return n && !earlierNorms.has(n) && n !== qNorm && n.includes(qNorm);
        })
        .slice(0, 5);

      if (!matches.length) {
        suggestBox.classList.add('hidden');
        suggestBox.innerHTML = '';
        return;
      }

      suggestBox.classList.remove('hidden');
      suggestBox.innerHTML = `
        <div class="note-picker-hint">${esc(tr('noteSuggestLabel'))}</div>
        <div class="match-chip-row">
          ${matches.map((m) => `<button type="button" class="match-chip" data-note-sug="${esc(m)}">${esc(m)}</button>`).join('')}
        </div>`;

      suggestBox.querySelectorAll('[data-note-sug]').forEach((btn) => {
        btn.addEventListener('click', () => {
          inputEl.value = applySuggestionToText(inputEl.value, btn.dataset.noteSug);
          suggestBox.classList.add('hidden');
          suggestBox.innerHTML = '';
          if (!trayEl.classList.contains('hidden')) renderTray();
          inputEl.focus();
        });
      });
    };

    toggleBtn.addEventListener('click', () => {
      const willOpen = trayEl.classList.contains('hidden');
      trayEl.classList.toggle('hidden', !willOpen);
      toggleBtn.classList.toggle('active', willOpen);
      toggleBtn.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
      if (willOpen) renderTray();
    });

    saveBtn.addEventListener('click', async () => {
      const seg = getCurrentTypingSegment(inputEl.value) || String(inputEl.value || '').trim();
      if (!seg) {
        App.showToast(tr('noteTypeFirst'), true);
        return;
      }
      const res = await addItem(head, seg);
      if (!res.ok) {
        App.showToast(tr(res.error), true);
        return;
      }
      App.showToast(tr('noteSavedToBank'));
      if (!trayEl.classList.contains('hidden')) renderTray();
    });

    if (manageBtn) {
      manageBtn.addEventListener('click', () => openManager(head));
    }

    inputEl.addEventListener('input', () => {
      updateSuggestions();
      if (!trayEl.classList.contains('hidden')) renderTray();
    });

    if (contextEl) {
      const onCtxChange = () => {
        updateSuggestions();
        if (!trayEl.classList.contains('hidden')) renderTray();
      };
      contextEl.addEventListener('change', onCtxChange);
      if (contextEl.tagName === 'INPUT') {
        contextEl.addEventListener('input', onCtxChange);
      }
    }

    openPickers.push({ head, trayEl, refreshFn: () => { if (!trayEl.classList.contains('hidden')) renderTray(); } });
  }

  window.CarnationNotes = {
    HEAD_META,
    init,
    getList,
    getSpecialtyNotes,
    addItem,
    editItem,
    deleteItem,
    autoLearn,
    normNote,
    splitPhrases,
    togglePhraseInText,
    getCurrentTypingSegment,
    applySuggestionToText,
    extractLearnablePhrases,
    attach,
    openManager,
    renderSettingsCard,
    refreshOpenPickers
  };
})();
