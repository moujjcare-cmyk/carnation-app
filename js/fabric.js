/**
 * Carnation By Hina — Fabric Yardage Calculator & Master Design Customization Diff (v2.1.0)
 * Supports direct-amount rows (no yards required), two-way reverse per-yard calculator,
 * quick sum/math (`1000+2000`), compact Mini Boutique Calculator toggle, privacy-safe slip summaries,
 * and automatic customization diffing (including extra-item name diffs with zero price leakage).
 */
(function () {
  const I18N = window.CarnationI18n;
  const App = window.CarnationApp;

  const GARMENT_PRESETS = [
    {
      match: ['anarkali'],
      items: [
        { part: 'Shirt / Frock', yards: 9, unit: 'yds' },
        { part: 'Dupatta', yards: 2.75, unit: 'yds' },
        { part: 'Trouser / Churidar', yards: 2.5, unit: 'yds' },
        { part: 'Lining', yards: 4, unit: 'yds' }
      ]
    },
    {
      match: ['lehenga', 'lehnga', 'lenha'],
      items: [
        { part: 'Lehenga', yards: 7, unit: 'yds' },
        { part: 'Choli / Blouse', yards: 1.5, unit: 'yds' },
        { part: 'Dupatta', yards: 2.75, unit: 'yds' },
        { part: 'Lining / Can-Can', yards: 5, unit: 'yds' }
      ]
    },
    {
      match: ['maxi', 'gown', 'pishwas'],
      items: [
        { part: 'Gown / Pishwas', yards: 8, unit: 'yds' },
        { part: 'Dupatta', yards: 2.75, unit: 'yds' },
        { part: 'Trouser', yards: 2.5, unit: 'yds' },
        { part: 'Lining', yards: 4, unit: 'yds' }
      ]
    },
    {
      match: ['sharara', 'gharara'],
      items: [
        { part: 'Shirt', yards: 2.75, unit: 'yds' },
        { part: 'Sharara / Gharara', yards: 5.5, unit: 'yds' },
        { part: 'Dupatta', yards: 2.75, unit: 'yds' },
        { part: 'Lining', yards: 3, unit: 'yds' }
      ]
    },
    {
      match: ['shalwar', 'kameez', '3-piece', 'suit'],
      items: [
        { part: 'Kameez', yards: 3, unit: 'yds' },
        { part: 'Shalwar / Trouser', yards: 2.5, unit: 'yds' },
        { part: 'Dupatta', yards: 2.5, unit: 'yds' }
      ]
    },
    {
      match: ['saree', 'sari'],
      items: [
        { part: 'Saree', yards: 6, unit: 'yds' },
        { part: 'Blouse', yards: 1.25, unit: 'yds' },
        { part: 'Petticoat / Lining', yards: 2.5, unit: 'yds' }
      ]
    },
    {
      match: ['kaftan'],
      items: [
        { part: 'Kaftan', yards: 4, unit: 'yds' },
        { part: 'Trouser', yards: 2.5, unit: 'yds' },
        { part: 'Lining', yards: 2, unit: 'yds' }
      ]
    },
    {
      match: ['sherwani'],
      items: [
        { part: 'Sherwani', yards: 3.5, unit: 'yds' },
        { part: 'Trouser / Pajama', yards: 2.5, unit: 'yds' },
        { part: 'Lining', yards: 2.5, unit: 'yds' }
      ]
    },
    {
      match: ['waistcoat'],
      items: [
        { part: 'Waistcoat', yards: 1.75, unit: 'yds' },
        { part: 'Lining', yards: 1.5, unit: 'yds' }
      ]
    }
  ];

  const DEFAULT_PRESET = [
    { part: 'Main Piece', yards: 3, unit: 'yds' },
    { part: 'Dupatta / Secondary', yards: 2.5, unit: 'yds' }
  ];

  function esc(val) {
    return App && App.escapeHtml ? App.escapeHtml(val) : String(val ?? '');
  }

  function norm(val) {
    return App && App.normalizeText
      ? App.normalizeText(val)
      : String(val || '').trim().replace(/\s+/g, ' ').toLowerCase();
  }

  function money(n) {
    return App && App.formatMoney ? App.formatMoney(n) : `Rs ${Math.round(Number(n) || 0).toLocaleString()}`;
  }

  function makeId() {
    return App && App.generateId
      ? App.generateId('fab')
      : `fab_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  }

  function evalNum(raw) {
    if (window.CarnationDesignStudio && typeof window.CarnationDesignStudio.evaluateAmountExpr === 'function') {
      return window.CarnationDesignStudio.evaluateAmountExpr(raw);
    }
    const str = String(raw == null ? '' : raw).replace(/,/g, '').replace(/\s+/g, '');
    if (!str) return { value: 0, expr: '' };
    if (/^[0-9.+]+$/.test(str) && str.includes('+')) {
      const sum = str.split('+').reduce((s, p) => s + (parseFloat(p) || 0), 0);
      return { value: Math.max(0, Math.round(sum)), expr: str };
    }
    return { value: Math.max(0, Math.round(parseFloat(str) || 0)), expr: '' };
  }

  function roundQty(n) {
    return Math.round((Number(n) || 0) * 100) / 100;
  }

  function formatQty(n) {
    const r = roundQty(n);
    return Number.isInteger(r) ? String(r) : String(r);
  }

  function formatFabricWithVariety(fabric, variety) {
    const f = String(fabric || '').trim();
    const v = String(variety || '').trim();
    if (f && v) return `${f} (${v})`;
    return f || v || '';
  }

  function getPresetForGarment(garmentType) {
    const hay = norm(garmentType);
    const matched = hay
      ? GARMENT_PRESETS.find((p) => p.match.some((kw) => hay.includes(kw)))
      : null;
    const base = matched ? matched.items : DEFAULT_PRESET;
    return base.map((row) => ({
      id: makeId(),
      part: row.part,
      fabric: '',
      variety: '',
      vendor: '',
      yards: row.yards,
      unit: row.unit || 'yds',
      rate: 0,
      cost: 0
    }));
  }

  function cloneItems(items) {
    if (!Array.isArray(items)) return [];
    return items
      .filter((x) => x && typeof x === 'object')
      .map((row) => {
        const yards = Number(row.yards) || 0;
        const rate = Number(row.rate) || 0;
        const explicitCost = Math.max(0, Math.round(Number(row.cost) || 0));
        const cost = yards > 0 && rate > 0 ? Math.round(yards * rate) : explicitCost;
        return {
          id: row.id || makeId(),
          part: String(row.part || '').trim(),
          fabric: String(row.fabric || '').trim(),
          variety: String(row.variety || '').trim(),
          vendor: String(row.vendor || '').trim(),
          yards,
          unit: row.unit === 'm' ? 'm' : 'yds',
          rate,
          cost
        };
      });
  }

  function calcTotals(items) {
    if (!Array.isArray(items) || !items.length) {
      return { totalYards: 0, totalCost: 0, count: 0 };
    }
    let totalYards = 0;
    let totalCost = 0;
    let count = 0;
    items.forEach((row) => {
      if (!row) return;
      const yards = Number(row.yards) || 0;
      const rate = Number(row.rate) || 0;
      const explicitCost = Math.max(0, Math.round(Number(row.cost) || 0));
      const cost = yards > 0 && rate > 0 ? Math.round(yards * rate) : explicitCost;
      totalYards += yards;
      totalCost += cost;
      if (row.part || row.fabric || yards > 0 || rate > 0 || cost > 0) count += 1;
    });
    return {
      totalYards: roundQty(totalYards),
      totalCost: Math.round(totalCost),
      count
    };
  }

  function buildMasterOptions(listKey, selectedVal, placeholder) {
    const masterList =
      window.CarnationMaster && typeof window.CarnationMaster.getList === 'function'
        ? [...window.CarnationMaster.getList(listKey)]
        : [];
    const current = String(selectedVal || '').trim();
    if (current && !masterList.some((x) => norm(x) === norm(current))) {
      masterList.unshift(current);
    }
    let html = `<option value="">${esc(placeholder)}</option>`;
    masterList.forEach((item) => {
      const sel = norm(item) === norm(current) && current !== '' ? 'selected' : '';
      html += `<option value="${esc(item)}" ${sel}>${esc(item)}</option>`;
    });
    return html;
  }

  function renderSummaryText(items) {
    const totals = calcTotals(items);
    const unitLabel = I18N.t('fabricUnitYds');
    return `${formatQty(totals.totalYards)} ${unitLabel} • ${money(totals.totalCost)}`;
  }

  function renderRowHtml(row) {
    const yards = Number(row.yards) || 0;
    const rate = Number(row.rate) || 0;
    const cost = yards > 0 && rate > 0 ? Math.round(yards * rate) : Math.max(0, Math.round(Number(row.cost) || 0));
    const unit = row.unit === 'm' ? 'm' : 'yds';

    return `
      <div class="fabric-row" data-fab-id="${esc(row.id || makeId())}">
        <div class="fabric-row-top">
          <input type="text" class="form-input fabric-part-input" data-f="part" placeholder="${esc(I18N.t('fabricPiecePlaceholder'))}" value="${esc(row.part || '')}">
          <span class="fabric-row-cost money-value" data-f-cost>${esc(money(cost))}</span>
          <button type="button" class="fabric-remove-btn" data-remove-row title="${esc(I18N.t('delete'))}" aria-label="${esc(I18N.t('delete'))}">×</button>
        </div>
        <div class="fabric-row-grid-2">
          <select class="form-select" data-f="fabric">
            ${buildMasterOptions('fabrics', row.fabric, I18N.t('selectFabric'))}
          </select>
          <select class="form-select" data-f="variety">
            ${buildMasterOptions('fabricVarieties', row.variety, I18N.t('selectVariety'))}
          </select>
        </div>
        <div class="fabric-row-vendor">
          <select class="form-select" data-f="vendor" data-vendor-select>
            ${
              window.CarnationPeople && typeof window.CarnationPeople.buildVendorOptions === 'function'
                ? window.CarnationPeople.buildVendorOptions(row.vendor, I18N.t('selectVendor'))
                : buildMasterOptions('markets', row.vendor, I18N.t('selectVendor'))
            }
          </select>
        </div>
        <div class="fabric-row-grid-2-nums">
          <div class="fabric-mini-field">
            <span>${esc(I18N.t('fabricYardsLabel'))}</span>
            <input type="number" step="0.25" min="0" inputmode="decimal" class="form-input" data-f="yards" placeholder="0" value="${esc(yards > 0 ? yards : '')}">
          </div>
          <div class="fabric-mini-field">
            <span>&nbsp;</span>
            <select class="form-select" data-f="unit">
              <option value="yds" ${unit === 'yds' ? 'selected' : ''}>${esc(I18N.t('fabricUnitYds'))}</option>
              <option value="m" ${unit === 'm' ? 'selected' : ''}>${esc(I18N.t('fabricUnitM'))}</option>
            </select>
          </div>
          <div class="fabric-mini-field">
            <span>${esc(I18N.t('fabricRateLabel'))}</span>
            <input type="number" min="0" inputmode="numeric" class="form-input" data-f="rate" placeholder="0" value="${esc(rate > 0 ? rate : '')}">
          </div>
          <div class="fabric-mini-field">
            <span>${esc(I18N.t('fabricDirectCostLabel'))}</span>
            <input type="text" inputmode="text" class="form-input" data-f="cost" placeholder="0 / 1000+500" value="${esc(cost > 0 ? cost : '')}">
          </div>
        </div>
      </div>`;
  }

  function renderSummaryBadge(prefix, items) {
    return `<span class="badge badge-gold money-value" id="${esc(prefix)}-summary">${esc(renderSummaryText(cloneItems(items)))}</span>`;
  }

  function renderEditorHtml(prefix, items) {
    const clean = cloneItems(items);
    return `
      <div class="fabric-calc-box" id="${esc(prefix)}-box">
        <div class="fabric-calc-head">
          <div class="fabric-calc-actions">
            <button type="button" class="btn btn-outline btn-sm" id="${esc(prefix)}-preset-btn">${esc(I18N.t('fabricApplyPreset'))}</button>
            <button type="button" class="btn btn-primary btn-sm" id="${esc(prefix)}-add-btn">${esc(I18N.t('fabricAddPiece'))}</button>
            <button type="button" class="btn btn-outline btn-sm" id="${esc(prefix)}-calc-toggle">🧮 ${esc(I18N.t('miniCalcBtn'))}</button>
          </div>
        </div>
        <div class="mini-calc-box hidden" id="${esc(prefix)}-mini-calc">
          <div class="mini-calc-row">
            <span class="mini-calc-title">${esc(I18N.t('miniCalcReverseLabel'))}</span>
            <div class="mini-calc-inputs">
              <input type="text" inputmode="text" class="form-input" id="${esc(prefix)}-mc-total" placeholder="${esc(I18N.t('miniCalcTotalPh'))}">
              <span class="mini-calc-op">÷</span>
              <input type="number" step="0.25" min="0" inputmode="decimal" class="form-input" id="${esc(prefix)}-mc-yds" placeholder="${esc(I18N.t('fabricYardsLabel'))}">
            </div>
            <div class="mini-calc-result money-value" id="${esc(prefix)}-mc-rate-out">= Rs 0 / ${esc(I18N.t('fabricUnitYds'))}</div>
          </div>
          <div class="mini-calc-row">
            <span class="mini-calc-title">${esc(I18N.t('miniCalcSumLabel'))}</span>
            <input type="text" inputmode="text" class="form-input" id="${esc(prefix)}-mc-expr" placeholder="1000+2000+2000">
            <div class="mini-calc-result money-value" id="${esc(prefix)}-mc-expr-out">= Rs 0</div>
          </div>
        </div>
        <p class="fabric-calc-hint">${esc(I18N.t('fabricAutoCalcHint'))}</p>
        <div class="fabric-rows-stack" id="${esc(prefix)}-rows">
          ${clean.map((row) => renderRowHtml(row)).join('')}
        </div>
      </div>`;
  }

  function mountEditor(container, opts = {}) {
    const {
      prefix = 'fab',
      initialItems = [],
      getGarmentType = () => '',
      getDefaultFabric = () => '',
      getDefaultVariety = () => '',
      getDefaultVendor = () => '',
      onChange = () => {}
    } = opts;

    const rowsWrap = container.querySelector(`#${prefix}-rows`);
    const summaryEl = container.querySelector(`#${prefix}-summary`);
    const presetBtn = container.querySelector(`#${prefix}-preset-btn`);
    const addBtn = container.querySelector(`#${prefix}-add-btn`);
    const calcToggle = container.querySelector(`#${prefix}-calc-toggle`);
    const calcBox = container.querySelector(`#${prefix}-mini-calc`);

    if (calcToggle && calcBox) {
      calcToggle.addEventListener('click', () => {
        calcBox.classList.toggle('hidden');
      });
      const mcTotal = calcBox.querySelector(`#${prefix}-mc-total`);
      const mcYds = calcBox.querySelector(`#${prefix}-mc-yds`);
      const mcRateOut = calcBox.querySelector(`#${prefix}-mc-rate-out`);
      const mcExpr = calcBox.querySelector(`#${prefix}-mc-expr`);
      const mcExprOut = calcBox.querySelector(`#${prefix}-mc-expr-out`);

      const updateReverse = () => {
        const tot = evalNum(mcTotal?.value || '').value;
        const yds = Number(mcYds?.value) || 0;
        const per = yds > 0 && tot > 0 ? Math.round(tot / yds) : 0;
        if (mcRateOut) mcRateOut.textContent = `= ${money(per)} / ${I18N.t('fabricUnitYds')}`;
      };
      const updateSum = () => {
        const val = evalNum(mcExpr?.value || '').value;
        if (mcExprOut) mcExprOut.textContent = `= ${money(val)}`;
      };
      mcTotal?.addEventListener('input', updateReverse);
      mcYds?.addEventListener('input', updateReverse);
      mcExpr?.addEventListener('input', updateSum);
    }

    if (!rowsWrap) {
      return {
        getItems: () => cloneItems(initialItems),
        setItems: () => {},
        getTotalCost: () => calcTotals(initialItems).totalCost,
        getTotalYards: () => calcTotals(initialItems).totalYards
      };
    }

    function readRawRows() {
      const out = [];
      rowsWrap.querySelectorAll('.fabric-row').forEach((rowEl) => {
        const part = rowEl.querySelector('[data-f="part"]')?.value.trim() || '';
        const fabric = rowEl.querySelector('[data-f="fabric"]')?.value.trim() || '';
        const variety = rowEl.querySelector('[data-f="variety"]')?.value.trim() || '';
        const vendor = rowEl.querySelector('[data-f="vendor"]')?.value.trim() || '';
        const yards = Number(rowEl.querySelector('[data-f="yards"]')?.value) || 0;
        const unit = rowEl.querySelector('[data-f="unit"]')?.value === 'm' ? 'm' : 'yds';
        const rate = Number(rowEl.querySelector('[data-f="rate"]')?.value) || 0;
        const costParsed = evalNum(rowEl.querySelector('[data-f="cost"]')?.value || '');
        const cost = yards > 0 && rate > 0 ? Math.round(yards * rate) : costParsed.value;
        const costBadge = rowEl.querySelector('[data-f-cost]');
        if (costBadge) costBadge.textContent = money(cost);
        out.push({
          id: rowEl.dataset.fabId || makeId(),
          part,
          fabric,
          variety,
          vendor,
          yards,
          unit,
          rate,
          cost
        });
      });
      return out;
    }

    function getItems() {
      return readRawRows().filter((r) => r.part || r.fabric || r.variety || r.vendor || r.yards > 0 || r.rate > 0 || r.cost > 0);
    }

    function emitChange() {
      const cleaned = getItems();
      const totals = calcTotals(cleaned);
      if (summaryEl) {
        summaryEl.textContent = `${formatQty(totals.totalYards)} ${I18N.t('fabricUnitYds')} • ${money(totals.totalCost)}`;
      }
      onChange({ items: cleaned, totalCost: totals.totalCost, totalYards: totals.totalYards });
    }

    function bindRowEvents(rowEl) {
      const yardsEl = rowEl.querySelector('[data-f="yards"]');
      const rateEl = rowEl.querySelector('[data-f="rate"]');
      const costEl = rowEl.querySelector('[data-f="cost"]');

      rateEl?.addEventListener('input', () => {
        const y = Number(yardsEl?.value) || 0;
        const r = Number(rateEl.value) || 0;
        if (y > 0 && costEl) {
          costEl.value = r > 0 ? String(Math.round(y * r)) : '';
        }
        emitChange();
      });

      yardsEl?.addEventListener('input', () => {
        const y = Number(yardsEl.value) || 0;
        const r = Number(rateEl?.value) || 0;
        const c = evalNum(costEl?.value || '').value;
        if (y > 0 && r > 0 && costEl) {
          costEl.value = String(Math.round(y * r));
        } else if (y > 0 && r === 0 && c > 0 && rateEl) {
          // Reverse per-yard estimate when total cost was entered first
          rateEl.value = String(Math.round(c / y));
        }
        emitChange();
      });

      costEl?.addEventListener('input', () => {
        const c = evalNum(costEl.value).value;
        const y = Number(yardsEl?.value) || 0;
        if (y > 0 && rateEl) {
          rateEl.value = c > 0 ? String(Math.round(c / y)) : '';
        }
        emitChange();
      });

      costEl?.addEventListener('blur', () => {
        const parsed = evalNum(costEl.value);
        if (parsed.expr && parsed.value > 0) {
          costEl.value = String(parsed.value);
          const y = Number(yardsEl?.value) || 0;
          if (y > 0 && rateEl) rateEl.value = String(Math.round(parsed.value / y));
          emitChange();
        }
      });

      rowEl.querySelectorAll('[data-f="part"], [data-f="fabric"], [data-f="variety"], [data-f="vendor"], [data-f="unit"]').forEach((el) => {
        el.addEventListener('input', emitChange);
        el.addEventListener('change', emitChange);
      });

      const removeBtn = rowEl.querySelector('[data-remove-row]');
      if (removeBtn) {
        removeBtn.addEventListener('click', () => {
          rowEl.remove();
          emitChange();
        });
      }
    }

    function setItems(nextItems) {
      const cloned = cloneItems(nextItems);
      rowsWrap.innerHTML = cloned.map((r) => renderRowHtml(r)).join('');
      rowsWrap.querySelectorAll('.fabric-row').forEach(bindRowEvents);
      emitChange();
    }

    rowsWrap.querySelectorAll('.fabric-row').forEach(bindRowEvents);

    if (addBtn) {
      addBtn.addEventListener('click', () => {
        const temp = document.createElement('div');
        temp.innerHTML = renderRowHtml({
          id: makeId(),
          part: '',
          fabric: getDefaultFabric() || '',
          variety: getDefaultVariety() || '',
          vendor: getDefaultVendor() || '',
          yards: 0,
          unit: 'yds',
          rate: 0,
          cost: 0
        });
        const newRow = temp.firstElementChild;
        rowsWrap.appendChild(newRow);
        bindRowEvents(newRow);
        newRow.querySelector('[data-f="part"]')?.focus();
        emitChange();
      });
    }

    if (presetBtn) {
      presetBtn.addEventListener('click', () => {
        const existing = getItems();
        const hasRates = existing.some((r) => Number(r.rate) > 0 || Number(r.cost) > 0);
        if (hasRates && !window.confirm(I18N.t('confirmReplacePreset'))) {
          return;
        }
        const preset = getPresetForGarment(getGarmentType());
        const defFabric = String(getDefaultFabric() || '').trim();
        const defVariety = String(getDefaultVariety() || '').trim();
        const defVendor = String(getDefaultVendor() || '').trim();
        if (preset.length > 0) {
          if (defFabric) preset[0].fabric = defFabric;
          if (defVariety) preset[0].variety = defVariety;
          if (defVendor) preset[0].vendor = defVendor;
        }
        setItems(preset);
        if (App && App.showToast) {
          App.showToast(I18N.t('fabricPresetApplied'));
        }
      });
    }

    const initTotals = calcTotals(getItems());
    if (summaryEl) {
      summaryEl.textContent = `${formatQty(initTotals.totalYards)} ${I18N.t('fabricUnitYds')} • ${money(initTotals.totalCost)}`;
    }

    return {
      getItems,
      setItems,
      getTotalCost: () => calcTotals(getItems()).totalCost,
      getTotalYards: () => calcTotals(getItems()).totalYards
    };
  }

  function renderReadonlyTable(items, opts = {}) {
    const showPrices = opts.showPrices !== false;
    const clean = cloneItems(items).filter((r) => r.part || r.fabric || r.variety || r.yards > 0 || r.cost > 0);
    if (!clean.length) return '';

    const totals = calcTotals(clean);
    const unitLabel = I18N.t('fabricUnitYds');

    const rowsHtml = clean
      .map((r) => {
        const qtyUnit = r.yards > 0
          ? `${formatQty(r.yards)} ${r.unit === 'm' ? I18N.t('fabricUnitM') : unitLabel}`
          : '—';
        const fabDisplay = formatFabricWithVariety(r.fabric, r.variety);
        const metaParts = [fabDisplay].filter(Boolean);
        if (showPrices && r.vendor) metaParts.push(r.vendor);
        return `
          <div class="fabric-ro-row">
            <div class="fabric-ro-main">
              <strong>${esc(r.part || '—')}</strong>
              ${metaParts.length ? `<span>${esc(metaParts.join(' • '))}</span>` : ''}
            </div>
            <div class="fabric-ro-nums">
              <span class="fabric-ro-qty">${esc(qtyUnit)}</span>
              ${
                showPrices && (r.rate > 0 || r.cost > 0)
                  ? `<span class="fabric-ro-cost money-value">${esc(money(r.cost))}</span>`
                  : ''
              }
            </div>
          </div>`;
      })
      .join('');

    return `
      <div class="fabric-readonly-list">
        ${rowsHtml}
        <div class="fabric-ro-total">
          <span>${esc(I18N.t('fabricTotalYardsLabel'))}: <strong>${esc(formatQty(totals.totalYards))} ${esc(unitLabel)}</strong></span>
          ${showPrices ? `<strong class="money-value">${esc(money(totals.totalCost))}</strong>` : ''}
        </div>
      </div>`;
  }

  // Strictly NO rates, costs, or vendors — safe for Karigar & Tailor slips
  function summarizeForSlipText(items) {
    if (!Array.isArray(items) || !items.length) return [];
    return items
      .filter((r) => r && (r.part || r.fabric || r.variety || Number(r.yards) > 0))
      .map((r) => {
        const unit = r.unit === 'm' ? I18N.t('fabricUnitM') : I18N.t('fabricUnitYds');
        const qty = Number(r.yards) > 0 ? ` (${formatQty(r.yards)} ${unit})` : '';
        const fabDisplay = formatFabricWithVariety(r.fabric, r.variety);
        const fabricPart = fabDisplay ? `: ${fabDisplay}` : '';
        return `- ${r.part || 'Fabric'}${fabricPart}${qty}`;
      });
  }

  function computeCustomizations(design, order) {
    if (!design || !order) return [];
    const diffs = [];

    if (design.garmentType && order.garmentType && norm(design.garmentType) !== norm(order.garmentType)) {
      diffs.push({
        field: 'garmentType',
        labelKey: 'orderGarmentTypeLabel',
        from: design.garmentType,
        to: order.garmentType,
        internalOnly: false
      });
    }

    if (design.defaultColor && order.color && norm(design.defaultColor) !== norm(order.color)) {
      diffs.push({
        field: 'color',
        labelKey: 'orderColorLabel',
        from: design.defaultColor,
        to: order.color,
        internalOnly: false
      });
    }

    const dFab = formatFabricWithVariety(design.fabricNotes, design.fabricVariety);
    const oFab = formatFabricWithVariety(order.fabricNotes, order.fabricVariety);
    if (dFab && oFab && norm(dFab) !== norm(oFab)) {
      diffs.push({
        field: 'fabricNotes',
        labelKey: 'orderFabricLabel',
        from: dFab,
        to: oFab,
        internalOnly: false
      });
    }

    const dHasFab = Array.isArray(design.fabricItems) && design.fabricItems.length > 0;
    const oHasFab = Array.isArray(order.fabricItems) && order.fabricItems.length > 0;
    if (dHasFab && oHasFab) {
      const dYards = calcTotals(design.fabricItems).totalYards;
      const oYards = calcTotals(order.fabricItems).totalYards;
      if (Math.abs(oYards - dYards) >= 0.25) {
        const unitLabel = I18N.t('fabricUnitYds');
        diffs.push({
          field: 'fabricYards',
          labelKey: 'fabricTotalYardsLabel',
          from: `${formatQty(dYards)} ${unitLabel}`,
          to: `${formatQty(oYards)} ${unitLabel}`,
          internalOnly: false
        });
      }
    }

    // Extra items / trims diff (names only — strictly zero prices!)
    const getExtraLabelSet = (arr) => {
      const set = new Set();
      (Array.isArray(arr) ? arr : []).forEach((it) => {
        if (!it || !it.category) return;
        const lbl = window.CarnationDesignStudio && typeof window.CarnationDesignStudio.getCategoryLabel === 'function'
          ? window.CarnationDesignStudio.getCategoryLabel(it.category)
          : String(it.category).trim();
        if (lbl) set.add(lbl);
      });
      return set;
    };
    const dExtras = getExtraLabelSet(design.extraCostItems);
    const oExtras = getExtraLabelSet(order.extraCostItems);
    if (dExtras.size > 0 || oExtras.size > 0) {
      const removed = [...dExtras].filter((x) => !oExtras.has(x));
      const added = [...oExtras].filter((x) => !dExtras.has(x));
      if (removed.length > 0 || added.length > 0) {
        diffs.push({
          field: 'extraItems',
          labelKey: 'extraCostsRowLabel',
          from: removed.length ? `− ${removed.join(', ')}` : '—',
          to: added.length ? `+ ${added.join(', ')}` : '—',
          internalOnly: false
        });
      }
    }

    const dPrice = Number(design.estPrice) || 0;
    const oPrice = Number(order.totalAmount) || 0;
    if (dPrice > 0 && oPrice > 0 && dPrice !== oPrice) {
      diffs.push({
        field: 'totalAmount',
        labelKey: 'orderTotalLabel',
        from: money(dPrice),
        to: money(oPrice),
        internalOnly: true
      });
    }

    return diffs;
  }

  function renderCustomizationsBox(order) {
    if (!order) return '';
    const diffs = Array.isArray(order.customizations) ? order.customizations : [];
    const note = String(order.customizationNotes || '').trim();
    if (!diffs.length && !note) return '';

    const diffHtml = diffs
      .map(
        (d) => `
        <div class="custom-diff-item ${d.internalOnly ? 'money-value' : ''}">
          <span class="custom-diff-label">${esc(I18N.t(d.labelKey))}</span>
          <strong class="custom-diff-val">${esc(d.from)} → ${esc(d.to)}</strong>
        </div>`
      )
      .join('');

    return `
      <div class="customizations-box">
        <h4 class="customizations-title">${esc(I18N.t('customizationsTitle'))}</h4>
        ${diffHtml}
        ${note ? `<p class="custom-diff-note">${esc(note)}</p>` : ''}
      </div>`;
  }

  window.CarnationFabric = {
    GARMENT_PRESETS,
    getPresetForGarment,
    cloneItems,
    calcTotals,
    formatFabricWithVariety,
    renderSummaryBadge,
    renderEditorHtml,
    mountEditor,
    renderReadonlyTable,
    summarizeForSlipText,
    computeCustomizations,
    renderCustomizationsBox,
    formatQty
  };
})();
