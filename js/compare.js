/**
 * Carnation By Hina — Comparison & Rate Book Module (Phase 4C / v1.6.0)
 * 3-tab hub comparing Fabric & Market Rates, Karigars, and Tailors.
 * Auto-fed from Order history plus optional manual quotes (meta.rateQuotes).
 */
(function () {
  const DB = window.CarnationDB;
  const I18N = window.CarnationI18n;
  const App = window.CarnationApp;

  let activeTab = 'fabric'; // 'fabric' | 'karigar' | 'tailor'
  let activeFabricFilter = '';
  let activeKarigarFilter = '';
  let activeTailorFilter = '';

  function norm(str) {
    if (App && typeof App.normalizeText === 'function') {
      return App.normalizeText(str);
    }
    return String(str || '').trim().toLowerCase().replace(/\s+/g, ' ');
  }

  function esc(str) {
    if (App && typeof App.escapeHtml === 'function') {
      return App.escapeHtml(str);
    }
    return String(str === undefined || str === null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function fmtMoney(n) {
    if (App && typeof App.formatMoney === 'function') {
      return App.formatMoney(n);
    }
    const val = Math.round(Number(n) || 0);
    return `Rs ${val.toLocaleString('en-PK')}`;
  }

  function tr(key) {
    return I18N && typeof I18N.t === 'function' ? I18N.t(key) : key;
  }

  async function loadQuotes() {
    const raw = await DB.getMeta('rateQuotes', []);
    return Array.isArray(raw) ? raw : [];
  }

  async function saveQuotes(quotes) {
    const list = Array.isArray(quotes) ? quotes : [];
    await DB.setMeta('rateQuotes', list);
    return list;
  }

  function matchVendorRecord(vendorStr, vendorsCatalog) {
    const list = Array.isArray(vendorsCatalog) ? vendorsCatalog : [];
    const nv = norm(vendorStr);
    if (!nv || !list.length) return null;
    const fmt = (v) => {
      if (window.CarnationPeople && typeof window.CarnationPeople.formatVendorLabel === 'function') {
        return window.CarnationPeople.formatVendorLabel(v);
      }
      let s = String(v.name || '').trim();
      if (v.market) s += ` (${v.market})`;
      if (v.address) s += ` • ${v.address}`;
      return s;
    };
    return (
      list.find((v) => v && norm(fmt(v)) === nv) ||
      list.find((v) => v && norm(v.name) === nv) ||
      null
    );
  }

  /**
   * Pure testable function: builds Fabric & Market Rate comparison groups.
   * Groups by base fabric + variety/grams so grades compare fairly, while
   * returning unique base fabric names in `fabrics` for dropdown filtering.
   */
  function buildFabricComparison(orders, quotes, vendorsCatalog = []) {
    const safeOrders = Array.isArray(orders) ? orders : [];
    const safeQuotes = Array.isArray(quotes) ? quotes : [];
    const catalog =
      Array.isArray(vendorsCatalog) && vendorsCatalog.length
        ? vendorsCatalog
        : (window.CarnationPeople && typeof window.CarnationPeople.getVendors === 'function'
            ? window.CarnationPeople.getVendors()
            : []);
    const groupMap = new Map();
    const baseFabricsMap = new Map();

    const ensureGroup = (rawFabric, rawVariety) => {
      const display = String(rawFabric || '').trim().replace(/\s+/g, ' ');
      const variety = String(rawVariety || '').trim().replace(/\s+/g, ' ');
      const baseKey = norm(display);
      if (!baseKey) return null;
      if (!baseFabricsMap.has(baseKey)) baseFabricsMap.set(baseKey, display);
      const vKey = norm(variety);
      const groupKey = vKey ? `${baseKey}::${vKey}` : baseKey;
      if (!groupMap.has(groupKey)) {
        groupMap.set(groupKey, { fabric: baseFabricsMap.get(baseKey), baseKey, variety, key: groupKey, rows: [] });
      }
      return groupMap.get(groupKey);
    };

    safeOrders.forEach((order) => {
      if (!order) return;
      const items = Array.isArray(order.fabricItems) ? order.fabricItems : [];
      const orderDate = (order.createdAt || order.deliveryDate || '').slice(0, 10);
      const orderCode = order.orderCode || '—';

      items.forEach((item) => {
        if (!item) return;
        const rate = Number(item.rate) || 0;
        if (rate <= 0) return;
        const fabricName = (item.fabric || order.fabricNotes || '').trim();
        const varietyName = (item.variety || order.fabricVariety || '').trim();
        const grp = ensureGroup(fabricName, varietyName);
        if (!grp) return;

        const vendorRaw = (item.vendor || order.vendor || '—').trim() || '—';
        const vRec = matchVendorRecord(vendorRaw, catalog);

        grp.rows.push({
          id: `${order.id || 'ord'}_${item.id || grp.rows.length}`,
          source: 'order',
          sourceLabel: orderCode,
          orderId: order.id || '',
          quoteId: '',
          fabric: grp.fabric,
          variety: grp.variety,
          vendor: vRec ? vRec.name : vendorRaw,
          vendorMarket: vRec ? (vRec.market || '') : '',
          vendorAddress: vRec ? (vRec.address || '') : '',
          vendorPhone: vRec ? (vRec.phone || '') : '',
          garment: (order.garmentType || item.part || '').trim(),
          rate,
          unit: item.unit || 'yds',
          qty: Number(item.qty) || 0,
          date: orderDate,
          note: item.part || '',
          isLowest: false
        });
      });
    });

    safeQuotes.forEach((q) => {
      if (!q || q.category !== 'fabric') return;
      const rate = Number(q.rate) || 0;
      if (rate <= 0) return;
      const grp = ensureGroup(q.itemName, q.variety || '');
      if (!grp) return;

      const vendorRaw = (q.vendorOrParty || '—').trim() || '—';
      const vRec = matchVendorRecord(vendorRaw, catalog);

      grp.rows.push({
        id: q.id || `q_${grp.rows.length}`,
        source: 'quote',
        sourceLabel: tr('compareSourceQuote'),
        orderId: '',
        quoteId: q.id || '',
        fabric: grp.fabric,
        variety: grp.variety,
        vendor: vRec ? vRec.name : vendorRaw,
        vendorMarket: vRec ? (vRec.market || '') : '',
        vendorAddress: vRec ? (vRec.address || '') : '',
        vendorPhone: vRec ? (vRec.phone || '') : '',
        garment: (q.garmentOrCraft || '').trim(),
        rate,
        unit: q.unit || 'yds',
        qty: 0,
        date: (q.date || q.createdAt || '').slice(0, 10),
        note: q.note || '',
        isLowest: false
      });
    });

    const groups = Array.from(groupMap.values())
      .map((g) => {
        g.rows.sort((a, b) => a.rate - b.rate || (b.date || '').localeCompare(a.date || ''));
        const rates = g.rows.map((r) => r.rate);
        const minRate = rates.length ? Math.min(...rates) : 0;
        const avgRate = rates.length ? Math.round(rates.reduce((s, v) => s + v, 0) / rates.length) : 0;
        if (g.rows.length >= 2) {
          g.rows.forEach((r) => {
            r.isLowest = r.rate === minRate;
          });
        }
        return {
          fabric: g.fabric,
          baseKey: g.baseKey,
          variety: g.variety,
          key: g.key,
          minRate,
          avgRate,
          rows: g.rows
        };
      })
      .sort((a, b) => a.fabric.localeCompare(b.fabric) || a.variety.localeCompare(b.variety));

    const fabrics = Array.from(baseFabricsMap.values()).sort((a, b) => a.localeCompare(b));

    return {
      fabrics,
      groups
    };
  }

  /**
   * Pure testable function: builds Karigar or Tailor comparison list.
   * role: 'karigar' | 'tailor'
   */
  function buildPartyComparison(role, people, orders, quotes) {
    const isKarigar = role === 'karigar';
    const safePeople = Array.isArray(people) ? people : [];
    const safeOrders = Array.isArray(orders) ? orders : [];
    const safeQuotes = Array.isArray(quotes) ? quotes : [];
    const today = new Date().toISOString().slice(0, 10);

    const byId = new Map();
    const byName = new Map();
    const list = [];

    const createEntry = (data) => {
      const obj = {
        id: data.id || `ext_${norm(data.name)}`,
        name: data.name || '—',
        phone: data.phone || '',
        specialty: data.specialty || '',
        notes: data.notes || '',
        isExternal: Boolean(data.isExternal),
        orderCount: 0,
        completedCount: 0,
        onTimeCount: 0,
        lateCount: 0,
        avgRate: 0,
        minRate: 0,
        maxRate: 0,
        isLowest: false,
        craftsOrGarments: new Set(),
        entries: []
      };
      list.push(obj);
      if (data.id) byId.set(data.id, obj);
      const nk = norm(obj.name);
      if (nk && !byName.has(nk)) byName.set(nk, obj);
      return obj;
    };

    safePeople.forEach((p) => {
      if (!p || !p.id) return;
      createEntry({
        id: p.id,
        name: p.name || '—',
        phone: p.phone || '',
        specialty: p.specialty || '',
        notes: p.notes || '',
        isExternal: false
      });
    });

    safeOrders.forEach((o) => {
      if (!o) return;
      const partyId = isKarigar ? o.karigarId : o.tailorId;
      if (!partyId) return;
      let target = byId.get(partyId);
      if (!target) return;

      const rate = Number(isKarigar ? o.karigarRate : o.tailorRate) || 0;
      const deadline = isKarigar ? o.karigarDeadline || '' : o.tailorDeadline || '';
      const garment = (o.garmentType || '').trim();
      const date = (o.updatedAt || o.createdAt || deadline || '').slice(0, 10);
      const isCompleted = isKarigar
        ? ['tailor', 'ready', 'delivered'].includes(o.status)
        : ['ready', 'delivered'].includes(o.status);

      target.orderCount += 1;
      if (garment) target.craftsOrGarments.add(garment);
      if (isCompleted) {
        target.completedCount += 1;
        if (deadline) {
          const doneDate = (o.completedAt || o.updatedAt || today).slice(0, 10);
          if (doneDate <= deadline) target.onTimeCount += 1;
          else target.lateCount += 1;
        }
      } else if (deadline && deadline < today) {
        target.lateCount += 1;
      }

      if (rate > 0 || deadline) {
        target.entries.push({
          id: `${o.id}_${role}`,
          source: 'order',
          sourceLabel: o.orderCode || '—',
          orderId: o.id || '',
          quoteId: '',
          rate,
          garmentOrCraft: garment || target.specialty || '',
          date: (o.createdAt || deadline || '').slice(0, 10),
          deadline,
          note: o.designName || ''
        });
      }
    });

    safeQuotes.forEach((q) => {
      if (!q || q.category !== role) return;
      const rate = Number(q.rate) || 0;
      if (rate <= 0) return;
      const partyName = String(q.vendorOrParty || '').trim() || '—';
      const nk = norm(partyName);
      let target = byName.get(nk);
      if (!target) {
        target = createEntry({
          id: '',
          name: partyName,
          specialty: q.garmentOrCraft || '',
          isExternal: true
        });
      }
      if (q.garmentOrCraft) target.craftsOrGarments.add(q.garmentOrCraft.trim());
      target.entries.push({
        id: q.id || `q_${target.entries.length}`,
        source: 'quote',
        sourceLabel: tr('compareSourceQuote'),
        orderId: '',
        quoteId: q.id || '',
        rate,
        garmentOrCraft: q.garmentOrCraft || q.itemName || '',
        date: (q.date || q.createdAt || '').slice(0, 10),
        deadline: '',
        note: q.note || q.itemName || ''
      });
    });

    const result = list.map((p) => {
      const rateValues = p.entries.map((e) => Number(e.rate) || 0).filter((v) => v > 0);
      const avgRate = rateValues.length
        ? Math.round(rateValues.reduce((s, v) => s + v, 0) / rateValues.length)
        : 0;
      const minRate = rateValues.length ? Math.min(...rateValues) : 0;
      const maxRate = rateValues.length ? Math.max(...rateValues) : 0;
      p.entries.sort((a, b) => (b.date || '').localeCompare(a.date || ''));

      return {
        id: p.id,
        name: p.name,
        phone: p.phone,
        specialty: p.specialty,
        notes: p.notes,
        isExternal: p.isExternal,
        orderCount: p.orderCount,
        completedCount: p.completedCount,
        onTimeCount: p.onTimeCount,
        lateCount: p.lateCount,
        avgRate,
        minRate,
        maxRate,
        isLowest: false,
        tags: Array.from(p.craftsOrGarments),
        entries: p.entries
      };
    });

    result.sort((a, b) => {
      if (a.avgRate > 0 && b.avgRate > 0) return a.avgRate - b.avgRate;
      if (a.avgRate > 0) return -1;
      if (b.avgRate > 0) return 1;
      return a.name.localeCompare(b.name);
    });

    const withRates = result.filter((p) => p.avgRate > 0);
    if (withRates.length >= 2) {
      const lowestAvg = Math.min(...withRates.map((p) => p.avgRate));
      withRates.forEach((p) => {
        p.isLowest = p.avgRate === lowestAvg;
      });
    }

    return result;
  }

  function renderFabricGroupsHtml(groups, options = {}) {
    const { showDelete = true, compact = false } = options;
    if (!groups.length) {
      return `<div class="empty-state" style="padding:20px 14px;"><p>${esc(tr('compareEmpty'))}</p></div>`;
    }

    return groups
      .map(
        (g) => `
      <div class="compare-card party-fabric ${compact ? 'is-compact' : ''}">
        <div class="compare-card-head">
          <div class="compare-card-title-wrap">
            <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
              <strong class="compare-card-title">${esc(g.fabric)}</strong>
              ${g.variety ? `<span class="variety-pill">${esc(g.variety)}</span>` : ''}
            </div>
            <span class="compare-card-sub">
              ${esc(tr('compareRatesShort'))}: ${g.rows.length} • ${esc(tr('compareAvgRate'))}: <span class="money-value">${esc(fmtMoney(g.avgRate))}</span>
            </span>
          </div>
          <span class="badge badge-lowest money-value">${esc(fmtMoney(g.minRate))}</span>
        </div>

        <div class="compare-rows-wrap">
          ${g.rows
            .map((r) => {
              const waNum = r.vendorPhone && App && App.formatWaPhone ? App.formatWaPhone(r.vendorPhone) : '';
              const metaList = [
                r.vendorMarket,
                r.vendorAddress,
                r.garment,
                r.qty > 0 ? `${r.qty} ${r.unit}` : '',
                r.date,
                r.note
              ].filter(Boolean);
              return `
            <div class="compare-rate-row ${r.isLowest ? 'is-lowest' : ''}">
              <div class="compare-rate-main">
                <div class="compare-rate-top">
                  <strong>${esc(r.vendor)}</strong>
                  ${r.isLowest ? `<span class="badge badge-lowest">${esc(tr('compareLowestBadge'))}</span>` : ''}
                  <span class="source-pill ${r.source === 'quote' ? 'is-quote' : ''}">${esc(r.sourceLabel)}</span>
                </div>
                <div class="compare-rate-meta">
                  ${metaList.map((x) => esc(x)).join(' • ')}
                  ${waNum ? ` • <a href="https://wa.me/${esc(waNum)}" target="_blank" rel="noopener" class="vendor-wa-inline">WA</a>` : ''}
                </div>
              </div>
              <div class="compare-rate-right">
                <strong class="money-value">${esc(fmtMoney(r.rate))}/${esc(r.unit || 'yds')}</strong>
                ${
                  showDelete && r.source === 'quote' && r.quoteId
                    ? `<button type="button" class="tx-icon-btn del" data-del-quote="${esc(r.quoteId)}" title="${esc(tr('delete'))}">×</button>`
                    : ''
                }
              </div>
            </div>`;
            })
            .join('')}
        </div>
      </div>`
      )
      .join('');
  }

  function renderPartyCardsHtml(parties, role, options = {}) {
    const { showDelete = true, compact = false } = options;
    const cls = role === 'karigar' ? 'party-karigar' : 'party-tailor';
    if (!parties.length) {
      return `<div class="empty-state" style="padding:20px 14px;"><p>${esc(tr('compareEmpty'))}</p></div>`;
    }

    return parties
      .map((p) => {
        const rangeText =
          p.minRate > 0 && p.maxRate > 0 && p.minRate !== p.maxRate
            ? `${fmtMoney(p.minRate)} – ${fmtMoney(p.maxRate)}`
            : p.avgRate > 0
              ? fmtMoney(p.avgRate)
              : '—';

        const statsParts = [
          `${tr('compareOrdersShort')}: ${p.orderCount} (${p.completedCount} ✓)`
        ];
        if (p.onTimeCount > 0 || p.lateCount > 0) {
          statsParts.push(`${tr('compareOnTime')}: ${p.onTimeCount}`);
          statsParts.push(`${tr('compareLate')}: ${p.lateCount}`);
        }

        return `
      <div class="compare-card ${cls} ${compact ? 'is-compact' : ''}">
        <div class="compare-card-head">
          <div class="compare-card-title-wrap">
            <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
              <strong class="compare-card-title">${esc(p.name)}</strong>
              ${p.isLowest ? `<span class="badge badge-lowest">${esc(tr('compareLowestAvgBadge'))}</span>` : ''}
              ${p.isExternal ? `<span class="source-pill is-quote">${esc(tr('compareSourceQuote'))}</span>` : ''}
            </div>
            <span class="compare-card-sub">
              ${[p.specialty, ...p.tags.filter((t) => norm(t) !== norm(p.specialty))].filter(Boolean).slice(0, 3).map(esc).join(' • ') || '—'}
            </span>
          </div>
          <div class="compare-avg-box">
            <span>${esc(tr('compareAvgRate'))}</span>
            <strong class="money-value">${p.avgRate > 0 ? esc(fmtMoney(p.avgRate)) : '—'}</strong>
          </div>
        </div>

        <div class="compare-metrics-row">
          <span>${esc(tr('compareRange'))}: <strong class="money-value">${esc(rangeText)}</strong></span>
          <span>${esc(statsParts.join(' • '))}</span>
        </div>

        ${p.notes ? `<div class="compare-note-line">${esc(p.notes)}</div>` : ''}

        ${
          p.entries.length
            ? `<div class="compare-rows-wrap">
                ${p.entries
                  .slice(0, compact ? 4 : 8)
                  .map(
                    (e) => `
                  <div class="compare-rate-row">
                    <div class="compare-rate-main">
                      <div class="compare-rate-top">
                        <span class="source-pill ${e.source === 'quote' ? 'is-quote' : ''}">${esc(e.sourceLabel)}</span>
                        <span class="compare-rate-meta">${[e.garmentOrCraft, e.date, e.note].filter(Boolean).map(esc).join(' • ')}</span>
                      </div>
                    </div>
                    <div class="compare-rate-right">
                      <strong class="money-value">${e.rate > 0 ? esc(fmtMoney(e.rate)) : '—'}</strong>
                      ${
                        showDelete && e.source === 'quote' && e.quoteId
                          ? `<button type="button" class="tx-icon-btn del" data-del-quote="${esc(e.quoteId)}" title="${esc(tr('delete'))}">×</button>`
                          : ''
                      }
                    </div>
                  </div>`
                  )
                  .join('')}
              </div>`
            : ''
        }
      </div>`;
      })
      .join('');
  }

  async function deleteQuote(quoteId, onDone) {
    if (!quoteId) return;
    if (!confirm(tr('confirmDelete'))) return;
    try {
      const quotes = await loadQuotes();
      const next = quotes.filter((q) => q && q.id !== quoteId);
      await saveQuotes(next);
      App.showToast(tr('deletedOk'));
      await render();
      if (typeof onDone === 'function') onDone();
    } catch (err) {
      console.error('[Compare Delete Quote Error]', err);
      App.showToast(err && err.message ? err.message : 'Delete failed', true);
    }
  }

  async function openAddQuoteModal(defaultCategory = 'fabric', onSaved = null) {
    const [artisans, tailors] = await Promise.all([
      DB.getAll('artisans'),
      DB.getAll('tailors')
    ]);
    let category = ['fabric', 'karigar', 'tailor'].includes(defaultCategory) ? defaultCategory : 'fabric';
    const today = new Date().toISOString().slice(0, 10);

    const buildBodyFields = (cat) => {
      const Master = window.CarnationMaster;
      const People = window.CarnationPeople;
      if (cat === 'fabric') {
        const fabricOpts = Master && typeof Master.buildOptions === 'function'
          ? Master.buildOptions('fabrics', '', tr('selectFabric'))
          : `<option value="">${esc(tr('selectFabric'))}</option>`;
        const varietyOpts = Master && typeof Master.buildOptions === 'function'
          ? Master.buildOptions('fabricVarieties', '', tr('selectVariety'))
          : `<option value="">${esc(tr('selectVariety'))}</option>`;
        const vendorOpts = People && typeof People.buildVendorOptions === 'function'
          ? People.buildVendorOptions('', tr('selectVendor'))
          : (Master && typeof Master.buildOptions === 'function'
              ? Master.buildOptions('markets', '', tr('selectVendor'))
              : `<option value="">${esc(tr('selectVendor'))}</option>`);
        return `
          <div class="form-grid-2">
            <div class="form-field">
              <label class="form-label" for="qt-fabric">${esc(tr('quoteItemLabel'))}</label>
              <select id="qt-fabric" name="itemName" class="form-select">${fabricOpts}</select>
            </div>
            <div class="form-field">
              <label class="form-label" for="qt-variety">${esc(tr('fabricVarietyLabel'))}</label>
              <select id="qt-variety" name="variety" class="form-select">${varietyOpts}</select>
            </div>
          </div>
          <div class="form-field">
            <label class="form-label" for="qt-vendor">${esc(tr('vendorLabel'))}</label>
            <select id="qt-vendor" name="vendorOrParty" class="form-select" data-vendor-select>${vendorOpts}</select>
          </div>
          <div class="form-grid-2">
            <div class="form-field">
              <label class="form-label" for="qt-rate">${esc(tr('quoteRateLabel'))}</label>
              <input id="qt-rate" name="rate" type="number" min="1" step="any" inputmode="decimal" class="form-input" placeholder="0" required>
            </div>
            <div class="form-field">
              <label class="form-label" for="qt-unit">Unit</label>
              <select id="qt-unit" name="unit" class="form-select">
                <option value="yds">${esc(tr('fabricUnitYds'))}</option>
                <option value="m">${esc(tr('fabricUnitM'))}</option>
              </select>
            </div>
          </div>`;
      }

      const listPeople = cat === 'karigar' ? artisans : tailors;
      const craftListKey = cat === 'karigar' ? 'crafts' : 'garmentTypes';
      const craftPh = tr(cat === 'karigar' ? 'selectCraft' : 'selectGarment');
      const craftOpts = Master && typeof Master.buildOptions === 'function'
        ? Master.buildOptions(craftListKey, '', craftPh)
        : `<option value="">${esc(craftPh)}</option>`;

      return `
        <div class="form-field">
          <label class="form-label" for="qt-party">${esc(tr('quotePartyLabel'))}</label>
          <input id="qt-party" name="vendorOrParty" type="text" list="qt-people-list" class="form-input" placeholder="${esc(tr(cat === 'karigar' ? 'orderKarigarLabel' : 'orderTailorLabel'))}" required>
          <datalist id="qt-people-list">
            ${listPeople.map((p) => `<option value="${esc(p.name)}"></option>`).join('')}
          </datalist>
        </div>
        <div class="form-field">
          <label class="form-label" for="qt-craft">${esc(tr(cat === 'karigar' ? 'listCrafts' : 'orderGarmentTypeLabel'))}</label>
          <select id="qt-craft" name="garmentOrCraft" class="form-select">${craftOpts}</select>
        </div>
        <div class="form-field">
          <label class="form-label" for="qt-rate">${esc(tr('quoteRateLabel'))}</label>
          <input id="qt-rate" name="rate" type="number" min="1" step="any" inputmode="decimal" class="form-input" placeholder="0" required>
        </div>`;
    };

    const html = `
      <form id="quote-form" class="form-stack">
        <div class="compare-tabs" id="qt-cat-tabs">
          <button type="button" class="tag-pill ${category === 'fabric' ? 'active' : ''}" data-qcat="fabric">${esc(tr('compareTabFabric'))}</button>
          <button type="button" class="tag-pill ${category === 'karigar' ? 'active' : ''}" data-qcat="karigar">${esc(tr('compareTabKarigar'))}</button>
          <button type="button" class="tag-pill ${category === 'tailor' ? 'active' : ''}" data-qcat="tailor">${esc(tr('compareTabTailor'))}</button>
        </div>

        <div id="qt-dynamic-fields" class="form-stack">${buildBodyFields(category)}</div>

        <div class="form-field">
          <label class="form-label" for="qt-date">${esc(tr('paymentDateLabel'))}</label>
          <input id="qt-date" name="date" type="date" class="form-input" value="${esc(today)}">
        </div>

        <div class="form-field">
          <label class="form-label" for="qt-note">${esc(tr('fieldNotes'))}</label>
          <textarea id="qt-note" name="note" class="form-textarea" style="min-height:60px;"></textarea>
        </div>

        <div class="form-actions">
          <button type="button" class="btn btn-outline" id="qt-cancel">${esc(tr('cancel'))}</button>
          <button type="submit" class="btn btn-primary">${esc(tr('save'))}</button>
        </div>
      </form>`;

    App.openSubModal(tr('compareAddQuoteTitle'), html, (body) => {
      const dynamicWrap = body.querySelector('#qt-dynamic-fields');
      const form = body.querySelector('#quote-form');
      if (window.CarnationNotes) {
        window.CarnationNotes.attach(body, body.querySelector('#qt-note'), { head: 'payment', allowManage: false });
      }

      body.querySelectorAll('#qt-cat-tabs [data-qcat]').forEach((btn) => {
        btn.addEventListener('click', () => {
          category = btn.dataset.qcat;
          body.querySelectorAll('#qt-cat-tabs [data-qcat]').forEach((b) => b.classList.toggle('active', b === btn));
          dynamicWrap.innerHTML = buildBodyFields(category);
        });
      });

      body.querySelector('#qt-cancel').addEventListener('click', App.closeSubModal);

      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        try {
          const rate = Number(form.querySelector('[name="rate"]')?.value) || 0;
          if (rate <= 0) {
            App.showToast(tr('requiredName'), true);
            return;
          }
          const itemName = (form.querySelector('[name="itemName"]')?.value || '').trim();
          const variety = category === 'fabric' ? (form.querySelector('[name="variety"]')?.value || '').trim() : '';
          const vendorOrParty = (form.querySelector('[name="vendorOrParty"]')?.value || '').trim();
          const garmentOrCraft = (form.querySelector('[name="garmentOrCraft"]')?.value || '').trim();
          const unit = category === 'fabric' ? (form.querySelector('[name="unit"]')?.value || 'yds') : 'order';
          const date = form.querySelector('[name="date"]')?.value || today;
          const note = (form.querySelector('[name="note"]')?.value || '').trim();

          if (category === 'fabric' && !itemName) {
            App.showToast(tr('requiredName'), true);
            return;
          }
          if (category !== 'fabric' && !vendorOrParty) {
            App.showToast(tr('requiredName'), true);
            return;
          }

          const quote = {
            id: App.generateId('qt'),
            category,
            itemName,
            variety,
            vendorOrParty,
            garmentOrCraft,
            rate,
            unit,
            date,
            note,
            createdAt: new Date().toISOString()
          };

          const existing = await loadQuotes();
          existing.push(quote);
          await saveQuotes(existing);
          if (window.CarnationNotes && note) {
            await window.CarnationNotes.autoLearn('payment', note);
          }

          App.closeSubModal();
          App.showToast(tr('savedOk'));
          activeTab = category;
          await render();
          if (typeof onSaved === 'function') onSaved(quote);
        } catch (err) {
          console.error('[Compare Save Quote Error]', err);
          App.showToast(err && err.message ? err.message : 'Save failed', true);
        }
      });
    });
  }

  async function openQuickCompare(type, filterValue = '') {
    const mode = ['fabric', 'karigar', 'tailor'].includes(type) ? type : 'fabric';
    const [orders, artisans, tailors, quotes] = await Promise.all([
      DB.getAll('orders'),
      DB.getAll('artisans'),
      DB.getAll('tailors'),
      loadQuotes()
    ]);

    let titleKey = 'compareQuickFabricTitle';
    let innerHtml = '';
    const fNorm = norm(filterValue);

    if (mode === 'fabric') {
      titleKey = 'compareQuickFabricTitle';
      const data = buildFabricComparison(orders, quotes);
      let groups = data.groups;
      if (fNorm) {
        const matched = groups.filter((g) => g.key.includes(fNorm) || fNorm.includes(g.key));
        if (matched.length) groups = matched;
      }
      innerHtml = renderFabricGroupsHtml(groups, { showDelete: false, compact: true });
    } else if (mode === 'karigar') {
      titleKey = 'compareQuickKarigarTitle';
      let list = buildPartyComparison('karigar', artisans, orders, quotes);
      if (fNorm) {
        const matched = list.filter((p) => norm(p.specialty).includes(fNorm) || p.tags.some((t) => norm(t).includes(fNorm)));
        if (matched.length) list = matched;
      }
      innerHtml = renderPartyCardsHtml(list, 'karigar', { showDelete: false, compact: true });
    } else {
      titleKey = 'compareQuickTailorTitle';
      let list = buildPartyComparison('tailor', tailors, orders, quotes);
      if (fNorm) {
        const matched = list.filter((p) => norm(p.specialty).includes(fNorm) || p.tags.some((t) => norm(t).includes(fNorm)));
        if (matched.length) list = matched;
      }
      innerHtml = renderPartyCardsHtml(list, 'tailor', { showDelete: false, compact: true });
    }

    const html = `
      <div class="form-stack">
        <div style="display:flex; justify-content:flex-end;">
          <button type="button" class="btn btn-gold btn-sm" id="qc-add-quote">${esc(tr('compareAddQuote'))}</button>
        </div>
        <div class="list-stack">${innerHtml}</div>
      </div>`;

    App.openSubModal(tr(titleKey), html, (body) => {
      const addBtn = body.querySelector('#qc-add-quote');
      if (addBtn) {
        addBtn.addEventListener('click', () => {
          openAddQuoteModal(mode, () => openQuickCompare(mode, filterValue));
        });
      }
    });
  }

  async function render() {
    const root = document.getElementById('compare-root');
    if (!root) return;

    try {
      const [orders, artisans, tailors, quotes] = await Promise.all([
        DB.getAll('orders'),
        DB.getAll('artisans'),
        DB.getAll('tailors'),
        loadQuotes()
      ]);

      let filterBarHtml = '';
      let contentHtml = '';

      if (activeTab === 'fabric') {
        const data = buildFabricComparison(orders, quotes);
        const opts = data.fabrics
          .map((f) => `<option value="${esc(f)}" ${norm(activeFabricFilter) === norm(f) ? 'selected' : ''}>${esc(f)}</option>`)
          .join('');
        filterBarHtml = `
          <select id="compare-filter-select" class="form-select">
            <option value="">${esc(tr('compareAllFabrics'))}</option>
            ${opts}
          </select>`;
        const shown = activeFabricFilter
          ? data.groups.filter((g) => norm(g.fabric) === norm(activeFabricFilter))
          : data.groups;
        contentHtml = renderFabricGroupsHtml(shown, { showDelete: true });
      } else if (activeTab === 'karigar') {
        const list = buildPartyComparison('karigar', artisans, orders, quotes);
        const craftSet = new Set();
        list.forEach((p) => {
          if (p.specialty) craftSet.add(p.specialty.trim());
          p.tags.forEach((t) => craftSet.add(t));
        });
        const crafts = Array.from(craftSet).filter(Boolean).sort();
        const opts = crafts
          .map((c) => `<option value="${esc(c)}" ${norm(activeKarigarFilter) === norm(c) ? 'selected' : ''}>${esc(c)}</option>`)
          .join('');
        filterBarHtml = `
          <select id="compare-filter-select" class="form-select">
            <option value="">${esc(tr('compareAllCrafts'))}</option>
            ${opts}
          </select>`;
        const fk = norm(activeKarigarFilter);
        const shown = fk
          ? list.filter((p) => norm(p.specialty).includes(fk) || p.tags.some((t) => norm(t).includes(fk)))
          : list;
        contentHtml = renderPartyCardsHtml(shown, 'karigar', { showDelete: true });
      } else {
        const list = buildPartyComparison('tailor', tailors, orders, quotes);
        const gSet = new Set();
        list.forEach((p) => {
          if (p.specialty) gSet.add(p.specialty.trim());
          p.tags.forEach((t) => gSet.add(t));
        });
        const garments = Array.from(gSet).filter(Boolean).sort();
        const opts = garments
          .map((g) => `<option value="${esc(g)}" ${norm(activeTailorFilter) === norm(g) ? 'selected' : ''}>${esc(g)}</option>`)
          .join('');
        filterBarHtml = `
          <select id="compare-filter-select" class="form-select">
            <option value="">${esc(tr('compareAllGarments'))}</option>
            ${opts}
          </select>`;
        const ft = norm(activeTailorFilter);
        const shown = ft
          ? list.filter((p) => norm(p.specialty).includes(ft) || p.tags.some((t) => norm(t).includes(ft)))
          : list;
        contentHtml = renderPartyCardsHtml(shown, 'tailor', { showDelete: true });
      }

      root.innerHTML = `
        <div class="compare-header-bar">
          <h3 class="card-title" style="margin:0;">${esc(tr('compareTitle'))}</h3>
          <button type="button" id="btn-add-quote" class="btn btn-gold btn-sm">${esc(tr('compareAddQuote'))}</button>
        </div>

        <div class="compare-tabs" role="tablist">
          <button type="button" class="tag-pill ${activeTab === 'fabric' ? 'active' : ''}" data-compare-tab="fabric">${esc(tr('compareTabFabric'))}</button>
          <button type="button" class="tag-pill ${activeTab === 'karigar' ? 'active' : ''}" data-compare-tab="karigar">${esc(tr('compareTabKarigar'))}</button>
          <button type="button" class="tag-pill ${activeTab === 'tailor' ? 'active' : ''}" data-compare-tab="tailor">${esc(tr('compareTabTailor'))}</button>
        </div>

        <div class="compare-filter-row">${filterBarHtml}</div>

        <div class="list-stack">${contentHtml}</div>`;

      root.querySelectorAll('[data-compare-tab]').forEach((btn) => {
        btn.addEventListener('click', () => {
          activeTab = btn.dataset.compareTab;
          render();
        });
      });

      const addBtn = root.querySelector('#btn-add-quote');
      if (addBtn) {
        addBtn.addEventListener('click', () => openAddQuoteModal(activeTab));
      }

      const sel = root.querySelector('#compare-filter-select');
      if (sel) {
        sel.addEventListener('change', () => {
          if (activeTab === 'fabric') activeFabricFilter = sel.value;
          else if (activeTab === 'karigar') activeKarigarFilter = sel.value;
          else activeTailorFilter = sel.value;
          render();
        });
      }

      root.querySelectorAll('[data-del-quote]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          deleteQuote(btn.dataset.delQuote);
        });
      });
    } catch (err) {
      console.error('[Compare Render Error]', err);
    }
  }

  window.CarnationCompare = {
    buildFabricComparison,
    buildPartyComparison,
    openAddQuoteModal,
    openQuickCompare,
    render
  };
})();
