/**
 * Carnation By Hina — Orders Core & 6-Stage Pipeline
 * Auto-fills saved customer measurements & design library presets.
 * Ready for Phase 3 Order Diary Timeline & 3 Role-Based Slips.
 */
(function () {
  const DB = window.CarnationDB;
  const I18N = window.CarnationI18n;
  const App = window.CarnationApp;

  const STAGES = ['new', 'fabric', 'designing', 'karigar', 'tailor', 'finishing', 'ready', 'delivered', 'hold', 'cancelled'];
  let activeStageFilter = 'all';

  function stageLabel(stage) {
    const map = {
      all: 'stageAll',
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
    return I18N.t(map[stage] || 'stageNew');
  }

  function buildReadyMessage(order, customer) {
    if (!order) return '';
    const custName = customer && customer.name ? customer.name : '';
    const total = Number(order.totalAmount) || 0;
    const adv = Number(order.advanceAmount) || 0;
    const bal = Math.max(0, total - adv);
    const outfit = [order.designName, order.garmentType].filter(Boolean).join(' — ') || order.orderCode || '';
    const greet = I18N.t('readyMsgGreeting').replace('{name}', custName || '—');
    const body = I18N.t('readyMsgBody')
      .replace('{code}', order.orderCode || '—')
      .replace('{outfit}', outfit);
    const payLine = bal > 0
      ? I18N.t('readyMsgBalance').replace('{amount}', App.formatMoney(bal))
      : I18N.t('readyMsgPaidFull');
    return `${greet}\n\n${body}\n${payLine}\n\n${I18N.t('readyMsgClosing')}`;
  }

  function isOverdue(order) {
    if (!order || !order.deliveryDate || order.status === 'delivered' || order.status === 'hold' || order.status === 'cancelled') return false;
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
    const excludeOrderId = isEdit ? o.id : null;
    const preloadedOrders = (await DB.getAll('orders')).filter((x) => x && x.id !== excludeOrderId);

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

    const Photos = window.CarnationPhotos;
    const designInitialPhotos = selectedDesign ? (Photos ? Photos.getList(selectedDesign) : (selectedDesign.photo ? [selectedDesign.photo] : [])) : [];
    const ownInitialPhotos = Photos ? Photos.getList(o) : (o.photo ? [o.photo] : []);
    const initialPhotos = ownInitialPhotos.length > 0 ? ownInitialPhotos : designInitialPhotos;
    let lastAppliedDesignPhotos = ownInitialPhotos.length > 0 ? [] : [...designInitialPhotos];
    const initialMeasurements =
      o.measurements && Object.keys(o.measurements).length > 0
        ? o.measurements
        : (selectedCustomer && selectedCustomer.measurements) || {};

    const initialDesignName = o.designName || (selectedDesign ? selectedDesign.name : '');
    const initialGarment = o.garmentType || (selectedDesign ? selectedDesign.garmentType : '');
    const initialColor = o.color || (!isEdit && selectedDesign ? selectedDesign.defaultColor || '' : '');
    const initialFabric = o.fabricNotes || (selectedDesign ? selectedDesign.fabricNotes : '');
    const initialFabricVariety = o.fabricVariety !== undefined ? o.fabricVariety : (selectedDesign ? selectedDesign.fabricVariety || '' : '');
    const initialFabricItems =
      Array.isArray(o.fabricItems) && o.fabricItems.length > 0
        ? (window.CarnationFabric ? window.CarnationFabric.cloneItems(o.fabricItems) : [...o.fabricItems])
        : !isEdit && selectedDesign && Array.isArray(selectedDesign.fabricItems) && selectedDesign.fabricItems.length > 0
          ? (window.CarnationFabric ? window.CarnationFabric.cloneItems(selectedDesign.fabricItems) : [...selectedDesign.fabricItems])
          : [];
    const initialFabricCost =
      o.fabricCost !== undefined
        ? o.fabricCost
        : (!isEdit && selectedDesign && Number(selectedDesign.estFabricCost) > 0 ? selectedDesign.estFabricCost : '');
    const initialKarigarRate =
      o.karigarRate !== undefined
        ? o.karigarRate
        : (!isEdit && selectedDesign && Number(selectedDesign.estKarigarRate) > 0 ? selectedDesign.estKarigarRate : '');
    const initialTailorRate =
      o.tailorRate !== undefined
        ? o.tailorRate
        : (!isEdit && selectedDesign && Number(selectedDesign.estTailorRate) > 0 ? selectedDesign.estTailorRate : '');
    const initialExtraCostItems =
      Array.isArray(o.extraCostItems) && o.extraCostItems.length > 0
        ? (window.CarnationDesignStudio ? window.CarnationDesignStudio.cloneExtraCostItems(o.extraCostItems) : [...o.extraCostItems])
        : !isEdit && selectedDesign && Array.isArray(selectedDesign.extraCostItems) && selectedDesign.extraCostItems.length > 0
          ? (window.CarnationDesignStudio ? window.CarnationDesignStudio.cloneExtraCostItems(selectedDesign.extraCostItems) : [...selectedDesign.extraCostItems])
          : [];
    const existingPipelineCost = window.CarnationPipeline
      ? window.CarnationPipeline.summarizeOrder(o).extraCost
      : (Array.isArray(o.pipeline) ? o.pipeline.reduce((s, it) => s + (it ? (Number(it.cost) || 0) : 0), 0) : 0);
    const initialKarigarId = o.karigarId || (!isEdit && selectedDesign ? selectedDesign.defaultKarigarId || '' : '');
    const initialTailorId = o.tailorId || (!isEdit && selectedDesign ? selectedDesign.defaultTailorId || '' : '');
    const initialMakingIncl = o.makingIncludesStitching !== undefined
      ? Boolean(o.makingIncludesStitching)
      : (!isEdit && selectedDesign ? Boolean(selectedDesign.makingIncludesStitching) : false);
    const initialTotal = o.totalAmount !== undefined ? o.totalAmount : (selectedDesign ? selectedDesign.estPrice || '' : '');
    const initialAdvance = o.advanceAmount !== undefined ? o.advanceAmount : '';
    const initialNotes = o.notes !== undefined ? o.notes : (!isEdit && selectedDesign ? selectedDesign.notes || '' : '');

    const buildMasterBannerText = (d) => {
      if (!d) return '';
      const parts = [];
      if (d.defaultColor) parts.push(d.defaultColor);
      const fabLabel = window.CarnationFabric
        ? window.CarnationFabric.formatFabricWithVariety(d.fabricNotes, d.fabricVariety)
        : (d.fabricNotes || '');
      if (fabLabel) parts.push(fabLabel);
      if (window.CarnationFabric && Array.isArray(d.fabricItems) && d.fabricItems.length > 0) {
        const y = window.CarnationFabric.calcTotals(d.fabricItems).totalYards;
        if (y > 0) parts.push(`${window.CarnationFabric.formatQty(y)} ${I18N.t('fabricUnitYds')}`);
      }
      const head = `${I18N.t('masterBlueprintPrefix')} ${d.code || d.name}`;
      return parts.length ? `${head} — ${parts.join(' • ')}` : head;
    };

    const People = window.CarnationPeople;
    const measurementsHtml = People ? People.renderMeasurementInputs(initialMeasurements, 'om_') : '';

    const placeholderIcon = `<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="3"></rect><circle cx="9" cy="9" r="2"></circle><path d="m21 15-4.5-4.5L5 21"></path></svg>`;

    const html = `
      <form id="order-form" class="form-stack">
        <div class="form-grid-2">
          <div class="form-field">
            <label class="form-label" for="of-code">${I18N.t('orderCodeLabel')}</label>
            <input id="of-code" name="orderCode" type="text" class="form-input" value="${App.escapeHtml(orderCode)}" autocomplete="off">
            <div id="of-code-hint" class="live-match-hint hidden"></div>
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
          <div id="of-master-banner" class="master-banner ${selectedDesign ? '' : 'hidden'}">${App.escapeHtml(buildMasterBannerText(selectedDesign))}</div>
        </div>

        ${
          Photos
            ? Photos.renderPickerHtml({
                idPrefix: 'of-photo',
                labelKey: 'orderPhotoLabel',
                photos: initialPhotos,
                max: 8,
                variant: 'box'
              })
            : `<div class="photo-upload-box">
                <div id="of-preview-wrap">
                  ${initialPhotos[0] ? `<img src="${initialPhotos[0]}" alt="Order" class="photo-preview">` : `<div class="item-thumb-placeholder" style="width:68px;height:68px;">${placeholderIcon}</div>`}
                </div>
              </div>`
        }

        <div class="form-grid-2">
          <div class="form-field">
            <label class="form-label" for="of-design-name">${I18N.t('orderDesignNameLabel')}</label>
            <input id="of-design-name" name="designName" type="text" class="form-input" value="${App.escapeHtml(initialDesignName)}">
          </div>
          <div class="form-field">
            <label class="form-label" for="of-garment">${I18N.t('orderGarmentTypeLabel')}</label>
            ${
              window.CarnationMaster
                ? window.CarnationMaster.renderCombo({
                    id: 'of-garment',
                    name: 'garmentType',
                    listKey: 'garmentTypes',
                    value: initialGarment,
                    placeholder: I18N.t('selectGarment')
                  })
                : `<input id="of-garment" name="garmentType" type="text" class="form-input" value="${App.escapeHtml(initialGarment)}" placeholder="Lehenga, Maxi, Suit...">`
            }
          </div>
        </div>

        <div class="form-grid-2">
          <div class="form-field">
            <label class="form-label" for="of-color">${I18N.t('orderColorLabel')}</label>
            ${
              window.CarnationMaster
                ? window.CarnationMaster.renderCombo({
                    id: 'of-color',
                    name: 'color',
                    listKey: 'colors',
                    value: initialColor,
                    placeholder: I18N.t('selectColor')
                  })
                : `<input id="of-color" name="color" type="text" class="form-input" value="${App.escapeHtml(initialColor)}">`
            }
          </div>
          <div class="form-field">
            <label class="form-label" for="of-delivery">${I18N.t('orderDeliveryDateLabel')}</label>
            <input id="of-delivery" name="deliveryDate" type="date" class="form-input" value="${App.escapeHtml(o.deliveryDate || '')}">
          </div>
        </div>

        <div class="form-grid-2">
          <div class="form-field">
            <label class="form-label" for="of-fabric">${I18N.t('orderFabricLabel')}</label>
            ${
              window.CarnationMaster
                ? window.CarnationMaster.renderCombo({
                    id: 'of-fabric',
                    name: 'fabricNotes',
                    listKey: 'fabrics',
                    value: initialFabric,
                    placeholder: I18N.t('selectFabric')
                  })
                : `<input id="of-fabric" name="fabricNotes" type="text" class="form-input" value="${App.escapeHtml(initialFabric)}">`
            }
          </div>
          <div class="form-field">
            <label class="form-label" for="of-fabric-variety">${I18N.t('fabricVarietyLabel')}</label>
            ${
              window.CarnationMaster
                ? window.CarnationMaster.renderCombo({
                    id: 'of-fabric-variety',
                    name: 'fabricVariety',
                    listKey: 'fabricVarieties',
                    value: initialFabricVariety,
                    placeholder: I18N.t('selectVariety')
                  })
                : `<input id="of-fabric-variety" name="fabricVariety" type="text" class="form-input" value="${App.escapeHtml(initialFabricVariety)}">`
            }
          </div>
        </div>

        <div class="form-field">
          <label class="form-label" for="of-vendor">${I18N.t('vendorLabel')}</label>
          <div class="inline-select-row">
            <select id="of-vendor" name="vendor" class="form-select" data-vendor-select>
              ${
                People && typeof People.buildVendorOptions === 'function'
                  ? People.buildVendorOptions(o.vendor || '', I18N.t('selectVendor'))
                  : (window.CarnationMaster
                      ? window.CarnationMaster.buildOptions('markets', o.vendor || '', I18N.t('selectVendor'))
                      : `<option value="">${App.escapeHtml(I18N.t('selectVendor'))}</option>`)
              }
            </select>
            <button type="button" id="of-quick-vendor" class="btn btn-outline" style="padding-inline:12px;" title="${I18N.t('addVendorTitle')}">+</button>
          </div>
        </div>

        <div class="pricing-highlight-box">
          <div class="pricing-highlight-title">${I18N.t('customerPricingTitle')}</div>
          <div class="form-grid-2">
            <div class="form-field">
              <label class="form-label" for="of-total">${I18N.t('orderTotalLabel')}</label>
              <input id="of-total" name="totalAmount" type="number" min="0" inputmode="numeric" class="form-input" placeholder="0" value="${Number(initialTotal) > 0 ? initialTotal : ''}">
            </div>
            <div class="form-field">
              <label class="form-label" for="of-advance">${I18N.t('orderAdvanceLabel')}</label>
              <input id="of-advance" name="advanceAmount" type="number" min="0" inputmode="numeric" class="form-input" placeholder="0" value="${Number(initialAdvance) > 0 ? initialAdvance : ''}">
            </div>
          </div>

          <div class="costing-summary-box" style="margin-top:8px;">
            <div class="costing-stat">
              <span>${I18N.t('totalCostLabel')}</span>
              <strong id="of-cost-display" class="money-value">Rs 0</strong>
            </div>
            <div class="costing-stat">
              <span>${I18N.t('orderBalanceLabel')}</span>
              <strong id="of-balance-display" class="money-value">Rs 0</strong>
            </div>
            <div class="costing-stat" id="of-profit-wrap">
              <span>${I18N.t('estProfitLabel')}</span>
              <strong id="of-profit-display" class="money-value">Rs 0</strong>
            </div>
          </div>
        </div>

        ${
          window.CarnationFabric
            ? `<details class="collapsible-section">
                <summary>
                  <span>${I18N.t('fabricCalcTitle')}</span>
                  <span class="summary-right-group">${window.CarnationFabric.renderSummaryBadge('of_fab', initialFabricItems)}<span>▾</span></span>
                </summary>
                <div class="collapsible-content">
                  ${window.CarnationFabric.renderEditorHtml('of_fab', initialFabricItems)}
                </div>
              </details>`
            : ''
        }

        <div class="form-grid-2">
          <div class="form-field">
            <div class="label-with-action">
              <label class="form-label" for="of-fabric-cost">${I18N.t('fabricCostLabel')}</label>
              <button type="button" id="of-compare-fabric" class="inline-compare-btn">${I18N.t('compareInlineBtn')}</button>
            </div>
            <input id="of-fabric-cost" name="fabricCost" type="number" min="0" inputmode="numeric" class="form-input" placeholder="0" value="${Number(initialFabricCost) > 0 ? initialFabricCost : ''}">
          </div>
          <div class="form-field">
            <label class="form-label" for="of-fabric-paid">${I18N.t('fabricPaidLabel')}</label>
            <input id="of-fabric-paid" name="fabricPaid" type="number" min="0" inputmode="numeric" class="form-input" placeholder="0" value="${Number(o.fabricPaid) > 0 ? o.fabricPaid : ''}">
          </div>
        </div>

        <div class="form-field">
          <div class="label-with-action">
            <label class="form-label" for="of-karigar">${I18N.t('orderKarigarLabel')}</label>
            <button type="button" id="of-compare-karigar" class="inline-compare-btn">${I18N.t('compareInlineBtn')}</button>
          </div>
          <div class="inline-select-row">
            <select id="of-karigar" name="karigarId" class="form-select">
              ${buildOptionList(artisans, initialKarigarId, I18N.t('selectKarigar'), (k) => `${k.name}${k.specialty ? ' (' + k.specialty + ')' : ''}`)}
            </select>
            <button type="button" id="of-quick-karigar" class="btn btn-outline" style="padding-inline:12px;" title="${I18N.t('addKarigarTitle')}">+</button>
          </div>
          <div id="of-karigar-reminder" class="worker-reminder-box hidden"></div>
        </div>

        <div class="form-field">
          <label class="form-label" for="of-karigar-date">${I18N.t('orderKarigarDeadlineLabel')}</label>
          <input id="of-karigar-date" name="karigarDeadline" type="date" class="form-input" value="${App.escapeHtml(o.karigarDeadline || '')}">
        </div>

        <div class="form-grid-2">
          <div class="form-field">
            <label class="form-label" for="of-karigar-rate">${I18N.t('orderKarigarRateLabel')}</label>
            <input id="of-karigar-rate" name="karigarRate" type="number" min="0" inputmode="numeric" class="form-input" placeholder="0" value="${Number(initialKarigarRate) > 0 ? initialKarigarRate : ''}">
          </div>
          <div class="form-field">
            <label class="form-label" for="of-karigar-adv">${I18N.t('karigarAdvanceLabel')}</label>
            <input id="of-karigar-adv" name="karigarAdvance" type="number" min="0" inputmode="numeric" class="form-input" placeholder="0" value="${Number(o.karigarAdvance) > 0 ? o.karigarAdvance : ''}">
          </div>
        </div>

        <label class="checkbox-row" style="margin-top:-2px;">
          <input type="checkbox" name="makingIncludesStitching" ${initialMakingIncl ? 'checked' : ''}>
          <span>${App.escapeHtml(I18N.t('makingIncludesStitchingLabel'))}</span>
        </label>

        <div class="form-field">
          <div class="label-with-action">
            <label class="form-label" for="of-tailor">${I18N.t('orderTailorLabel')}</label>
            <button type="button" id="of-compare-tailor" class="inline-compare-btn">${I18N.t('compareInlineBtn')}</button>
          </div>
          <div class="inline-select-row">
            <select id="of-tailor" name="tailorId" class="form-select">
              ${buildOptionList(tailors, initialTailorId, I18N.t('selectTailor'), (t) => `${t.name}${t.specialty ? ' (' + t.specialty + ')' : ''}`)}
            </select>
            <button type="button" id="of-quick-tailor" class="btn btn-outline" style="padding-inline:12px;" title="${I18N.t('addTailorTitle')}">+</button>
          </div>
          <div id="of-tailor-reminder" class="worker-reminder-box hidden"></div>
        </div>

        <div class="form-field">
          <label class="form-label" for="of-tailor-date">${I18N.t('orderTailorDeadlineLabel')}</label>
          <input id="of-tailor-date" name="tailorDeadline" type="date" class="form-input" value="${App.escapeHtml(o.tailorDeadline || '')}">
        </div>

        <div class="form-grid-2">
          <div class="form-field">
            <label class="form-label" for="of-tailor-rate">${I18N.t('orderTailorRateLabel')}</label>
            <input id="of-tailor-rate" name="tailorRate" type="number" min="0" inputmode="numeric" class="form-input" placeholder="0" value="${Number(initialTailorRate) > 0 ? initialTailorRate : ''}">
          </div>
          <div class="form-field">
            <label class="form-label" for="of-tailor-adv">${I18N.t('tailorAdvanceLabel')}</label>
            <input id="of-tailor-adv" name="tailorAdvance" type="number" min="0" inputmode="numeric" class="form-input" placeholder="0" value="${Number(o.tailorAdvance) > 0 ? o.tailorAdvance : ''}">
          </div>
        </div>

        ${
          window.CarnationDesignStudio
            ? `<details class="collapsible-section" id="of-extra-details" ${initialExtraCostItems.length > 0 ? 'open' : ''}>
                <summary>
                  <span>${I18N.t('extraCostsTitle')}</span>
                  <span class="summary-right-group">${window.CarnationDesignStudio.renderExtraCostsSummaryBadge('of_ext', initialExtraCostItems)}<span>▾</span></span>
                </summary>
                <div class="collapsible-content">
                  ${window.CarnationDesignStudio.renderExtraCostsHtml('of_ext', initialExtraCostItems, { isOrder: true })}
                </div>
              </details>`
            : ''
        }

        <details class="collapsible-section" ${!isEdit && Object.keys(initialMeasurements).length > 0 ? 'open' : ''}>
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
          <label class="form-label" for="of-custom-notes">${I18N.t('customizationNotesLabel')}</label>
          <textarea id="of-custom-notes" name="customizationNotes" class="form-textarea" placeholder="${I18N.t('customizationNotesPlaceholder')}">${App.escapeHtml(o.customizationNotes || '')}</textarea>
        </div>

        <div class="form-field">
          <label class="form-label" for="of-notes">${I18N.t('orderNotesLabel')}</label>
          <textarea id="of-notes" name="notes" class="form-textarea">${App.escapeHtml(initialNotes)}</textarea>
        </div>

        <div class="form-actions">
          <button type="button" class="btn btn-outline" id="of-cancel">${I18N.t('cancel')}</button>
          <button type="submit" class="btn btn-primary">${I18N.t('save')}</button>
        </div>
      </form>`;

    App.openModal(I18N.t(isEdit ? 'orderFormEditTitle' : 'orderFormNewTitle'), html, (body) => {
      if (window.CarnationMaster) window.CarnationMaster.bindCombos(body);
      if (window.CarnationNotes) {
        window.CarnationNotes.attach(body, body.querySelector('#of-custom-notes'), { head: 'order', allowManage: true });
        window.CarnationNotes.attach(body, body.querySelector('#of-notes'), { head: 'order', allowManage: true });
      }

      if (App.attachLiveMatchHint) {
        App.attachLiveMatchHint(
          body.querySelector('#of-code'),
          body.querySelector('#of-code-hint'),
          {
            getItems: () => preloadedOrders,
            getLabel: (item) => `${item.orderCode || ''}${item.designName ? ' — ' + item.designName : ''}`,
            getMatchValue: (item) => item.orderCode || '',
            minChars: 2
          }
        );
      }

      const form = body.querySelector('#order-form');
      const fabricCostInput = body.querySelector('#of-fabric-cost');
      const karigarRateInput = body.querySelector('#of-karigar-rate');
      const tailorRateInput = body.querySelector('#of-tailor-rate');
      const totalInput = body.querySelector('#of-total');
      const advanceInput = body.querySelector('#of-advance');
      const costDisplay = body.querySelector('#of-cost-display');
      const balanceDisplay = body.querySelector('#of-balance-display');
      const profitDisplay = body.querySelector('#of-profit-display');
      const profitWrap = body.querySelector('#of-profit-wrap');
      const masterBanner = body.querySelector('#of-master-banner');
      const photoPicker = Photos
        ? Photos.mountPicker(body, {
            idPrefix: 'of-photo',
            initialPhotos,
            max: 8,
            variant: 'box'
          })
        : null;

      let extraCostCtrl = null;

      const updateBalance = () => {
        const fabricCost = Number(fabricCostInput.value) || 0;
        const karRate = Number(karigarRateInput.value) || 0;
        const talRate = Number(tailorRateInput.value) || 0;
        const extraCost = extraCostCtrl ? extraCostCtrl.getTotal() : initialExtraCostItems.reduce((s, it) => s + (Number(it.amount) || 0), 0);
        const totalCost = fabricCost + karRate + talRate + extraCost + existingPipelineCost;
        const total = Number(totalInput.value) || 0;
        const adv = Number(advanceInput.value) || 0;
        const balance = Math.max(0, total - adv);
        const profit = total - totalCost;

        costDisplay.textContent = App.formatMoney(totalCost);
        balanceDisplay.textContent = App.formatMoney(balance);
        profitDisplay.textContent = App.formatMoney(profit);
        profitWrap.classList.toggle('profit', total > 0 && profit >= 0);
        profitWrap.classList.toggle('loss', profit < 0);
      };

      if (window.CarnationDesignStudio) {
        extraCostCtrl = window.CarnationDesignStudio.mountExtraCostsEditor(body, {
          prefix: 'of_ext',
          onChange: () => updateBalance()
        });
      }

      updateBalance();
      [fabricCostInput, karigarRateInput, tailorRateInput, totalInput, advanceInput].forEach((inp) => {
        inp.addEventListener('input', updateBalance);
      });

      const karSel = body.querySelector('#of-karigar');
      const talSel = body.querySelector('#of-tailor');
      const karRem = body.querySelector('#of-karigar-reminder');
      const talRem = body.querySelector('#of-tailor-reminder');
      const renderRem = (el, person, fallbackRole) => {
        if (!el) return;
        const htmlStr = person && People && typeof People.renderWorkerReminderHtml === 'function'
          ? People.renderWorkerReminderHtml(person, fallbackRole)
          : '';
        if (htmlStr) {
          el.innerHTML = htmlStr;
          el.classList.remove('hidden');
        } else {
          el.innerHTML = '';
          el.classList.add('hidden');
        }
      };
      const updateWorkerReminders = () => {
        const k = karSel ? artisans.find((x) => x && x.id === karSel.value) : null;
        const tl = talSel ? tailors.find((x) => x && x.id === talSel.value) : null;
        renderRem(karRem, k, I18N.t('stageKarigar'));
        renderRem(talRem, tl, I18N.t('stageTailor'));
      };
      if (karSel) karSel.addEventListener('change', updateWorkerReminders);
      if (talSel) talSel.addEventListener('change', updateWorkerReminders);
      updateWorkerReminders();

      const fabricCtrl = window.CarnationFabric
        ? window.CarnationFabric.mountEditor(body, {
            prefix: 'of_fab',
            initialItems: initialFabricItems,
            getGarmentType: () => form.querySelector('[name="garmentType"]')?.value || '',
            getDefaultFabric: () => form.querySelector('[name="fabricNotes"]')?.value || '',
            getDefaultVariety: () => form.querySelector('[name="fabricVariety"]')?.value || '',
            getDefaultVendor: () => form.querySelector('[name="vendor"]')?.value || '',
            onChange: ({ totalCost, items }) => {
              if (items.length > 0) {
                fabricCostInput.value = totalCost > 0 ? String(totalCost) : '';
                const fEl = form.querySelector('[name="fabricNotes"]');
                if (fEl && !fEl.value && items[0].fabric) {
                  if (window.CarnationMaster && fEl.tagName === 'SELECT') {
                    window.CarnationMaster.setSelectValue(fEl, 'fabrics', items[0].fabric);
                  } else {
                    fEl.value = items[0].fabric;
                  }
                }
                const fvEl = form.querySelector('[name="fabricVariety"]');
                const firstVar = items.find((r) => r && r.variety)?.variety || '';
                if (fvEl && !fvEl.value && firstVar) {
                  if (window.CarnationMaster && fvEl.tagName === 'SELECT') {
                    window.CarnationMaster.setSelectValue(fvEl, 'fabricVarieties', firstVar);
                  } else {
                    fvEl.value = firstVar;
                  }
                }
                const firstVendor = items.find((r) => r && r.vendor)?.vendor || '';
                const vEl = form.querySelector('[name="vendor"]');
                if (vEl && !vEl.value && firstVendor) {
                  if (People && typeof People.buildVendorOptions === 'function' && vEl.tagName === 'SELECT') {
                    vEl.innerHTML = People.buildVendorOptions(firstVendor, I18N.t('selectVendor'));
                    vEl.value = firstVendor;
                  } else if (window.CarnationMaster && vEl.tagName === 'SELECT') {
                    window.CarnationMaster.setSelectValue(vEl, 'markets', firstVendor);
                  } else {
                    vEl.value = firstVendor;
                  }
                }
                updateBalance();
              }
            }
          })
        : null;

      const takeSnapshot = () => ({
        orderCode: form.querySelector('[name="orderCode"]').value,
        status: form.querySelector('[name="status"]').value,
        customerId: form.querySelector('[name="customerId"]').value,
        designId: form.querySelector('[name="designId"]').value,
        designName: form.querySelector('[name="designName"]').value,
        garmentType: form.querySelector('[name="garmentType"]').value,
        color: form.querySelector('[name="color"]').value,
        deliveryDate: form.querySelector('[name="deliveryDate"]').value,
        fabricNotes: form.querySelector('[name="fabricNotes"]').value,
        fabricVariety: form.querySelector('[name="fabricVariety"]')?.value || '',
        vendor: form.querySelector('[name="vendor"]').value,
        fabricItems: fabricCtrl ? fabricCtrl.getItems() : [],
        extraCostItems: extraCostCtrl ? extraCostCtrl.getItems() : [],
        otherCosts: extraCostCtrl ? extraCostCtrl.getTotal() : 0,
        fabricCost: form.querySelector('[name="fabricCost"]').value,
        fabricPaid: form.querySelector('[name="fabricPaid"]')?.value || '',
        karigarId: form.querySelector('[name="karigarId"]').value,
        karigarDeadline: form.querySelector('[name="karigarDeadline"]').value,
        karigarRate: form.querySelector('[name="karigarRate"]').value,
        karigarAdvance: form.querySelector('[name="karigarAdvance"]')?.value || '',
        makingIncludesStitching: Boolean(form.querySelector('[name="makingIncludesStitching"]')?.checked),
        tailorId: form.querySelector('[name="tailorId"]').value,
        tailorDeadline: form.querySelector('[name="tailorDeadline"]').value,
        tailorRate: form.querySelector('[name="tailorRate"]').value,
        tailorAdvance: form.querySelector('[name="tailorAdvance"]')?.value || '',
        totalAmount: form.querySelector('[name="totalAmount"]').value,
        advanceAmount: form.querySelector('[name="advanceAmount"]').value,
        measurements: People ? People.collectMeasurements(form) : {},
        customizationNotes: form.querySelector('[name="customizationNotes"]')?.value || '',
        notes: form.querySelector('[name="notes"]').value,
        ...(Photos && photoPicker ? Photos.toFields(photoPicker.getPhotos()) : { photos: initialPhotos, photo: initialPhotos[0] || '' })
      });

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

      // Auto-fill details, fabric recipe, default color, costs & photo when Master Design changes
      body.querySelector('#of-design-select').addEventListener('change', (e) => {
        const d = designs.find((x) => x.id === e.target.value);
        if (!d) {
          if (masterBanner) {
            masterBanner.textContent = '';
            masterBanner.classList.add('hidden');
          }
          return;
        }
        if (masterBanner) {
          masterBanner.textContent = buildMasterBannerText(d);
          masterBanner.classList.remove('hidden');
        }
        form.querySelector('[name="designName"]').value = d.name || '';
        if (d.garmentType) {
          const gEl = form.querySelector('[name="garmentType"]');
          if (window.CarnationMaster && gEl.tagName === 'SELECT') {
            window.CarnationMaster.setSelectValue(gEl, 'garmentTypes', d.garmentType);
          } else {
            gEl.value = d.garmentType;
          }
        }
        if (d.defaultColor) {
          const cEl = form.querySelector('[name="color"]');
          if (window.CarnationMaster && cEl.tagName === 'SELECT') {
            window.CarnationMaster.setSelectValue(cEl, 'colors', d.defaultColor);
          } else {
            cEl.value = d.defaultColor;
          }
        }
        const fEl = form.querySelector('[name="fabricNotes"]');
        if (d.fabricNotes && !fEl.value) {
          if (window.CarnationMaster && fEl.tagName === 'SELECT') {
            window.CarnationMaster.setSelectValue(fEl, 'fabrics', d.fabricNotes);
          } else {
            fEl.value = d.fabricNotes;
          }
        }
        const fvEl = form.querySelector('[name="fabricVariety"]');
        if (d.fabricVariety && fvEl && !fvEl.value) {
          if (window.CarnationMaster && fvEl.tagName === 'SELECT') {
            window.CarnationMaster.setSelectValue(fvEl, 'fabricVarieties', d.fabricVariety);
          } else {
            fvEl.value = d.fabricVariety;
          }
        }
        if (fabricCtrl && Array.isArray(d.fabricItems) && d.fabricItems.length > 0) {
          fabricCtrl.setItems(d.fabricItems);
        }
        if (Number(d.estFabricCost) > 0 && !fabricCostInput.value) {
          fabricCostInput.value = d.estFabricCost;
        }
        if (Number(d.estKarigarRate) > 0 && !karigarRateInput.value) {
          karigarRateInput.value = d.estKarigarRate;
        }
        if (Number(d.estTailorRate) > 0 && !tailorRateInput.value) {
          tailorRateInput.value = d.estTailorRate;
        }
        if (d.defaultKarigarId && karSel && !karSel.value) {
          karSel.value = d.defaultKarigarId;
        }
        if (d.defaultTailorId && talSel && !talSel.value) {
          talSel.value = d.defaultTailorId;
        }
        const mkEl = form.querySelector('[name="makingIncludesStitching"]');
        if (mkEl && d.makingIncludesStitching !== undefined) {
          mkEl.checked = Boolean(d.makingIncludesStitching);
        }
        updateWorkerReminders();
        if (extraCostCtrl && extraCostCtrl.getItems().length === 0 && Array.isArray(d.extraCostItems) && d.extraCostItems.length > 0) {
          extraCostCtrl.setItems(d.extraCostItems);
          const extDet = body.querySelector('#of-extra-details');
          if (extDet) extDet.open = true;
        }
        if (d.estPrice && !form.querySelector('[name="totalAmount"]').value) {
          form.querySelector('[name="totalAmount"]').value = d.estPrice;
        }
        const notesEl = form.querySelector('[name="notes"]');
        if (d.notes && notesEl && !notesEl.value.trim()) {
          notesEl.value = d.notes;
        }
        updateBalance();
        if (Photos && photoPicker) {
          const dPhotos = Photos.getList(d);
          if (dPhotos.length > 0) {
            const cur = photoPicker.getPhotos();
            const isOnlyPrevDesign =
              cur.length === 0 ||
              (cur.length === lastAppliedDesignPhotos.length &&
                cur.every((src, i) => src === lastAppliedDesignPhotos[i]));
            if (isOnlyPrevDesign) {
              photoPicker.setPhotos(dPhotos);
            } else {
              const seen = new Set(cur);
              const merged = [...cur];
              dPhotos.forEach((src) => {
                if (!seen.has(src) && merged.length < 8) {
                  seen.add(src);
                  merged.push(src);
                }
              });
              photoPicker.setPhotos(merged);
            }
            lastAppliedDesignPhotos = [...dPhotos];
          }
        }
        App.showToast(I18N.t('autoFilledDesign'));
      });

      // Inline quick-add vendor via sub-modal (preserves unsaved Order Form state!)
      body.querySelector('#of-quick-vendor')?.addEventListener('click', () => {
        if (!People || typeof People.openVendorForm !== 'function') return;
        const vSel = form.querySelector('[name="vendor"]');
        People.openVendorForm(null, (newVendor) => {
          const label = People.formatVendorLabel(newVendor);
          People.syncVendorSelects(vSel, label);
        }, { useSubModal: true });
      });

      // Inline quick-add customer, karigar, tailor
      body.querySelector('#of-quick-customer').addEventListener('click', () => {
        if (!People) return;
        const snapshot = takeSnapshot();
        People.openCustomerForm(null, (newCust) => {
          openOrderForm({ order: isEdit ? { ...o, ...snapshot, id: o.id, customerId: newCust.id } : { ...snapshot, customerId: newCust.id } });
        });
      });

      body.querySelector('#of-quick-karigar').addEventListener('click', () => {
        if (!People) return;
        const snapshot = takeSnapshot();
        People.openKarigarForm(null, (newKar) => {
          openOrderForm({ order: isEdit ? { ...o, ...snapshot, id: o.id, karigarId: newKar.id } : { ...snapshot, karigarId: newKar.id } });
        });
      });

      body.querySelector('#of-quick-tailor').addEventListener('click', () => {
        if (!People) return;
        const snapshot = takeSnapshot();
        People.openTailorForm(null, (newTal) => {
          openOrderForm({ order: isEdit ? { ...o, ...snapshot, id: o.id, tailorId: newTal.id } : { ...snapshot, tailorId: newTal.id } });
        });
      });

      // Inline quick-compare rate helpers (preserves unsaved form state)
      const cmpFabricBtn = body.querySelector('#of-compare-fabric');
      if (cmpFabricBtn) {
        cmpFabricBtn.addEventListener('click', () => {
          if (window.CarnationCompare) {
            const fabricVal = form.querySelector('[name="fabricNotes"]')?.value || '';
            window.CarnationCompare.openQuickCompare('fabric', fabricVal);
          }
        });
      }
      const cmpKarigarBtn = body.querySelector('#of-compare-karigar');
      if (cmpKarigarBtn) {
        cmpKarigarBtn.addEventListener('click', () => {
          if (window.CarnationCompare) {
            window.CarnationCompare.openQuickCompare('karigar', '');
          }
        });
      }
      const cmpTailorBtn = body.querySelector('#of-compare-tailor');
      if (cmpTailorBtn) {
        cmpTailorBtn.addEventListener('click', () => {
          if (window.CarnationCompare) {
            const gVal = form.querySelector('[name="garmentType"]')?.value || '';
            window.CarnationCompare.openQuickCompare('tailor', gVal);
          }
        });
      }

      body.querySelector('#of-cancel').addEventListener('click', App.closeModal);

      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        try {
          const customerId = form.querySelector('[name="customerId"]').value;
          const designName = form.querySelector('[name="designName"]').value.trim();
          if (!customerId && !designName) {
            App.showToast(I18N.t('orderNeedCustomer'), true);
            return;
          }

          const finalOrderCode = form.querySelector('[name="orderCode"]').value.trim() || orderCode;
          const allOrders = await DB.getAll('orders');
          const normCode = App.normalizeText(finalOrderCode);
          const excludeId = isEdit ? o.id : null;
          if (normCode && allOrders.some((x) => x && x.id !== excludeId && App.normalizeText(x.orderCode) === normCode)) {
            App.showToast(I18N.t('duplicateOrderCode'), true);
            return;
          }

          const newDeliveryDate = form.querySelector('[name="deliveryDate"]').value;
          const dateHistory = Array.isArray(o.dateHistory) ? [...o.dateHistory] : [];
          if (isEdit && o.deliveryDate && newDeliveryDate && o.deliveryDate !== newDeliveryDate) {
            dateHistory.push({
              id: App.generateId('dt'),
              oldDate: o.deliveryDate,
              newDate: newDeliveryDate,
              reason: '',
              createdAt: new Date().toISOString()
            });
          }

          const designId = form.querySelector('[name="designId"]').value;
          const fabricItems = fabricCtrl ? fabricCtrl.getItems() : [];
          const measurements = People ? People.collectMeasurements(form) : {};
          const vendorVal = form.querySelector('[name="vendor"]').value.trim();
          const matchedVendor = People && typeof People.findVendorByValue === 'function' ? People.findVendorByValue(vendorVal) : null;
          const record = {
            id: isEdit ? o.id : App.generateId('ord'),
            orderCode: finalOrderCode,
            status: form.querySelector('[name="status"]').value || 'new',
            customerId,
            designId,
            designName,
            garmentType: form.querySelector('[name="garmentType"]').value.trim(),
            color: form.querySelector('[name="color"]').value.trim(),
            deliveryDate: newDeliveryDate,
            fabricNotes: form.querySelector('[name="fabricNotes"]').value.trim(),
            fabricVariety: form.querySelector('[name="fabricVariety"]')?.value.trim() || '',
            vendor: vendorVal,
            vendorId: matchedVendor ? matchedVendor.id : '',
            fabricItems,
            extraCostItems: extraCostCtrl ? extraCostCtrl.getItems() : [],
            otherCosts: extraCostCtrl ? extraCostCtrl.getTotal() : 0,
            fabricCost: Number(form.querySelector('[name="fabricCost"]').value) || 0,
            fabricPaid: Number(form.querySelector('[name="fabricPaid"]')?.value) || 0,
            karigarId: form.querySelector('[name="karigarId"]').value,
            karigarDeadline: form.querySelector('[name="karigarDeadline"]').value,
            karigarRate: Number(form.querySelector('[name="karigarRate"]').value) || 0,
            karigarAdvance: Number(form.querySelector('[name="karigarAdvance"]')?.value) || 0,
            makingIncludesStitching: Boolean(form.querySelector('[name="makingIncludesStitching"]')?.checked),
            tailorId: form.querySelector('[name="tailorId"]').value,
            tailorDeadline: form.querySelector('[name="tailorDeadline"]').value,
            tailorRate: Number(form.querySelector('[name="tailorRate"]').value) || 0,
            tailorAdvance: Number(form.querySelector('[name="tailorAdvance"]')?.value) || 0,
            totalAmount: Number(form.querySelector('[name="totalAmount"]').value) || 0,
            advanceAmount: Number(form.querySelector('[name="advanceAmount"]').value) || 0,
            measurements,
            customizationNotes: form.querySelector('[name="customizationNotes"]')?.value.trim() || '',
            customizations: [],
            ...(Photos && photoPicker ? Photos.toFields(photoPicker.getPhotos()) : { photos: initialPhotos, photo: initialPhotos[0] || '' }),
            notes: form.querySelector('[name="notes"]').value.trim(),
            diary: Array.isArray(o.diary) ? o.diary : [],
            pipeline: Array.isArray(o.pipeline) ? o.pipeline : [],
            stageHistory: (() => {
              const hist = Array.isArray(o.stageHistory) ? [...o.stageHistory] : [];
              const nextStatus = form.querySelector('[name="status"]').value || 'new';
              if (!isEdit || !hist.length || (o.status || 'new') !== nextStatus) {
                hist.push({ stage: nextStatus, at: new Date().toISOString() });
              }
              return hist;
            })(),
            dateHistory,
            createdAt: o.createdAt || new Date().toISOString(),
            updatedAt: new Date().toISOString()
          };

          if (designId) {
            const masterDesign = designs.find((x) => x.id === designId);
            if (masterDesign) {
              record.customDesignName = Boolean(
                designName &&
                masterDesign.name &&
                App.normalizeText(designName) !== App.normalizeText(masterDesign.name)
              );
              if (window.CarnationFabric) {
                record.customizations = window.CarnationFabric.computeCustomizations(masterDesign, record);
              }
            }
          }

          await DB.put('orders', record);
          if (window.CarnationNotes) {
            if (record.customizationNotes) await window.CarnationNotes.autoLearn('order', record.customizationNotes);
            if (record.notes) await window.CarnationNotes.autoLearn('order', record.notes);
          }

          if (window.CarnationKhata) {
            const cObj = customers.find((c) => c.id === customerId);
            const kObj = artisans.find((k) => k.id === record.karigarId);
            const tObj = tailors.find((t) => t.id === record.tailorId);
            await window.CarnationKhata.syncOrderEditToLedger(record, {
              customerName: cObj ? cObj.name : '',
              karigarName: kObj ? kObj.name : '',
              tailorName: tObj ? tObj.name : ''
            });
          }

          if (!isEdit && generatedNum) {
            await DB.setMeta('lastOrderNum', generatedNum);
          }

          // Optionally persist measurements back to customer profile
          const saveMCheck = form.querySelector('[name="saveMeasurementsToCustomer"]');
          if (customerId && saveMCheck && saveMCheck.checked && Object.keys(measurements).length > 0) {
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
    if (window.CarnationKhata) {
      await window.CarnationKhata.ensureOrderLedgerSynced();
    }
    const [order, customers, artisans, tailors, allLedger, designs] = await Promise.all([
      DB.get('orders', orderId),
      DB.getAll('customers'),
      DB.getAll('artisans'),
      DB.getAll('tailors'),
      DB.getAll('ledger'),
      DB.getAll('designs')
    ]);
    if (!order) return;

    const linkedDesign = order.designId ? (designs || []).find((d) => d && d.id === order.designId) : null;

    const orderPayments = allLedger.filter((t) => t && t.orderId === order.id);
    const customer = customers.find((c) => c.id === order.customerId);
    const karigar = artisans.find((k) => k.id === order.karigarId);
    const tailor = tailors.find((t) => t.id === order.tailorId);
    const total = Number(order.totalAmount) || 0;
    const advance = Number(order.advanceAmount) || 0;
    const fabricCost = Number(order.fabricCost) || 0;
    const fabricPaid = Number(order.fabricPaid) || 0;
    const fabricDue = Math.max(0, fabricCost - fabricPaid);
    const karigarRate = Number(order.karigarRate) || 0;
    const karigarAdv = Number(order.karigarAdvance) || 0;
    const karigarDue = Math.max(0, karigarRate - karigarAdv);
    const tailorRate = Number(order.tailorRate) || 0;
    const tailorAdv = Number(order.tailorAdvance) || 0;
    const tailorDue = Math.max(0, tailorRate - tailorAdv);
    const pipelineCost = window.CarnationPipeline
      ? window.CarnationPipeline.summarizeOrder(order).extraCost
      : (Array.isArray(order.pipeline) ? order.pipeline.reduce((s, it) => s + (it ? (Number(it.cost) || 0) : 0), 0) : 0);
    const pipelinePaid = orderPayments
      .filter((t) => t && t.partyType === 'pipeline')
      .reduce((s, t) => s + (Number(t.amount) || 0), 0);
    const pipelineDue = Math.max(0, pipelineCost - pipelinePaid);
    const otherCosts = window.CarnationDesignStudio
      ? window.CarnationDesignStudio.getExtraCostsTotal(order)
      : (Array.isArray(order.extraCostItems)
          ? order.extraCostItems.reduce((s, it) => s + (it ? Math.max(0, Number(it.amount) || 0) : 0), 0)
          : (Number(order.otherCosts) || 0));
    const extraCostsBreakdown = window.CarnationDesignStudio && Array.isArray(order.extraCostItems)
      ? window.CarnationDesignStudio.formatExtraCostsSummary(order.extraCostItems)
      : '';
    const totalCost = fabricCost + karigarRate + tailorRate + pipelineCost + otherCosts;
    const profit = total - totalCost;
    const balance = order.status === 'cancelled' ? 0 : Math.max(0, total - advance);
    const waNum = customer ? App.formatWaPhone(customer.phone) : '';
    const readyWaText = order.status === 'ready' ? buildReadyMessage(order, customer) : '';
    const readyWaUrl = readyWaText
      ? (waNum ? `https://wa.me/${waNum}?text=${encodeURIComponent(readyWaText)}` : `https://wa.me/?text=${encodeURIComponent(readyWaText)}`)
      : '';

    const People = window.CarnationPeople;
    const fabricDisplay = window.CarnationFabric
      ? window.CarnationFabric.formatFabricWithVariety(order.fabricNotes, order.fabricVariety)
      : (order.fabricNotes || '');
    const vendorObj = People && typeof People.findVendorByValue === 'function'
      ? People.findVendorByValue(order.vendorId || order.vendor)
      : null;
    const vendorWaNum = vendorObj ? App.formatWaPhone(vendorObj.phone) : '';
    const vendorDisplayHtml = vendorObj
      ? `${App.escapeHtml(vendorObj.name)}${vendorObj.market || vendorObj.address ? `<div class="vendor-meta-line">${App.escapeHtml([vendorObj.market, vendorObj.address].filter(Boolean).join(' • '))}${vendorWaNum ? ` • <a href="https://wa.me/${vendorWaNum}" target="_blank" rel="noopener" class="vendor-wa-inline">WA</a>` : ''}</div>` : (vendorWaNum ? ` <a href="https://wa.me/${vendorWaNum}" target="_blank" rel="noopener" class="vendor-wa-inline">WA</a>` : '')}`
      : App.escapeHtml(order.vendor || '');

    const measurements = order.measurements || {};
    const mHtml = People
      ? People.MEASUREMENT_FIELDS
          .filter((f) => String(measurements[f.key] || '').trim() !== '')
          .map((f) => `<div class="detail-kv"><span>${I18N.t(f.labelKey)}</span><strong>${App.escapeHtml(measurements[f.key])}</strong></div>`)
          .join('')
      : '';

    const fabricTableHtml =
      window.CarnationFabric && Array.isArray(order.fabricItems) && order.fabricItems.length > 0
        ? window.CarnationFabric.renderReadonlyTable(order.fabricItems, { showPrices: true })
        : '';

    const orderPhotos = window.CarnationPhotos ? window.CarnationPhotos.getList(order) : (order.photo ? [order.photo] : []);

    const html = `
      ${
        window.CarnationPhotos
          ? window.CarnationPhotos.renderGalleryHtml(orderPhotos, 'od-photo')
          : (orderPhotos[0] ? `<img src="${orderPhotos[0]}" alt="Order" class="detail-photo">` : '')
      }

      ${window.CarnationDiary ? window.CarnationDiary.renderPinnedHtml(order) : ''}

      ${window.CarnationFabric ? window.CarnationFabric.renderCustomizationsBox(order) : ''}

      <div class="detail-section">
        <div class="item-card-head" style="margin-bottom:8px;">
          <div>
            <span class="badge stage-badge-${order.status || 'new'}">${stageLabel(order.status || 'new')}</span>
            ${isOverdue(order) ? `<span class="meta-tag overdue">${I18N.t('overdueBadge')}</span>` : ''}
          </div>
          <span class="amount-text money-value">${App.formatMoney(balance)}</span>
        </div>
        <div class="detail-kv-grid">
          <div class="detail-kv"><span>${I18N.t('customerLabel')}</span><strong>${App.escapeHtml(customer ? customer.name : '—')}</strong></div>
          <div class="detail-kv"><span>${I18N.t('orderDeliveryDateLabel')}</span><strong>${App.escapeHtml(order.deliveryDate || '—')}</strong></div>
          <div class="detail-kv"><span>${I18N.t('orderDesignNameLabel')}</span><strong>${App.escapeHtml(order.designName || '—')}</strong></div>
          <div class="detail-kv"><span>${I18N.t('orderGarmentTypeLabel')}</span><strong>${App.escapeHtml(order.garmentType || '—')}</strong></div>
          <div class="detail-kv"><span>${I18N.t('orderColorLabel')}</span><strong>${App.escapeHtml(order.color || '—')}</strong></div>
          <div class="detail-kv"><span>${I18N.t('orderFabricLabel')}</span><strong>${App.escapeHtml(fabricDisplay || '—')}</strong></div>
          ${order.vendor ? `<div class="detail-kv" style="grid-column:1 / -1;"><span>${I18N.t('vendorLabel')}</span><strong>${vendorDisplayHtml}</strong></div>` : ''}
        </div>
      </div>

      ${
        fabricTableHtml
          ? `<div class="detail-section">
              <h4 class="detail-section-title">${I18N.t('fabricBreakdownTitle')}</h4>
              ${fabricTableHtml}
            </div>`
          : ''
      }

      ${window.CarnationSlips ? window.CarnationSlips.renderButtonsHtml() : ''}

      <div class="detail-section">
        <h4 class="detail-section-title">${I18N.t('quickStageSwitch')}</h4>
        <div class="stage-switcher">
          ${STAGES.map((s) => `<button type="button" class="stage-switch-btn ${(order.status || 'new') === s ? 'active' : ''}" data-set-order-stage="${s}">${stageLabel(s)}</button>`).join('')}
        </div>
        ${(() => {
          const hist = Array.isArray(order.stageHistory) ? order.stageHistory : [];
          if (!hist.length) return '';
          return `
            <div class="stage-history-wrap">
              <div class="diary-mini-label" style="margin-top:10px;">${I18N.t('stageHistoryTitle')}</div>
              <div class="stage-history-trail">
                ${hist
                  .map((h) => {
                    const dt = h.at ? String(h.at).slice(0, 10) : '';
                    return `<span class="stage-history-pill stage-badge-${App.escapeHtml(h.stage || 'new')}">${App.escapeHtml(stageLabel(h.stage || 'new'))}${dt ? ` • ${App.escapeHtml(dt)}` : ''}</span>`;
                  })
                  .join('<span class="stage-history-arrow">→</span>')}
              </div>
            </div>`;
        })()}
      </div>

      ${
        order.status === 'ready'
          ? `<div class="ready-wa-banner" id="od-ready-banner">
              <div class="ready-wa-banner-title">✓ ${App.escapeHtml(I18N.t('readyBannerTitle'))}</div>
              <a id="od-ready-wa" href="${readyWaUrl}" target="_blank" rel="noopener" class="btn btn-wa">${App.escapeHtml(I18N.t('readyMsgBtn'))}</a>
            </div>`
          : ''
      }

      ${window.CarnationPipeline ? window.CarnationPipeline.renderSectionHtml(order, artisans, tailors) : ''}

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
        <div class="card-header-row" style="margin-bottom:8px;">
          <h4 class="detail-section-title" style="margin:0;">${I18N.t('financeSummaryTitle')}</h4>
          <button type="button" id="od-quick-payments" class="btn btn-gold btn-sm">+ ${I18N.t('recordPaymentBtn')}</button>
        </div>
        <div class="finance-split-card party-customer">
          <div class="finance-split-label">${I18N.t('customerInflowTitle')}</div>
          <div class="detail-kv-grid">
            <div class="detail-kv"><span>${I18N.t('orderTotalLabel')}</span><strong class="money-value">${App.formatMoney(total)}</strong></div>
            <div class="detail-kv"><span>${I18N.t('orderAdvanceLabel')}</span><strong class="money-value" style="color:var(--success);">${App.formatMoney(advance)}</strong></div>
            <div class="detail-kv"><span>${I18N.t('orderBalanceLabel')}</span><strong class="money-value" style="color:var(--gold);">${App.formatMoney(balance)}</strong></div>
          </div>
        </div>
        <div class="finance-split-card" style="margin-top:8px;">
          <div class="finance-split-label">${I18N.t('outgoingCostsTitle')}</div>
          <div class="finance-out-row party-fabric">
            <span>${I18N.t('partyFabric')}</span>
            <strong class="money-value">${App.formatMoney(fabricCost)} • ${I18N.t('paidShort')}: ${App.formatMoney(fabricPaid)} • ${I18N.t('dueShort')}: ${App.formatMoney(fabricDue)}</strong>
          </div>
          <div class="finance-out-row party-karigar">
            <span>${I18N.t('orderKarigarLabel')}${order.makingIncludesStitching ? ` <span class="making-combined-pill">${App.escapeHtml(I18N.t('makingIncludesStitchingShort'))}</span>` : ''}</span>
            <strong class="money-value">${App.formatMoney(karigarRate)} • ${I18N.t('paidShort')}: ${App.formatMoney(karigarAdv)} • ${I18N.t('dueShort')}: ${App.formatMoney(karigarDue)}</strong>
          </div>
          <div class="finance-out-row party-tailor">
            <span>${I18N.t('orderTailorLabel')}</span>
            <strong class="money-value">${App.formatMoney(tailorRate)} • ${I18N.t('paidShort')}: ${App.formatMoney(tailorAdv)} • ${I18N.t('dueShort')}: ${App.formatMoney(tailorDue)}</strong>
          </div>
          ${
            pipelineCost > 0 || pipelinePaid > 0
              ? `<div class="finance-out-row party-pipeline">
                  <span>${I18N.t('partyPipeline')}</span>
                  <strong class="money-value">${App.formatMoney(pipelineCost)} • ${I18N.t('paidShort')}: ${App.formatMoney(pipelinePaid)} • ${I18N.t('dueShort')}: ${App.formatMoney(pipelineDue)}</strong>
                </div>`
              : ''
          }
          ${
            otherCosts > 0
              ? `<div class="finance-out-row party-extra">
                  <div style="display:flex; width:100%; justify-content:space-between; gap:8px; align-items:center;">
                    <span>${I18N.t('extraCostsRowLabel')}</span>
                    <strong class="money-value">${App.formatMoney(otherCosts)}</strong>
                  </div>
                  ${extraCostsBreakdown ? `<span class="extra-cost-breakdown-sub">${App.escapeHtml(extraCostsBreakdown)}</span>` : ''}
                </div>`
              : ''
          }
        </div>
        <div class="detail-kv-grid" style="margin-top:10px;">
          <div class="detail-kv"><span>${I18N.t('totalCostLabel')}</span><strong class="money-value">${App.formatMoney(totalCost)}</strong></div>
          <div class="detail-kv"><span>${I18N.t('estProfitLabel')}</span><strong class="money-value" style="color:${profit >= 0 ? 'var(--success)' : '#E05263'};">${App.formatMoney(profit)}</strong></div>
        </div>
        ${window.CarnationKhata ? window.CarnationKhata.renderOrderHistoryHtml(order, orderPayments) : ''}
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

      ${window.CarnationDiary ? window.CarnationDiary.renderSectionHtml(order) : ''}

      <div class="form-stack">
        ${waNum ? `<a href="https://wa.me/${waNum}" target="_blank" rel="noopener" class="btn btn-wa">${I18N.t('whatsapp')}</a>` : ''}
        ${
          linkedDesign
            ? `<button type="button" id="od-open-design" class="btn btn-outline">${App.escapeHtml(I18N.t('openMasterDesignBtn'))} (${App.escapeHtml(linkedDesign.code || linkedDesign.name)})</button>`
            : `<button type="button" id="od-save-as-design" class="btn btn-variant">+ ${App.escapeHtml(I18N.t('saveOrderAsDesignBtn'))}</button>`
        }
        <div class="form-actions">
          <button type="button" id="od-edit" class="btn btn-primary">${I18N.t('edit')}</button>
          <button type="button" id="od-delete" class="btn btn-danger">${I18N.t('delete')}</button>
        </div>
      </div>`;

    App.openModal(order.orderCode || I18N.t('orderDetailTitle'), html, (body) => {
      if (window.CarnationPhotos && orderPhotos.length) {
        window.CarnationPhotos.bindGallery(body, orderPhotos, 'od-photo');
      }
      if (window.CarnationPipeline) {
        window.CarnationPipeline.mount(body, order, {
          artisans,
          tailors,
          onOrderUpdated: () => openOrderDetail(order.id)
        });
      }
      if (window.CarnationSlips) {
        window.CarnationSlips.mountButtons(body, { order, customer, karigar, tailor, payments: orderPayments });
      }
      if (window.CarnationDiary) {
        window.CarnationDiary.mount(body, order, () => openOrderDetail(order.id));
      }
      if (window.CarnationKhata) {
        window.CarnationKhata.mountOrderHistory(body, order, { customer, karigar, tailor }, () => openOrderDetail(order.id));
      }

      body.querySelector('#od-quick-payments')?.addEventListener('click', () => {
        if (window.CarnationKhata) {
          window.CarnationKhata.openPaymentModal({
            order,
            customer,
            karigar,
            tailor,
            defaultPartyType: 'customer',
            useSubModal: true,
            onSaved: () => openOrderDetail(order.id)
          });
        }
      });

      body.querySelector('#od-open-design')?.addEventListener('click', () => {
        if (linkedDesign && window.CarnationDesigns && typeof window.CarnationDesigns.openDesignById === 'function') {
          window.CarnationDesigns.openDesignById(linkedDesign.id);
        }
      });

      body.querySelector('#od-save-as-design')?.addEventListener('click', () => {
        if (window.CarnationDesigns && typeof window.CarnationDesigns.openDesignForm === 'function') {
          window.CarnationDesigns.openDesignForm(null, { fromOrder: order });
        }
      });

      body.querySelectorAll('[data-set-order-stage]').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const newStage = btn.dataset.setOrderStage;
          if ((order.status || 'new') !== newStage) {
            if (!Array.isArray(order.stageHistory)) order.stageHistory = [];
            order.stageHistory.push({ stage: newStage, at: new Date().toISOString() });
          }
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
        if (window.CarnationKhata) {
          await window.CarnationKhata.deleteOrderLedgerEntries(order.id);
        }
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
        const bal = o.status === 'cancelled' ? 0 : Math.max(0, total - adv);
        const overdue = isOverdue(o);
        const oPhotos = window.CarnationPhotos ? window.CarnationPhotos.getList(o) : (o.photo ? [o.photo] : []);

        return `
        <div class="item-card ${overdue ? 'order-overdue' : ''} ${o.status === 'cancelled' ? 'order-cancelled' : ''}" data-open-order="${App.escapeHtml(o.id)}">
          <div class="item-card-row">
            ${
              oPhotos.length
                ? `<div class="item-thumb-wrap">
                    <img src="${oPhotos[0]}" alt="Order" class="item-thumb">
                    ${oPhotos.length > 1 ? `<span class="photo-count-badge">${oPhotos.length}</span>` : ''}
                  </div>`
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
                ${(() => {
                  if (!window.CarnationPipeline) return '';
                  const ps = window.CarnationPipeline.summarizeOrder(o);
                  if (!ps.outCount) return '';
                  const pieceNames = ps.outItems.slice(0, 2).map((it) => it.piece).filter(Boolean).join(', ');
                  const label = `${I18N.t('pipelineOutBadge')}: ${ps.outCount}${pieceNames ? ` (${pieceNames})` : ''}`;
                  return `<span class="meta-tag ${ps.overdueCount > 0 ? 'overdue' : 'gold'}">${App.escapeHtml(label)}</span>`;
                })()}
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

  function filterByStage(stage) {
    activeStageFilter = STAGES.includes(stage) || stage === 'all' ? stage : 'all';
    render();
  }

  function bindStaticControls() {
    document.getElementById('btn-new-order')?.addEventListener('click', () => openOrderForm());
    document.getElementById('orders-search')?.addEventListener('input', render);
  }

  document.addEventListener('DOMContentLoaded', bindStaticControls);

  window.CarnationOrders = {
    STAGES,
    render,
    filterByStage,
    openOrderForm,
    openOrderDetail,
    buildReadyMessage
  };
})();
