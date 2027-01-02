/**
 * Carnation By Hina — Master Data & Smart Combo Lists Module (v1.2.0)
 * Pre-fed boutique dropdowns with inline Add / Edit / Delete + strict duplicate checks.
 */
(function () {
  const DB = window.CarnationDB;
  const I18N = window.CarnationI18n;
  const App = window.CarnationApp;

  const SEED_VERSION = 3;

  const LIST_META = [
    { key: 'garmentTypes', titleKey: 'listGarments', placeholderKey: 'selectGarment' },
    { key: 'crafts', titleKey: 'listCrafts', placeholderKey: 'selectCraft' },
    { key: 'fabrics', titleKey: 'listFabrics', placeholderKey: 'selectFabric' },
    { key: 'fabricVarieties', titleKey: 'listFabricVarieties', placeholderKey: 'selectVariety' },
    { key: 'colors', titleKey: 'listColors', placeholderKey: 'selectColor' },
    { key: 'tailorSpecialties', titleKey: 'listTailorSpecialties', placeholderKey: 'selectTailorSpecialty' },
    { key: 'markets', titleKey: 'listMarkets', placeholderKey: 'selectMarket' },
    { key: 'garmentPieces', titleKey: 'listGarmentPieces', placeholderKey: 'selectPiece' },
    { key: 'workProcesses', titleKey: 'listWorkProcesses', placeholderKey: 'selectProcess' },
    { key: 'extraCostHeads', titleKey: 'listExtraCostHeads', placeholderKey: 'selectExtraCostHead' }
  ];

  const DEFAULTS = {
    garmentTypes: [
      'Lehenga Choli',
      'Bridal Lehenga',
      'Maxi / Gown',
      'Pishwas',
      'Sharara Suit',
      'Gharara Suit',
      'Anarkali',
      'Saree & Blouse',
      '3-Piece Suit',
      'Shalwar Kameez',
      'Kaftan',
      'Sherwani',
      'Waistcoat'
    ],
    crafts: [
      'Zardozi',
      'Adda Work',
      'Dabka & Kora',
      'Gota Kinari',
      'Resham / Thread Work',
      'Mirror Work',
      'Hand Paint',
      'Block Print',
      'Tilla & Mukesh',
      'Chikankari',
      'Cutwork',
      'Dyeing',
      'Rafoogar',
      'Tracing / Chhapai',
      'Pico / Finishing',
      'Dry Clean / Steam Press',
      'Machine Embroidery',
      'Lace / Tassels / Finishing'
    ],
    fabrics: [
      'Raw Silk',
      'Organza',
      'Pure Chiffon',
      'Tissue / Katan',
      'Velvet / Micro Velvet',
      'Jamawar / Banarsi',
      'Net',
      'Grip Silk',
      'Lawn / Cotton',
      'Khaddi Net',
      'Masoori',
      'Karandi'
    ],
    fabricVarieties: [
      '60 Gram',
      '80 Gram',
      '100 Gram',
      '120 Gram',
      '160 Gram',
      '200 Gram',
      '250 Gram',
      '80g Pakistani',
      '80g Imported',
      '200g Pakistani',
      '200g Imported',
      'Pakistani',
      'Imported',
      'Pure',
      'Chinese',
      'Indian',
      'Bamber',
      'Crinkle',
      '5000 Micro',
      '9000 Micro'
    ],
    colors: [
      'Ivory / Off-White',
      'Deep Maroon',
      'Crimson Red',
      'Emerald Green',
      'Royal Blue',
      'Ice Blue',
      'Blush Pink',
      'Dusty Rose',
      'Champagne Gold',
      'Silver Grey',
      'Jet Black',
      'Plum / Wine',
      'Mustard / Mehndi',
      'Peach',
      'Mint Green',
      'Tea Pink'
    ],
    tailorSpecialties: [
      'Bridal & Heavy Formals',
      'Formal & Pret',
      'Lehenga & Choli',
      'Saree Blouse',
      'Shalwar Kameez',
      'All Types'
    ],
    markets: [
      'Azam Cloth Market',
      'Liberty Market',
      'Shah Alam Market',
      'Anarkali',
      'Ichhra Bazaar',
      'Auriga Complex',
      'Tariq Road',
      'Client Provided Fabric'
    ],
    garmentPieces: [
      'Full Suit',
      'Shirt / Qameez',
      'Dupatta',
      'Shalwar / Trouser',
      'Lehenga',
      'Choli / Blouse',
      'Gharara / Sharara',
      'Pishwas / Gown',
      'Sleeves / Border',
      'Lining / Inner',
      'Pouch / Potli'
    ],
    workProcesses: [
      'Fabric Purchase',
      'Dyeing',
      'Tracing / Chhapai',
      'Adda / Hand Embroidery',
      'Machine Embroidery',
      'Gota / Tilla / Mirror',
      'Rafoogar',
      'Cutting & Stitching (Tailor)',
      'Pico / Turpai / Finishing',
      'Trial / Alteration',
      'Dry Clean / Steam Press',
      'QC & Packing'
    ],
    extraCostHeads: [
      'Dyeing — Pure Fabric',
      'Dyeing — Regular',
      'Slip / Lining',
      'Palta / Facing',
      'Kiran / Gota / Lace',
      'Patchwork / Border',
      'Beads / Moti / Material',
      'Beads / Material Dyeing',
      'Tassels / Buttons / Can-Can',
      'Travel / Rider',
      'Tracing / Chhapai (Separate)',
      'Pico / Rafoogar / Steam',
      'Packing / Box / Potli',
      'Other Cost'
    ]
  };

  let cache = {};

  function getMeta(key) {
    const resolved = key === 'vendors' ? 'markets' : key;
    return LIST_META.find((m) => m.key === resolved) || LIST_META[0];
  }

  function cloneDefaults() {
    const out = {};
    Object.keys(DEFAULTS).forEach((k) => {
      out[k] = [...DEFAULTS[k]];
    });
    return out;
  }

  function dedupeMerge(primary, secondary) {
    const out = [];
    const seen = new Set();
    [...(primary || []), ...(secondary || [])].forEach((raw) => {
      const val = String(raw || '').trim().replace(/\s+/g, ' ');
      if (!val) return;
      const n = App.normalizeText(val);
      if (!seen.has(n)) {
        seen.add(n);
        out.push(val);
      }
    });
    return out;
  }

  async function init() {
    try {
      const [saved, seedVerRaw] = await Promise.all([
        DB.getMeta('masterData', null),
        DB.getMeta('masterDataSeedVersion', 1)
      ]);
      const seedVer = Number(seedVerRaw) || 1;
      if (!saved || typeof saved !== 'object') {
        cache = cloneDefaults();
        await DB.setMeta('masterData', cache);
        await DB.setMeta('masterDataSeedVersion', SEED_VERSION);
      } else {
        let changed = false;
        cache = {};
        Object.keys(DEFAULTS).forEach((k) => {
          if (Array.isArray(saved[k])) {
            cache[k] = saved[k].map((v) => String(v || '').trim()).filter(Boolean);
          } else if (k === 'markets' && Array.isArray(saved.vendors) && saved.vendors.length > 0) {
            cache.markets = dedupeMerge(saved.vendors, DEFAULTS.markets);
            changed = true;
          } else {
            cache[k] = [...DEFAULTS[k]];
            changed = true;
          }
          // Non-destructive v1 -> v2 upgrade: add new outsourced artisan roles to crafts
          if (seedVer < 2 && k === 'crafts') {
            const merged = dedupeMerge(cache.crafts, DEFAULTS.crafts);
            if (merged.length !== cache.crafts.length) {
              cache.crafts = merged;
              changed = true;
            }
          }
          // Non-destructive v2 -> v3 upgrade: ensure all 14 default extraCostHeads exist
          if (seedVer < 3 && k === 'extraCostHeads') {
            const merged = dedupeMerge(cache.extraCostHeads, DEFAULTS.extraCostHeads);
            if (merged.length !== cache.extraCostHeads.length) {
              cache.extraCostHeads = merged;
              changed = true;
            }
          }
        });
        if (changed) {
          await DB.setMeta('masterData', cache);
        }
        if (seedVer < SEED_VERSION) {
          await DB.setMeta('masterDataSeedVersion', SEED_VERSION);
        }
      }
    } catch (err) {
      console.warn('[CarnationMaster] Init fallback:', err);
      cache = cloneDefaults();
    }
    renderSettingsCard();
  }

  function getList(key) {
    const resolved = key === 'vendors' ? 'markets' : key;
    if (!Array.isArray(cache[resolved])) {
      cache[resolved] = DEFAULTS[resolved] ? [...DEFAULTS[resolved]] : [];
    }
    return cache[resolved];
  }

  async function saveCache() {
    await DB.setMeta('masterData', cache);
    renderSettingsCard();
  }

  async function addItem(key, rawValue) {
    const val = String(rawValue || '').trim().replace(/\s+/g, ' ');
    if (!val) return { ok: false, error: 'requiredName' };
    const norm = App.normalizeText(val);
    const list = getList(key);
    if (list.some((item) => App.normalizeText(item) === norm)) {
      return { ok: false, error: 'duplicateExists' };
    }
    list.push(val);
    await saveCache();
    return { ok: true, value: val };
  }

  async function editItem(key, oldVal, newRaw) {
    const nextVal = String(newRaw || '').trim().replace(/\s+/g, ' ');
    if (!nextVal) return { ok: false, error: 'requiredName' };
    const list = getList(key);
    const idx = list.findIndex((item) => item === oldVal);
    if (idx === -1) return { ok: false, error: 'requiredName' };
    const normNew = App.normalizeText(nextVal);
    if (list.some((item, i) => i !== idx && App.normalizeText(item) === normNew)) {
      return { ok: false, error: 'duplicateExists' };
    }
    list[idx] = nextVal;
    await saveCache();
    return { ok: true, value: nextVal };
  }

  async function deleteItem(key, val) {
    const list = getList(key);
    cache[key] = list.filter((item) => item !== val);
    await saveCache();
    return { ok: true };
  }

  function buildOptions(key, selectedValue = '', placeholder = '') {
    const list = getList(key);
    const sel = String(selectedValue || '').trim();
    const selNorm = App.normalizeText(sel);
    let matchedExact = false;

    const opts = list.map((item) => {
      const isSelected = selNorm && App.normalizeText(item) === selNorm;
      if (isSelected) matchedExact = true;
      return `<option value="${App.escapeHtml(item)}" ${isSelected ? 'selected' : ''}>${App.escapeHtml(item)}</option>`;
    });

    // Preserve older custom values safely even if not yet in master list
    if (sel && !matchedExact) {
      opts.push(`<option value="${App.escapeHtml(sel)}" selected>${App.escapeHtml(sel)}</option>`);
    }

    return `<option value="">${App.escapeHtml(placeholder || '--')}</option>${opts.join('')}`;
  }

  function syncSelectElements(listKey, preferredSelect = null, selectValue = null, renamedFrom = null) {
    const meta = getMeta(listKey);
    document.querySelectorAll(`[data-master-select="${listKey}"]`).forEach((selEl) => {
      const prevVal = selEl.value;
      let nextVal = prevVal;
      if (selEl === preferredSelect && selectValue !== null) {
        nextVal = selectValue;
      } else if (renamedFrom !== null && prevVal === renamedFrom && selectValue !== null) {
        nextVal = selectValue;
      }
      selEl.innerHTML = buildOptions(listKey, nextVal, I18N.t(meta.placeholderKey));
      if (nextVal && selEl.value !== nextVal) {
        selEl.value = nextVal;
      }
    });
  }

  function setSelectValue(selEl, listKey, value) {
    if (!selEl) return;
    const meta = getMeta(listKey);
    selEl.innerHTML = buildOptions(listKey, value, I18N.t(meta.placeholderKey));
    selEl.value = value || '';
  }

  function renderCombo({ id, name, listKey, value = '', placeholder = '' }) {
    const meta = getMeta(listKey);
    const ph = placeholder || I18N.t(meta.placeholderKey);
    return `
      <div class="inline-select-row">
        <select id="${App.escapeHtml(id)}" name="${App.escapeHtml(name)}" class="form-select" data-master-select="${App.escapeHtml(listKey)}">
          ${buildOptions(listKey, value, ph)}
        </select>
        <button type="button" class="btn btn-outline combo-manage-btn" data-manage-list="${App.escapeHtml(listKey)}" data-target-select="${App.escapeHtml(id)}" title="${App.escapeHtml(I18N.t('manageListTitle'))}" aria-label="${App.escapeHtml(I18N.t('manageListTitle'))}">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="3"></circle>
            <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.01a1.65 1.65 0 0 0 .99-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51h.01a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.01a1.65 1.65 0 0 0 1.51.99H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z"></path>
          </svg>
        </button>
      </div>`;
  }

  function bindCombos(rootEl) {
    if (!rootEl) return;
    rootEl.querySelectorAll('[data-manage-list]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const listKey = btn.dataset.manageList;
        const targetId = btn.dataset.targetSelect;
        const targetSelectEl = targetId ? rootEl.querySelector(`#${CSS.escape(targetId)}`) || document.getElementById(targetId) : null;
        openManager(listKey, targetSelectEl);
      });
    });
  }

  function openManager(listKey, targetSelectEl = null, onUpdated = null) {
    const meta = getMeta(listKey);
    let editingValue = null;

    const notify = () => {
      if (typeof onUpdated === 'function') onUpdated();
    };

    const renderBody = (container) => {
      const items = getList(listKey);
      const rowsHtml = items.length
        ? items
            .map((item) => {
              const safe = App.escapeHtml(item);
              if (editingValue === item) {
                return `
                  <div class="master-item-row">
                    <form class="master-item-edit-row" data-edit-form="${safe}">
                      <input type="text" class="form-input" name="newVal" value="${safe}" required>
                      <button type="submit" class="btn btn-primary btn-sm">${I18N.t('save')}</button>
                      <button type="button" class="btn btn-outline btn-sm" data-cancel-edit>${I18N.t('cancel')}</button>
                    </form>
                  </div>`;
              }
              return `
                <div class="master-item-row">
                  <span class="master-item-label">${safe}</span>
                  <div class="master-item-actions">
                    <button type="button" class="btn btn-outline btn-sm" data-start-edit="${safe}">${I18N.t('edit')}</button>
                    <button type="button" class="btn btn-danger btn-sm" data-delete-item="${safe}">${I18N.t('delete')}</button>
                  </div>
                </div>`;
            })
            .join('')
        : `<p class="card-sub" style="text-align:center; padding:14px 0;">—</p>`;

      container.innerHTML = `
        <form id="master-add-form" class="master-add-row" style="margin-bottom:6px;">
          <input type="text" id="master-add-input" name="val" class="form-input" placeholder="${App.escapeHtml(I18N.t('addNewItemPlaceholder'))}" autocomplete="off">
          <button type="submit" class="btn btn-primary">${I18N.t('addItemBtn')}</button>
        </form>
        <div id="master-add-hint" class="live-match-hint hidden" style="margin-bottom:12px;"></div>
        <div class="master-list" style="margin-top:8px;">${rowsHtml}</div>`;

      const addInput = container.querySelector('#master-add-input');
      const addHint = container.querySelector('#master-add-hint');
      if (App.attachLiveMatchHint) {
        App.attachLiveMatchHint(addInput, addHint, {
          getItems: () => getList(listKey),
          minChars: 2,
          onPick: targetSelectEl
            ? (val) => {
                setSelectValue(targetSelectEl, listKey, val);
                App.closeSubModal();
              }
            : null
        });
      }

      const addForm = container.querySelector('#master-add-form');
      addForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const input = container.querySelector('#master-add-input');
        const res = await addItem(listKey, input.value);
        if (!res.ok) {
          App.showToast(I18N.t(res.error), true);
          return;
        }
        App.showToast(I18N.t('itemAdded'));
        syncSelectElements(listKey, targetSelectEl, res.value, null);
        notify();
        editingValue = null;
        renderBody(container);
      });

      container.querySelectorAll('[data-start-edit]').forEach((btn) => {
        btn.addEventListener('click', () => {
          editingValue = btn.dataset.startEdit;
          renderBody(container);
          const editInput = container.querySelector('.master-item-edit-row input');
          if (editInput) {
            editInput.focus();
            editInput.select();
          }
        });
      });

      container.querySelectorAll('[data-cancel-edit]').forEach((btn) => {
        btn.addEventListener('click', () => {
          editingValue = null;
          renderBody(container);
        });
      });

      container.querySelectorAll('[data-edit-form]').forEach((form) => {
        form.addEventListener('submit', async (e) => {
          e.preventDefault();
          const oldVal = form.dataset.editForm;
          const newVal = form.querySelector('[name="newVal"]').value;
          const res = await editItem(listKey, oldVal, newVal);
          if (!res.ok) {
            App.showToast(I18N.t(res.error), true);
            return;
          }
          App.showToast(I18N.t('itemUpdated'));
          syncSelectElements(listKey, null, res.value, oldVal);
          notify();
          editingValue = null;
          renderBody(container);
        });
      });

      container.querySelectorAll('[data-delete-item]').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const val = btn.dataset.deleteItem;
          if (!window.confirm(I18N.t('confirmDeleteItem'))) return;
          await deleteItem(listKey, val);
          App.showToast(I18N.t('itemDeleted'));
          syncSelectElements(listKey);
          notify();
          editingValue = null;
          renderBody(container);
        });
      });
    };

    App.openSubModal(I18N.t(meta.titleKey), '', (body) => {
      renderBody(body);
    });
  }

  function renderSettingsCard() {
    const grid = document.getElementById('settings-master-grid');
    if (!grid) return;
    grid.innerHTML = LIST_META.map((m) => {
      const count = getList(m.key).length;
      return `
        <button type="button" class="master-cat-btn" data-open-master="${m.key}">
          <span>${App.escapeHtml(I18N.t(m.titleKey))}</span>
          <span class="count-pill">${count}</span>
        </button>`;
    }).join('');

    grid.querySelectorAll('[data-open-master]').forEach((btn) => {
      btn.addEventListener('click', () => openManager(btn.dataset.openMaster, null));
    });
  }

  window.CarnationMaster = {
    LIST_META,
    init,
    getList,
    addItem,
    editItem,
    deleteItem,
    buildOptions,
    setSelectValue,
    renderCombo,
    bindCombos,
    openManager,
    renderSettingsCard
  };
})();
