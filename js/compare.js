/**
 * Carnation By Hina — Comparison & Rate Book Module (v2.0.0)
 * 4-tab hub comparing Fabric & Market Rates, Karigars, Tailors, and Extra Production Costs.
 * Auto-fed from Orders + Design Library blueprints + Pipeline costs + manual quotes (meta.rateQuotes),
 * with All / Orders / Designs source filtering and 1-tap jump to linked records.
 */
(function () {
  const DB = window.CarnationDB;
  const I18N = window.CarnationI18n;
  const App = window.CarnationApp;

  const EXTRA_CAT_ORDER = [
    'dyeing_pure',
    'dyeing_regular',
    'lace',
    'patch',
    'rider',
    'trims',
    'tracing',
    'finishing',
    'packing',
    'other'
  ];

  const EXTRA_CAT_FALLBACKS = {
    dyeing_pure: 'Dyeing — Pure Fabric',
    dyeing_regular: 'Dyeing — Regular',
    lace: 'Lace / Edging',
    patch: 'Patchwork / Border',
    rider: 'Travel / Rider',
    trims: 'Lining / Can-Can / Tassels',
    tracing: 'Tracing / Chhapai (separate)',
    finishing: 'Pico / Rafoogar / Steam',
    packing: 'Packing / Box / Potli',
    other: 'Other Cost'
  };

  let activeTab = 'fabric'; // 'fabric' | 'karigar' | 'tailor' | 'extra'
  let activeSourceFilter = 'all'; // 'all' | 'orders' | 'designs'
  let activeFabricFilter = '';
  let activeKarigarFilter = '';
  let activeTailorFilter = '';
  let activeExtraFilter = '';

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

  function extraCatLabel(catKey) {
    const clean = String(catKey || '').trim() || 'Other Cost';
    if (window.CarnationDesignStudio && typeof window.CarnationDesignStudio.getCategoryLabel === 'function') {
      return window.CarnationDesignStudio.getCategoryLabel(clean);
    }
    return EXTRA_CAT_FALLBACKS[clean] || clean;
  }

  function inferPipelineCategory(processStr) {
    const p = norm(processStr);
    if (!p) return 'Other Cost';
    if (p.includes('dye')) return 'Dyeing — Regular';
    if (p.includes('trac') || p.includes('chhapai')) return 'Tracing / Chhapai (Separate)';
    if (
      p.includes('rafoo') ||
      p.includes('pico') ||
      p.includes('finish') ||
      p.includes('dry') ||
      p.includes('steam') ||
      p.includes('press')
    ) {
      return 'Pico / Rafoogar / Steam';
    }
    return 'Other Cost';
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
   * Combines non-cancelled Orders, Design Library blueprints, and manual quotes.
   */
  function buildFabricComparison(orders, quotes, vendorsCatalog = [], designs = [], sourceFilter = 'all') {
    const srcFilter = ['orders', 'designs'].includes(sourceFilter) ? sourceFilter : 'all';
    const safeOrders = Array.isArray(orders) ? orders : [];
    const safeQuotes = Array.isArray(quotes) ? quotes : [];
    const safeDesigns = Array.isArray(designs) ? designs : [];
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

    if (srcFilter !== 'designs') {
      safeOrders.forEach((order) => {
        if (!order || order.status === 'cancelled') return;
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
            designId: '',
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
            qty: Number(item.yards || item.qty) || 0,
            date: orderDate,
            note: item.part || '',
            isLowest: false
          });
        });
      });
    }

    if (srcFilter !== 'orders') {
      safeDesigns.forEach((design) => {
        if (!design) return;
        const items = Array.isArray(design.fabricItems) ? design.fabricItems : [];
        const dDate = (design.updatedAt || design.createdAt || '').slice(0, 10);
        const dCode = design.code || 'DSN';

        items.forEach((item) => {
          if (!item) return;
          const rate = Number(item.rate) || 0;
          if (rate <= 0) return;
          const fabricName = (item.fabric || design.fabricNotes || '').trim();
          const varietyName = (item.variety || design.fabricVariety || '').trim();
          const grp = ensureGroup(fabricName, varietyName);
          if (!grp) return;

          const vendorRaw = (item.vendor || '—').trim() || '—';
          const vRec = matchVendorRecord(vendorRaw, catalog);

          grp.rows.push({
            id: `${design.id || 'dsn'}_${item.id || grp.rows.length}`,
            source: 'design',
            sourceLabel: dCode,
            orderId: '',
            designId: design.id || '',
            quoteId: '',
            fabric: grp.fabric,
            variety: grp.variety,
            vendor: vRec ? vRec.name : vendorRaw,
            vendorMarket: vRec ? (vRec.market || '') : '',
            vendorAddress: vRec ? (vRec.address || '') : '',
            vendorPhone: vRec ? (vRec.phone || '') : '',
            garment: (design.garmentType || item.part || '').trim(),
            rate,
            unit: item.unit || 'yds',
            qty: Number(item.yards || item.qty) || 0,
            date: dDate,
            note: [design.name, item.part].filter(Boolean).join(' • '),
            isLowest: false
          });
        });
      });
    }

    if (srcFilter === 'all') {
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
          designId: '',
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
    }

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
   * Combines non-cancelled Orders, Design Library defaults, and manual quotes.
   */
  function buildPartyComparison(role, people, orders, quotes, designs = [], sourceFilter = 'all') {
    const srcFilter = ['orders', 'designs'].includes(sourceFilter) ? sourceFilter : 'all';
    const isKarigar = role === 'karigar';
    const safePeople = Array.isArray(people) ? people : [];
    const safeOrders = Array.isArray(orders) ? orders : [];
    const safeQuotes = Array.isArray(quotes) ? quotes : [];
    const safeDesigns = Array.isArray(designs) ? designs : [];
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
        designCount: 0,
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

    if (srcFilter !== 'designs') {
      safeOrders.forEach((o) => {
        if (!o || o.status === 'cancelled') return;
        const partyId = isKarigar ? o.karigarId : o.tailorId;
        if (!partyId) return;
        const target = byId.get(partyId);
        if (!target) return;

        const rate = Number(isKarigar ? o.karigarRate : o.tailorRate) || 0;
        const deadline = isKarigar ? o.karigarDeadline || '' : o.tailorDeadline || '';
        const garment = (o.garmentType || '').trim();
        const isCompleted = isKarigar
          ? ['tailor', 'finishing', 'ready', 'delivered'].includes(o.status)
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
        } else if (deadline && deadline < today && o.status !== 'hold') {
          target.lateCount += 1;
        }

        if (rate > 0 || deadline) {
          target.entries.push({
            id: `${o.id}_${role}`,
            source: 'order',
            sourceLabel: o.orderCode || '—',
            orderId: o.id || '',
            designId: '',
            quoteId: '',
            rate,
            garmentOrCraft: garment || target.specialty || '',
            date: (o.createdAt || deadline || '').slice(0, 10),
            deadline,
            note: o.designName || ''
          });
        }
      });
    }

    if (srcFilter !== 'orders') {
      safeDesigns.forEach((d) => {
        if (!d) return;
        const partyId = isKarigar ? d.defaultKarigarId : d.defaultTailorId;
        if (!partyId) return;
        const target = byId.get(partyId);
        if (!target) return;

        const rate = Number(isKarigar ? d.estKarigarRate : d.estTailorRate) || 0;
        const tag = (isKarigar ? (d.craft || d.garmentType) : (d.garmentType || '')).trim();
        target.designCount += 1;
        if (tag) target.craftsOrGarments.add(tag);

        target.entries.push({
          id: `${d.id}_${role}`,
          source: 'design',
          sourceLabel: d.code || 'DSN',
          orderId: '',
          designId: d.id || '',
          quoteId: '',
          rate,
          garmentOrCraft: tag || target.specialty || '',
          date: (d.updatedAt || d.createdAt || '').slice(0, 10),
          deadline: '',
          note: d.name || ''
        });
      });
    }

    if (srcFilter === 'all') {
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
          designId: '',
          quoteId: q.id || '',
          rate,
          garmentOrCraft: q.garmentOrCraft || q.itemName || '',
          date: (q.date || q.createdAt || '').slice(0, 10),
          deadline: '',
          note: q.note || q.itemName || ''
        });
      });
    }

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
        designCount: p.designCount,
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

  /**
   * Pure testable function: compares Extra Production Costs (Dyeing Pure/Regular,
   * Lace, Patchwork, Rider/Travel, Finishing, etc.) across Orders, Pipeline items & Designs.
   */
  function buildExtraCostComparison(orders = [], designs = [], sourceFilter = 'all') {
    const srcFilter = ['orders', 'designs'].includes(sourceFilter) ? sourceFilter : 'all';
    const safeOrders = Array.isArray(orders) ? orders : [];
    const safeDesigns = Array.isArray(designs) ? designs : [];
    const groupMap = new Map();

    const normHead = (catRaw) => {
      if (window.CarnationDesignStudio && typeof window.CarnationDesignStudio.normalizeCategoryName === 'function') {
        return window.CarnationDesignStudio.normalizeCategoryName(catRaw);
      }
      const clean = String(catRaw || '').trim();
      return clean || 'Other Cost';
    };

    const ensureGroup = (catRaw) => {
      const key = normHead(catRaw);
      if (!groupMap.has(key)) {
        groupMap.set(key, {
          key,
          label: extraCatLabel(key),
          rows: []
        });
      }
      return groupMap.get(key);
    };

    if (srcFilter !== 'designs') {
      safeOrders.forEach((order) => {
        if (!order || order.status === 'cancelled') return;
        const oDate = (order.createdAt || order.deliveryDate || '').slice(0, 10);
        const oCode = order.orderCode || '—';

        if (Array.isArray(order.extraCostItems)) {
          order.extraCostItems.forEach((item, idx) => {
            if (!item) return;
            const amount = Number(item.amount) || 0;
            if (amount <= 0) return;
            const grp = ensureGroup(item.category);
            grp.rows.push({
              id: `${order.id || 'ord'}_ext_${item.id || idx}`,
              source: 'order',
              sourceLabel: oCode,
              orderId: order.id || '',
              designId: '',
              category: grp.key,
              amount,
              garment: (order.garmentType || '').trim(),
              designName: (order.designName || '').trim(),
              note: (item.note || '').trim(),
              date: oDate,
              isLowest: false
            });
          });
        }

        if (Array.isArray(order.pipeline)) {
          order.pipeline.forEach((it, idx) => {
            if (!it) return;
            const amount = Number(it.cost) || 0;
            if (amount <= 0) return;
            const cat = inferPipelineCategory(it.process);
            const grp = ensureGroup(cat);
            grp.rows.push({
              id: `${order.id || 'ord'}_pipe_${it.id || idx}`,
              source: 'order',
              sourceLabel: oCode,
              orderId: order.id || '',
              designId: '',
              category: grp.key,
              amount,
              garment: (order.garmentType || '').trim(),
              designName: (order.designName || '').trim(),
              note: [it.piece, it.process, it.workerName].filter(Boolean).join(' • '),
              date: (it.sentDate || oDate || '').slice(0, 10),
              isLowest: false
            });
          });
        }
      });
    }

    if (srcFilter !== 'orders') {
      safeDesigns.forEach((design) => {
        if (!design || !Array.isArray(design.extraCostItems)) return;
        const dDate = (design.updatedAt || design.createdAt || '').slice(0, 10);
        const dCode = design.code || 'DSN';

        design.extraCostItems.forEach((item, idx) => {
          if (!item) return;
          const amount = Number(item.amount) || 0;
          if (amount <= 0) return;
          const grp = ensureGroup(item.category);
          grp.rows.push({
            id: `${design.id || 'dsn'}_ext_${item.id || idx}`,
            source: 'design',
            sourceLabel: dCode,
            orderId: '',
            designId: design.id || '',
            category: grp.key,
            amount,
            garment: (design.garmentType || '').trim(),
            designName: (design.name || '').trim(),
            note: (item.note || '').trim(),
            date: dDate,
            isLowest: false
          });
        });
      });
    }

    const builtInOrder = (k) => {
      if (window.CarnationDesignStudio && Array.isArray(window.CarnationDesignStudio.EXTRA_COST_CATEGORIES)) {
        const idx = window.CarnationDesignStudio.EXTRA_COST_CATEGORIES.findIndex((c) => c.key === k);
        if (idx >= 0) return idx;
      }
      return 999;
    };

    const groups = Array.from(groupMap.values())
      .map((g) => {
        g.rows.sort((a, b) => a.amount - b.amount || (b.date || '').localeCompare(a.date || ''));
        const amts = g.rows.map((r) => r.amount);
        const minRate = amts.length ? Math.min(...amts) : 0;
        const avgRate = amts.length ? Math.round(amts.reduce((s, v) => s + v, 0) / amts.length) : 0;
        if (g.rows.length >= 2) {
          g.rows.forEach((r) => {
            r.isLowest = r.amount === minRate;
          });
        }
        return {
          key: g.key,
          label: g.label,
          minRate,
          avgRate,
          rows: g.rows
        };
      })
      .sort((a, b) => {
        const oa = builtInOrder(a.key);
        const ob = builtInOrder(b.key);
        if (oa !== ob) return oa - ob;
        return a.label.localeCompare(b.label);
      });

    const categories = groups.map((g) => ({ key: g.key, label: g.label }));

    return { categories, groups };
  }

  function jumpAttrForRow(r, compact) {
    if (compact) return '';
    if (r.source === 'order' && r.orderId) return `data-jump-order="${esc(r.orderId)}"`;
    if (r.source === 'design' && r.designId) return `data-jump-design="${esc(r.designId)}"`;
    return '';
  }

  function sourcePillClass(source) {
    if (source === 'quote') return 'source-pill is-quote';
    if (source === 'design') return 'source-pill is-design';
    return 'source-pill';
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
              const jumpAttr = jumpAttrForRow(r, compact);
              const metaList = [
                r.vendorMarket,
                r.vendorAddress,
                r.garment,
                r.qty > 0 ? `${r.qty} ${r.unit}` : '',
                r.date,
                r.note
              ].filter(Boolean);
              return `
            <div class="compare-rate-row ${r.isLowest ? 'is-lowest' : ''} ${jumpAttr ? 'is-clickable' : ''}" ${jumpAttr}>
              <div class="compare-rate-main">
                <div class="compare-rate-top">
                  <strong>${esc(r.vendor)}</strong>
                  ${r.isLowest ? `<span class="badge badge-lowest">${esc(tr('compareLowestBadge'))}</span>` : ''}
                  <span class="${sourcePillClass(r.source)}">${esc(r.sourceLabel)}</span>
                </div>
                <div class="compare-rate-meta">
                  ${metaList.map((x) => esc(x)).join(' • ')}
                  ${waNum ? ` • <a href="https://wa.me/${esc(waNum)}" target="_blank" rel="noopener" class="vendor-wa-inline" onclick="event.stopPropagation()">WA</a>` : ''}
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
        if (p.designCount > 0) {
          statsParts.push(`${tr('compareDesignsShort')}: ${p.designCount}`);
        }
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
                  .map((e) => {
                    const jumpAttr = jumpAttrForRow(e, compact);
                    return `
                  <div class="compare-rate-row ${jumpAttr ? 'is-clickable' : ''}" ${jumpAttr}>
                    <div class="compare-rate-main">
                      <div class="compare-rate-top">
                        <span class="${sourcePillClass(e.source)}">${esc(e.sourceLabel)}</span>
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
                  </div>`;
                  })
                  .join('')}
              </div>`
            : ''
        }
      </div>`;
      })
      .join('');
  }

  function renderExtraGroupsHtml(groups, options = {}) {
    const { compact = false } = options;
    if (!groups.length) {
      return `<div class="empty-state" style="padding:20px 14px;"><p>${esc(tr('compareEmpty'))}</p></div>`;
    }

    return groups
      .map(
        (g) => `
      <div class="compare-card party-extra ${compact ? 'is-compact' : ''}">
        <div class="compare-card-head">
          <div class="compare-card-title-wrap">
            <strong class="compare-card-title">${esc(g.label)}</strong>
            <span class="compare-card-sub">
              ${esc(tr('compareRatesShort'))}: ${g.rows.length} • ${esc(tr('compareAvgRate'))}: <span class="money-value">${esc(fmtMoney(g.avgRate))}</span>
            </span>
          </div>
          <span class="badge badge-lowest money-value">${esc(fmtMoney(g.minRate))}</span>
        </div>

        <div class="compare-rows-wrap">
          ${g.rows
            .map((r) => {
              const jumpAttr = jumpAttrForRow(r, compact);
              const metaList = [r.garment, r.date, r.note].filter(Boolean);
              return `
            <div class="compare-rate-row ${r.isLowest ? 'is-lowest' : ''} ${jumpAttr ? 'is-clickable' : ''}" ${jumpAttr}>
              <div class="compare-rate-main">
                <div class="compare-rate-top">
                  <strong>${esc(r.designName || r.sourceLabel)}</strong>
                  ${r.isLowest ? `<span class="badge badge-lowest">${esc(tr('compareLowestBadge'))}</span>` : ''}
                  <span class="${sourcePillClass(r.source)}">${esc(r.sourceLabel)}</span>
                </div>
                ${metaList.length ? `<div class="compare-rate-meta">${metaList.map((x) => esc(x)).join(' • ')}</div>` : ''}
              </div>
              <div class="compare-rate-right">
                <strong class="money-value">${esc(fmtMoney(r.amount))}</strong>
              </div>
            </div>`;
            })
            .join('')}
        </div>
      </div>`
      )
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
    const mode = ['fabric', 'karigar', 'tailor', 'extra'].includes(type) ? type : 'fabric';
    const [orders, designs, artisans, tailors, quotes] = await Promise.all([
      DB.getAll('orders'),
      DB.getAll('designs'),
      DB.getAll('artisans'),
      DB.getAll('tailors'),
      loadQuotes()
    ]);

    let titleKey = 'compareQuickFabricTitle';
    let innerHtml = '';
    const fNorm = norm(filterValue);

    if (mode === 'fabric') {
      titleKey = 'compareQuickFabricTitle';
      const data = buildFabricComparison(orders, quotes, [], designs, 'all');
      let groups = data.groups;
      if (fNorm) {
        const matched = groups.filter((g) => g.key.includes(fNorm) || fNorm.includes(g.key));
        if (matched.length) groups = matched;
      }
      innerHtml = renderFabricGroupsHtml(groups, { showDelete: false, compact: true });
    } else if (mode === 'karigar') {
      titleKey = 'compareQuickKarigarTitle';
      let list = buildPartyComparison('karigar', artisans, orders, quotes, designs, 'all');
      if (fNorm) {
        const matched = list.filter((p) => norm(p.specialty).includes(fNorm) || p.tags.some((t) => norm(t).includes(fNorm)));
        if (matched.length) list = matched;
      }
      innerHtml = renderPartyCardsHtml(list, 'karigar', { showDelete: false, compact: true });
    } else if (mode === 'tailor') {
      titleKey = 'compareQuickTailorTitle';
      let list = buildPartyComparison('tailor', tailors, orders, quotes, designs, 'all');
      if (fNorm) {
        const matched = list.filter((p) => norm(p.specialty).includes(fNorm) || p.tags.some((t) => norm(t).includes(fNorm)));
        if (matched.length) list = matched;
      }
      innerHtml = renderPartyCardsHtml(list, 'tailor', { showDelete: false, compact: true });
    } else {
      titleKey = 'compareTabExtra';
      const data = buildExtraCostComparison(orders, designs, 'all');
      let groups = data.groups;
      if (fNorm) {
        const matched = groups.filter((g) => norm(g.key).includes(fNorm) || norm(g.label).includes(fNorm));
        if (matched.length) groups = matched;
      }
      innerHtml = renderExtraGroupsHtml(groups, { compact: true });
    }

    const html = `
      <div class="form-stack">
        ${
          mode !== 'extra'
            ? `<div style="display:flex; justify-content:flex-end;">
                <button type="button" class="btn btn-gold btn-sm" id="qc-add-quote">${esc(tr('compareAddQuote'))}</button>
              </div>`
            : ''
        }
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
      const [orders, designs, artisans, tailors, quotes] = await Promise.all([
        DB.getAll('orders'),
        DB.getAll('designs'),
        DB.getAll('artisans'),
        DB.getAll('tailors'),
        loadQuotes()
      ]);

      let filterBarHtml = '';
      let contentHtml = '';

      if (activeTab === 'fabric') {
        const data = buildFabricComparison(orders, quotes, [], designs, activeSourceFilter);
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
        const list = buildPartyComparison('karigar', artisans, orders, quotes, designs, activeSourceFilter);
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
      } else if (activeTab === 'tailor') {
        const list = buildPartyComparison('tailor', tailors, orders, quotes, designs, activeSourceFilter);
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
      } else {
        const data = buildExtraCostComparison(orders, designs, activeSourceFilter);
        const opts = data.categories
          .map((c) => `<option value="${esc(c.key)}" ${activeExtraFilter === c.key ? 'selected' : ''}>${esc(c.label)}</option>`)
          .join('');
        filterBarHtml = `
          <select id="compare-filter-select" class="form-select">
            <option value="">${esc(tr('compareAllExtras'))}</option>
            ${opts}
          </select>`;
        const shown = activeExtraFilter
          ? data.groups.filter((g) => g.key === activeExtraFilter)
          : data.groups;
        contentHtml = renderExtraGroupsHtml(shown, { compact: false });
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
          <button type="button" class="tag-pill ${activeTab === 'extra' ? 'active' : ''}" data-compare-tab="extra">${esc(tr('compareTabExtra'))}</button>
        </div>

        <div class="compare-source-bar" role="group" aria-label="Source filter">
          <button type="button" class="compare-source-chip ${activeSourceFilter === 'all' ? 'active' : ''}" data-compare-source="all">${esc(tr('compareSourceAll'))}</button>
          <button type="button" class="compare-source-chip ${activeSourceFilter === 'orders' ? 'active' : ''}" data-compare-source="orders">${esc(tr('compareSourceOrders'))}</button>
          <button type="button" class="compare-source-chip ${activeSourceFilter === 'designs' ? 'active' : ''}" data-compare-source="designs">${esc(tr('compareSourceDesigns'))}</button>
        </div>

        <div class="compare-filter-row">${filterBarHtml}</div>

        <div class="list-stack">${contentHtml}</div>`;

      root.querySelectorAll('[data-compare-tab]').forEach((btn) => {
        btn.addEventListener('click', () => {
          activeTab = btn.dataset.compareTab;
          render();
        });
      });

      root.querySelectorAll('[data-compare-source]').forEach((btn) => {
        btn.addEventListener('click', () => {
          activeSourceFilter = btn.dataset.compareSource || 'all';
          render();
        });
      });

      const addBtn = root.querySelector('#btn-add-quote');
      if (addBtn) {
        addBtn.addEventListener('click', () => openAddQuoteModal(activeTab === 'extra' ? 'fabric' : activeTab));
      }

      const sel = root.querySelector('#compare-filter-select');
      if (sel) {
        sel.addEventListener('change', () => {
          if (activeTab === 'fabric') activeFabricFilter = sel.value;
          else if (activeTab === 'karigar') activeKarigarFilter = sel.value;
          else if (activeTab === 'tailor') activeTailorFilter = sel.value;
          else activeExtraFilter = sel.value;
          render();
        });
      }

      root.querySelectorAll('[data-del-quote]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          deleteQuote(btn.dataset.delQuote);
        });
      });

      root.querySelectorAll('[data-jump-order]').forEach((row) => {
        row.addEventListener('click', () => {
          if (window.CarnationOrders && typeof window.CarnationOrders.openOrderDetail === 'function') {
            window.CarnationOrders.openOrderDetail(row.dataset.jumpOrder);
          }
        });
      });

      root.querySelectorAll('[data-jump-design]').forEach((row) => {
        row.addEventListener('click', () => {
          if (window.CarnationDesigns && typeof window.CarnationDesigns.openDesignById === 'function') {
            window.CarnationDesigns.openDesignById(row.dataset.jumpDesign);
          }
        });
      });
    } catch (err) {
      console.error('[Compare Render Error]', err);
    }
  }

  window.CarnationCompare = {
    buildFabricComparison,
    buildPartyComparison,
    buildExtraCostComparison,
    openAddQuoteModal,
    openQuickCompare,
    render
  };
})();
