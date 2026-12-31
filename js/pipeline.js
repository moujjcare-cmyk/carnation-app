/**
 * Carnation By Hina — Piece-by-Piece Order Pipeline & Artisan Handover Tracker (v1.7.0)
 * Tracks parallel movement of individual garment pieces across outsourced workers
 * (Dyeing, Rafoogar, Tracing/Chhapai, Adda/Karigar, Tailor, Pico, Dry Clean, etc.)
 * with Sent / Expected / Received dates, optional costs, 1-tap Mark Received, and Dashboard Live View.
 */
(function () {
  'use strict';

  const getDB = () => window.CarnationDB;
  const getI18N = () => window.CarnationI18n;
  const getApp = () => window.CarnationApp;

  const t = (key, fallback = '') => {
    const i18n = getI18N();
    if (i18n && typeof i18n.t === 'function') {
      const val = i18n.t(key);
      if (val && val !== key) return val;
    }
    return fallback || key;
  };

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

  const fmtMoney = (n) => {
    const app = getApp();
    if (app && typeof app.formatMoney === 'function') return app.formatMoney(n);
    return `Rs ${Number(n) || 0}`;
  };

  const toast = (msg, isError = false) => {
    const app = getApp();
    if (app && typeof app.showToast === 'function') app.showToast(msg, isError);
  };

  const DAY_MS = 86400000;

  /* ---------- Pure Testable Helpers ---------- */

  function todayIso() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function getItems(order) {
    if (!order || !Array.isArray(order.pipeline)) return [];
    return order.pipeline.filter((it) => it && typeof it === 'object');
  }

  function isOut(item) {
    return Boolean(item && !String(item.receivedDate || '').trim());
  }

  function isOverdueItem(item, today = todayIso()) {
    if (!isOut(item) || !item.expectedDate) return false;
    return String(item.expectedDate).trim() < String(today).trim();
  }

  function diffDaysFromToday(dateStr, today = todayIso()) {
    if (!dateStr) return null;
    const targetMs = new Date(`${dateStr}T00:00:00`).getTime();
    const todayMs = new Date(`${today}T00:00:00`).getTime();
    if (Number.isNaN(targetMs) || Number.isNaN(todayMs)) return null;
    return Math.round((targetMs - todayMs) / DAY_MS);
  }

  function summarizeOrder(order, today = todayIso()) {
    const items = getItems(order);
    let outCount = 0;
    let receivedCount = 0;
    let overdueCount = 0;
    let extraCost = 0;
    const outItems = [];

    items.forEach((it) => {
      const c = Number(it.cost) || 0;
      if (c > 0) extraCost += c;
      if (isOut(it)) {
        outCount += 1;
        outItems.push(it);
        if (isOverdueItem(it, today)) overdueCount += 1;
      } else {
        receivedCount += 1;
      }
    });

    return {
      total: items.length,
      outCount,
      receivedCount,
      overdueCount,
      extraCost,
      outItems
    };
  }

  function collectOutAcrossOrders(orders, custMap = new Map(), today = todayIso()) {
    const rows = [];
    (Array.isArray(orders) ? orders : []).forEach((order) => {
      if (!order) return;
      const items = getItems(order);
      items.forEach((it) => {
        if (!isOut(it)) return;
        const diffDays = diffDaysFromToday(it.expectedDate, today);
        rows.push({
          orderId: order.id,
          orderCode: order.orderCode || '—',
          customerName: custMap.get(order.customerId)?.name || order.designName || order.garmentType || '—',
          item: it,
          diffDays,
          isOverdue: diffDays !== null && diffDays < 0,
          isDueToday: diffDays === 0
        });
      });
    });

    rows.sort((a, b) => {
      // Overdue & items with expected dates first
      const aHasExp = a.diffDays !== null;
      const bHasExp = b.diffDays !== null;
      if (aHasExp && bHasExp && a.diffDays !== b.diffDays) return a.diffDays - b.diffDays;
      if (aHasExp !== bHasExp) return aHasExp ? -1 : 1;
      return String(a.item.sentDate || '').localeCompare(String(b.item.sentDate || ''));
    });

    return rows;
  }

  /* ---------- Worker Option Builder ---------- */

  function formatWorker(person, fallbackRole = '') {
    if (!person) return '';
    if (window.CarnationPeople && typeof window.CarnationPeople.formatWorkerLabel === 'function') {
      return window.CarnationPeople.formatWorkerLabel(person, fallbackRole);
    }
    const role = person.specialty || fallbackRole;
    return `${person.name || ''}${role ? ` (${role})` : ''}`;
  }

  function buildWorkerOptionsHtml(artisans, tailors, selectedValue) {
    const karList = Array.isArray(artisans) ? artisans : [];
    const talList = Array.isArray(tailors) ? tailors : [];
    const parts = [`<option value="">${esc(t('pipelineSelectWorker', 'Select Worker'))}</option>`];

    if (karList.length) {
      parts.push(`<optgroup label="${esc(t('pipelineGroupKarigars', 'Karigars / Dyers / Rafoogars'))}">`);
      karList.forEach((k) => {
        const val = `karigar:${k.id}`;
        const label = formatWorker(k, t('stageKarigar', 'Karigar'));
        parts.push(`<option value="${esc(val)}" ${selectedValue === val ? 'selected' : ''}>${esc(label)}</option>`);
      });
      parts.push('</optgroup>');
    }

    if (talList.length) {
      parts.push(`<optgroup label="${esc(t('pipelineGroupTailors', 'Tailors'))}">`);
      talList.forEach((tl) => {
        const val = `tailor:${tl.id}`;
        const baseRole = t('stageTailor', 'Tailor');
        const label = `${tl.name}${tl.specialty ? ` (${baseRole} — ${tl.specialty})` : ` (${baseRole})`}`;
        parts.push(`<option value="${esc(val)}" ${selectedValue === val ? 'selected' : ''}>${esc(label)}</option>`);
      });
      parts.push('</optgroup>');
    }

    parts.push(`<option value="custom" ${selectedValue === 'custom' ? 'selected' : ''}>${esc(t('pipelineCustomWorkerOption', 'Other / Type Name'))}</option>`);
    return parts.join('');
  }

  function findWorkerPhone(item, artisans, tailors) {
    if (!item || !item.workerId) return '';
    const app = getApp();
    const list = item.workerType === 'tailor' ? (tailors || []) : (artisans || []);
    const found = list.find((w) => w && w.id === item.workerId);
    if (!found || !found.phone) return '';
    return app && typeof app.formatWaPhone === 'function' ? app.formatWaPhone(found.phone) : '';
  }

  /* ---------- Order Detail Pipeline Section ---------- */

  function renderSectionHtml(order, artisans = [], tailors = []) {
    const today = todayIso();
    const items = getItems(order).slice().sort((a, b) => {
      const aOut = isOut(a) ? 0 : 1;
      const bOut = isOut(b) ? 0 : 1;
      if (aOut !== bOut) return aOut - bOut;
      return String(b.sentDate || b.createdAt || '').localeCompare(String(a.sentDate || a.createdAt || ''));
    });
    const summary = summarizeOrder(order, today);

    let badgeHtml = `<span class="badge">${summary.total}</span>`;
    if (summary.outCount > 0) {
      const cls = summary.overdueCount > 0 ? 'alert-badge-overdue' : 'badge-gold';
      badgeHtml = `<span class="badge ${cls}">${esc(t('pipelineOutBadge', 'Out'))}: ${summary.outCount}</span>`;
    } else if (summary.total > 0) {
      badgeHtml = `<span class="badge badge-success">${esc(t('pipelineAllReceived', 'All Received ✓'))}</span>`;
    }

    const cardsHtml = items.length
      ? `<div class="pipeline-list">
          ${items
            .map((it) => {
              const out = isOut(it);
              const overdue = isOverdueItem(it, today);
              const stateCls = !out ? 'is-received' : overdue ? 'is-overdue' : 'is-out';
              const statusBadge = !out
                ? `<span class="badge badge-success">${esc(t('pipelineStatusReceived', 'Received ✓'))}</span>`
                : overdue
                  ? `<span class="badge alert-badge-overdue">${esc(t('overdueBadge', 'Overdue'))}</span>`
                  : `<span class="badge badge-gold">${esc(t('pipelineStatusOut', 'Out'))}</span>`;
              const waNum = findWorkerPhone(it, artisans, tailors);
              const workerDisplay = `${esc(it.workerName || '—')}${it.workerRole ? ` <span class="pipeline-role-tag">(${esc(it.workerRole)})</span>` : ''}${waNum ? ` <a href="https://wa.me/${waNum}" target="_blank" rel="noopener" class="vendor-wa-inline">WA</a>` : ''}`;

              return `
                <div class="pipeline-card ${stateCls}">
                  <div class="pipeline-card-head">
                    <div class="pipeline-tags">
                      <span class="meta-tag gold">${esc(it.piece || '—')}</span>
                      <span class="meta-tag">${esc(it.process || '—')}</span>
                    </div>
                    ${statusBadge}
                  </div>
                  <div class="pipeline-worker-line">${workerDisplay}</div>
                  <div class="pipeline-card-dates">
                    <span>${esc(t('pipelineSentDateLabel', 'Sent'))}: <strong>${esc(it.sentDate || '—')}</strong></span>
                    ${it.expectedDate ? `<span>${esc(t('pipelineExpectedDateLabel', 'Expected'))}: <strong>${esc(it.expectedDate)}</strong></span>` : ''}
                    ${!out ? `<span class="pipeline-recv-date">${esc(t('pipelineReceivedDateLabel', 'Received'))}: <strong>${esc(it.receivedDate)} ✓</strong></span>` : ''}
                  </div>
                  ${
                    Number(it.cost) > 0
                      ? `<div class="pipeline-cost-line">
                          <span>${esc(t('pipelineCostLabel', 'Cost'))}: <strong class="money-value">${fmtMoney(it.cost)}</strong></span>
                          ${
                            it.khataTxId
                              ? `<span class="badge badge-success">✓ ${esc(t('pipelineInKhataBadge', 'In Khata'))}</span>`
                              : `<button type="button" class="btn btn-gold btn-sm pipeline-khata-btn" data-pipe-khata="${esc(it.id)}">${esc(t('pipelineLogKhataBtn', 'Log in Khata'))}</button>`
                          }
                        </div>`
                      : ''
                  }
                  ${it.notes ? `<div class="pipeline-note-line">${esc(it.notes)}</div>` : ''}
                  <div class="pipeline-card-actions">
                    ${
                      out
                        ? `<button type="button" class="btn btn-primary btn-sm" data-pipe-receive="${esc(it.id)}">✓ ${esc(t('pipelineMarkReceived', 'Mark Received'))}</button>`
                        : `<button type="button" class="btn btn-outline btn-sm" data-pipe-reopen="${esc(it.id)}">${esc(t('pipelineReopen', 'Reopen'))}</button>`
                    }
                    <button type="button" class="btn btn-outline btn-sm" data-pipe-edit="${esc(it.id)}">${esc(t('edit', 'Edit'))}</button>
                    <button type="button" class="btn btn-danger btn-sm" data-pipe-del="${esc(it.id)}">${esc(t('delete', 'Delete'))}</button>
                  </div>
                </div>`;
            })
            .join('')}
        </div>`
      : `<p class="card-sub" style="text-align:center; padding:8px 0; margin:0;">${esc(t('pipelineEmpty', 'No pieces sent out yet.'))}</p>`;

    return `
      <div class="detail-section" id="pipeline-section">
        <div class="card-header-row" style="margin-bottom:8px; gap:8px;">
          <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
            <h4 class="detail-section-title" style="margin:0;">${esc(t('pipelineTitle', 'Piece Handover Pipeline'))}</h4>
            ${badgeHtml}
          </div>
          <button type="button" id="pipeline-add-btn" class="btn btn-gold btn-sm">${esc(t('pipelineAddBtn', '+ Send Piece'))}</button>
        </div>
        ${
          summary.extraCost > 0
            ? `<div class="pipeline-extra-summary">${esc(t('pipelineExtraCostLabel', 'Pipeline Extra Cost'))}: <strong class="money-value">${fmtMoney(summary.extraCost)}</strong></div>`
            : ''
        }
        ${cardsHtml}
      </div>`;
  }

  function normText(s) {
    return String(s || '').trim().toLowerCase().replace(/\s+/g, ' ');
  }

  function inferCraftForProcess(processName) {
    const p = normText(processName);
    if (!p) return '';
    if (p.includes('dye') || p.includes('رنگ') || p.includes('ڈائنگ')) return 'Dyeing';
    if (p.includes('rafoo') || p.includes('رفو')) return 'Rafoogar';
    if (p.includes('trac') || p.includes('chhapai') || p.includes('khaka') || p.includes('چھپائی')) return 'Tracing / Chhapai';
    if (p.includes('pico') || p.includes('turpai') || p.includes('پیکو')) return 'Pico / Finishing';
    if (p.includes('lace') || p.includes('tassel')) return 'Lace / Tassels / Finishing';
    if (p.includes('dry') || p.includes('press') || p.includes('steam') || p.includes('ڈرائی')) return 'Dry Clean / Steam Press';
    if (p.includes('machine')) return 'Machine Embroidery';
    if (p.includes('paint')) return 'Hand Paint';
    if (p.includes('block')) return 'Block Print';
    return '';
  }

  function matchWorkersForProcess(processName, artisans = [], tailors = []) {
    const p = normText(processName);
    if (!p) return [];
    const karList = Array.isArray(artisans) ? artisans : [];
    const talList = Array.isArray(tailors) ? tailors : [];

    if (p.includes('tailor') || p.includes('stitch') || p.includes('cut') || p.includes('trial') || p.includes('alter')) {
      return talList.map((tl) => ({
        key: `tailor:${tl.id}`,
        name: tl.name || '',
        role: tl.specialty || t('stageTailor', 'Tailor'),
        notes: tl.notes || ''
      }));
    }

    const matchKar = (fn) =>
      karList
        .filter((k) => k && fn(normText(k.specialty)))
        .map((k) => ({
          key: `karigar:${k.id}`,
          name: k.name || '',
          role: k.specialty || t('stageKarigar', 'Karigar'),
          notes: k.notes || ''
        }));

    if (p.includes('dye') || p.includes('رنگ') || p.includes('ڈائنگ')) {
      return matchKar((s) => s.includes('dye') || s.includes('رنگ') || s.includes('ڈائنگ'));
    }
    if (p.includes('rafoo') || p.includes('رفو')) {
      return matchKar((s) => s.includes('rafoo') || s.includes('رفو'));
    }
    if (p.includes('trac') || p.includes('chhapai') || p.includes('khaka') || p.includes('چھپائی')) {
      return matchKar((s) => s.includes('trac') || s.includes('chhapai') || s.includes('khaka') || s.includes('چھپائی'));
    }
    if (p.includes('pico') || p.includes('turpai') || p.includes('lace') || p.includes('tassel') || p.includes('پیکو')) {
      return matchKar((s) => s.includes('pico') || s.includes('turpai') || s.includes('lace') || s.includes('tassel') || s.includes('finish') || s.includes('پیکو'));
    }
    if (p.includes('dry') || p.includes('press') || p.includes('steam') || p.includes('ڈرائی')) {
      return matchKar((s) => s.includes('dry') || s.includes('press') || s.includes('steam') || s.includes('ڈرائی'));
    }
    if (p.includes('machine')) {
      return matchKar((s) => s.includes('machine'));
    }
    if (p.includes('paint') || p.includes('block')) {
      return matchKar((s) => s.includes('paint') || s.includes('block'));
    }
    if (p.includes('adda') || p.includes('embroid') || p.includes('gota') || p.includes('tilla') || p.includes('zardozi')) {
      const specialistExcluded = ['dye', 'رنگ', 'ڈائنگ', 'rafoo', 'رفو', 'trac', 'chhapai', 'khaka', 'چھپائی', 'dry', 'press', 'steam', 'ڈرائی', 'pico', 'پیکو', 'machine'];
      return matchKar((s) => Boolean(s) && !specialistExcluded.some((ex) => s.includes(ex)));
    }
    return [];
  }

  function buildReminderHtml(person, fallbackRole = '') {
    if (window.CarnationPeople && typeof window.CarnationPeople.renderWorkerReminderHtml === 'function') {
      return window.CarnationPeople.renderWorkerReminderHtml(person, fallbackRole);
    }
    if (!person) return '';
    const role = person.specialty || fallbackRole;
    const notes = String(person.notes || '').trim();
    if (!role && !notes) return '';
    return `
      <div class="worker-reminder-top">
        <span class="worker-reminder-label">✨ ${esc(t('workerReminderLabel', 'Worker Specialty & Notes'))}</span>
        ${role ? `<span class="meta-tag gold">${esc(role)}</span>` : ''}
      </div>
      ${
        notes
          ? `<div class="worker-reminder-notes">${esc(notes)}</div>`
          : `<div class="worker-reminder-notes is-empty">${esc(t('workerNoNotesHint', 'No saved notes yet — add qualities in People tab'))}</div>`
      }`;
  }

  /* ---------- Add / Edit Sub-Modal ---------- */

  function openEntryModal(order, existingItem = null, ctx = {}) {
    const App = getApp();
    const DB = getDB();
    if (!App || !DB) return;

    const isEdit = Boolean(existingItem && existingItem.id);
    const it = existingItem || {};
    let artisans = Array.isArray(ctx.artisans) ? [...ctx.artisans] : [];
    const tailors = Array.isArray(ctx.tailors) ? [...ctx.tailors] : [];

    let initialWorkerKey = '';
    if (isEdit) {
      if (it.workerType === 'karigar' && it.workerId) initialWorkerKey = `karigar:${it.workerId}`;
      else if (it.workerType === 'tailor' && it.workerId) initialWorkerKey = `tailor:${it.workerId}`;
      else if (it.workerName) initialWorkerKey = 'custom';
    }

    const html = `
      <form id="pipeline-form" class="form-stack">
        <div class="form-grid-2">
          <div class="form-field">
            <label class="form-label" for="pipe-piece">${esc(t('pipelinePieceLabel', 'Piece'))} *</label>
            ${
              window.CarnationMaster
                ? window.CarnationMaster.renderCombo({
                    id: 'pipe-piece',
                    name: 'piece',
                    listKey: 'garmentPieces',
                    value: it.piece || 'Full Suit',
                    placeholder: t('selectPiece', 'Select Piece')
                  })
                : `<input id="pipe-piece" name="piece" type="text" class="form-input" required value="${esc(it.piece || 'Full Suit')}">`
            }
          </div>
          <div class="form-field">
            <label class="form-label" for="pipe-process">${esc(t('pipelineProcessLabel', 'Process / Work'))} *</label>
            ${
              window.CarnationMaster
                ? window.CarnationMaster.renderCombo({
                    id: 'pipe-process',
                    name: 'process',
                    listKey: 'workProcesses',
                    value: it.process || 'Dyeing',
                    placeholder: t('selectProcess', 'Select Process')
                  })
                : `<input id="pipe-process" name="process" type="text" class="form-input" required value="${esc(it.process || 'Dyeing')}">`
            }
          </div>
        </div>

        <div class="form-field">
          <label class="form-label" for="pipe-worker">${esc(t('pipelineWorkerLabel', 'Sent To (Worker / Shop)'))} *</label>
          <div class="inline-select-row">
            <select id="pipe-worker" name="workerKey" class="form-select">
              ${buildWorkerOptionsHtml(artisans, tailors, initialWorkerKey)}
            </select>
            <button type="button" id="pipe-quick-worker-toggle" class="btn btn-outline" style="padding-inline:12px;" title="${esc(t('pipelineQuickWorkerTitle', 'Quick Add Karigar / Dyer / Rafoogar'))}">+</button>
          </div>
          <div id="pipe-suggested-workers" class="worker-chip-strip hidden"></div>
          <div id="pipe-worker-reminder" class="worker-reminder-box hidden"></div>
        </div>

        <div id="pipe-quick-worker-box" class="pipeline-quick-worker hidden">
          <div class="form-label" style="color:var(--gold);">${esc(t('pipelineQuickWorkerTitle', 'Quick Add Karigar / Dyer / Rafoogar'))}</div>
          <div class="form-grid-2">
            <div class="form-field">
              <label class="form-label" for="pqw-name">${esc(t('fieldName', 'Name'))} *</label>
              <input id="pqw-name" type="text" class="form-input" autocomplete="off">
            </div>
            <div class="form-field">
              <label class="form-label" for="pqw-phone">${esc(t('fieldPhone', 'Phone'))}</label>
              <input id="pqw-phone" type="tel" class="form-input" placeholder="03XX-XXXXXXX" autocomplete="off">
            </div>
          </div>
          <div class="form-field">
            <label class="form-label" for="pqw-role">${esc(t('fieldSpecialty', 'Role / Specialty'))}</label>
            ${
              window.CarnationMaster
                ? window.CarnationMaster.renderCombo({
                    id: 'pqw-role',
                    name: 'pqwRole',
                    listKey: 'crafts',
                    value: '',
                    placeholder: t('selectCraft', 'Dyeing, Rafoogar, Adda...')
                  })
                : `<input id="pqw-role" name="pqwRole" type="text" class="form-input" placeholder="Dyeing, Rafoogar...">`
            }
          </div>
          <button type="button" id="pipe-quick-worker-save" class="btn btn-gold btn-sm">${esc(t('pipelineQuickWorkerBtn', 'Save Worker'))}</button>
        </div>

        <div id="pipe-custom-worker-wrap" class="form-field ${initialWorkerKey === 'custom' ? '' : 'hidden'}">
          <label class="form-label" for="pipe-custom-worker">${esc(t('pipelineCustomWorkerLabel', 'Worker / Shop Name'))} *</label>
          <input id="pipe-custom-worker" name="customWorkerName" type="text" class="form-input" value="${esc(initialWorkerKey === 'custom' ? (it.workerName || '') : '')}" autocomplete="off">
        </div>

        <div class="form-grid-2">
          <div class="form-field">
            <label class="form-label" for="pipe-sent-date">${esc(t('pipelineSentDateLabel', 'Sent Date'))}</label>
            <input id="pipe-sent-date" name="sentDate" type="date" class="form-input" value="${esc(it.sentDate || todayIso())}">
          </div>
          <div class="form-field">
            <label class="form-label" for="pipe-expected-date">${esc(t('pipelineExpectedDateLabel', 'Expected Return'))}</label>
            <input id="pipe-expected-date" name="expectedDate" type="date" class="form-input" value="${esc(it.expectedDate || '')}">
          </div>
        </div>

        <div class="form-grid-2">
          <div class="form-field">
            <label class="form-label" for="pipe-received-date">${esc(t('pipelineReceivedDateLabel', 'Received Date'))}</label>
            <input id="pipe-received-date" name="receivedDate" type="date" class="form-input" value="${esc(it.receivedDate || '')}">
          </div>
          <div class="form-field">
            <label class="form-label" for="pipe-cost">${esc(t('pipelineCostLabel', 'Cost (Rs)'))}</label>
            <input id="pipe-cost" name="cost" type="number" min="0" inputmode="numeric" class="form-input" placeholder="0" value="${Number(it.cost) > 0 ? it.cost : ''}">
          </div>
        </div>

        <label class="checkbox-row" style="font-size:12.5px;">
          <input type="checkbox" name="logToKhata" ${it.khataTxId ? 'checked' : ''}>
          <span>${esc(t('pipelineAutoLogKhataLabel', 'Also record this cost in Khata (Cashbox)'))}</span>
        </label>

        <div class="form-field">
          <label class="form-label" for="pipe-notes">${esc(t('fieldNotes', 'Notes'))}</label>
          <textarea id="pipe-notes" name="notes" class="form-textarea">${esc(it.notes || '')}</textarea>
        </div>

        <div class="form-actions">
          <button type="button" class="btn btn-outline" id="pipe-cancel">${esc(t('cancel', 'Cancel'))}</button>
          <button type="submit" class="btn btn-primary">${esc(t('save', 'Save'))}</button>
        </div>
      </form>`;

    const title = t(isEdit ? 'pipelineEditTitle' : 'pipelineAddTitle', isEdit ? 'Edit Piece Handover' : 'Send Piece Out');
    App.openSubModal(title, html, (body) => {
      if (window.CarnationMaster) window.CarnationMaster.bindCombos(body);
      const processEl = body.querySelector('#pipe-process');
      if (window.CarnationNotes) {
        window.CarnationNotes.attach(body, body.querySelector('#pipe-notes'), {
          head: 'order',
          allowManage: true,
          contextEl: processEl
        });
      }

      const form = body.querySelector('#pipeline-form');
      const workerSel = body.querySelector('#pipe-worker');
      const customWrap = body.querySelector('#pipe-custom-worker-wrap');
      const quickBox = body.querySelector('#pipe-quick-worker-box');
      const suggestedWrap = body.querySelector('#pipe-suggested-workers');
      const reminderBox = body.querySelector('#pipe-worker-reminder');

      const updateReminder = () => {
        if (!reminderBox) return;
        const val = workerSel.value || '';
        let person = null;
        let fallbackRole = '';
        if (val.startsWith('karigar:')) {
          const id = val.slice('karigar:'.length);
          person = artisans.find((x) => x && x.id === id) || null;
          fallbackRole = t('stageKarigar', 'Karigar');
        } else if (val.startsWith('tailor:')) {
          const id = val.slice('tailor:'.length);
          person = tailors.find((x) => x && x.id === id) || null;
          fallbackRole = t('stageTailor', 'Tailor');
        }
        const remHtml = person ? buildReminderHtml(person, fallbackRole) : '';
        if (remHtml) {
          reminderBox.innerHTML = remHtml;
          reminderBox.classList.remove('hidden');
        } else {
          reminderBox.innerHTML = '';
          reminderBox.classList.add('hidden');
        }
      };

      const updateSuggestedChips = () => {
        if (!suggestedWrap) return;
        const procVal = processEl ? processEl.value : '';
        const matches = matchWorkersForProcess(procVal, artisans, tailors);
        if (!matches.length) {
          suggestedWrap.innerHTML = '';
          suggestedWrap.classList.add('hidden');
          return;
        }
        const curVal = workerSel.value || '';
        suggestedWrap.innerHTML = `
          <span class="worker-chip-label">✨ ${esc(t('pipeSuggestedWorkersLabel', 'Matching specialists'))}:</span>
          <div class="match-chip-row">
            ${matches
              .map(
                (m) =>
                  `<button type="button" class="worker-quick-chip ${curVal === m.key ? 'active' : ''}" data-pick-worker="${esc(m.key)}">${esc(m.name)}${m.role ? ` (${esc(m.role)})` : ''}</button>`
              )
              .join('')}
          </div>`;
        suggestedWrap.classList.remove('hidden');
        suggestedWrap.querySelectorAll('[data-pick-worker]').forEach((btn) => {
          btn.addEventListener('click', () => {
            workerSel.value = btn.dataset.pickWorker;
            syncCustomVis();
            updateSuggestedChips();
            updateReminder();
          });
        });
      };

      const syncCustomVis = () => {
        customWrap.classList.toggle('hidden', workerSel.value !== 'custom');
      };

      workerSel.addEventListener('change', () => {
        syncCustomVis();
        updateSuggestedChips();
        updateReminder();
      });

      if (processEl) {
        processEl.addEventListener('change', () => {
          updateSuggestedChips();
        });
      }

      body.querySelector('#pipe-quick-worker-toggle').addEventListener('click', () => {
        const willOpen = quickBox.classList.contains('hidden');
        quickBox.classList.toggle('hidden', !willOpen);
        if (willOpen) {
          const roleInput = body.querySelector('#pqw-role');
          if (roleInput && !roleInput.value) {
            const inferred = inferCraftForProcess(processEl ? processEl.value : '');
            if (inferred) {
              if (window.CarnationMaster && roleInput.tagName === 'SELECT') {
                window.CarnationMaster.setSelectValue(roleInput, 'crafts', inferred);
              } else {
                roleInput.value = inferred;
              }
            }
          }
        }
      });

      body.querySelector('#pipe-quick-worker-save').addEventListener('click', async () => {
        try {
          const nameInput = body.querySelector('#pqw-name');
          const phoneInput = body.querySelector('#pqw-phone');
          const roleInput = body.querySelector('#pqw-role');
          const wName = (nameInput?.value || '').trim();
          const wPhone = (phoneInput?.value || '').trim();
          const wRole = (roleInput?.value || '').trim() || inferCraftForProcess(processEl ? processEl.value : '');
          if (!wName) {
            toast(t('requiredName', 'Name is required'), true);
            return;
          }
          const allKarigars = await DB.getAll('artisans');
          const normName = App.normalizeText(wName);
          const normPhone = App.normalizePhone(wPhone);
          const dup = allKarigars.find((other) => {
            if (!other) return false;
            const sameName = App.normalizeText(other.name) === normName;
            const samePhone = normPhone.length >= 7 && App.normalizePhone(other.phone) === normPhone;
            return sameName || samePhone;
          });
          if (dup) {
            toast(t('duplicatePerson', 'Already exists'), true);
            return;
          }
          const now = new Date().toISOString();
          const newWorker = {
            id: App.generateId('kar'),
            name: wName,
            phone: wPhone,
            specialty: wRole,
            notes: '',
            createdAt: now,
            updatedAt: now
          };
          await DB.put('artisans', newWorker);
          artisans.push(newWorker);
          workerSel.innerHTML = buildWorkerOptionsHtml(artisans, tailors, `karigar:${newWorker.id}`);
          syncCustomVis();
          updateSuggestedChips();
          updateReminder();
          if (nameInput) nameInput.value = '';
          if (phoneInput) phoneInput.value = '';
          if (roleInput) roleInput.value = '';
          quickBox.classList.add('hidden');
          toast(t('savedOk', 'Saved'));
          await App.refreshAll();
        } catch (err) {
          console.error('[Pipeline Quick Worker Error]', err);
          toast(err && err.message ? err.message : 'Save failed', true);
        }
      });

      body.querySelector('#pipe-cancel').addEventListener('click', App.closeSubModal);

      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        try {
          const piece = (form.querySelector('[name="piece"]')?.value || '').trim();
          const process = (form.querySelector('[name="process"]')?.value || '').trim();
          const wKey = form.querySelector('[name="workerKey"]')?.value || '';
          const customName = (form.querySelector('[name="customWorkerName"]')?.value || '').trim();

          let workerType = 'custom';
          let workerId = '';
          let workerName = '';
          let workerRole = '';

          if (wKey.startsWith('karigar:')) {
            workerType = 'karigar';
            workerId = wKey.slice('karigar:'.length);
            const k = artisans.find((x) => x && x.id === workerId);
            workerName = k ? k.name : '';
            workerRole = k ? (k.specialty || t('stageKarigar', 'Karigar')) : t('stageKarigar', 'Karigar');
          } else if (wKey.startsWith('tailor:')) {
            workerType = 'tailor';
            workerId = wKey.slice('tailor:'.length);
            const tl = tailors.find((x) => x && x.id === workerId);
            workerName = tl ? tl.name : '';
            workerRole = tl ? (tl.specialty || t('stageTailor', 'Tailor')) : t('stageTailor', 'Tailor');
          } else if (wKey === 'custom') {
            workerName = customName;
            workerRole = '';
          }

          if (!piece || !process || !workerName) {
            toast(t('pipelineRequiredFields', 'Please select Piece, Process, and Worker'), true);
            return;
          }

          const now = new Date().toISOString();
          const wantKhata = Boolean(form.querySelector('[name="logToKhata"]')?.checked);
          const entry = {
            id: isEdit ? it.id : App.generateId('pip'),
            piece,
            process,
            workerType,
            workerId,
            workerName,
            workerRole,
            sentDate: form.querySelector('[name="sentDate"]')?.value || todayIso(),
            expectedDate: form.querySelector('[name="expectedDate"]')?.value || '',
            receivedDate: form.querySelector('[name="receivedDate"]')?.value || '',
            cost: Number(form.querySelector('[name="cost"]')?.value) || 0,
            khataTxId: it.khataTxId || '',
            notes: (form.querySelector('[name="notes"]')?.value || '').trim(),
            createdAt: it.createdAt || now,
            updatedAt: now
          };

          if (!Array.isArray(order.pipeline)) order.pipeline = [];
          if (isEdit) {
            const idx = order.pipeline.findIndex((x) => x && x.id === entry.id);
            if (idx >= 0) order.pipeline[idx] = entry;
            else order.pipeline.push(entry);
          } else {
            order.pipeline.push(entry);
          }
          order.updatedAt = now;

          if (window.CarnationKhata) {
            if (wantKhata && entry.cost > 0) {
              await window.CarnationKhata.logPipelineCostToKhata(order, entry);
            } else if (entry.khataTxId && (!wantKhata || entry.cost <= 0)) {
              await DB.delete('ledger', entry.khataTxId);
              entry.khataTxId = '';
              await DB.put('orders', order);
            } else {
              await DB.put('orders', order);
            }
          } else {
            await DB.put('orders', order);
          }

          if (window.CarnationNotes && entry.notes) {
            await window.CarnationNotes.autoLearn('order', entry.notes);
          }

          App.closeSubModal();
          toast(t('savedOk', 'Saved'));
          await App.refreshAll();
          if (typeof ctx.onOrderUpdated === 'function') ctx.onOrderUpdated(order);
        } catch (err) {
          console.error('[Pipeline Save Error]', err);
          toast(err && err.message ? err.message : 'Save failed', true);
        }
      });

      updateSuggestedChips();
      updateReminder();
    });
  }

  function mount(container, order, ctx = {}) {
    const section = container.querySelector('#pipeline-section');
    if (!section) return;
    const DB = getDB();
    const artisans = Array.isArray(ctx.artisans) ? ctx.artisans : [];
    const tailors = Array.isArray(ctx.tailors) ? ctx.tailors : [];
    const onOrderUpdated = ctx.onOrderUpdated;

    section.querySelector('#pipeline-add-btn')?.addEventListener('click', () => {
      openEntryModal(order, null, { artisans, tailors, onOrderUpdated });
    });

    section.querySelectorAll('[data-pipe-edit]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const entry = getItems(order).find((x) => x.id === btn.dataset.pipeEdit);
        if (entry) openEntryModal(order, entry, { artisans, tailors, onOrderUpdated });
      });
    });

    section.querySelectorAll('[data-pipe-khata]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const entry = getItems(order).find((x) => x.id === btn.dataset.pipeKhata);
        if (!entry || !window.CarnationKhata) return;
        await window.CarnationKhata.logPipelineCostToKhata(order, entry);
        toast(t('pipelineLoggedKhataToast', 'Pipeline cost recorded in Khata ✓'));
        await getApp()?.refreshAll();
        if (typeof onOrderUpdated === 'function') onOrderUpdated(order);
      });
    });

    section.querySelectorAll('[data-pipe-receive]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const entry = getItems(order).find((x) => x.id === btn.dataset.pipeReceive);
        if (!entry) return;
        const now = new Date().toISOString();
        entry.receivedDate = todayIso();
        entry.updatedAt = now;
        order.updatedAt = now;
        await DB.put('orders', order);
        toast(t('pipelineReceivedToast', 'Marked as received'));
        await getApp()?.refreshAll();
        if (typeof onOrderUpdated === 'function') onOrderUpdated(order);
      });
    });

    section.querySelectorAll('[data-pipe-reopen]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const entry = getItems(order).find((x) => x.id === btn.dataset.pipeReopen);
        if (!entry) return;
        const now = new Date().toISOString();
        entry.receivedDate = '';
        entry.updatedAt = now;
        order.updatedAt = now;
        await DB.put('orders', order);
        toast(t('pipelineReopenedToast', 'Marked as out again'));
        await getApp()?.refreshAll();
        if (typeof onOrderUpdated === 'function') onOrderUpdated(order);
      });
    });

    section.querySelectorAll('[data-pipe-del]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        if (!window.confirm(t('confirmDelete', 'Delete?'))) return;
        const target = getItems(order).find((x) => x.id === btn.dataset.pipeDel);
        if (target && target.khataTxId) {
          await DB.delete('ledger', target.khataTxId);
        }
        order.pipeline = getItems(order).filter((x) => x.id !== btn.dataset.pipeDel);
        order.updatedAt = new Date().toISOString();
        await DB.put('orders', order);
        toast(t('deletedOk', 'Deleted'));
        await getApp()?.refreshAll();
        if (typeof onOrderUpdated === 'function') onOrderUpdated(order);
      });
    });
  }

  /* ---------- Dashboard Live Pipeline & Currently Out Widgets ---------- */

  function renderDashboardWidgets({ orders = [], customers = [] } = {}) {
    const stagesWrap = document.getElementById('dashboard-pipeline-stages');
    const outList = document.getElementById('dashboard-out-list');
    const outCountEl = document.getElementById('dash-out-count');
    const Orders = window.CarnationOrders;
    const App = getApp();
    const DB = getDB();

    if (stagesWrap) {
      const mainStages = ['new', 'fabric', 'designing', 'karigar', 'tailor', 'finishing', 'ready', 'delivered'];
      const labelFn = (s) => {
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
        return t(map[s] || 'stageNew', s);
      };

      const counts = {};
      mainStages.forEach((s) => { counts[s] = 0; });
      let holdCount = 0;
      let cancelledCount = 0;
      (orders || []).forEach((o) => {
        if (!o) return;
        const st = o.status || 'new';
        if (st === 'hold') holdCount += 1;
        else if (st === 'cancelled') cancelledCount += 1;
        else counts[st] = (counts[st] || 0) + 1;
      });

      const exceptionHtml =
        holdCount > 0 || cancelledCount > 0
          ? `<div class="dash-exception-row">
              ${holdCount > 0 ? `<button type="button" class="dash-exception-pill stage-badge-hold" data-dash-stage="hold">${esc(labelFn('hold'))}: <strong>${holdCount}</strong></button>` : ''}
              ${cancelledCount > 0 ? `<button type="button" class="dash-exception-pill stage-badge-cancelled" data-dash-stage="cancelled">${esc(labelFn('cancelled'))}: <strong>${cancelledCount}</strong></button>` : ''}
            </div>`
          : '';

      stagesWrap.innerHTML = mainStages
        .map(
          (s) => `
          <button type="button" class="dash-stage-pill stage-badge-${esc(s)}" data-dash-stage="${esc(s)}">
            <span class="dash-stage-label">${esc(labelFn(s))}</span>
            <strong class="dash-stage-count">${counts[s] || 0}</strong>
          </button>`
        )
        .join('') + exceptionHtml;

      stagesWrap.querySelectorAll('[data-dash-stage]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const st = btn.dataset.dashStage;
          if (App && typeof App.setTab === 'function') App.setTab('orders');
          if (Orders && typeof Orders.filterByStage === 'function') {
            Orders.filterByStage(st);
          }
        });
      });
    }

    if (outList) {
      const custMap = new Map((customers || []).map((c) => [c.id, c]));
      const outRows = collectOutAcrossOrders(orders, custMap);
      if (outCountEl) outCountEl.textContent = String(outRows.length);

      if (!outRows.length) {
        outList.innerHTML = `<div class="alerts-all-good">${esc(t('dashOutAllGood', 'No pieces currently out with workers ✓'))}</div>`;
        return;
      }

      outList.innerHTML = outRows
        .slice(0, 10)
        .map((row) => {
          const it = row.item;
          let badgeCls = 'badge-gold';
          let badgeText = t('pipelineStatusOut', 'Out');
          if (row.isOverdue) {
            badgeCls = 'alert-badge-overdue';
            badgeText = `${t('overdueBadge', 'Overdue')} (${Math.abs(row.diffDays)}d)`;
          } else if (row.isDueToday) {
            badgeCls = 'alert-badge-overdue';
            badgeText = t('dashDueToday', 'Due Today');
          } else if (row.diffDays !== null) {
            badgeText = `${t('dashDueInDays', 'Due in')} ${row.diffDays}d`;
          }

          return `
            <div class="dash-out-row" data-dash-out-order="${esc(row.orderId)}" role="button" tabindex="0">
              <div class="alert-main">
                <strong>${esc(row.orderCode)} • ${esc(it.piece || '—')} (${esc(it.process || '—')})</strong>
                <span>${esc(it.workerName || '—')}${it.workerRole ? ` (${esc(it.workerRole)})` : ''} • ${esc(t('pipelineSentDateLabel', 'Sent'))}: ${esc(it.sentDate || '—')}${it.expectedDate ? ` → ${esc(it.expectedDate)}` : ''}</span>
              </div>
              <div class="dash-out-actions">
                <span class="badge ${badgeCls}">${esc(badgeText)}</span>
                <button type="button" class="dash-out-receive-btn" data-dash-receive-order="${esc(row.orderId)}" data-dash-receive-item="${esc(it.id)}" title="${esc(t('pipelineMarkReceived', 'Mark Received'))}">✓</button>
              </div>
            </div>`;
        })
        .join('');

      outList.querySelectorAll('[data-dash-out-order]').forEach((rowEl) => {
        rowEl.addEventListener('click', () => {
          if (window.CarnationOrders) {
            window.CarnationOrders.openOrderDetail(rowEl.dataset.dashOutOrder);
          }
        });
      });

      outList.querySelectorAll('[data-dash-receive-item]').forEach((btn) => {
        btn.addEventListener('click', async (e) => {
          e.stopPropagation();
          const ordId = btn.dataset.dashReceiveOrder;
          const itemId = btn.dataset.dashReceiveItem;
          const order = await DB.get('orders', ordId);
          if (!order) return;
          const target = getItems(order).find((x) => x.id === itemId);
          if (!target) return;
          const now = new Date().toISOString();
          target.receivedDate = todayIso();
          target.updatedAt = now;
          order.updatedAt = now;
          await DB.put('orders', order);
          toast(t('pipelineReceivedToast', 'Marked as received'));
          await App?.refreshAll();
        });
      });
    }
  }

  window.CarnationPipeline = {
    todayIso,
    getItems,
    isOut,
    isOverdueItem,
    summarizeOrder,
    collectOutAcrossOrders,
    matchWorkersForProcess,
    renderSectionHtml,
    mount,
    openEntryModal,
    renderDashboardWidgets
  };
})();
