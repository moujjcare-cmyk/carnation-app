/**
 * Carnation By Hina — Orders Core & 6-Stage Pipeline
 * Auto-fills saved customer measurements & design library presets.
 * Ready for Phase 3 Order Diary Timeline & 3 Role-Based Slips.
 */
(function () {
  const DB = window.CarnationDB;
  const I18N = window.CarnationI18n;
  const App = window.CarnationApp;

  const STAGES = ['new', 'fabric', 'karigar', 'tailor', 'ready', 'delivered'];
  let activeStageFilter = 'all';

  function stageLabel(stage) {
    const map = {
      all: 'stageAll',
      new: 'stageNew',
      fabric: 'stageFabric',
      karigar: 'stageKarigar',
      tailor: 'stageTailor',
      ready: 'stageReady',
      delivered: 'stageDelivered'
    };
    return I18N.t(map[stage] || 'stageNew');
  }

  function isOverdue(order) {
    if (!order || !order.deliveryDate || order.status === 'delivered') return false;
    const today = new Date().toISOString().slice(0, 10);
    return order.deliveryDate < today;
  }

  async function nextOrderCode() {
    const last = Number(await DB.getMeta('lastOrderNum', 0)) || 0;
    const orders = await DB.getAll('orders');
    const maxNum = Math.max(last, orders.length);
    return { code: `CRN-${String(maxNum + 1).padStart(4, '0')}`, num: maxNum + 1 };
  }

  function buildOptionList(items, selectedId, placeholderText, extraLabelFn) {
    return (
      `<option value="">${App.escapeHtml(placeholderText)}</option>` +
      items
        .map((item) => {
          const label = extraLabelFn ? extraLabelFn(item) : item.name;
          return `<option value="${App.escapeHtml(item.id)}" ${item.id === selectedId ? 'selected' : ''}>${App.escapeHtml(label)}</option>`;
        })
        .join('')
    );
  }

  async function openOrderForm(opts = {}) {
    const [customers, artisans, tailors, designs] = await Promise.all([
      DB.getAll('customers'),
      DB.getAll('artisans'),
      DB.getAll('tailors'),
      DB.getAll('designs')
    ]);

    const existing = opts.order || null;
    const isEdit = Boolean(existing && existing.id);
    const o = existing ? { ...existing } : {};

    let orderCode = o.orderCode || '';
    let generatedNum = null;
    if (!isEdit) {
      const next = await nextOrderCode();
      orderCode = next.code;
      generatedNum = next.num;
    }

    const prefillCustomerId = o.customerId || opts.prefillCustomerId || '';
    const prefillDesignId = o.designId || opts.prefillDesignId || '';
    const selectedCustomer = customers.find((c) => c.id === prefillCustomerId) || null;
    const selectedDesign = designs.find((d) => d.id === prefillDesignId) || null;

    let currentPhoto = o.photo || (selectedDesign ? selectedDesign.photo || '' : '');
    const initialMeasurements =
      o.measurements && Object.keys(o.measurements).length > 0
        ? o.measurements
        : (selectedCustomer && selectedCustomer.measurements) || {};

    const initialDesignName = o.designName || (selectedDesign ? selectedDesign.name : '');
    const initialGarment = o.garmentType || (selectedDesign ? selectedDesign.garmentType : '');
    const initialFabric = o.fabricNotes || (selectedDesign ? selectedDesign.fabricNotes : '');
    const initialTotal = o.totalAmount !== undefined ? o.totalAmount : (selectedDesign ? selectedDesign.estPrice || '' : '');
    const initialAdvance = o.advanceAmount !== undefined ? o.advanceAmount : '';

    const People = window.CarnationPeople;
    const measurementsHtml = People ? People.renderMeasurementInputs(initialMeasurements, 'om_') : '';

    const placeholderIcon = `<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="3"></rect><circle cx="9" cy="9" r="2"></circle><path d="m21 15-4.5-4.5L5 21"></path></svg>`;

    const html = `
      <form id="order-form" class="form-stack">
        <div class="form-grid-2">
          <div class="form-field">
            <label class="form-label" for="of-code">${I18N.t('orderCodeLabel')}</label>
            <input id="of-code" name="orderCode" type="text" class="form-input" value="${App.escapeHtml(orderCode)}">
          </div>
          <div class="form-field">
            <label class="form-label" for="of-status">${I18N.t('orderStageLabel')}</label>
            <select id="of-status" name="status" class="form-select">
              ${STAGES.map((s) => `<option value="${s}" ${(o.status || 'new') === s ? 'selected' : ''}>${stageLabel(s)}</option>`).join('')}
            </select>
          </div>
        </div>

        <div class="form-field">
          <label class="form-label" for="of-customer">${I18N.t('orderCustomerLabel')}</label>
          <div class="inline-select-row">
            <select id="of-customer" name="customerId" class="form-select">
              ${buildOptionList(customers, prefillCustomerId, I18N.t('selectCustomer'), (c) => `${c.name}${c.phone ? ' (' + c.phone + ')' : ''}`)}
            </select>
            <button type="button" id="of-quick-customer" class="btn btn-outline" style="padding-inline:12px;" title="${I18N.t('addCustomerTitle')}">+</button>
          </div>
        </div>

        <div class="form-field">
          <label class="form-label" for="of-design-select">${I18N.t('orderDesignLabel')}</label>
          <select id="of-design-select" name="designId" class="form-select">
            ${buildOptionList(designs, prefillDesignId, I18N.t('selectDesign'), (d) => `${d.code ? d.code + ' — ' : ''}${d.name}`)}
          </select>
        </div>

        <div class="photo-upload-box">
          <div id="of-preview-wrap">
            ${currentPhoto ? `<img src="${currentPhoto}" alt="Order" class="photo-preview">` : `<div class="item-thumb-placeholder" style="width:68px;height:68px;">${placeholderIcon}</div>`}
          </div>
          <div style="display:flex; flex-direction:column; gap:6px; flex:1;">
            <label class="form-label">${I18N.t('orderPhotoLabel')}</label>
            <div style="display:flex; gap:6px; flex-wrap:wrap;">
              <button type="button" id="of-choose-photo" class="btn btn-outline btn-sm">${I18N.t('choosePhoto')}</button>
              <button type="button" id="of-remove-photo" class="btn btn-danger btn-sm ${currentPhoto ? '' : 'hidden'}">${I18N.t('removePhoto')}</button>
            </div>
            <input type="file" id="of-photo-input" accept="image/*" class="hidden">
          </div>
        </div>

        <div class="form-grid-2">
          <div class="form-field">
            <label class="form-label" for="of-design-name">${I18N.t('orderDesignNameLabel')}</label>
            <input id="of-design-name" name="designName" type="text" class="form-input" value="${App.escapeHtml(initialDesignName)}">
          </div>
          <div class="form-field">
            <label class="form-label" for="of-garment">${I18N.t('orderGarmentTypeLabel')}</label>
            <input id="of-garment" name="garmentType" type="text" class="form-input" value="${App.escapeHtml(initialGarment)}" placeholder="Lehenga, Maxi, Suit...">
          </div>
        </div>

        <div class="form-grid-2">
          <div class="form-field">
            <label class="form-label" for="of-color">${I18N.t('orderColorLabel')}</label>
            <input id="of-color" name="color" type="text" class="form-input" value="${App.escapeHtml(o.color || '')}">
          </div>
          <div class="form-field">
            <label class="form-label" for="of-delivery">${I18N.t('orderDeliveryDateLabel')}</label>
            <input id="of-delivery" name="deliveryDate" type="date" class="form-input" value="${App.escapeHtml(o.deliveryDate || '')}">
          </div>
        </div>

        <div class="form-field">
          <label class="form-label" for="of-fabric">${I18N.t('orderFabricLabel')}</label>
          <input id="of-fabric" name="fabricNotes" type="text" class="form-input" value="${App.escapeHtml(initialFabric)}">
        </div>

        <div class="form-grid-2">
          <div class="form-field">
            <label class="form-label" for="of-karigar">${I18N.t('orderKarigarLabel')}</label>
            <select id="of-karigar" name="karigarId" class="form-select">
              ${buildOptionList(artisans, o.karigarId || '', I18N.t('selectKarigar'), (k) => `${k.name}${k.specialty ? ' (' + k.specialty + ')' : ''}`)}
            </select>
          </div>
          <div class="form-field">
            <label class="form-label" for="of-karigar-date">${I18N.t('orderKarigarDeadlineLabel')}</label>
            <input id="of-karigar-date" name="karigarDeadline" type="date" class="form-input" value="${App.escapeHtml(o.karigarDeadline || '')}">
          </div>
        </div>

        <div class="form-field">
          <label class="form-label" for="of-karigar-rate">${I18N.t('orderKarigarRateLabel')}</label>
          <input id="of-karigar-rate" name="karigarRate" type="number" min="0" inputmode="numeric" class="form-input" value="${o.karigarRate || ''}">
        </div>

        <div class="form-grid-2">
          <div class="form-field">
            <label class="form-label" for="of-tailor">${I18N.t('orderTailorLabel')}</label>
            <select id="of-tailor" name="tailorId" class="form-select">
              ${buildOptionList(tailors, o.tailorId || '', I18N.t('selectTailor'), (t) => `${t.name}${t.specialty ? ' (' + t.specialty + ')' : ''}`)}
            </select>
          </div>
          <div class="form-field">
            <label class="form-label" for="of-tailor-date">${I18N.t('orderTailorDeadlineLabel')}</label>
            <input id="of-tailor-date" name="tailorDeadline" type="date" class="form-input" value="${App.escapeHtml(o.tailorDeadline || '')}">
          </div>
        </div>

        <div class="form-field">
          <label class="form-label" for="of-tailor-rate">${I18N.t('orderTailorRateLabel')}</label>
          <input id="of-tailor-rate" name="tailorRate" type="number" min="0" inputmode="numeric" class="form-input" value="${o.tailorRate || ''}">
        </div>

        <div class="form-grid-2">
          <div class="form-field">
            <label class="form-label" for="of-total">${I18N.t('orderTotalLabel')}</label>
            <input id="of-total" name="totalAmount" type="number" min="0" inputmode="numeric" class="form-input" value="${initialTotal}">
          </div>
          <div class="form-field">
            <label class="form-label" for="of-advance">${I18N.t('orderAdvanceLabel')}</label>
            <input id="of-advance" name="advanceAmount" type="number" min="0" inputmode="numeric" class="form-input" value="${initialAdvance}">
          </div>
        </div>

        <div class="balance-bar">
          <span>${I18N.t('orderBalanceLabel')}</span>
          <span id="of-balance-display" class="money-value">Rs 0</span>
        </div>

        <details class="collapsible-section" ${Object.keys(initialMeasurements).length > 0 ? 'open' : ''}>
          <summary>
            <span>${I18N.t('orderMeasurementsTitle')}</span>
            <span>▾</span>
          </summary>
          <div class="collapsible-content">
            ${measurementsHtml}
            <label class="checkbox-row">
              <input type="checkbox" name="saveMeasurementsToCustomer" checked>
              <span>${I18N.t('saveMeasurementsToCustomer')}</span>
            </label>
          </div>
        </details>

        <div class="form-field">
          <label class="form-label" for="of-notes">${I18N.t('orderNotesLabel')}</label>
          <textarea id="of-notes" name="notes" class="form-textarea">${App.escapeHtml(o.notes || '')}</textarea>
        </div>

        <div class="form-actions">
          <button type="button" class="btn btn-outline" id="of-cancel">${I18N.t('cancel')}</button>
          <button type="submit" class="btn btn-primary">${I18N.t('save')}</button>
        </div>
      </form>`;

    App.openModal(I18N.t(isEdit ? 'orderFormEditTitle' : 'orderFormNewTitle'), html, (body) => {
      const form = body.querySelector('#order-form');
      const totalInput = body.querySelector('#of-total');
      const advanceInput = body.querySelector('#of-advance');
      const balanceDisplay = body.querySelector('#of-balance-display');
      const photoInput = body.querySelector('#of-photo-input');
      const previewWrap = body.querySelector('#of-preview-wrap');
      const removeBtn = body.querySelector('#of-remove-photo');

      const updateBalance = () => {
        const total = Number(totalInput.value) || 0;
        const adv = Number(advanceInput.value) || 0;
        balanceDisplay.textContent = App.formatMoney(Math.max(0, total - adv));
      };
      updateBalance();
      totalInput.addEventListener('input', updateBalance);
      advanceInput.addEventListener('input', updateBalance);

      // Auto-fill measurements when customer changes
      body.querySelector('#of-customer').addEventListener('change', (e) => {
        const cust = customers.find((c) => c.id === e.target.value);
        if (cust && cust.measurements && People) {
          let filled = 0;
          People.MEASUREMENT_FIELDS.forEach((f) => {
            const el = form.querySelector(`[name="${f.key}"]`);
            if (el && cust.measurements[f.key]) {
              el.value = cust.measurements[f.key];
              filled += 1;
            }
          });
          const dupEl = form.querySelector('[name="dupattaNotes"]');
          if (dupEl && cust.measurements.dupattaNotes) {
            dupEl.value = cust.measurements.dupattaNotes;
            filled += 1;
          }
          if (filled > 0) App.showToast(I18N.t('autoFilledMeasurements'));
        }
      });

      // Auto-fill details & photo when Design changes
      body.querySelector('#of-design-select').addEventListener('change', (e) => {
        const d = designs.find((x) => x.id === e.target.value);
        if (!d) return;
        form.elements.designName.value = d.name || '';
        if (d.garmentType) form.elements.garmentType.value = d.garmentType;
        if (d.fabricNotes && !form.elements.fabricNotes.value) form.elements.fabricNotes.value = d.fabricNotes;
        if (d.estPrice && !form.elements.totalAmount.value) {
          form.elements.totalAmount.value = d.estPrice;
          updateBalance();
        }
        if (d.photo) {
          currentPhoto = d.photo;
          previewWrap.innerHTML = `<img src="${currentPhoto}" alt="Order" class="photo-preview">`;
          removeBtn.classList.remove('hidden');
        }
        App.showToast(I18N.t('autoFilledDesign'));
      });

      // Inline quick-add customer
      body.querySelector('#of-quick-customer').addEventListener('click', () => {
        if (!People) return;
        const snapshot = {
          orderCode: form.elements.orderCode.value,
          status: form.elements.status.value,
          designId: form.elements.designId.value,
          designName: form.elements.designName.value,
          garmentType: form.elements.garmentType.value,
          color: form.elements.color.value,
          deliveryDate: form.elements.deliveryDate.value,
          fabricNotes: form.elements.fabricNotes.value,
          karigarId: form.elements.karigarId.value,
          karigarDeadline: form.elements.karigarDeadline.value,
          karigarRate: form.elements.karigarRate.value,
          tailorId: form.elements.tailorId.value,
          tailorDeadline: form.elements.tailorDeadline.value,
          tailorRate: form.elements.tailorRate.value,
          totalAmount: form.elements.totalAmount.value,
          advanceAmount: form.elements.advanceAmount.value,
          notes: form.elements.notes.value,
          photo: currentPhoto
        };
        People.openCustomerForm(null, (newCust) => {
          openOrderForm({ order: isEdit ? { ...o, ...snapshot, id: o.id, customerId: newCust.id } : { ...snapshot, customerId: newCust.id } });
        });
      });

      // Photo upload & compress
      body.querySelector('#of-choose-photo').addEventListener('click', () => photoInput.click());
      photoInput.addEventListener('change', async (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        try {
          currentPhoto = await App.compressImage(file, 900, 0.72);
          previewWrap.innerHTML = `<img src="${currentPhoto}" alt="Order" class="photo-preview">`;
          removeBtn.classList.remove('hidden');
        } catch (err) {
          console.error('[Order photo error]', err);
          App.showToast(I18N.t('toastImageError'), true);
        }
        e.target.value = '';
      });

      removeBtn.addEventListener('click', () => {
        currentPhoto = '';
        previewWrap.innerHTML = `<div class="item-thumb-placeholder" style="width:68px;height:68px;">${placeholderIcon}</div>`;
        removeBtn.classList.add('hidden');
      });

      body.querySelector('#of-cancel').addEventListener('click', App.closeModal);

      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        try {
          const customerId = form.elements.customerId.value;
          const designName = form.elements.designName.value.trim();
          if (!customerId && !designName) {
            App.showToast(I18N.t('orderNeedCustomer'), true);
            return;
          }

          const measurements = People ? People.collectMeasurements(form) : {};
          const record = {
            id: isEdit ? o.id : App.generateId('ord'),
            orderCode: form.elements.orderCode.value.trim() || orderCode,
            status: form.elements.status.value || 'new',
            customerId,
            designId: form.elements.designId.value,
            designName,
            garmentType: form.elements.garmentType.value.trim(),
            color: form.elements.color.value.trim(),
            deliveryDate: form.elements.deliveryDate.value,
            fabricNotes: form.elements.fabricNotes.value.trim(),
            karigarId: form.elements.karigarId.value,
            karigarDeadline: form.elements.karigarDeadline.value,
            karigarRate: Number(form.elements.karigarRate.value) || 0,
            tailorId: form.elements.tailorId.value,
            tailorDeadline: form.elements.tailorDeadline.value,
            tailorRate: Number(form.elements.tailorRate.value) || 0,
            totalAmount: Number(form.elements.totalAmount.value) || 0,
            advanceAmount: Number(form.elements.advanceAmount.value) || 0,
            measurements,
            photo: currentPhoto,
            notes: form.elements.notes.value.trim(),
            diary: Array.isArray(o.diary) ? o.diary : [],
            dateHistory: Array.isArray(o.dateHistory) ? o.dateHistory : [],
            createdAt: o.createdAt || new Date().toISOString(),
            updatedAt: new Date().toISOString()
          };

          await DB.put('orders', record);

          if (!isEdit && generatedNum) {
            await DB.setMeta('lastOrderNum', generatedNum);
          }

          // Optionally persist measurements back to customer profile
          if (
            customerId &&
            form.elements.saveMeasurementsToCustomer &&
            form.elements.saveMeasurementsToCustomer.checked &&
            Object.keys(measurements).length > 0
          ) {
            const cust = await DB.get('customers', customerId);
            if (cust) {
              cust.measurements = { ...(cust.measurements || {}), ...measurements };
              cust.updatedAt = new Date().toISOString();
              await DB.put('customers', cust);
            }
          }

          App.closeModal();
          App.showToast(I18N.t('savedOk'));
          await App.refreshAll();
          App.setTab('orders');
        } catch (err) {
          console.error('[Order Save Error]', err);
          App.showToast(err && err.message ? err.message : 'Save failed', true);
        }
      });
    });
  }

  async function openOrderDetail(orderId) {
    const [order, customers, artisans, tailors] = await Promise.all([
      DB.get('orders', orderId),
      DB.getAll('customers'),
      DB.getAll('artisans'),
      DB.getAll('tailors')
    ]);
    if (!order) return;

    const customer = customers.find((c) => c.id === order.customerId);
    const karigar = artisans.find((k) => k.id === order.karigarId);
    const tailor = tailors.find((t) => t.id === order.tailorId);
    const total = Number(order.totalAmount) || 0;
    const advance = Number(order.advanceAmount) || 0;
    const balance = Math.max(0, total - advance);
    const waNum = customer ? App.formatWaPhone(customer.phone) : '';

    const People = window.CarnationPeople;
    const measurements = order.measurements || {};
    const mHtml = People
      ? People.MEASUREMENT_FIELDS
          .filter((f) => String(measurements[f.key] || '').trim() !== '')
          .map((f) => `<div class="detail-kv"><span>${I18N.t(f.labelKey)}</span><strong>${App.escapeHtml(measurements[f.key])}</strong></div>`)
          .join('')
      : '';

    const html = `
      ${order.photo ? `<img src="${order.photo}" alt="Order" class="detail-photo">` : ''}

      <div class="detail-section">
        <div class="item-card-head" style="margin-bottom:8px;">
          <div>
            <span class="badge stage-badge-${order.status || 'new'}">${stageLabel(order.status || 'new')}</span>
            ${isOverdue(order) ? `<span class="meta-tag overdue">${I18N.t('overdueBadge')}</span>` : ''}
          </div>
          <span class="amount-text money-value">${App.formatMoney(balance)}</span>
        </div>
        <div class="detail-kv-grid">
          <div class="detail-kv"><span>${I18N.t('orderCustomerLabel')}</span><strong>${App.escapeHtml(customer ? customer.name : '—')}</strong></div>
          <div class="detail-kv"><span>${I18N.t('orderDeliveryDateLabel')}</span><strong>${App.escapeHtml(order.deliveryDate || '—')}</strong></div>
          <div class="detail-kv"><span>${I18N.t('orderDesignNameLabel')}</span><strong>${App.escapeHtml(order.designName || '—')}</strong></div>
          <div class="detail-kv"><span>${I18N.t('orderGarmentTypeLabel')}</span><strong>${App.escapeHtml(order.garmentType || '—')}</strong></div>
          <div class="detail-kv"><span>${I18N.t('orderColorLabel')}</span><strong>${App.escapeHtml(order.color || '—')}</strong></div>
          <div class="detail-kv"><span>${I18N.t('orderFabricLabel')}</span><strong>${App.escapeHtml(order.fabricNotes || '—')}</strong></div>
        </div>
      </div>

      <div class="detail-section">
        <h4 class="detail-section-title">${I18N.t('quickStageSwitch')}</h4>
        <div class="stage-switcher">
          ${STAGES.map((s) => `<button type="button" class="stage-switch-btn ${(order.status || 'new') === s ? 'active' : ''}" data-set-order-stage="${s}">${stageLabel(s)}</button>`).join('')}
        </div>
      </div>

      <div class="detail-section">
        <h4 class="detail-section-title">${I18N.t('assignmentTitle')}</h4>
        <div class="detail-kv-grid">
          <div class="detail-kv"><span>${I18N.t('orderKarigarLabel')}</span><strong>${App.escapeHtml(karigar ? karigar.name : I18N.t('unassigned'))}</strong></div>
          <div class="detail-kv"><span>${I18N.t('orderKarigarDeadlineLabel')}</span><strong>${App.escapeHtml(order.karigarDeadline || '—')}</strong></div>
          <div class="detail-kv"><span>${I18N.t('orderTailorLabel')}</span><strong>${App.escapeHtml(tailor ? tailor.name : I18N.t('unassigned'))}</strong></div>
          <div class="detail-kv"><span>${I18N.t('orderTailorDeadlineLabel')}</span><strong>${App.escapeHtml(order.tailorDeadline || '—')}</strong></div>
        </div>
      </div>

      <div class="detail-section">
        <h4 class="detail-section-title">${I18N.t('financeSummaryTitle')}</h4>
        <div class="detail-kv-grid">
          <div class="detail-kv"><span>${I18N.t('orderTotalLabel')}</span><strong class="money-value">${App.formatMoney(total)}</strong></div>
          <div class="detail-kv"><span>${I18N.t('orderAdvanceLabel')}</span><strong class="money-value">${App.formatMoney(advance)}</strong></div>
          <div class="detail-kv"><span>${I18N.t('orderBalanceLabel')}</span><strong class="money-value" style="color:var(--gold);">${App.formatMoney(balance)}</strong></div>
          <div class="detail-kv"><span>${I18N.t('orderKarigarRateLabel')} / ${I18N.t('orderTailorRateLabel')}</span><strong class="money-value">${App.formatMoney(order.karigarRate || 0)} / ${App.formatMoney(order.tailorRate || 0)}</strong></div>
        </div>
      </div>

      ${
        mHtml || measurements.dupattaNotes
          ? `<div class="detail-section">
              <h4 class="detail-section-title">${I18N.t('orderMeasurementsTitle')}</h4>
              <div class="detail-kv-grid">${mHtml}</div>
              ${measurements.dupattaNotes ? `<p class="card-sub" style="margin-top:8px;"><strong>${I18N.t('mDupattaNotes')}:</strong> ${App.escapeHtml(measurements.dupattaNotes)}</p>` : ''}
            </div>`
          : ''
      }

      ${
        order.notes
          ? `<div class="detail-section">
              <h4 class="detail-section-title">${I18N.t('orderNotesLabel')}</h4>
              <p style="margin:0; font-size:13.5px; white-space:pre-wrap;">${App.escapeHtml(order.notes)}</p>
            </div>`
          : ''
      }

      <div class="detail-section" style="border-style:dashed; background:var(--gold-soft);">
        <p style="margin:0; font-size:12.5px; color:var(--text);">${I18N.t('phase3DiaryNote')}</p>
      </div>

      <div class="form-stack">
        ${waNum ? `<a href="https://wa.me/${waNum}" target="_blank" rel="noopener" class="btn btn-wa">${I18N.t('whatsapp')}</a>` : ''}
        <div class="form-actions">
          <button type="button" id="od-edit" class="btn btn-primary">${I18N.t('edit')}</button>
          <button type="button" id="od-delete" class="btn btn-danger">${I18N.t('delete')}</button>
        </div>
      </div>`;

    App.openModal(order.orderCode || I18N.t('orderDetailTitle'), html, (body) => {
      body.querySelectorAll('[data-set-order-stage]').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const newStage = btn.dataset.setOrderStage;
          order.status = newStage;
          order.updatedAt = new Date().toISOString();
          await DB.put('orders', order);
          App.showToast(`${I18N.t('stageUpdated')}: ${stageLabel(newStage)}`);
          await App.refreshAll();
          openOrderDetail(order.id);
        });
      });

      body.querySelector('#od-edit').addEventListener('click', () => {
        openOrderForm({ order });
      });

      body.querySelector('#od-delete').addEventListener('click', async () => {
        if (!window.confirm(I18N.t('confirmDelete'))) return;
        await DB.delete('orders', order.id);
        App.closeModal();
        App.showToast(I18N.t('deletedOk'));
        await App.refreshAll();
      });
    });
  }

  async function render() {
    const strip = document.getElementById('orders-stage-strip');
    const list = document.getElementById('orders-list');
    if (!strip || !list) return;

    const [orders, customers, artisans, tailors] = await Promise.all([
      DB.getAll('orders'),
      DB.getAll('customers'),
      DB.getAll('artisans'),
      DB.getAll('tailors')
    ]);

    const custMap = new Map(customers.map((c) => [c.id, c]));
    const karMap = new Map(artisans.map((k) => [k.id, k]));
    const talMap = new Map(tailors.map((t) => [t.id, t]));

    // Stage counts strip
    const counts = { all: orders.length };
    STAGES.forEach((s) => {
      counts[s] = orders.filter((o) => o && (o.status || 'new') === s).length;
    });

    strip.innerHTML = ['all', ...STAGES]
      .map(
        (s) => `
      <button type="button" class="stage-chip ${activeStageFilter === s ? 'active' : ''}" data-filter-stage="${s}">
        <span>${stageLabel(s)}</span>
        <span class="chip-count">${counts[s] || 0}</span>
      </button>`
      )
      .join('');

    strip.querySelectorAll('[data-filter-stage]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeStageFilter = btn.dataset.filterStage;
        render();
      });
    });

    const query = (document.getElementById('orders-search')?.value || '').trim().toLowerCase();
    const filtered = orders
      .filter((o) => {
        if (!o) return false;
        if (activeStageFilter !== 'all' && (o.status || 'new') !== activeStageFilter) return false;
        if (!query) return true;
        const cust = custMap.get(o.customerId);
        const hay = `${o.orderCode || ''} ${o.designName || ''} ${o.garmentType || ''} ${o.color || ''} ${cust ? cust.name : ''}`.toLowerCase();
        return hay.includes(query);
      })
      .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));

    if (!filtered.length) {
      list.innerHTML = `
        <div class="card empty-state">
          <div class="empty-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"></path>
              <rect x="9" y="3" width="6" height="4" rx="1"></rect>
            </svg>
          </div>
          <h3>${I18N.t('noOrdersTitle')}</h3>
          <p>${I18N.t('noOrdersDesc')}</p>
          <button type="button" class="btn btn-primary" id="orders-empty-add">+ ${I18N.t('btnNewOrder')}</button>
        </div>`;
      list.querySelector('#orders-empty-add')?.addEventListener('click', () => openOrderForm());
      return;
    }

    list.innerHTML = filtered
      .map((o) => {
        const cust = custMap.get(o.customerId);
        const kar = karMap.get(o.karigarId);
        const tal = talMap.get(o.tailorId);
        const total = Number(o.totalAmount) || 0;
        const adv = Number(o.advanceAmount) || 0;
        const bal = Math.max(0, total - adv);
        const overdue = isOverdue(o);

        return `
        <div class="item-card ${overdue ? 'order-overdue' : ''}" data-open-order="${App.escapeHtml(o.id)}">
          <div class="item-card-row">
            ${
              o.photo
                ? `<img src="${o.photo}" alt="Order" class="item-thumb">`
                : `<div class="item-thumb-placeholder">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"></path>
                      <rect x="9" y="3" width="6" height="4" rx="1"></rect>
                    </svg>
                  </div>`
            }
            <div class="item-card-body">
              <div class="item-card-head">
                <h4 class="item-title">${App.escapeHtml(cust ? cust.name : (o.designName || o.orderCode))}</h4>
                <span class="badge stage-badge-${o.status || 'new'}">${stageLabel(o.status || 'new')}</span>
              </div>
              <p class="item-subtitle">${App.escapeHtml([o.orderCode, o.designName, o.garmentType, o.color].filter(Boolean).join(' • '))}</p>
              <div class="item-meta">
                ${overdue ? `<span class="meta-tag overdue">${I18N.t('overdueBadge')}</span>` : ''}
                ${o.deliveryDate ? `<span class="meta-tag">${I18N.t('dueLabel')} ${App.escapeHtml(o.deliveryDate)}</span>` : ''}
                ${kar ? `<span class="meta-tag gold">${App.escapeHtml(kar.name)}</span>` : ''}
                ${tal ? `<span class="meta-tag">${App.escapeHtml(tal.name)}</span>` : ''}
              </div>
            </div>
          </div>
          <div class="item-card-foot">
            <span class="card-sub" style="margin:0;">${I18N.t('totalAmountShort')}: <span class="money-value">${App.formatMoney(total)}</span></span>
            <span class="amount-text money-value">${I18N.t('balanceShort')}: ${App.formatMoney(bal)}</span>
          </div>
        </div>`;
      })
      .join('');

    list.querySelectorAll('[data-open-order]').forEach((card) => {
      card.addEventListener('click', () => openOrderDetail(card.dataset.openOrder));
    });
  }

  function bindStaticControls() {
    document.getElementById('btn-new-order')?.addEventListener('click', () => openOrderForm());
    document.getElementById('orders-search')?.addEventListener('input', render);
  }

  document.addEventListener('DOMContentLoaded', bindStaticControls);

  window.CarnationOrders = {
    STAGES,
    render,
    openOrderForm,
    openOrderDetail
  };
})();
