/**
 * Carnation By Hina — People Module (Customers, Karigars, Tailors)
 * Interrelated with Orders: shows saved measurements, linked orders & pending balances.
 */
(function () {
  const DB = window.CarnationDB;
  const I18N = window.CarnationI18n;
  const App = window.CarnationApp;

  const MEASUREMENT_FIELDS = [
    { key: 'length', labelKey: 'mLength' },
    { key: 'chest', labelKey: 'mChest' },
    { key: 'waist', labelKey: 'mWaist' },
    { key: 'hip', labelKey: 'mHip' },
    { key: 'shoulder', labelKey: 'mShoulder' },
    { key: 'sleeve', labelKey: 'mSleeve' },
    { key: 'daman', labelKey: 'mDaman' },
    { key: 'neck', labelKey: 'mNeck' },
    { key: 'trouserLength', labelKey: 'mTrouserLength' },
    { key: 'paincha', labelKey: 'mPaincha' }
  ];

  let activeKarigarRole = 'all';

  const STORE_MAP = {
    customer: 'customers',
    karigar: 'artisans',
    tailor: 'tailors'
  };

  function countMeasurements(m) {
    if (!m || typeof m !== 'object') return 0;
    return Object.values(m).filter((v) => String(v || '').trim() !== '').length;
  }

  function renderMeasurementInputs(values = {}, prefix = 'm_') {
    const html = MEASUREMENT_FIELDS.map(
      (f) => `
      <div class="form-field">
        <label class="form-label" for="${prefix}${f.key}">${I18N.t(f.labelKey)}</label>
        <input id="${prefix}${f.key}" name="${f.key}" type="text" inputmode="decimal" class="form-input" value="${App.escapeHtml(values[f.key] || '')}" placeholder="—">
      </div>`
    ).join('');

    return `
      <div class="form-grid-2">${html}</div>
      <div class="form-field">
        <label class="form-label" for="${prefix}dupattaNotes">${I18N.t('mDupattaNotes')}</label>
        <input id="${prefix}dupattaNotes" name="dupattaNotes" type="text" class="form-input" value="${App.escapeHtml(values.dupattaNotes || '')}" placeholder="—">
      </div>`;
  }

  function collectMeasurements(form) {
    const out = {};
    MEASUREMENT_FIELDS.forEach((f) => {
      const el = form.querySelector(`[name="${f.key}"]`);
      const val = el && typeof el.value === 'string' ? el.value.trim() : '';
      if (val) out[f.key] = val;
    });
    const dupEl = form.querySelector('[name="dupattaNotes"]');
    const dup = dupEl && typeof dupEl.value === 'string' ? dupEl.value.trim() : '';
    if (dup) out.dupattaNotes = dup;
    return out;
  }

  function renderEmptyState(titleKey, descKey) {
    return `
      <div class="card empty-state">
        <div class="empty-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path>
            <circle cx="9" cy="7" r="4"></circle>
          </svg>
        </div>
        <h3>${I18N.t(titleKey)}</h3>
        <p>${I18N.t(descKey)}</p>
      </div>`;
  }

  function buildPersonCard(type, person, linkedOrders) {
    const phone = person.phone ? App.escapeHtml(person.phone) : '';
    const waNum = App.formatWaPhone(person.phone);
    const mCount = type === 'customer' ? countMeasurements(person.measurements) : 0;

    let balance = 0;
    if (type === 'customer') {
      balance = linkedOrders.reduce((sum, o) => {
        return sum + Math.max(0, (Number(o.totalAmount) || 0) - (Number(o.advanceAmount) || 0));
      }, 0);
    }

    const subtitle =
      type === 'customer'
        ? (person.address || person.phone || '')
        : (person.specialty || person.phone || '');

    return `
      <div class="item-card" data-open-person="${type}" data-person-id="${App.escapeHtml(person.id)}">
        <div class="item-card-row">
          <div class="item-thumb-placeholder">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              ${
                type === 'karigar'
                  ? '<path d="m12 3 1.9 5.8a2 2 0 0 0 1.3 1.3L21 12l-5.8 1.9a2 2 0 0 0-1.3 1.3L12 21l-1.9-5.8a2 2 0 0 0-1.3-1.3L3 12l5.8-1.9a2 2 0 0 0 1.3-1.3Z"></path>'
                  : type === 'tailor'
                    ? '<circle cx="6" cy="6" r="3"></circle><circle cx="6" cy="18" r="3"></circle><path d="M20 4 8.12 15.88"></path><path d="M14.47 14.48 20 20"></path><path d="M8.12 8.12 12 12"></path>'
                    : '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle>'
              }
            </svg>
          </div>
          <div class="item-card-body">
            <div class="item-card-head">
              <h4 class="item-title">${App.escapeHtml(person.name)}</h4>
              ${type === 'customer' && balance > 0 ? `<span class="amount-text money-value">${App.formatMoney(balance)}</span>` : ''}
            </div>
            ${subtitle ? `<p class="item-subtitle">${App.escapeHtml(subtitle)}</p>` : ''}
            <div class="item-meta">
              <span class="meta-tag">${I18N.t('ordersCountLabel')}: ${linkedOrders.length}</span>
              ${type === 'customer' && mCount > 0 ? `<span class="meta-tag gold">${I18N.t('savedMeasurementsLabel')}: ${mCount}</span>` : ''}
              ${type !== 'customer' && person.specialty ? `<span class="meta-tag gold">${App.escapeHtml(person.specialty)}</span>` : ''}
              ${phone ? `<span class="meta-tag">${phone}</span>` : ''}
            </div>
            ${type !== 'customer' && person.notes ? `<div class="person-note-preview">${App.escapeHtml(person.notes)}</div>` : ''}
          </div>
        </div>
        ${
          waNum
            ? `<div class="item-card-foot">
                <a href="https://wa.me/${waNum}" target="_blank" rel="noopener" class="btn btn-wa btn-sm" onclick="event.stopPropagation()">${I18N.t('whatsapp')}</a>
                <div class="item-actions">
                  ${type === 'customer' ? `<button type="button" class="btn btn-primary btn-sm" data-new-order-for="${App.escapeHtml(person.id)}" onclick="event.stopPropagation()">+ ${I18N.t('btnNewOrder')}</button>` : ''}
                </div>
              </div>`
            : type === 'customer'
              ? `<div class="item-card-foot">
                  <span></span>
                  <button type="button" class="btn btn-primary btn-sm" data-new-order-for="${App.escapeHtml(person.id)}" onclick="event.stopPropagation()">+ ${I18N.t('btnNewOrder')}</button>
                </div>`
              : ''
        }
      </div>`;
  }

  async function openPersonForm(type, existing = null, onSaved = null) {
    const isEdit = Boolean(existing && existing.id);
    const titleKey =
      type === 'customer'
        ? (isEdit ? 'editCustomerTitle' : 'addCustomerTitle')
        : type === 'karigar'
          ? (isEdit ? 'editKarigarTitle' : 'addKarigarTitle')
          : (isEdit ? 'editTailorTitle' : 'addTailorTitle');

    const p = existing || {};
    const excludeId = isEdit ? p.id : null;
    const preloadedExisting = (await DB.getAll(STORE_MAP[type])).filter((x) => x && x.id !== excludeId);
    const specialtyPlaceholder =
      type === 'karigar' ? I18N.t('specialtyPlaceholder') : I18N.t('tailorSpecialtyPlaceholder');

    const html = `
      <form id="person-form" class="form-stack">
        <div class="form-field">
          <label class="form-label" for="pf-name">${I18N.t('fieldName')} *</label>
          <input id="pf-name" name="name" type="text" class="form-input" required value="${App.escapeHtml(p.name || '')}" autocomplete="off">
          <div id="pf-name-hint" class="live-match-hint hidden"></div>
        </div>

        <div class="form-field">
          <label class="form-label" for="pf-phone">${I18N.t('fieldPhone')}</label>
          <input id="pf-phone" name="phone" type="tel" class="form-input" value="${App.escapeHtml(p.phone || '')}" placeholder="03XX-XXXXXXX" autocomplete="off">
          <div id="pf-phone-hint" class="live-match-hint hidden"></div>
        </div>

        ${
          type === 'customer'
            ? `<div class="form-field">
                <label class="form-label" for="pf-address">${I18N.t('fieldAddress')}</label>
                <input id="pf-address" name="address" type="text" class="form-input" value="${App.escapeHtml(p.address || '')}">
              </div>
              <details class="collapsible-section" ${isEdit || countMeasurements(p.measurements) > 0 ? 'open' : ''}>
                <summary>
                  <span>${I18N.t('orderMeasurementsTitle')}</span>
                  <span>▾</span>
                </summary>
                <div class="collapsible-content">
                  ${renderMeasurementInputs(p.measurements || {}, 'pm_')}
                </div>
              </details>`
            : `<div class="form-field">
                <label class="form-label" for="pf-specialty">${I18N.t('fieldSpecialty')}</label>
                ${
                  window.CarnationMaster
                    ? window.CarnationMaster.renderCombo({
                        id: 'pf-specialty',
                        name: 'specialty',
                        listKey: type === 'karigar' ? 'crafts' : 'tailorSpecialties',
                        value: p.specialty || '',
                        placeholder: I18N.t(type === 'karigar' ? 'selectCraft' : 'selectTailorSpecialty')
                      })
                    : `<input id="pf-specialty" name="specialty" type="text" class="form-input" value="${App.escapeHtml(p.specialty || '')}" placeholder="${App.escapeHtml(specialtyPlaceholder)}">`
                }
              </div>`
        }

        <div class="form-field">
          <label class="form-label" for="pf-notes">${I18N.t('fieldNotes')}</label>
          <textarea id="pf-notes" name="notes" class="form-textarea">${App.escapeHtml(p.notes || '')}</textarea>
        </div>

        <div class="form-actions">
          <button type="button" class="btn btn-outline" id="pf-cancel">${I18N.t('cancel')}</button>
          <button type="submit" class="btn btn-primary">${I18N.t('save')}</button>
        </div>
      </form>`;

    App.openModal(I18N.t(titleKey), html, (body) => {
      if (window.CarnationMaster) window.CarnationMaster.bindCombos(body);
      if (window.CarnationNotes) {
        window.CarnationNotes.attach(body, body.querySelector('#pf-notes'), {
          head: type,
          allowManage: true,
          contextEl: type === 'karigar' ? body.querySelector('#pf-specialty') : null
        });
      }

      if (App.attachLiveMatchHint) {
        const formatPersonLabel = (item) => `${item.name}${item.phone ? ' (' + item.phone + ')' : ''}`;
        App.attachLiveMatchHint(
          body.querySelector('#pf-name'),
          body.querySelector('#pf-name-hint'),
          {
            getItems: () => preloadedExisting,
            getLabel: formatPersonLabel,
            getMatchValue: (item) => item.name || '',
            minChars: 2
          }
        );
        App.attachLiveMatchHint(
          body.querySelector('#pf-phone'),
          body.querySelector('#pf-phone-hint'),
          {
            getItems: () => preloadedExisting,
            getLabel: formatPersonLabel,
            getMatchValue: (item) => item.phone || '',
            minChars: 4,
            mode: 'phone'
          }
        );
      }

      body.querySelector('#pf-cancel').addEventListener('click', App.closeModal);
      body.querySelector('#person-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        try {
          const form = e.target;
          const name = form.querySelector('[name="name"]').value.trim();
          if (!name) {
            App.showToast(I18N.t('requiredName'), true);
            return;
          }

          const phone = form.querySelector('[name="phone"]').value.trim();
          const storeName = STORE_MAP[type];
          const allExisting = await DB.getAll(storeName);
          const normName = App.normalizeText(name);
          const normPhone = App.normalizePhone(phone);
          const excludeId = isEdit ? p.id : null;

          const dup = allExisting.find((other) => {
            if (!other || other.id === excludeId) return false;
            const sameName = App.normalizeText(other.name) === normName;
            const otherPhone = App.normalizePhone(other.phone);
            const samePhone = normPhone.length >= 7 && otherPhone === normPhone;
            return sameName || samePhone;
          });

          if (dup) {
            App.showToast(I18N.t(type === 'customer' ? 'duplicateCustomer' : 'duplicatePerson'), true);
            return;
          }

          const record = {
            id: isEdit ? p.id : App.generateId(type.slice(0, 3)),
            name,
            phone,
            notes: form.querySelector('[name="notes"]').value.trim(),
            createdAt: p.createdAt || new Date().toISOString(),
            updatedAt: new Date().toISOString()
          };

          if (type === 'customer') {
            record.address = form.querySelector('[name="address"]').value.trim();
            record.measurements = collectMeasurements(form);
          } else {
            const specEl = form.querySelector('[name="specialty"]');
            record.specialty = specEl ? specEl.value.trim() : '';
          }

          await DB.put(storeName, record);
          if (window.CarnationNotes && record.notes) {
            await window.CarnationNotes.autoLearn(type, record.notes);
          }
          App.showToast(I18N.t('savedOk'));
          await App.refreshAll();

          if (typeof onSaved === 'function') {
            onSaved(record);
          } else {
            App.closeModal();
          }
        } catch (err) {
          console.error('[Person Save Error]', err);
          App.showToast(err && err.message ? err.message : 'Save failed', true);
        }
      });
    });
  }

  async function openPersonDetail(type, id) {
    const store = STORE_MAP[type];
    if (window.CarnationKhata) {
      await window.CarnationKhata.ensureOrderLedgerSynced();
    }
    const [person, orders, ledger, designs] = await Promise.all([
      DB.get(store, id),
      DB.getAll('orders'),
      DB.getAll('ledger'),
      DB.getAll('designs')
    ]);
    if (!person) return;

    const linked = orders.filter((o) => {
      if (!o) return false;
      if (type === 'customer') return o.customerId === id;
      if (type === 'karigar') return o.karigarId === id;
      return o.tailorId === id;
    });

    const linkedIds = new Set(linked.map((o) => o.id));
    let sumAgreed = 0;
    let sumPaid = 0;
    const roleBalance = (o) => {
      if (type === 'karigar') return { agreed: Number(o.karigarRate) || 0, paid: Number(o.karigarAdvance) || 0 };
      if (type === 'tailor') return { agreed: Number(o.tailorRate) || 0, paid: Number(o.tailorAdvance) || 0 };
      return { agreed: Number(o.totalAmount) || 0, paid: Number(o.advanceAmount) || 0 };
    };
    linked.forEach((o) => {
      if (o.status === 'cancelled') return;
      const rb = roleBalance(o);
      sumAgreed += rb.agreed;
      sumPaid += rb.paid;
    });
    const sumDue = Math.max(0, sumAgreed - sumPaid);
    const partyCss = type === 'karigar' ? 'party-karigar' : type === 'tailor' ? 'party-tailor' : 'party-customer';

    const personPayments = (ledger || [])
      .filter((tx) => tx && tx.partyType === type && (tx.partyId === id || (tx.orderId && linkedIds.has(tx.orderId))))
      .sort((a, b) => (b.date || '').localeCompare(a.date || '') || (b.createdAt || '').localeCompare(a.createdAt || ''));

    const waNum = App.formatWaPhone(person.phone);
    const measurements = person.measurements || {};
    const measurementEntries = MEASUREMENT_FIELDS
      .filter((f) => String(measurements[f.key] || '').trim() !== '')
      .map((f) => `<div class="detail-kv"><span>${I18N.t(f.labelKey)}</span><strong>${App.escapeHtml(measurements[f.key])}</strong></div>`)
      .join('');

    const ordersHtml =
      linked.length > 0
        ? linked
            .map((o) => {
              const rb = roleBalance(o);
              const bal = o.status === 'cancelled' ? 0 : Math.max(0, rb.agreed - rb.paid);
              const roleDate =
                type === 'karigar'
                  ? (o.karigarDeadline || o.deliveryDate || '')
                  : type === 'tailor'
                    ? (o.tailorDeadline || o.deliveryDate || '')
                    : (o.deliveryDate || '');
              return `
              <div class="linked-order-row" data-jump-order="${App.escapeHtml(o.id)}">
                <div>
                  <strong>${App.escapeHtml(o.orderCode || '')} — ${App.escapeHtml(o.designName || o.garmentType || '')}</strong>
                  <div class="card-sub">${I18N.t(`stage${cap(o.status || 'new')}`)} ${roleDate ? `• ${App.escapeHtml(roleDate)}` : ''}</div>
                </div>
                <span class="amount-text money-value">${App.formatMoney(bal)}</span>
              </div>`;
            })
            .join('')
        : `<p class="card-sub">${I18N.t('noCustomerOrders')}</p>`;

    const assignedPieces = [];
    if (type === 'karigar' || type === 'tailor') {
      orders.forEach((o) => {
        if (!o || !Array.isArray(o.pipeline)) return;
        o.pipeline.forEach((it) => {
          if (it && it.workerId === person.id) {
            assignedPieces.push({ orderId: o.id, orderCode: o.orderCode || '—', item: it });
          }
        });
      });
      assignedPieces.sort((a, b) => {
        const aOut = !a.item.receivedDate ? 0 : 1;
        const bOut = !b.item.receivedDate ? 0 : 1;
        if (aOut !== bOut) return aOut - bOut;
        return String(b.item.sentDate || '').localeCompare(String(a.item.sentDate || ''));
      });
    }

    const assignedPiecesHtml =
      assignedPieces.length > 0
        ? `<div class="detail-section">
            <h4 class="detail-section-title">${I18N.t('personAssignedPiecesTitle')} (${assignedPieces.length})</h4>
            ${assignedPieces
              .map(({ orderId, orderCode, item }) => {
                const isRecv = Boolean(item.receivedDate);
                const statusBadge = isRecv
                  ? `<span class="badge badge-success">${App.escapeHtml(I18N.t('pipelineStatusReceived'))}</span>`
                  : `<span class="badge badge-gold">${App.escapeHtml(I18N.t('pipelineStatusOut'))}</span>`;
                return `
                  <div class="linked-order-row" data-jump-order="${App.escapeHtml(orderId)}">
                    <div>
                      <strong>${App.escapeHtml(orderCode)} • ${App.escapeHtml(item.piece || '—')} (${App.escapeHtml(item.process || '—')})</strong>
                      <div class="card-sub">${App.escapeHtml(I18N.t('pipelineSentDateLabel'))}: ${App.escapeHtml(item.sentDate || '—')}${isRecv ? ` → ${App.escapeHtml(item.receivedDate)}` : (item.expectedDate ? ` → ${App.escapeHtml(item.expectedDate)}` : '')}</div>
                    </div>
                    ${statusBadge}
                  </div>`;
              })
              .join('')}
          </div>`
        : '';

    const paymentsHtml =
      personPayments.length > 0 && window.CarnationKhata
        ? `${assignedPiecesHtml}<div class="detail-section">
            <h4 class="detail-section-title">${I18N.t('paymentHistoryTitle')} (${personPayments.length})</h4>
            <div class="tx-stack">
              ${personPayments
                .slice(0, 12)
                .map((tx) => {
                  const meta = window.CarnationKhata.partyMeta(tx.partyType);
                  const sign = meta.direction === 'in' ? '+' : '−';
                  return `
                    <div class="tx-row ${meta.cssClass}">
                      <div class="tx-main">
                        <div class="tx-top">
                          <span class="tx-party-label">${tx.orderCode ? `<strong>${App.escapeHtml(tx.orderCode)}</strong>` : App.escapeHtml(I18N.t(meta.labelKey))}</span>
                          <strong class="tx-amount money-value ${meta.direction === 'in' ? 'is-in' : 'is-out'}">${sign} ${App.formatMoney(tx.amount)}</strong>
                        </div>
                        <div class="tx-badges">
                          <span class="method-pill">${App.escapeHtml(window.CarnationKhata.methodLabel(tx.method))}</span>
                          ${tx.stageAtPayment ? `<span class="meta-tag">${App.escapeHtml(window.CarnationKhata.stageLabel(tx.stageAtPayment))}</span>` : ''}
                          <span class="tx-date">${App.escapeHtml(tx.date || '')}</span>
                        </div>
                        ${tx.note ? `<div class="tx-note">${App.escapeHtml(tx.note)}</div>` : ''}
                      </div>
                    </div>`;
                })
                .join('')}
            </div>
          </div>`
        : assignedPiecesHtml;

    const html = `
      <div class="detail-section">
        <div class="detail-kv-grid">
          <div class="detail-kv"><span>${I18N.t('fieldName')}</span><strong>${App.escapeHtml(person.name)}</strong></div>
          <div class="detail-kv"><span>${I18N.t('fieldPhone')}</span><strong>${App.escapeHtml(person.phone || '—')}</strong></div>
          ${
            type === 'customer'
              ? `<div class="detail-kv"><span>${I18N.t('fieldAddress')}</span><strong>${App.escapeHtml(person.address || '—')}</strong></div>`
              : `<div class="detail-kv"><span>${I18N.t('fieldSpecialty')}</span><strong>${App.escapeHtml(person.specialty || '—')}</strong></div>`
          }
          <div class="detail-kv"><span>${I18N.t('ordersCountLabel')}</span><strong>${linked.length}</strong></div>
        </div>
        ${person.notes ? `<p class="card-sub" style="margin-top:8px;">${App.escapeHtml(person.notes)}</p>` : ''}
      </div>

      ${
        sumAgreed > 0 || sumPaid > 0
          ? `<div class="finance-split-card ${partyCss}" style="margin-bottom:12px;">
              <div class="finance-split-label">${I18N.t('personFinanceSummary')}</div>
              <div class="detail-kv-grid">
                <div class="detail-kv"><span>${I18N.t('agreedShort')}</span><strong class="money-value">${App.formatMoney(sumAgreed)}</strong></div>
                <div class="detail-kv"><span>${I18N.t('paidShort')}</span><strong class="money-value">${App.formatMoney(sumPaid)}</strong></div>
                <div class="detail-kv"><span>${I18N.t('dueShort')}</span><strong class="money-value" style="color:var(--gold);">${App.formatMoney(sumDue)}</strong></div>
              </div>
            </div>`
          : ''
      }

      ${
        type === 'customer' && (measurementEntries || measurements.dupattaNotes)
          ? `<div class="detail-section">
              <h4 class="detail-section-title">${I18N.t('orderMeasurementsTitle')}</h4>
              <div class="detail-kv-grid">${measurementEntries}</div>
              ${measurements.dupattaNotes ? `<p class="card-sub" style="margin-top:8px;"><strong>${I18N.t('mDupattaNotes')}:</strong> ${App.escapeHtml(measurements.dupattaNotes)}</p>` : ''}
            </div>`
          : ''
      }

      <div class="detail-section">
        <h4 class="detail-section-title">${I18N.t('linkedOrdersTitle')} (${linked.length})</h4>
        ${ordersHtml}
      </div>

      ${(() => {
        if (type !== 'karigar' && type !== 'tailor') return '';
        const linkedDesigns = (designs || []).filter(
          (d) => d && (type === 'karigar' ? d.defaultKarigarId === id : d.defaultTailorId === id)
        );
        if (!linkedDesigns.length) return '';
        return `
          <div class="detail-section">
            <h4 class="detail-section-title">${App.escapeHtml(I18N.t('linkedDesignsTitle'))} (${linkedDesigns.length})</h4>
            ${linkedDesigns
              .map((d) => {
                const roleRate = Number(type === 'karigar' ? d.estKarigarRate : d.estTailorRate) || 0;
                const sub = [d.garmentType, d.craft].filter(Boolean).join(' • ') || '—';
                return `
                  <div class="linked-order-row" data-jump-design="${App.escapeHtml(d.id)}">
                    <div>
                      <strong>${App.escapeHtml(d.code ? d.code + ' — ' : '')}${App.escapeHtml(d.name || '')}</strong>
                      <div class="card-sub">${App.escapeHtml(sub)}</div>
                    </div>
                    ${roleRate > 0 ? `<span class="amount-text money-value">${App.formatMoney(roleRate)}</span>` : `<span class="source-pill is-design">${App.escapeHtml(d.code || 'DSN')}</span>`}
                  </div>`;
              })
              .join('')}
          </div>`;
      })()}

      ${paymentsHtml}

      <div class="form-stack">
        ${waNum ? `<a href="https://wa.me/${waNum}" target="_blank" rel="noopener" class="btn btn-wa">${I18N.t('whatsapp')}</a>` : ''}
        ${type === 'customer' ? `<button type="button" id="pd-new-order" class="btn btn-primary">+ ${I18N.t('newOrderForCustomer')}</button>` : ''}
        <div class="form-actions">
          <button type="button" id="pd-edit" class="btn btn-outline">${I18N.t('edit')}</button>
          <button type="button" id="pd-delete" class="btn btn-danger">${I18N.t('delete')}</button>
        </div>
      </div>`;

    App.openModal(person.name, html, (body) => {
      body.querySelectorAll('[data-jump-order]').forEach((row) => {
        row.addEventListener('click', () => {
          if (window.CarnationOrders) {
            window.CarnationOrders.openOrderDetail(row.dataset.jumpOrder);
          }
        });
      });

      body.querySelectorAll('[data-jump-design]').forEach((row) => {
        row.addEventListener('click', () => {
          if (window.CarnationDesigns && typeof window.CarnationDesigns.openDesignById === 'function') {
            window.CarnationDesigns.openDesignById(row.dataset.jumpDesign);
          }
        });
      });

      const newOrderBtn = body.querySelector('#pd-new-order');
      if (newOrderBtn) {
        newOrderBtn.addEventListener('click', () => {
          if (window.CarnationOrders) {
            window.CarnationOrders.openOrderForm({ prefillCustomerId: person.id });
          }
        });
      }

      body.querySelector('#pd-edit').addEventListener('click', () => {
        openPersonForm(type, person);
      });

      body.querySelector('#pd-delete').addEventListener('click', async () => {
        if (!window.confirm(I18N.t('confirmDelete'))) return;
        await DB.delete(store, person.id);
        App.closeModal();
        App.showToast(I18N.t('deletedOk'));
        await App.refreshAll();
      });
    });
  }

  function cap(s) {
    return s ? s.charAt(0).toUpperCase() + s.slice(1) : 'New';
  }

  function wireCardClicks(container) {
    container.querySelectorAll('[data-open-person]').forEach((card) => {
      card.addEventListener('click', () => {
        openPersonDetail(card.dataset.openPerson, card.dataset.personId);
      });
    });
    container.querySelectorAll('[data-new-order-for]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (window.CarnationOrders) {
          window.CarnationOrders.openOrderForm({ prefillCustomerId: btn.dataset.newOrderFor });
        }
      });
    });
  }

  async function render() {
    const custEl = document.getElementById('customers-list');
    const karEl = document.getElementById('karigars-list');
    const talEl = document.getElementById('tailors-list');
    if (!custEl || !karEl || !talEl) return;

    const [customers, artisans, tailors, orders] = await Promise.all([
      DB.getAll('customers'),
      DB.getAll('artisans'),
      DB.getAll('tailors'),
      DB.getAll('orders')
    ]);

    const cBadge = document.getElementById('count-customers');
    const kBadge = document.getElementById('count-karigars');
    const tBadge = document.getElementById('count-tailors');
    if (cBadge) cBadge.textContent = String(customers.length);
    if (kBadge) kBadge.textContent = String(artisans.length);
    if (tBadge) tBadge.textContent = String(tailors.length);

    const cQuery = (document.getElementById('customers-search')?.value || '').trim().toLowerCase();
    const kQuery = (document.getElementById('karigars-search')?.value || '').trim().toLowerCase();
    const tQuery = (document.getElementById('tailors-search')?.value || '').trim().toLowerCase();

    // Dynamic role filter chips in People -> Karigars
    const roleStrip = document.getElementById('karigars-role-strip');
    const roleMap = new Map();
    artisans.forEach((k) => {
      const sp = String(k && k.specialty || '').trim();
      if (!sp) return;
      const n = normVal(sp);
      if (!roleMap.has(n)) roleMap.set(n, { label: sp, count: 0 });
      roleMap.get(n).count += 1;
    });
    if (activeKarigarRole !== 'all' && !roleMap.has(activeKarigarRole)) {
      activeKarigarRole = 'all';
    }
    if (roleStrip) {
      if (roleMap.size === 0) {
        roleStrip.classList.add('hidden');
        roleStrip.innerHTML = '';
      } else {
        roleStrip.classList.remove('hidden');
        const chips = [
          `<button type="button" class="stage-chip ${activeKarigarRole === 'all' ? 'active' : ''}" data-kar-role="all"><span>${App.escapeHtml(I18N.t('stageAll'))}</span><span class="chip-count">${artisans.length}</span></button>`
        ];
        roleMap.forEach((info, key) => {
          chips.push(
            `<button type="button" class="stage-chip ${activeKarigarRole === key ? 'active' : ''}" data-kar-role="${App.escapeHtml(key)}"><span>${App.escapeHtml(info.label)}</span><span class="chip-count">${info.count}</span></button>`
          );
        });
        roleStrip.innerHTML = chips.join('');
        roleStrip.querySelectorAll('[data-kar-role]').forEach((btn) => {
          btn.addEventListener('click', () => {
            activeKarigarRole = btn.dataset.karRole || 'all';
            render();
          });
        });
      }
    }

    const fCust = customers
      .filter((p) => !cQuery || `${p.name} ${p.phone || ''} ${p.address || ''}`.toLowerCase().includes(cQuery))
      .sort((a, b) => (a.name || '').localeCompare(b.name || ''));
    const fKar = artisans
      .filter((p) => {
        if (!p) return false;
        if (activeKarigarRole !== 'all' && normVal(p.specialty) !== activeKarigarRole) return false;
        return !kQuery || `${p.name} ${p.phone || ''} ${p.specialty || ''} ${p.notes || ''}`.toLowerCase().includes(kQuery);
      })
      .sort((a, b) => (a.name || '').localeCompare(b.name || ''));
    const fTal = tailors
      .filter((p) => !tQuery || `${p.name} ${p.phone || ''} ${p.specialty || ''} ${p.notes || ''}`.toLowerCase().includes(tQuery))
      .sort((a, b) => (a.name || '').localeCompare(b.name || ''));

    custEl.innerHTML = fCust.length
      ? fCust.map((p) => buildPersonCard('customer', p, orders.filter((o) => o && o.customerId === p.id))).join('')
      : renderEmptyState('noCustomersTitle', 'noCustomersDesc');

    karEl.innerHTML = fKar.length
      ? fKar.map((p) => buildPersonCard('karigar', p, orders.filter((o) => o && o.karigarId === p.id))).join('')
      : renderEmptyState('noKarigarsTitle', 'noKarigarsDesc');

    talEl.innerHTML = fTal.length
      ? fTal.map((p) => buildPersonCard('tailor', p, orders.filter((o) => o && o.tailorId === p.id))).join('')
      : renderEmptyState('noTailorsTitle', 'noTailorsDesc');

    wireCardClicks(custEl);
    wireCardClicks(karEl);
    wireCardClicks(talEl);

    // Vendors tab
    await renderVendors(orders);
  }

  /* ======================================================================
     Structured Vendors / Shopkeepers (meta.vendorsCatalog) — v1.6.1
     ====================================================================== */
  let vendorsCache = [];

  function normVal(s) {
    return App && App.normalizeText ? App.normalizeText(s) : String(s || '').trim().toLowerCase().replace(/\s+/g, ' ');
  }

  function normPhoneVal(s) {
    return App && App.normalizePhone ? App.normalizePhone(s) : String(s || '').replace(/\D/g, '');
  }

  async function initVendors() {
    try {
      const raw = await DB.getMeta('vendorsCatalog', []);
      vendorsCache = Array.isArray(raw) ? raw.filter((v) => v && typeof v === 'object' && v.id) : [];
    } catch (err) {
      console.warn('[CarnationPeople] initVendors warning:', err);
      vendorsCache = [];
    }
    return vendorsCache;
  }

  function getVendors() {
    return [...vendorsCache];
  }

  function formatVendorLabel(v) {
    if (!v || !v.name) return '';
    let label = String(v.name).trim();
    const market = String(v.market || '').trim();
    const address = String(v.address || '').trim();
    if (market) label += ` (${market})`;
    if (address) label += ` • ${address}`;
    return label;
  }

  function isDuplicateVendor(candidate, existingList, excludeId = null) {
    if (!candidate) return false;
    const cName = normVal(candidate.name);
    const cMarket = normVal(candidate.market);
    const cAddress = normVal(candidate.address);
    const cPhone = normPhoneVal(candidate.phone);
    const list = Array.isArray(existingList) ? existingList : [];

    return list.some((other) => {
      if (!other || (excludeId && other.id === excludeId)) return false;
      const oPhone = normPhoneVal(other.phone);
      if (cPhone.length >= 7 && oPhone === cPhone) return true;
      return (
        cName &&
        normVal(other.name) === cName &&
        normVal(other.market) === cMarket &&
        normVal(other.address) === cAddress
      );
    });
  }

  function findVendorByValue(val) {
    const raw = String(val || '').trim();
    if (!raw) return null;
    const n = normVal(raw);
    return (
      vendorsCache.find((v) => v.id === raw) ||
      vendorsCache.find((v) => normVal(formatVendorLabel(v)) === n) ||
      vendorsCache.find((v) => normVal(v.name) === n) ||
      null
    );
  }

  function buildVendorOptions(selectedValue = '', placeholder = '') {
    const sel = String(selectedValue || '').trim();
    const selNorm = normVal(sel);
    const ph = placeholder || I18N.t('selectVendor');
    let matched = false;

    const sortedVendors = [...vendorsCache].sort((a, b) => (a.name || '').localeCompare(b.name || ''));
    const vendorOpts = sortedVendors
      .map((v) => {
        const label = formatVendorLabel(v);
        const isSel = selNorm && (normVal(label) === selNorm || normVal(v.name) === selNorm || v.id === sel);
        if (isSel) matched = true;
        return `<option value="${App.escapeHtml(label)}" ${isSel ? 'selected' : ''}>${App.escapeHtml(label)}</option>`;
      })
      .join('');

    const markets =
      window.CarnationMaster && typeof window.CarnationMaster.getList === 'function'
        ? window.CarnationMaster.getList('markets')
        : [];
    const marketOpts = markets
      .map((m) => {
        const isSel = !matched && selNorm && normVal(m) === selNorm;
        if (isSel) matched = true;
        return `<option value="${App.escapeHtml(m)}" ${isSel ? 'selected' : ''}>${App.escapeHtml(m)}</option>`;
      })
      .join('');

    let html = `<option value="">${App.escapeHtml(ph)}</option>`;
    if (vendorOpts) {
      html += `<optgroup label="${App.escapeHtml(I18N.t('optgroupVendors'))}">${vendorOpts}</optgroup>`;
    }
    if (marketOpts) {
      html += `<optgroup label="${App.escapeHtml(I18N.t('optgroupMarkets'))}">${marketOpts}</optgroup>`;
    }
    if (sel && !matched) {
      html += `<option value="${App.escapeHtml(sel)}" selected>${App.escapeHtml(sel)}</option>`;
    }
    return html;
  }

  function syncVendorSelects(preferredSelectEl = null, selectValue = null) {
    document.querySelectorAll('select[data-vendor-select]').forEach((selEl) => {
      const prevVal = selEl.value;
      const nextVal = selEl === preferredSelectEl && selectValue !== null ? selectValue : prevVal;
      selEl.innerHTML = buildVendorOptions(nextVal, I18N.t('selectVendor'));
      if (nextVal) selEl.value = nextVal;
    });
  }

  function orderMatchesVendor(order, v) {
    if (!order || !v) return false;
    if (order.vendorId && order.vendorId === v.id) return true;
    const vLabel = normVal(formatVendorLabel(v));
    const vName = normVal(v.name);
    const oVendor = normVal(order.vendor);
    if (oVendor && (oVendor === vLabel || oVendor === vName)) return true;
    if (Array.isArray(order.fabricItems)) {
      return order.fabricItems.some((it) => {
        const iv = normVal(it && it.vendor);
        return iv && (iv === vLabel || iv === vName);
      });
    }
    return false;
  }

  function designMatchesVendor(design, v) {
    if (!design || !v || !Array.isArray(design.fabricItems)) return false;
    const vLabel = normVal(formatVendorLabel(v));
    const vName = normVal(v.name);
    return design.fabricItems.some((it) => {
      const iv = normVal(it && it.vendor);
      return iv && (iv === vLabel || iv === vName);
    });
  }

  function buildVendorCard(v, linkedOrdersCount, linkedDesignsCount = 0) {
    const waNum = App.formatWaPhone(v.phone);
    const metaParts = [];
    if (v.address) metaParts.push(v.address);
    if (v.specialty) metaParts.push(v.specialty);
    const subtitle = metaParts.join(' • ');

    return `
      <div class="item-card" data-open-vendor="${App.escapeHtml(v.id)}">
        <div class="item-card-row">
          <div class="item-thumb-placeholder">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
              <polyline points="9 22 9 12 15 12 15 22"></polyline>
            </svg>
          </div>
          <div class="item-card-body">
            <div class="item-card-head">
              <h4 class="item-title">${App.escapeHtml(v.name)}</h4>
              ${v.market ? `<span class="meta-tag gold">${App.escapeHtml(v.market)}</span>` : ''}
            </div>
            ${subtitle ? `<p class="item-subtitle">${App.escapeHtml(subtitle)}</p>` : ''}
            <div class="item-meta">
              <span class="meta-tag">${I18N.t('ordersCountLabel')}: ${linkedOrdersCount}</span>
              ${linkedDesignsCount > 0 ? `<span class="meta-tag design-orders-chip">${I18N.t('vendorDesignsCountLabel')}: ${linkedDesignsCount}</span>` : ''}
              ${v.phone ? `<span class="meta-tag">${App.escapeHtml(v.phone)}</span>` : ''}
            </div>
          </div>
        </div>
        ${
          waNum
            ? `<div class="item-card-foot">
                <a href="https://wa.me/${waNum}" target="_blank" rel="noopener" class="btn btn-wa btn-sm" onclick="event.stopPropagation()">${I18N.t('whatsapp')}</a>
                <span></span>
              </div>`
            : ''
        }
      </div>`;
  }

  async function renderVendors(preloadedOrders = null) {
    const venEl = document.getElementById('vendors-list');
    const vBadge = document.getElementById('count-vendors');
    if (vBadge) vBadge.textContent = String(vendorsCache.length);
    if (!venEl) return;

    const [orders, designs] = await Promise.all([
      preloadedOrders ? Promise.resolve(preloadedOrders) : DB.getAll('orders'),
      DB.getAll('designs')
    ]);
    const q = (document.getElementById('vendors-search')?.value || '').trim().toLowerCase();
    const filtered = vendorsCache
      .filter((v) => !q || `${v.name} ${v.market || ''} ${v.address || ''} ${v.phone || ''} ${v.specialty || ''}`.toLowerCase().includes(q))
      .sort((a, b) => (a.name || '').localeCompare(b.name || ''));

    venEl.innerHTML = filtered.length
      ? filtered
          .map((v) =>
            buildVendorCard(
              v,
              orders.filter((o) => orderMatchesVendor(o, v)).length,
              (designs || []).filter((d) => designMatchesVendor(d, v)).length
            )
          )
          .join('')
      : renderEmptyState('noVendorsTitle', 'noVendorsDesc');

    venEl.querySelectorAll('[data-open-vendor]').forEach((card) => {
      card.addEventListener('click', () => openVendorDetail(card.dataset.openVendor));
    });
  }

  async function openVendorForm(existing = null, onSaved = null, opts = {}) {
    const useSubModal = Boolean(opts && opts.useSubModal);
    const isEdit = Boolean(existing && existing.id);
    const v = existing || {};
    const excludeId = isEdit ? v.id : null;
    await initVendors();
    const preloadedExisting = vendorsCache.filter((x) => x && x.id !== excludeId);
    const markets =
      window.CarnationMaster && typeof window.CarnationMaster.getList === 'function'
        ? window.CarnationMaster.getList('markets')
        : [];

    const marketFieldHtml = !useSubModal && window.CarnationMaster
      ? window.CarnationMaster.renderCombo({
          id: 'vf-market',
          name: 'market',
          listKey: 'markets',
          value: v.market || '',
          placeholder: I18N.t('selectMarket')
        })
      : `<select id="vf-market" name="market" class="form-select">
          <option value="">${App.escapeHtml(I18N.t('selectMarket'))}</option>
          ${markets
            .map((m) => `<option value="${App.escapeHtml(m)}" ${normVal(m) === normVal(v.market) && v.market ? 'selected' : ''}>${App.escapeHtml(m)}</option>`)
            .join('')}
        </select>
        <input id="vf-new-market" name="newMarket" type="text" class="form-input" style="margin-top:6px;" placeholder="${App.escapeHtml(I18N.t('newMarketOptionalPlaceholder'))}">`;

    const html = `
      <form id="vendor-form" class="form-stack">
        <div class="form-field">
          <label class="form-label" for="vf-name">${I18N.t('vendorShopNameLabel')} *</label>
          <input id="vf-name" name="name" type="text" class="form-input" required value="${App.escapeHtml(v.name || '')}" autocomplete="off">
          <div id="vf-name-hint" class="live-match-hint hidden"></div>
        </div>

        <div class="form-field">
          <label class="form-label" for="vf-market">${I18N.t('vendorMarketLabel')}</label>
          ${marketFieldHtml}
        </div>

        <div class="form-field">
          <label class="form-label" for="vf-address">${I18N.t('vendorAddressLabel')}</label>
          <input id="vf-address" name="address" type="text" class="form-input" value="${App.escapeHtml(v.address || '')}" placeholder="e.g. Shop #14, First Floor">
        </div>

        <div class="form-field">
          <label class="form-label" for="vf-phone">${I18N.t('fieldPhone')}</label>
          <input id="vf-phone" name="phone" type="tel" class="form-input" value="${App.escapeHtml(v.phone || '')}" placeholder="03XX-XXXXXXX" autocomplete="off">
          <div id="vf-phone-hint" class="live-match-hint hidden"></div>
        </div>

        <div class="form-field">
          <label class="form-label" for="vf-specialty">${I18N.t('vendorSpecialtyLabel')}</label>
          <input id="vf-specialty" name="specialty" type="text" class="form-input" value="${App.escapeHtml(v.specialty || '')}" placeholder="${App.escapeHtml(I18N.t('vendorSpecialtyPlaceholder'))}">
        </div>

        <div class="form-field">
          <label class="form-label" for="vf-notes">${I18N.t('fieldNotes')}</label>
          <textarea id="vf-notes" name="notes" class="form-textarea">${App.escapeHtml(v.notes || '')}</textarea>
        </div>

        <div class="form-actions">
          <button type="button" class="btn btn-outline" id="vf-cancel">${I18N.t('cancel')}</button>
          <button type="submit" class="btn btn-primary">${I18N.t('save')}</button>
        </div>
      </form>`;

    const opener = useSubModal ? App.openSubModal : App.openModal;
    const closer = useSubModal ? App.closeSubModal : App.closeModal;

    opener(I18N.t(isEdit ? 'editVendorTitle' : 'addVendorTitle'), html, (body) => {
      if (!useSubModal && window.CarnationMaster) window.CarnationMaster.bindCombos(body);
      if (window.CarnationNotes) {
        window.CarnationNotes.attach(body, body.querySelector('#vf-notes'), { head: 'vendor', allowManage: !useSubModal });
      }

      if (App.attachLiveMatchHint) {
        App.attachLiveMatchHint(body.querySelector('#vf-name'), body.querySelector('#vf-name-hint'), {
          getItems: () => preloadedExisting,
          getLabel: (item) => formatVendorLabel(item),
          getMatchValue: (item) => item.name || '',
          minChars: 2
        });
        App.attachLiveMatchHint(body.querySelector('#vf-phone'), body.querySelector('#vf-phone-hint'), {
          getItems: () => preloadedExisting,
          getLabel: (item) => formatVendorLabel(item),
          getMatchValue: (item) => item.phone || '',
          minChars: 4,
          mode: 'phone'
        });
      }

      body.querySelector('#vf-cancel').addEventListener('click', closer);
      body.querySelector('#vendor-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        try {
          const form = e.target;
          const name = form.querySelector('[name="name"]')?.value.trim() || '';
          if (!name) {
            App.showToast(I18N.t('requiredName'), true);
            return;
          }

          let market = form.querySelector('[name="market"]')?.value.trim() || '';
          const newMarket = form.querySelector('[name="newMarket"]')?.value.trim() || '';
          if (newMarket) {
            market = newMarket;
            if (window.CarnationMaster && typeof window.CarnationMaster.addItem === 'function') {
              await window.CarnationMaster.addItem('markets', newMarket);
            }
          }

          const address = form.querySelector('[name="address"]')?.value.trim() || '';
          const phone = form.querySelector('[name="phone"]')?.value.trim() || '';
          const specialty = form.querySelector('[name="specialty"]')?.value.trim() || '';
          const notes = form.querySelector('[name="notes"]')?.value.trim() || '';

          const candidate = { name, market, address, phone };
          if (isDuplicateVendor(candidate, vendorsCache, excludeId)) {
            App.showToast(I18N.t('duplicateVendor'), true);
            return;
          }

          const record = {
            id: isEdit ? v.id : App.generateId('ven'),
            name,
            market,
            address,
            phone,
            specialty,
            notes,
            createdAt: v.createdAt || new Date().toISOString(),
            updatedAt: new Date().toISOString()
          };

          const nextList = isEdit
            ? vendorsCache.map((item) => (item.id === record.id ? record : item))
            : [...vendorsCache, record];
          vendorsCache = nextList;
          await DB.setMeta('vendorsCatalog', vendorsCache);
          if (window.CarnationNotes && record.notes) {
            await window.CarnationNotes.autoLearn('vendor', record.notes);
          }

          syncVendorSelects(null, null);
          App.showToast(I18N.t('savedOk'));
          await App.refreshAll();

          if (typeof onSaved === 'function') {
            if (useSubModal) closer();
            onSaved(record);
          } else {
            closer();
          }
        } catch (err) {
          console.error('[Vendor Save Error]', err);
          App.showToast(err && err.message ? err.message : 'Save failed', true);
        }
      });
    });
  }

  async function openVendorDetail(vendorId) {
    await initVendors();
    const v = vendorsCache.find((item) => item.id === vendorId);
    if (!v) return;
    const [orders, quotes, designs] = await Promise.all([
      DB.getAll('orders'),
      DB.getMeta('rateQuotes', []),
      DB.getAll('designs')
    ]);

    const linked = orders.filter((o) => orderMatchesVendor(o, v));
    const linkedDesigns = (designs || []).filter((d) => designMatchesVendor(d, v));
    const waNum = App.formatWaPhone(v.phone);
    const vLabelNorm = normVal(formatVendorLabel(v));
    const vNameNorm = normVal(v.name);

    const rateRows = [];
    orders.forEach((o) => {
      if (!o || !Array.isArray(o.fabricItems) || o.status === 'cancelled') return;
      o.fabricItems.forEach((it) => {
        if (!it || Number(it.rate) <= 0) return;
        const iv = normVal(it.vendor || o.vendor);
        if (iv && (iv === vLabelNorm || iv === vNameNorm || o.vendorId === v.id)) {
          const fabLabel = window.CarnationFabric
            ? window.CarnationFabric.formatFabricWithVariety(it.fabric || o.fabricNotes, it.variety || o.fabricVariety)
            : (it.fabric || o.fabricNotes || '—');
          rateRows.push({
            source: o.orderCode || '—',
            isDesign: false,
            designId: '',
            orderId: o.id || '',
            label: fabLabel || '—',
            rate: Number(it.rate) || 0,
            unit: it.unit || 'yds',
            date: (o.createdAt || '').slice(0, 10)
          });
        }
      });
    });
    (designs || []).forEach((d) => {
      if (!d || !Array.isArray(d.fabricItems)) return;
      d.fabricItems.forEach((it) => {
        if (!it || Number(it.rate) <= 0) return;
        const iv = normVal(it.vendor);
        if (iv && (iv === vLabelNorm || iv === vNameNorm)) {
          const fabLabel = window.CarnationFabric
            ? window.CarnationFabric.formatFabricWithVariety(it.fabric || d.fabricNotes, it.variety || d.fabricVariety)
            : (it.fabric || d.fabricNotes || '—');
          rateRows.push({
            source: d.code || 'DSN',
            isDesign: true,
            designId: d.id || '',
            orderId: '',
            label: fabLabel || '—',
            rate: Number(it.rate) || 0,
            unit: it.unit || 'yds',
            date: (d.updatedAt || d.createdAt || '').slice(0, 10)
          });
        }
      });
    });
    (Array.isArray(quotes) ? quotes : []).forEach((q) => {
      if (!q || q.category !== 'fabric' || Number(q.rate) <= 0) return;
      const qv = normVal(q.vendorOrParty);
      if (qv && (qv === vLabelNorm || qv === vNameNorm)) {
        const fabLabel = window.CarnationFabric
          ? window.CarnationFabric.formatFabricWithVariety(q.itemName, q.variety)
          : (q.itemName || '—');
        rateRows.push({
          source: I18N.t('compareSourceQuote'),
          isDesign: false,
          designId: '',
          orderId: '',
          label: fabLabel || '—',
          rate: Number(q.rate) || 0,
          unit: q.unit || 'yds',
          date: (q.date || q.createdAt || '').slice(0, 10)
        });
      }
    });
    rateRows.sort((a, b) => (b.date || '').localeCompare(a.date || ''));

    const ordersHtml = linked.length
      ? linked
          .map(
            (o) => `
          <div class="linked-order-row" data-jump-order="${App.escapeHtml(o.id)}">
            <div>
              <strong>${App.escapeHtml(o.orderCode || '')} — ${App.escapeHtml(o.designName || o.garmentType || '')}</strong>
              <div class="card-sub">${I18N.t(`stage${cap(o.status || 'new')}`)} ${o.deliveryDate ? `• ${App.escapeHtml(o.deliveryDate)}` : ''}</div>
            </div>
            <span class="amount-text money-value">${App.formatMoney(o.fabricCost || 0)}</span>
          </div>`
          )
          .join('')
      : `<p class="card-sub">${I18N.t('noCustomerOrders')}</p>`;

    const designsHtml = linkedDesigns.length
      ? `<div class="detail-section">
          <h4 class="detail-section-title">${App.escapeHtml(I18N.t('linkedDesignsTitle'))} (${linkedDesigns.length})</h4>
          ${linkedDesigns
            .map(
              (d) => `
            <div class="linked-order-row" data-jump-design="${App.escapeHtml(d.id)}">
              <div>
                <strong>${App.escapeHtml(d.code ? d.code + ' — ' : '')}${App.escapeHtml(d.name || '')}</strong>
                <div class="card-sub">${App.escapeHtml([d.garmentType, d.craft].filter(Boolean).join(' • ') || '—')}</div>
              </div>
              <span class="source-pill is-design">${App.escapeHtml(d.code || 'DSN')}</span>
            </div>`
            )
            .join('')}
        </div>`
      : '';

    const ratesHtml = rateRows.length
      ? `<div class="detail-section">
          <h4 class="detail-section-title">${I18N.t('vendorRatesHistoryTitle')} (${rateRows.length})</h4>
          <div class="compare-rows-wrap">
            ${rateRows
              .slice(0, 15)
              .map(
                (r) => `
              <div class="compare-rate-row ${r.designId || r.orderId ? 'is-clickable' : ''}" ${r.designId ? `data-jump-design="${App.escapeHtml(r.designId)}"` : (r.orderId ? `data-jump-order="${App.escapeHtml(r.orderId)}"` : '')}>
                <div class="compare-rate-main">
                  <div class="compare-rate-top">
                    <strong>${App.escapeHtml(r.label)}</strong>
                    <span class="source-pill ${r.isDesign ? 'is-design' : ''}">${App.escapeHtml(r.source)}</span>
                  </div>
                  ${r.date ? `<div class="compare-rate-meta">${App.escapeHtml(r.date)}</div>` : ''}
                </div>
                <div class="compare-rate-right">
                  <strong class="money-value">${App.formatMoney(r.rate)}/${App.escapeHtml(r.unit)}</strong>
                </div>
              </div>`
              )
              .join('')}
          </div>
        </div>`
      : '';

    const html = `
      <div class="detail-section">
        <div class="detail-kv-grid">
          <div class="detail-kv"><span>${I18N.t('vendorShopNameLabel')}</span><strong>${App.escapeHtml(v.name)}</strong></div>
          <div class="detail-kv"><span>${I18N.t('vendorMarketLabel')}</span><strong>${App.escapeHtml(v.market || '—')}</strong></div>
          <div class="detail-kv"><span>${I18N.t('vendorAddressLabel')}</span><strong>${App.escapeHtml(v.address || '—')}</strong></div>
          <div class="detail-kv"><span>${I18N.t('fieldPhone')}</span><strong>${App.escapeHtml(v.phone || '—')}</strong></div>
          ${v.specialty ? `<div class="detail-kv" style="grid-column:1 / -1;"><span>${I18N.t('vendorSpecialtyLabel')}</span><strong>${App.escapeHtml(v.specialty)}</strong></div>` : ''}
        </div>
        ${v.notes ? `<p class="card-sub" style="margin-top:8px;">${App.escapeHtml(v.notes)}</p>` : ''}
      </div>

      <div class="detail-section">
        <h4 class="detail-section-title">${I18N.t('linkedOrdersTitle')} (${linked.length})</h4>
        ${ordersHtml}
      </div>

      ${designsHtml}

      ${ratesHtml}

      <div class="form-stack">
        ${waNum ? `<a href="https://wa.me/${waNum}" target="_blank" rel="noopener" class="btn btn-wa">${I18N.t('whatsapp')}</a>` : ''}
        <div class="form-actions">
          <button type="button" id="vd-edit" class="btn btn-outline">${I18N.t('edit')}</button>
          <button type="button" id="vd-delete" class="btn btn-danger">${I18N.t('delete')}</button>
        </div>
      </div>`;

    App.openModal(v.name, html, (body) => {
      body.querySelectorAll('[data-jump-order]').forEach((row) => {
        row.addEventListener('click', () => {
          if (window.CarnationOrders) {
            window.CarnationOrders.openOrderDetail(row.dataset.jumpOrder);
          }
        });
      });
      body.querySelectorAll('[data-jump-design]').forEach((row) => {
        row.addEventListener('click', () => {
          if (window.CarnationDesigns && typeof window.CarnationDesigns.openDesignById === 'function') {
            window.CarnationDesigns.openDesignById(row.dataset.jumpDesign);
          }
        });
      });
      body.querySelector('#vd-edit')?.addEventListener('click', () => openVendorForm(v));
      body.querySelector('#vd-delete')?.addEventListener('click', async () => {
        if (!window.confirm(I18N.t('confirmDelete'))) return;
        vendorsCache = vendorsCache.filter((item) => item.id !== v.id);
        await DB.setMeta('vendorsCatalog', vendorsCache);
        syncVendorSelects(null, null);
        App.closeModal();
        App.showToast(I18N.t('deletedOk'));
        await App.refreshAll();
      });
    });
  }

  function bindStaticControls() {
    document.getElementById('btn-add-customer')?.addEventListener('click', () => openPersonForm('customer'));
    document.getElementById('btn-add-karigar')?.addEventListener('click', () => openPersonForm('karigar'));
    document.getElementById('btn-add-tailor')?.addEventListener('click', () => openPersonForm('tailor'));
    document.getElementById('btn-add-vendor')?.addEventListener('click', () => openVendorForm(null));
    document.getElementById('customers-search')?.addEventListener('input', render);
    document.getElementById('karigars-search')?.addEventListener('input', render);
    document.getElementById('tailors-search')?.addEventListener('input', render);
    document.getElementById('vendors-search')?.addEventListener('input', () => renderVendors());
  }

  function formatWorkerLabel(person, fallbackRole = '') {
    if (!person) return '';
    const role = person.specialty || fallbackRole;
    return `${person.name || ''}${role ? ` (${role})` : ''}`;
  }

  function renderWorkerReminderHtml(person, fallbackRole = '') {
    if (!person) return '';
    const role = String(person.specialty || fallbackRole || '').trim();
    const notes = String(person.notes || '').trim();
    if (!role && !notes) return '';
    return `
      <div class="worker-reminder-top">
        <span class="worker-reminder-label">✨ ${App.escapeHtml(I18N.t('workerReminderLabel'))}</span>
        ${role ? `<span class="meta-tag gold">${App.escapeHtml(role)}</span>` : ''}
      </div>
      ${
        notes
          ? `<div class="worker-reminder-notes">${App.escapeHtml(notes)}</div>`
          : `<div class="worker-reminder-notes is-empty">${App.escapeHtml(I18N.t('workerNoNotesHint'))}</div>`
      }`;
  }

  document.addEventListener('DOMContentLoaded', bindStaticControls);

  window.CarnationPeople = {
    MEASUREMENT_FIELDS,
    render,
    openPersonForm,
    openCustomerForm: (existing, onSaved) => openPersonForm('customer', existing, onSaved),
    openKarigarForm: (existing, onSaved) => openPersonForm('karigar', existing, onSaved),
    openTailorForm: (existing, onSaved) => openPersonForm('tailor', existing, onSaved),
    openPersonDetail,
    renderMeasurementInputs,
    collectMeasurements,
    formatWorkerLabel,
    renderWorkerReminderHtml,
    initVendors,
    getVendors,
    formatVendorLabel,
    isDuplicateVendor,
    findVendorByValue,
    buildVendorOptions,
    syncVendorSelects,
    openVendorForm,
    openVendorDetail
  };
})();
