/**
 * Carnation By Hina — Auto-Linked Khata, Working Capital Cashbox & Payment History (v1.5.0)
 * Syncs Order payments (Customer, Fabric, Karigar, Tailor) + General Expenses & Capital Top-Ups.
 * Tracks Payment Method (Cash / JazzCash / EasyPaisa / Bank / Other) & Work Stage at Payment.
 */
(function () {
  const DB = window.CarnationDB;
  const I18N = window.CarnationI18n;
  const App = window.CarnationApp;

  const PAYMENT_METHODS = ['cash', 'jazzcash', 'easypaisa', 'bank', 'other'];
  const STAGES = ['new', 'fabric', 'designing', 'karigar', 'tailor', 'finishing', 'ready', 'delivered', 'hold', 'cancelled'];
  const ORDER_PARTY_MAP = [
    { partyType: 'customer', field: 'advanceAmount', rateField: 'totalAmount', idField: 'customerId', direction: 'in' },
    { partyType: 'fabric', field: 'fabricPaid', rateField: 'fabricCost', idField: 'vendor', direction: 'out' },
    { partyType: 'karigar', field: 'karigarAdvance', rateField: 'karigarRate', idField: 'karigarId', direction: 'out' },
    { partyType: 'tailor', field: 'tailorAdvance', rateField: 'tailorRate', idField: 'tailorId', direction: 'out' }
  ];

  let activeFilter = 'all';
  let searchQuery = '';
  let activeMonth = '';
  let monthlyOpen = false;
  let syncPromise = null;

  function currentMonthKey() {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  }

  function shiftMonthKey(monthKey, delta) {
    const [yStr, mStr] = String(monthKey || currentMonthKey()).split('-');
    const y = Number(yStr) || new Date().getFullYear();
    const m = (Number(mStr) || 1) - 1;
    const d = new Date(y, m + delta, 1);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  }

  function getOrderPipelineCost(order) {
    if (!order || !Array.isArray(order.pipeline)) return 0;
    return order.pipeline.reduce((sum, it) => sum + (it ? (Number(it.cost) || 0) : 0), 0);
  }

  function esc(v) {
    return App && App.escapeHtml ? App.escapeHtml(v) : String(v ?? '');
  }

  function money(n) {
    return App && App.formatMoney ? App.formatMoney(n) : `Rs ${Math.round(Number(n) || 0).toLocaleString()}`;
  }

  function methodLabel(m) {
    const map = {
      cash: 'methodCash',
      jazzcash: 'methodJazzCash',
      easypaisa: 'methodEasyPaisa',
      bank: 'methodBank',
      other: 'methodOther'
    };
    return I18N.t(map[m] || 'methodCash');
  }

  function stageLabel(s) {
    const map = {
      new: 'stageNew',
      fabric: 'stageFabric',
      designing: 'stageDesigning',
      karigar: 'stageKarigar',
      tailor: 'stageTailor',
      finishing: 'stageFinishing',
      ready: 'stageReady',
      delivered: 'stageDelivered',
      hold: 'stageHold',
      cancelled: 'stageCancelled'
    };
    return I18N.t(map[s] || 'stageNew');
  }

  function partyMeta(type) {
    const map = {
      customer: { direction: 'in', cssClass: 'party-customer', labelKey: 'partyCustomer' },
      karigar: { direction: 'out', cssClass: 'party-karigar', labelKey: 'partyKarigar' },
      tailor: { direction: 'out', cssClass: 'party-tailor', labelKey: 'partyTailor' },
      fabric: { direction: 'out', cssClass: 'party-fabric', labelKey: 'partyFabric' },
      pipeline: { direction: 'out', cssClass: 'party-pipeline', labelKey: 'partyPipeline' },
      expense: { direction: 'out', cssClass: 'party-expense', labelKey: 'partyExpense' },
      capital: { direction: 'in', cssClass: 'party-capital', labelKey: 'partyCapital' }
    };
    return map[type] || map.expense;
  }

  function getOrderExtraCost(order) {
    if (!order) return 0;
    if (window.CarnationDesignStudio && typeof window.CarnationDesignStudio.getExtraCostsTotal === 'function') {
      return window.CarnationDesignStudio.getExtraCostsTotal(order);
    }
    if (Array.isArray(order.extraCostItems)) {
      return order.extraCostItems.reduce((sum, it) => sum + (it ? Math.max(0, Number(it.amount) || 0) : 0), 0);
    }
    return Math.max(0, Number(order.otherCosts ?? order.estExtraCosts) || 0);
  }

  function computeCashboxSummary(wcMeta, orders, ledger) {
    const openingCash = Number(wcMeta && wcMeta.openingCash) || 0;
    let totalIn = 0;
    let totalOut = 0;

    (ledger || []).forEach((tx) => {
      if (!tx) return;
      const amt = Number(tx.amount) || 0;
      const dir = tx.direction || partyMeta(tx.partyType).direction;
      if (dir === 'in') totalIn += amt;
      else totalOut += amt;
    });

    let customerReceivable = 0;
    let karigarPayable = 0;
    let tailorPayable = 0;
    let fabricPayable = 0;
    let netProfit = 0;

    (orders || []).forEach((o) => {
      if (!o || o.status === 'cancelled') return;
      const total = Number(o.totalAmount) || 0;
      const adv = Number(o.advanceAmount) || 0;
      const fabCost = Number(o.fabricCost) || 0;
      const fabPaid = Number(o.fabricPaid) || 0;
      const karRate = Number(o.karigarRate) || 0;
      const karAdv = Number(o.karigarAdvance) || 0;
      const talRate = Number(o.tailorRate) || 0;
      const talAdv = Number(o.tailorAdvance) || 0;
      const pipeCost = getOrderPipelineCost(o);
      const extraCost = getOrderExtraCost(o);

      customerReceivable += Math.max(0, total - adv);
      fabricPayable += Math.max(0, fabCost - fabPaid);
      karigarPayable += Math.max(0, karRate - karAdv);
      tailorPayable += Math.max(0, talRate - talAdv);
      netProfit += total - (fabCost + karRate + talRate + pipeCost + extraCost);
    });

    return {
      openingCash,
      totalIn,
      totalOut,
      liveCash: openingCash + totalIn - totalOut,
      customerReceivable,
      karigarPayable,
      tailorPayable,
      fabricPayable,
      netProfit
    };
  }

  function computeMonthlySummary(orders, ledger, monthKey) {
    const mk = monthKey || currentMonthKey();
    let ordersBooked = 0;
    let ordersDelivered = 0;
    let cancelledCount = 0;
    let totalSales = 0;
    let fabricCost = 0;
    let karigarCost = 0;
    let tailorCost = 0;
    let pipelineCost = 0;
    let extraCost = 0;

    (orders || []).forEach((o) => {
      if (!o) return;
      if (o.status === 'cancelled') {
        const cancelMonth = String(o.updatedAt || o.createdAt || '').slice(0, 7);
        if (cancelMonth === mk) cancelledCount += 1;
        return;
      }

      const bookedMonth = String(o.createdAt || '').slice(0, 7);
      if (bookedMonth === mk) {
        ordersBooked += 1;
        totalSales += Number(o.totalAmount) || 0;
        fabricCost += Number(o.fabricCost) || 0;
        karigarCost += Number(o.karigarRate) || 0;
        tailorCost += Number(o.tailorRate) || 0;
        pipelineCost += getOrderPipelineCost(o);
        extraCost += getOrderExtraCost(o);
      }

      if (o.status === 'delivered') {
        let delMonth = '';
        if (Array.isArray(o.stageHistory)) {
          for (let i = o.stageHistory.length - 1; i >= 0; i -= 1) {
            if (o.stageHistory[i] && o.stageHistory[i].stage === 'delivered' && o.stageHistory[i].at) {
              delMonth = String(o.stageHistory[i].at).slice(0, 7);
              break;
            }
          }
        }
        if (!delMonth) {
          delMonth = String(o.updatedAt || o.deliveryDate || '').slice(0, 7);
        }
        if (delMonth === mk) ordersDelivered += 1;
      }
    });

    const totalOrderCosts = fabricCost + karigarCost + tailorCost + pipelineCost + extraCost;
    const estNetProfit = totalSales - totalOrderCosts;

    let cashCollected = 0;
    let cashSpent = 0;
    let generalExpense = 0;

    (ledger || []).forEach((tx) => {
      if (!tx) return;
      const txMonth = String(tx.date || tx.createdAt || '').slice(0, 7);
      if (txMonth !== mk) return;
      const amt = Number(tx.amount) || 0;
      const dir = tx.direction || partyMeta(tx.partyType).direction;
      if (dir === 'in') {
        if (tx.partyType !== 'capital') cashCollected += amt;
      } else {
        cashSpent += amt;
        if (tx.partyType === 'expense') generalExpense += amt;
      }
    });

    return {
      monthKey: mk,
      ordersBooked,
      ordersDelivered,
      cancelledCount,
      totalSales,
      fabricCost,
      karigarCost,
      tailorCost,
      pipelineCost,
      extraCost,
      totalOrderCosts,
      generalExpense,
      estNetProfit,
      cashCollected,
      cashSpent,
      netCashFlow: cashCollected - cashSpent
    };
  }

  function getPartyName(order, partyType, maps) {
    if (!order) return '';
    if (partyType === 'customer') return maps.cust.get(order.customerId)?.name || '';
    if (partyType === 'karigar') return maps.kar.get(order.karigarId)?.name || '';
    if (partyType === 'tailor') return maps.tal.get(order.tailorId)?.name || '';
    if (partyType === 'fabric') return order.vendor || order.fabricNotes || '';
    return '';
  }

  function ensureOrderLedgerSynced() {
    if (syncPromise) return syncPromise;
    syncPromise = (async () => {
      try {
        const [orders, customers, artisans, tailors, ledger] = await Promise.all([
          DB.getAll('orders'),
          DB.getAll('customers'),
          DB.getAll('artisans'),
          DB.getAll('tailors'),
          DB.getAll('ledger')
        ]);
        const maps = {
          cust: new Map(customers.map((c) => [c.id, c])),
          kar: new Map(artisans.map((k) => [k.id, k])),
          tal: new Map(tailors.map((t) => [t.id, t]))
        };

        const byOrderParty = new Set();
        ledger.forEach((tx) => {
          if (tx && tx.orderId && tx.partyType) {
            byOrderParty.add(`${tx.orderId}::${tx.partyType}`);
          }
        });

        for (const o of orders) {
          if (!o || !o.id) continue;
          const dateStr = (o.updatedAt || o.createdAt || new Date().toISOString()).slice(0, 10);
          for (const cfg of ORDER_PARTY_MAP) {
            const amt = Number(o[cfg.field]) || 0;
            const key = `${o.id}::${cfg.partyType}`;
            if (amt > 0 && !byOrderParty.has(key)) {
              const seedId = `pay_seed_${o.id}_${cfg.partyType}`;
              const tx = {
                id: seedId,
                orderId: o.id,
                orderCode: o.orderCode || '',
                partyType: cfg.partyType,
                partyId: o[cfg.idField] || '',
                partyName: getPartyName(o, cfg.partyType, maps),
                direction: cfg.direction,
                amount: amt,
                method: 'cash',
                stageAtPayment: o.status || 'new',
                date: dateStr,
                note: I18N.t('initialPaymentNote'),
                seeded: true,
                createdAt: o.createdAt || new Date().toISOString()
              };
              await DB.put('ledger', tx);
              byOrderParty.add(key);
            }
          }
        }
      } catch (err) {
        console.warn('[CarnationKhata] Sync warning:', err);
      } finally {
        syncPromise = null;
      }
    })();
    return syncPromise;
  }

  async function recalcOrderFromLedger(orderId) {
    if (!orderId) return null;
    const [order, ledger] = await Promise.all([
      DB.get('orders', orderId),
      DB.getAll('ledger')
    ]);
    if (!order) return null;

    const sums = { customer: 0, fabric: 0, karigar: 0, tailor: 0 };
    const ledgerIds = new Set();
    ledger.forEach((tx) => {
      if (!tx) return;
      if (tx.id) ledgerIds.add(tx.id);
      if (tx.orderId === orderId && sums[tx.partyType] !== undefined) {
        sums[tx.partyType] += Number(tx.amount) || 0;
      }
    });

    if (Array.isArray(order.pipeline)) {
      order.pipeline.forEach((it) => {
        if (it && it.khataTxId && !ledgerIds.has(it.khataTxId)) {
          it.khataTxId = '';
        }
      });
    }

    order.advanceAmount = sums.customer;
    order.fabricPaid = sums.fabric;
    order.karigarAdvance = sums.karigar;
    order.tailorAdvance = sums.tailor;
    order.updatedAt = new Date().toISOString();
    await DB.put('orders', order);
    return order;
  }

  async function logPipelineCostToKhata(order, item, method = 'cash') {
    if (!order || !order.id || !item || !item.id) return null;
    const amt = Math.round(Number(item.cost) || 0);
    if (amt <= 0) return null;

    const txId = item.khataTxId || `pay_pipe_${order.id}_${item.id}`;
    const existing = await DB.get('ledger', txId);
    const tx = {
      id: txId,
      orderId: order.id,
      orderCode: order.orderCode || '',
      partyType: 'pipeline',
      partyId: item.workerId || '',
      partyName: `${item.workerName || ''}${item.process ? ' (' + item.process + ')' : ''}`.trim(),
      direction: 'out',
      amount: amt,
      method: (existing && existing.method) || method || 'cash',
      stageAtPayment: order.status || 'new',
      date: item.receivedDate || item.sentDate || (existing && existing.date) || new Date().toISOString().slice(0, 10),
      note: `${item.piece || ''}${item.process ? ' — ' + item.process : ''}${item.notes ? ' • ' + item.notes : ''}`.trim(),
      pipelineItemId: item.id,
      createdAt: (existing && existing.createdAt) || new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    await DB.put('ledger', tx);
    item.khataTxId = txId;
    if (Array.isArray(order.pipeline)) {
      const idx = order.pipeline.findIndex((p) => p && p.id === item.id);
      if (idx >= 0) order.pipeline[idx] = { ...order.pipeline[idx], khataTxId: txId };
    }
    order.updatedAt = new Date().toISOString();
    await DB.put('orders', order);
    return tx;
  }

  async function syncOrderEditToLedger(order, partyNames = {}) {
    if (!order || !order.id) return;
    const ledger = await DB.getAll('ledger');
    const today = new Date().toISOString().slice(0, 10);

    for (const cfg of ORDER_PARTY_MAP) {
      const targetVal = Math.max(0, Number(order[cfg.field]) || 0);
      const entries = ledger.filter((tx) => tx && tx.orderId === order.id && tx.partyType === cfg.partyType);
      const currentSum = entries.reduce((s, t) => s + (Number(t.amount) || 0), 0);
      const partyName =
        (cfg.partyType === 'customer' && partyNames.customerName) ||
        (cfg.partyType === 'karigar' && partyNames.karigarName) ||
        (cfg.partyType === 'tailor' && partyNames.tailorName) ||
        (cfg.partyType === 'fabric' && (order.vendor || order.fabricNotes || '')) ||
        '';

      if (entries.length === 0 && targetVal > 0) {
        await DB.put('ledger', {
          id: `pay_seed_${order.id}_${cfg.partyType}`,
          orderId: order.id,
          orderCode: order.orderCode || '',
          partyType: cfg.partyType,
          partyId: order[cfg.idField] || '',
          partyName,
          direction: cfg.direction,
          amount: targetVal,
          method: 'cash',
          stageAtPayment: order.status || 'new',
          date: today,
          note: I18N.t('initialPaymentNote'),
          seeded: true,
          createdAt: new Date().toISOString()
        });
      } else if (entries.length === 1 && targetVal !== entries[0].amount) {
        if (targetVal > 0) {
          const updated = {
            ...entries[0],
            orderCode: order.orderCode || entries[0].orderCode || '',
            partyId: order[cfg.idField] || entries[0].partyId || '',
            partyName: partyName || entries[0].partyName || '',
            amount: targetVal,
            updatedAt: new Date().toISOString()
          };
          await DB.put('ledger', updated);
        } else {
          await DB.delete('ledger', entries[0].id);
        }
      } else if (entries.length > 1 && targetVal > currentSum) {
        await DB.put('ledger', {
          id: App.generateId('pay'),
          orderId: order.id,
          orderCode: order.orderCode || '',
          partyType: cfg.partyType,
          partyId: order[cfg.idField] || '',
          partyName,
          direction: cfg.direction,
          amount: targetVal - currentSum,
          method: 'cash',
          stageAtPayment: order.status || 'new',
          date: today,
          note: I18N.t('orderEditAdjustNote'),
          createdAt: new Date().toISOString()
        });
      }
    }
  }

  async function deleteOrderLedgerEntries(orderId) {
    if (!orderId) return;
    const ledger = await DB.getAll('ledger');
    for (const tx of ledger) {
      if (tx && tx.orderId === orderId) {
        await DB.delete('ledger', tx.id);
      }
    }
  }

  function buildReceiptText(tx, order) {
    const meta = partyMeta(tx.partyType);
    const lines = [];
    lines.push(`*Carnation By Hina — ${I18N.t('receiptBtn')}*`);
    lines.push('------------------------');
    if (order && order.orderCode) lines.push(`• *${I18N.t('orderCodeLabel')}:* ${order.orderCode}`);
    lines.push(`• *${I18N.t('paymentDateLabel')}:* ${tx.date || '—'}`);
    if (tx.partyName) lines.push(`• *${I18N.t(meta.labelKey)}:* ${tx.partyName}`);
    lines.push(`• *${I18N.t('paymentAmountLabel')}:* ${money(tx.amount)}`);
    lines.push(`• *${I18N.t('methodLabel')}:* ${methodLabel(tx.method)}`);
    if (tx.note) lines.push(`• *${I18N.t('fieldNotes')}:* ${tx.note}`);

    if (order) {
      if (tx.partyType === 'customer') {
        const total = Number(order.totalAmount) || 0;
        const adv = Number(order.advanceAmount) || 0;
        const bal = Math.max(0, total - adv);
        lines.push('');
        lines.push(`• *${I18N.t('orderStageLabel')}:* ${stageLabel(tx.stageAtPayment || order.status || 'new')}`);
        lines.push(`• *${I18N.t('orderTotalLabel')}:* ${money(total)}`);
        lines.push(`• *${I18N.t('slipPaidSoFar')}:* ${money(adv)}`);
        lines.push(`• *${I18N.t('slipRemainingDue')}:* ${money(bal)}`);
      } else if (tx.partyType === 'karigar') {
        const rate = Number(order.karigarRate) || 0;
        const paid = Number(order.karigarAdvance) || 0;
        lines.push('');
        lines.push(`• *${I18N.t('orderKarigarRateLabel')}:* ${money(rate)}`);
        lines.push(`• *${I18N.t('slipPaidSoFar')}:* ${money(paid)}`);
        lines.push(`• *${I18N.t('slipRemainingDue')}:* ${money(Math.max(0, rate - paid))}`);
      } else if (tx.partyType === 'tailor') {
        const rate = Number(order.tailorRate) || 0;
        const paid = Number(order.tailorAdvance) || 0;
        lines.push('');
        lines.push(`• *${I18N.t('orderTailorRateLabel')}:* ${money(rate)}`);
        lines.push(`• *${I18N.t('slipPaidSoFar')}:* ${money(paid)}`);
        lines.push(`• *${I18N.t('slipRemainingDue')}:* ${money(Math.max(0, rate - paid))}`);
      }
    }

    return lines.join('\n');
  }

  function openWhatsAppReceipt(tx, order, phone) {
    const text = buildReceiptText(tx, order);
    const waNum = phone ? App.formatWaPhone(phone) : '';
    const url = waNum
      ? `https://wa.me/${waNum}?text=${encodeURIComponent(text)}`
      : `https://wa.me/?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank', 'noopener');
  }

  function sortTxDesc(a, b) {
    const cmpDate = (b.date || '').localeCompare(a.date || '');
    if (cmpDate !== 0) return cmpDate;
    return (b.createdAt || '').localeCompare(a.createdAt || '');
  }

  function renderOrderHistoryHtml(order, payments) {
    const list = (Array.isArray(payments) ? payments : []).filter(Boolean).sort(sortTxDesc);
    if (!list.length) {
      return `
        <div class="payment-history-block">
          <h5 class="payment-history-title">${esc(I18N.t('paymentHistoryTitle'))}</h5>
          <p class="card-sub" style="margin:0;">${esc(I18N.t('noPaymentsYet'))}</p>
        </div>`;
    }

    const rows = list
      .map((tx) => {
        const meta = partyMeta(tx.partyType);
        const sign = meta.direction === 'in' ? '+' : '−';
        const showWa = tx.partyType === 'customer' || tx.partyType === 'karigar' || tx.partyType === 'tailor';
        return `
          <div class="tx-row ${meta.cssClass}">
            <div class="tx-main">
              <div class="tx-top">
                <span class="tx-party-label">${esc(I18N.t(meta.labelKey))}${tx.partyName ? ` • ${esc(tx.partyName)}` : ''}</span>
                <strong class="tx-amount money-value ${meta.direction === 'in' ? 'is-in' : 'is-out'}">${sign} ${esc(money(tx.amount))}</strong>
              </div>
              <div class="tx-badges">
                <span class="method-pill">${esc(methodLabel(tx.method))}</span>
                ${tx.stageAtPayment ? `<span class="meta-tag">${esc(stageLabel(tx.stageAtPayment))}</span>` : ''}
                <span class="tx-date">${esc(tx.date || '')}</span>
              </div>
              ${tx.note ? `<div class="tx-note">${esc(tx.note)}</div>` : ''}
            </div>
            <div class="tx-actions">
              ${showWa ? `<button type="button" class="tx-icon-btn wa" data-wa-tx="${esc(tx.id)}" title="${esc(I18N.t('receiptBtn'))}">WA</button>` : ''}
              <button type="button" class="tx-icon-btn del" data-del-tx="${esc(tx.id)}" title="${esc(I18N.t('delete'))}">×</button>
            </div>
          </div>`;
      })
      .join('');

    return `
      <div class="payment-history-block">
        <h5 class="payment-history-title">${esc(I18N.t('paymentHistoryTitle'))} (${list.length})</h5>
        <div class="tx-stack">${rows}</div>
      </div>`;
  }

  function mountOrderHistory(container, order, context, onChanged) {
    container.querySelectorAll('[data-wa-tx]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const tx = await DB.get('ledger', btn.dataset.waTx);
        if (!tx) return;
        let phone = '';
        if (tx.partyType === 'customer') phone = context.customer?.phone || '';
        else if (tx.partyType === 'karigar') phone = context.karigar?.phone || '';
        else if (tx.partyType === 'tailor') phone = context.tailor?.phone || '';
        openWhatsAppReceipt(tx, order, phone);
      });
    });

    container.querySelectorAll('[data-del-tx]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        if (!window.confirm(I18N.t('confirmDelete'))) return;
        await DB.delete('ledger', btn.dataset.delTx);
        await recalcOrderFromLedger(order.id);
        App.showToast(I18N.t('deletedOk'));
        await App.refreshAll();
        if (typeof onChanged === 'function') onChanged();
      });
    });
  }

  async function openPaymentModal(opts = {}) {
    const {
      order = null,
      customer = null,
      karigar = null,
      tailor = null,
      defaultPartyType = 'customer',
      useSubModal = false,
      onSaved = null
    } = opts;

    const [orders, customers, artisans, tailors] = order
      ? [[order], customer ? [customer] : [], karigar ? [karigar] : [], tailor ? [tailor] : []]
      : await Promise.all([DB.getAll('orders'), DB.getAll('customers'), DB.getAll('artisans'), DB.getAll('tailors')]);

    const maps = {
      cust: new Map(customers.map((c) => [c.id, c])),
      kar: new Map(artisans.map((k) => [k.id, k])),
      tal: new Map(tailors.map((t) => [t.id, t]))
    };

    const isFixedOrder = Boolean(order && order.id);
    const partyOptions = isFixedOrder
      ? ['customer', 'karigar', 'tailor', 'fabric', 'pipeline']
      : ['customer', 'karigar', 'tailor', 'fabric', 'pipeline', 'expense', 'capital'];

    const today = new Date().toISOString().slice(0, 10);
    let selectedParty = partyOptions.includes(defaultPartyType) ? defaultPartyType : partyOptions[0];
    let selectedMethod = 'cash';

    const orderSelectHtml = isFixedOrder
      ? ''
      : `<div class="form-field" id="pm-order-wrap">
          <label class="form-label" for="pm-order-select">${I18N.t('khataOrderOptional')}</label>
          <select id="pm-order-select" name="orderId" class="form-select">
            <option value="">${I18N.t('khataStandaloneOption')}</option>
            ${orders
              .slice()
              .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''))
              .map((o) => {
                const c = maps.cust.get(o.customerId);
                return `<option value="${esc(o.id)}">${esc(o.orderCode || '')}${c ? ' — ' + esc(c.name) : ''}${o.designName ? ' (' + esc(o.designName) + ')' : ''}</option>`;
              })
              .join('')}
          </select>
        </div>`;

    const html = `
      <form id="khata-pay-form" class="form-stack">
        <div class="payment-pill-row" id="pm-party-pills">
          ${partyOptions
            .map((p) => {
              const meta = partyMeta(p);
              return `<button type="button" class="payment-pill ${meta.cssClass} ${p === selectedParty ? 'active' : ''}" data-pm-party="${p}">${esc(I18N.t(meta.labelKey))}</button>`;
            })
            .join('')}
        </div>

        ${orderSelectHtml}

        <div id="pm-party-summary" class="master-banner hidden"></div>

        <div class="form-grid-2">
          <div class="form-field">
            <label class="form-label" for="pm-amount">${I18N.t('paymentAmountLabel')} *</label>
            <input id="pm-amount" name="amount" type="number" min="1" inputmode="numeric" class="form-input" placeholder="0" required>
          </div>
          <div class="form-field">
            <label class="form-label" for="pm-date">${I18N.t('paymentDateLabel')}</label>
            <input id="pm-date" name="date" type="date" class="form-input" value="${today}">
          </div>
        </div>

        <div class="form-field">
          <label class="form-label">${I18N.t('methodLabel')}</label>
          <div class="payment-pill-row" id="pm-method-pills">
            ${PAYMENT_METHODS.map((m) => `<button type="button" class="payment-pill method ${m === selectedMethod ? 'active' : ''}" data-pm-method="${m}">${esc(methodLabel(m))}</button>`).join('')}
          </div>
        </div>

        <div class="form-field" id="pm-stage-wrap">
          <label class="form-label" for="pm-stage">${I18N.t('paymentStageLabel')}</label>
          <select id="pm-stage" name="stageAtPayment" class="form-select">
            ${STAGES.map((s) => `<option value="${s}" ${(order && order.status === s) ? 'selected' : ''}>${stageLabel(s)}</option>`).join('')}
          </select>
        </div>

        <div class="form-field">
          <label class="form-label" for="pm-note">${I18N.t('fieldNotes')}</label>
          <input id="pm-note" name="note" type="text" class="form-input" placeholder="${esc(I18N.t('paymentNotePlaceholder'))}">
        </div>

        <div class="form-actions">
          <button type="button" class="btn btn-outline" id="pm-cancel">${I18N.t('cancel')}</button>
          <button type="submit" class="btn btn-primary">${I18N.t('save')}</button>
        </div>
      </form>`;

    const opener = useSubModal ? App.openSubModal : App.openModal;
    const closer = useSubModal ? App.closeSubModal : App.closeModal;

    opener(I18N.t('recordPaymentTitle'), html, (body) => {
      const form = body.querySelector('#khata-pay-form');
      const orderWrap = body.querySelector('#pm-order-wrap');
      const orderSel = body.querySelector('#pm-order-select');
      const summaryEl = body.querySelector('#pm-party-summary');
      const stageWrap = body.querySelector('#pm-stage-wrap');
      const stageSel = body.querySelector('#pm-stage');

      if (window.CarnationNotes) {
        window.CarnationNotes.attach(body, body.querySelector('#pm-note'), { head: 'payment', allowManage: !useSubModal });
      }

      const getActiveOrder = () => {
        if (isFixedOrder) return order;
        const oid = orderSel ? orderSel.value : '';
        return oid ? orders.find((x) => x.id === oid) || null : null;
      };

      const refreshContext = () => {
        const isStandalone = selectedParty === 'expense' || selectedParty === 'capital';
        if (orderWrap) orderWrap.classList.toggle('hidden', isStandalone);
        const activeOrd = isStandalone ? null : getActiveOrder();
        if (stageWrap) stageWrap.classList.toggle('hidden', !activeOrd);
        if (activeOrd && stageSel) {
          stageSel.value = activeOrd.status || 'new';
        }

        if (activeOrd && summaryEl) {
          const cfg = ORDER_PARTY_MAP.find((c) => c.partyType === selectedParty);
          if (cfg) {
            const agreed = Number(activeOrd[cfg.rateField]) || 0;
            const paid = Number(activeOrd[cfg.field]) || 0;
            const due = Math.max(0, agreed - paid);
            const pName = getPartyName(activeOrd, selectedParty, maps);
            summaryEl.textContent = `${pName ? pName + ' • ' : ''}${I18N.t('agreedShort')}: ${money(agreed)} • ${I18N.t('paidShort')}: ${money(paid)} • ${I18N.t('dueShort')}: ${money(due)}`;
            summaryEl.classList.remove('hidden');
            return;
          }
        }
        if (summaryEl) {
          summaryEl.classList.add('hidden');
          summaryEl.textContent = '';
        }
      };

      body.querySelectorAll('[data-pm-party]').forEach((btn) => {
        btn.addEventListener('click', () => {
          selectedParty = btn.dataset.pmParty;
          body.querySelectorAll('[data-pm-party]').forEach((b) => b.classList.toggle('active', b === btn));
          refreshContext();
        });
      });

      body.querySelectorAll('[data-pm-method]').forEach((btn) => {
        btn.addEventListener('click', () => {
          selectedMethod = btn.dataset.pmMethod;
          body.querySelectorAll('[data-pm-method]').forEach((b) => b.classList.toggle('active', b === btn));
        });
      });

      if (orderSel) {
        orderSel.addEventListener('change', refreshContext);
      }

      refreshContext();

      body.querySelector('#pm-cancel')?.addEventListener('click', closer);

      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        try {
          const amount = Math.round(Number(form.querySelector('[name="amount"]')?.value) || 0);
          if (amount <= 0) {
            App.showToast(I18N.t('paymentAmountLabel'), true);
            return;
          }
          const meta = partyMeta(selectedParty);
          const isStandalone = selectedParty === 'expense' || selectedParty === 'capital';
          const activeOrd = isStandalone ? null : getActiveOrder();
          const cfg = ORDER_PARTY_MAP.find((c) => c.partyType === selectedParty);

          const tx = {
            id: App.generateId('pay'),
            orderId: activeOrd ? activeOrd.id : '',
            orderCode: activeOrd ? activeOrd.orderCode || '' : '',
            partyType: selectedParty,
            partyId: activeOrd && cfg ? activeOrd[cfg.idField] || '' : '',
            partyName: activeOrd ? getPartyName(activeOrd, selectedParty, maps) : I18N.t(meta.labelKey),
            direction: meta.direction,
            amount,
            method: selectedMethod,
            stageAtPayment: activeOrd && stageSel ? stageSel.value : '',
            date: form.querySelector('[name="date"]')?.value || today,
            note: (form.querySelector('[name="note"]')?.value || '').trim(),
            createdAt: new Date().toISOString()
          };

          await DB.put('ledger', tx);
          if (window.CarnationNotes && tx.note) {
            await window.CarnationNotes.autoLearn('payment', tx.note);
          }
          if (activeOrd) {
            await recalcOrderFromLedger(activeOrd.id);
          }

          closer();
          App.showToast(I18N.t('paymentSavedToast'));
          await App.refreshAll();
          if (typeof onSaved === 'function') onSaved(tx);
        } catch (err) {
          console.error('[Khata Save Error]', err);
          App.showToast(err && err.message ? err.message : 'Save failed', true);
        }
      });
    });
  }

  async function render() {
    const root = document.getElementById('khata-ledger-root');
    if (!root) return;

    await ensureOrderLedgerSynced();

    const [wc, orders, customers, artisans, tailors, ledger] = await Promise.all([
      DB.getMeta('workingCapital', null),
      DB.getAll('orders'),
      DB.getAll('customers'),
      DB.getAll('artisans'),
      DB.getAll('tailors'),
      DB.getAll('ledger')
    ]);

    const summary = computeCashboxSummary(wc, orders, ledger);
    const ordMap = new Map(orders.map((o) => [o.id, o]));
    const custMap = new Map(customers.map((c) => [c.id, c]));
    const karMap = new Map(artisans.map((k) => [k.id, k]));
    const talMap = new Map(tailors.map((t) => [t.id, t]));

    const q = searchQuery.trim().toLowerCase();
    const filtered = ledger
      .filter((tx) => {
        if (!tx) return false;
        if (activeFilter !== 'all' && tx.partyType !== activeFilter) return false;
        if (!q) return true;
        const hay = `${tx.orderCode || ''} ${tx.partyName || ''} ${tx.note || ''} ${tx.method || ''} ${tx.date || ''}`.toLowerCase();
        return hay.includes(q);
      })
      .sort(sortTxDesc);

    const filters = [
      { key: 'all', label: I18N.t('khataFilterAll') },
      { key: 'customer', label: I18N.t('partyCustomer') },
      { key: 'karigar', label: I18N.t('partyKarigar') },
      { key: 'tailor', label: I18N.t('partyTailor') },
      { key: 'fabric', label: I18N.t('partyFabric') },
      { key: 'pipeline', label: I18N.t('partyPipeline') },
      { key: 'expense', label: I18N.t('partyExpense') },
      { key: 'capital', label: I18N.t('partyCapital') }
    ];

    if (!activeMonth) activeMonth = currentMonthKey();
    const ms = computeMonthlySummary(orders, ledger, activeMonth);
    const breakdownParts = [
      `${I18N.t('partyFabric')}: ${money(ms.fabricCost)}`,
      `${I18N.t('partyKarigar')}: ${money(ms.karigarCost)}`,
      `${I18N.t('partyTailor')}: ${money(ms.tailorCost)}`
    ];
    if (ms.pipelineCost > 0) breakdownParts.push(`${I18N.t('partyPipeline')}: ${money(ms.pipelineCost)}`);
    if (ms.extraCost > 0) breakdownParts.push(`${I18N.t('extraCostsRowLabel')}: ${money(ms.extraCost)}`);
    if (ms.generalExpense > 0) breakdownParts.push(`${I18N.t('partyExpense')}: ${money(ms.generalExpense)}`);

    const txHtml = filtered.length
      ? filtered
          .map((tx) => {
            const meta = partyMeta(tx.partyType);
            const sign = meta.direction === 'in' ? '+' : '−';
            const showWa = tx.partyType === 'customer' || tx.partyType === 'karigar' || tx.partyType === 'tailor';
            return `
              <div class="tx-row ${meta.cssClass}" data-tx-order="${esc(tx.orderId || '')}">
                <div class="tx-main">
                  <div class="tx-top">
                    <span class="tx-party-label">
                      ${tx.orderCode ? `<strong>${esc(tx.orderCode)}</strong> • ` : ''}${esc(I18N.t(meta.labelKey))}${tx.partyName && tx.partyName !== I18N.t(meta.labelKey) ? ` — ${esc(tx.partyName)}` : ''}
                    </span>
                    <strong class="tx-amount money-value ${meta.direction === 'in' ? 'is-in' : 'is-out'}">${sign} ${esc(money(tx.amount))}</strong>
                  </div>
                  <div class="tx-badges">
                    <span class="method-pill">${esc(methodLabel(tx.method))}</span>
                    ${tx.stageAtPayment ? `<span class="meta-tag">${esc(stageLabel(tx.stageAtPayment))}</span>` : ''}
                    <span class="tx-date">${esc(tx.date || '')}</span>
                  </div>
                  ${tx.note ? `<div class="tx-note">${esc(tx.note)}</div>` : ''}
                </div>
                <div class="tx-actions">
                  ${showWa ? `<button type="button" class="tx-icon-btn wa" data-khata-wa="${esc(tx.id)}" title="${esc(I18N.t('receiptBtn'))}">WA</button>` : ''}
                  <button type="button" class="tx-icon-btn del" data-khata-del="${esc(tx.id)}" title="${esc(I18N.t('delete'))}">×</button>
                </div>
              </div>`;
          })
          .join('')
      : `<div class="card empty-state"><p style="margin:0;">${esc(I18N.t('khataEmpty'))}</p></div>`;

    root.innerHTML = `
      <div class="card cashbox-hero-card">
        <div class="cashbox-hero-top">
          <div>
            <span class="cashbox-label">${esc(I18N.t('khataLiveCash'))}</span>
            <div class="cashbox-value money-value">${esc(money(summary.liveCash))}</div>
          </div>
          <button type="button" class="btn btn-primary btn-sm" id="khata-record-btn">+ ${esc(I18N.t('recordPaymentBtn'))}</button>
        </div>
        <div class="cashbox-mini-stats">
          <div class="cashbox-mini" id="khata-jump-wc" role="button" tabindex="0">
            <span>${esc(I18N.t('khataOpeningCap'))}</span>
            <strong class="money-value">${esc(money(summary.openingCash))}</strong>
          </div>
          <div class="cashbox-mini is-in">
            <span>${esc(I18N.t('khataTotalIn'))}</span>
            <strong class="money-value">+ ${esc(money(summary.totalIn))}</strong>
          </div>
          <div class="cashbox-mini is-out">
            <span>${esc(I18N.t('khataTotalOut'))}</span>
            <strong class="money-value">− ${esc(money(summary.totalOut))}</strong>
          </div>
        </div>
      </div>

      <div class="khata-kpi-grid">
        <div class="khata-kpi-card party-customer">
          <span>${esc(I18N.t('khataCustomerRec'))}</span>
          <strong class="money-value">${esc(money(summary.customerReceivable))}</strong>
        </div>
        <div class="khata-kpi-card party-karigar">
          <span>${esc(I18N.t('khataKarigarPay'))}</span>
          <strong class="money-value">${esc(money(summary.karigarPayable))}</strong>
        </div>
        <div class="khata-kpi-card party-tailor">
          <span>${esc(I18N.t('khataTailorPay'))}</span>
          <strong class="money-value">${esc(money(summary.tailorPayable))}</strong>
        </div>
        <div class="khata-kpi-card party-fabric">
          <span>${esc(I18N.t('khataFabricPay'))}</span>
          <strong class="money-value">${esc(money(summary.fabricPayable))}</strong>
        </div>
      </div>

      <details class="collapsible-section monthly-summary-card" id="khata-monthly-details" ${monthlyOpen ? 'open' : ''}>
        <summary>
          <span>${esc(I18N.t('monthlySummaryTitle'))} (${esc(activeMonth)})</span>
          <span class="summary-right-group">
            <span class="badge ${ms.estNetProfit >= 0 ? 'badge-success' : 'alert-badge-overdue'} money-value">${esc(money(ms.estNetProfit))}</span>
            <span>▾</span>
          </span>
        </summary>
        <div class="collapsible-content">
          <div class="monthly-nav-row">
            <button type="button" class="btn btn-outline btn-sm" id="khata-month-prev">‹</button>
            <strong class="monthly-label">${esc(activeMonth)}</strong>
            <button type="button" class="btn btn-outline btn-sm" id="khata-month-next">›</button>
          </div>
          <div class="monthly-kpi-grid">
            <div class="monthly-kpi-tile">
              <span>${esc(I18N.t('monthlyBookedLabel'))} / ${esc(I18N.t('monthlyDeliveredLabel'))}</span>
              <strong>${ms.ordersBooked} / ${ms.ordersDelivered}${ms.cancelledCount > 0 ? ` <small class="cancelled-note">(${esc(I18N.t('monthlyCancelledLabel'))}: ${ms.cancelledCount})</small>` : ''}</strong>
            </div>
            <div class="monthly-kpi-tile">
              <span>${esc(I18N.t('monthlySalesLabel'))}</span>
              <strong class="money-value">${esc(money(ms.totalSales))}</strong>
            </div>
            <div class="monthly-kpi-tile">
              <span>${esc(I18N.t('monthlyCostsLabel'))}</span>
              <strong class="money-value">${esc(money(ms.totalOrderCosts))}</strong>
            </div>
            <div class="monthly-kpi-tile ${ms.estNetProfit >= 0 ? 'is-profit' : 'is-loss'}">
              <span>${esc(I18N.t('monthlyNetProfitLabel'))}</span>
              <strong class="money-value">${esc(money(ms.estNetProfit))}</strong>
            </div>
          </div>
          <div class="monthly-breakdown-line">${esc(breakdownParts.join(' • '))}</div>
          <div class="cashbox-mini-stats" style="margin-top:4px;">
            <div class="cashbox-mini is-in">
              <span>${esc(I18N.t('monthlyCashInLabel'))}</span>
              <strong class="money-value">+ ${esc(money(ms.cashCollected))}</strong>
            </div>
            <div class="cashbox-mini is-out">
              <span>${esc(I18N.t('monthlyCashOutLabel'))}</span>
              <strong class="money-value">− ${esc(money(ms.cashSpent))}</strong>
            </div>
          </div>
        </div>
      </details>

      <div class="toolbar-row" style="margin-bottom: 10px;">
        <div class="search-wrap">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="11" cy="11" r="8"></circle><path d="m21 21-4.3-4.3"></path>
          </svg>
          <input type="search" id="khata-search-input" class="search-input" value="${esc(searchQuery)}" placeholder="${esc(I18N.t('khataSearchPlaceholder'))}">
        </div>
      </div>

      <div class="stage-filter-strip" id="khata-filter-strip" style="margin-bottom: 12px;">
        ${filters.map((f) => `<button type="button" class="stage-chip ${activeFilter === f.key ? 'active' : ''}" data-khata-filter="${f.key}">${esc(f.label)}</button>`).join('')}
      </div>

      <div class="tx-stack" id="khata-tx-list">${txHtml}</div>`;

    root.querySelector('#khata-record-btn')?.addEventListener('click', () => openPaymentModal());
    root.querySelector('#khata-jump-wc')?.addEventListener('click', () => App.setTab('settings'));

    const monthlyDetails = root.querySelector('#khata-monthly-details');
    if (monthlyDetails) {
      monthlyDetails.addEventListener('toggle', () => {
        monthlyOpen = monthlyDetails.open;
      });
    }
    root.querySelector('#khata-month-prev')?.addEventListener('click', (e) => {
      e.preventDefault();
      monthlyOpen = true;
      activeMonth = shiftMonthKey(activeMonth, -1);
      render();
    });
    root.querySelector('#khata-month-next')?.addEventListener('click', (e) => {
      e.preventDefault();
      monthlyOpen = true;
      activeMonth = shiftMonthKey(activeMonth, 1);
      render();
    });

    const searchInp = root.querySelector('#khata-search-input');
    if (searchInp) {
      searchInp.addEventListener('input', () => {
        searchQuery = searchInp.value;
        render().then(() => {
          const next = document.getElementById('khata-search-input');
          if (next) {
            next.focus();
            next.setSelectionRange(next.value.length, next.value.length);
          }
        });
      });
    }

    root.querySelectorAll('[data-khata-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeFilter = btn.dataset.khataFilter;
        render();
      });
    });

    root.querySelectorAll('[data-khata-wa]').forEach((btn) => {
      btn.addEventListener('click', async (e) => {
        e.stopPropagation();
        const tx = await DB.get('ledger', btn.dataset.khataWa);
        if (!tx) return;
        const ord = tx.orderId ? ordMap.get(tx.orderId) : null;
        let phone = '';
        if (tx.partyType === 'customer' && ord) phone = custMap.get(ord.customerId)?.phone || '';
        else if (tx.partyType === 'karigar' && ord) phone = karMap.get(ord.karigarId)?.phone || '';
        else if (tx.partyType === 'tailor' && ord) phone = talMap.get(ord.tailorId)?.phone || '';
        openWhatsAppReceipt(tx, ord, phone);
      });
    });

    root.querySelectorAll('[data-khata-del]').forEach((btn) => {
      btn.addEventListener('click', async (e) => {
        e.stopPropagation();
        if (!window.confirm(I18N.t('confirmDelete'))) return;
        const tx = await DB.get('ledger', btn.dataset.khataDel);
        await DB.delete('ledger', btn.dataset.khataDel);
        if (tx && tx.orderId) {
          await recalcOrderFromLedger(tx.orderId);
        }
        App.showToast(I18N.t('deletedOk'));
        await App.refreshAll();
      });
    });

    root.querySelectorAll('[data-tx-order]').forEach((row) => {
      const oid = row.dataset.txOrder;
      if (!oid) return;
      row.style.cursor = 'pointer';
      row.addEventListener('click', () => {
        if (window.CarnationOrders) {
          window.CarnationOrders.openOrderDetail(oid);
        }
      });
    });
  }

  window.CarnationKhata = {
    PAYMENT_METHODS,
    methodLabel,
    stageLabel,
    partyMeta,
    getOrderPipelineCost,
    getOrderExtraCost,
    logPipelineCostToKhata,
    computeCashboxSummary,
    computeMonthlySummary,
    ensureOrderLedgerSynced,
    recalcOrderFromLedger,
    syncOrderEditToLedger,
    deleteOrderLedgerEntries,
    buildReceiptText,
    openWhatsAppReceipt,
    renderOrderHistoryHtml,
    mountOrderHistory,
    openPaymentModal,
    render
  };
})();
