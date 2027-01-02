/**
 * Carnation By Hina — Design Library Module (v2.0.0)
 * Stores signature designs with multi-photo support, Smart Name Suggester,
 * Photo Color Detection, Fuzzy Duplicate Guard, Color Variants, Complete Production Costing,
 * Default Karigar/Tailor assignment, inline Compare buttons, Booked Orders count,
 * Order-to-Design cloning (`fromOrder`), and Selling + Cost price display on gallery cards.
 */
(function () {
  const DB = window.CarnationDB;
  const I18N = window.CarnationI18n;
  const App = window.CarnationApp;

  const placeholderSvg = `
    <svg viewBox="0 0 24 24" width="38" height="38" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" style="color: var(--text-muted); opacity: 0.65;">
      <rect x="3" y="3" width="18" height="18" rx="3"></rect>
      <circle cx="9" cy="9" r="2"></circle>
      <path d="m21 15-4.5-4.5L5 21"></path>
    </svg>`;

  function buildPersonOptions(list, selectedId, placeholder, labelFn) {
    let html = `<option value="">${App.escapeHtml(placeholder)}</option>`;
    (list || []).forEach((item) => {
      if (!item || !item.id) return;
      const sel = item.id === selectedId ? 'selected' : '';
      html += `<option value="${App.escapeHtml(item.id)}" ${sel}>${App.escapeHtml(labelFn(item))}</option>`;
    });
    return html;
  }

  async function nextDesignCode(designsArg) {
    const designs = Array.isArray(designsArg) ? designsArg : await DB.getAll('designs');
    if (window.CarnationDesignStudio) {
      return window.CarnationDesignStudio.nextDesignCode(designs);
    }
    let maxNum = 0;
    (designs || []).forEach((d) => {
      const m = String((d && d.code) || '').trim().toUpperCase().match(/^DSN-(\d+)/);
      if (m) maxNum = Math.max(maxNum, parseInt(m[1], 10) || 0);
    });
    return `DSN-${String(maxNum + 1).padStart(2, '0')}`;
  }

  function getDesignTotalCost(d) {
    if (!d) return 0;
    const manual = Number(d.estCost) || 0;
    if (manual > 0) return manual;
    const extra = window.CarnationDesignStudio
      ? window.CarnationDesignStudio.getExtraCostsTotal(d)
      : (Number(d.estExtraCosts) || 0);
    return (Number(d.estFabricCost) || 0) + (Number(d.estKarigarRate) || 0) + (Number(d.estTailorRate) || 0) + extra;
  }

  async function openDesignForm(existing = null, opts = {}) {
    const Studio = window.CarnationDesignStudio;
    const Photos = window.CarnationPhotos;
    const isEdit = Boolean(existing && existing.id);
    const variantOf = !isEdit && opts && opts.variantOf ? opts.variantOf : null;
    const fromOrder = !isEdit && !variantOf && opts && opts.fromOrder ? opts.fromOrder : null;
    const excludeId = isEdit ? existing.id : null;

    const [allDesigns, allOrders, artisans, tailors] = await Promise.all([
      DB.getAll('designs'),
      DB.getAll('orders'),
      DB.getAll('artisans'),
      DB.getAll('tailors')
    ]);

    const d = isEdit
      ? existing
      : (variantOf || (fromOrder
          ? {
              name: fromOrder.designName || '',
              garmentType: fromOrder.garmentType || '',
              defaultColor: fromOrder.color || '',
              fabricNotes: fromOrder.fabricNotes || '',
              fabricVariety: fromOrder.fabricVariety || '',
              fabricItems: fromOrder.fabricItems || [],
              extraCostItems: fromOrder.extraCostItems || [],
              estFabricCost: fromOrder.fabricCost || 0,
              estKarigarRate: fromOrder.karigarRate || 0,
              estTailorRate: fromOrder.tailorRate || 0,
              defaultKarigarId: fromOrder.karigarId || '',
              defaultTailorId: fromOrder.tailorId || '',
              makingIncludesStitching: Boolean(fromOrder.makingIncludesStitching),
              estPrice: fromOrder.totalAmount || 0,
              notes: fromOrder.notes || '',
              photos: Photos ? Photos.getList(fromOrder) : (fromOrder.photo ? [fromOrder.photo] : [])
            }
          : {}));

    const preloadedDesigns = allDesigns.filter((x) => x && x.id !== excludeId);
    const linkedOrders = isEdit ? allOrders.filter((o) => o && o.designId === existing.id) : [];

    const parentDesignId = isEdit ? (d.parentDesignId || '') : (variantOf ? (variantOf.id || '') : '');
    const parentDesignCode = isEdit ? (d.parentDesignCode || '') : (variantOf ? (variantOf.code || '') : '');
    const parentRecord = parentDesignId ? allDesigns.find((x) => x && x.id === parentDesignId) : variantOf;

    const code = isEdit
      ? (d.code || '')
      : (variantOf && Studio
          ? Studio.nextVariantCode(variantOf.code, allDesigns)
          : await nextDesignCode(allDesigns));

    const initialName = isEdit
      ? (d.name || '')
      : (variantOf && Studio
          ? Studio.buildVariantName(variantOf.name, '')
          : (fromOrder ? (fromOrder.designName || '') : ''));

    const initialColor = isEdit ? (d.defaultColor || '') : (fromOrder ? (fromOrder.color || '') : '');
    const initialPhotos = (isEdit || fromOrder)
      ? (Photos ? Photos.getList(d) : (d.photo ? [d.photo] : []))
      : [];

    const initialFabricItems = Array.isArray(d.fabricItems) && d.fabricItems.length > 0
      ? (window.CarnationFabric ? window.CarnationFabric.cloneItems(d.fabricItems) : [...d.fabricItems])
      : [];

    const initialExtraItems = Array.isArray(d.extraCostItems) && d.extraCostItems.length > 0
      ? (Studio ? Studio.cloneExtraCostItems(d.extraCostItems) : [...d.extraCostItems])
      : [];

    const initialDefaultKarigarId = d.defaultKarigarId || '';
    const initialDefaultTailorId = d.defaultTailorId || '';

    const variantBannerHtml = (variantOf || parentDesignCode)
      ? `<div class="variant-banner">
          <span>${App.escapeHtml(I18N.t('variantBannerPrefix'))}: <strong>${App.escapeHtml(parentDesignCode || 'DSN')}${parentRecord && parentRecord.name ? ` — ${App.escapeHtml(parentRecord.name)}` : ''}</strong></span>
        </div>`
      : (fromOrder
          ? `<div class="variant-banner">
              <span>${App.escapeHtml(I18N.t('fromOrderBannerPrefix'))}: <strong>${App.escapeHtml(fromOrder.orderCode || '')}${fromOrder.designName ? ` — ${App.escapeHtml(fromOrder.designName)}` : ''}</strong></span>
            </div>`
          : '');

    const html = `
      <form id="design-form" class="form-stack">
        ${variantBannerHtml}

        ${
          Photos
            ? Photos.renderPickerHtml({
                idPrefix: 'df-photo',
                labelKey: 'designPhotosLabel',
                photos: initialPhotos,
                max: 8,
                variant: 'box'
              })
            : `<div class="photo-upload-box">
                <div id="df-preview-wrap">
                  ${initialPhotos[0] ? `<img src="${initialPhotos[0]}" alt="Design" class="photo-preview">` : `<div class="item-thumb-placeholder" style="width:68px;height:68px;">${placeholderSvg}</div>`}
                </div>
              </div>`
        }

        <div class="form-grid-2">
          <div class="form-field">
            <div class="label-with-action">
              <label class="form-label" for="df-name">${I18N.t('designNameLabel')} *</label>
              ${Studio ? `<button type="button" id="df-name-suggest-btn" class="name-suggest-btn">✨ ${App.escapeHtml(I18N.t('suggestNameBtn'))}</button>` : ''}
            </div>
            <input id="df-name" name="name" type="text" class="form-input" required value="${App.escapeHtml(initialName)}" autocomplete="off">
            <div id="df-name-hint" class="live-match-hint hidden"></div>
          </div>
          <div class="form-field">
            <label class="form-label" for="df-code">${I18N.t('designCodeLabel')}</label>
            <input id="df-code" name="code" type="text" class="form-input" value="${App.escapeHtml(code)}" autocomplete="off">
            <div id="df-code-hint" class="live-match-hint hidden"></div>
          </div>
        </div>

        ${
          Studio
            ? `<div id="df-name-tray" class="name-suggester-tray hidden">
                <div id="df-photo-color-bar" class="photo-color-bar hidden"></div>
                <div class="name-style-tabs" role="tablist">
                  <button type="button" class="name-style-tab active" data-name-style="color">${App.escapeHtml(I18N.t('nameStyleColor'))}</button>
                  <button type="button" class="name-style-tab" data-name-style="couture">${App.escapeHtml(I18N.t('nameStyleCouture'))}</button>
                  <button type="button" class="name-style-tab" data-name-style="formula">${App.escapeHtml(I18N.t('nameStyleFormula'))}</button>
                  <button type="button" class="name-style-tab" data-name-style="collection">${App.escapeHtml(I18N.t('nameStyleCollection'))}</button>
                </div>
                <div id="df-name-chips" class="name-chip-grid"></div>
                <div class="name-tray-foot">
                  <span class="name-tray-note">${App.escapeHtml(I18N.t('nameNoDupHint'))}</span>
                  <button type="button" id="df-name-more" class="btn btn-outline btn-sm">↻ ${App.escapeHtml(I18N.t('moreNamesBtn'))}</button>
                </div>
              </div>`
            : ''
        }

        <div class="form-grid-2">
          <div class="form-field">
            <label class="form-label" for="df-garment">${I18N.t('orderGarmentTypeLabel')}</label>
            ${
              window.CarnationMaster
                ? window.CarnationMaster.renderCombo({
                    id: 'df-garment',
                    name: 'garmentType',
                    listKey: 'garmentTypes',
                    value: d.garmentType || '',
                    placeholder: I18N.t('selectGarment')
                  })
                : `<input id="df-garment" name="garmentType" type="text" class="form-input" value="${App.escapeHtml(d.garmentType || '')}" placeholder="Lehenga, Maxi, Suit...">`
            }
          </div>
          <div class="form-field">
            <label class="form-label" for="df-craft">${I18N.t('designCraftLabel')}</label>
            ${
              window.CarnationMaster
                ? window.CarnationMaster.renderCombo({
                    id: 'df-craft',
                    name: 'craft',
                    listKey: 'crafts',
                    value: d.craft || '',
                    placeholder: I18N.t('selectCraft')
                  })
                : `<input id="df-craft" name="craft" type="text" class="form-input" value="${App.escapeHtml(d.craft || '')}" placeholder="Zardozi, Adda...">`
            }
          </div>
        </div>

        <div class="form-grid-2">
          <div class="form-field">
            <label class="form-label" for="df-color">${I18N.t('designDefaultColorLabel')}</label>
            ${
              window.CarnationMaster
                ? window.CarnationMaster.renderCombo({
                    id: 'df-color',
                    name: 'defaultColor',
                    listKey: 'colors',
                    value: initialColor,
                    placeholder: I18N.t('selectColor')
                  })
                : `<input id="df-color" name="defaultColor" type="text" class="form-input" value="${App.escapeHtml(initialColor)}">`
            }
          </div>
          <div class="form-field">
            <label class="form-label" for="df-days">${I18N.t('designEstDaysLabel')}</label>
            <input id="df-days" name="estDays" type="number" min="0" inputmode="numeric" class="form-input" placeholder="0" value="${Number(d.estDays) > 0 ? d.estDays : ''}">
          </div>
        </div>

        <div class="form-grid-2">
          <div class="form-field">
            <label class="form-label" for="df-fabric">${I18N.t('orderFabricLabel')}</label>
            ${
              window.CarnationMaster
                ? window.CarnationMaster.renderCombo({
                    id: 'df-fabric',
                    name: 'fabricNotes',
                    listKey: 'fabrics',
                    value: d.fabricNotes || '',
                    placeholder: I18N.t('selectFabric')
                  })
                : `<input id="df-fabric" name="fabricNotes" type="text" class="form-input" value="${App.escapeHtml(d.fabricNotes || '')}">`
            }
          </div>
          <div class="form-field">
            <label class="form-label" for="df-fabric-variety">${I18N.t('fabricVarietyLabel')}</label>
            ${
              window.CarnationMaster
                ? window.CarnationMaster.renderCombo({
                    id: 'df-fabric-variety',
                    name: 'fabricVariety',
                    listKey: 'fabricVarieties',
                    value: d.fabricVariety || '',
                    placeholder: I18N.t('selectVariety')
                  })
                : `<input id="df-fabric-variety" name="fabricVariety" type="text" class="form-input" value="${App.escapeHtml(d.fabricVariety || '')}">`
            }
          </div>
        </div>

        ${
          window.CarnationFabric
            ? `<details class="collapsible-section">
                <summary>
                  <span>${I18N.t('designFabricRecipeTitle')}</span>
                  <span class="summary-right-group">${window.CarnationFabric.renderSummaryBadge('df_fab', initialFabricItems)}<span>▾</span></span>
                </summary>
                <div class="collapsible-content">
                  ${window.CarnationFabric.renderEditorHtml('df_fab', initialFabricItems)}
                </div>
              </details>`
            : ''
        }

        <div class="form-grid-2">
          <div class="form-field">
            <label class="form-label" for="df-default-karigar">${App.escapeHtml(I18N.t('designDefaultKarigarLabel'))}</label>
            <select id="df-default-karigar" name="defaultKarigarId" class="form-select">
              ${buildPersonOptions(artisans, initialDefaultKarigarId, I18N.t('selectKarigar'), (k) => `${k.name}${k.specialty ? ' (' + k.specialty + ')' : ''}`)}
            </select>
          </div>
          <div class="form-field">
            <label class="form-label" for="df-default-tailor">${App.escapeHtml(I18N.t('designDefaultTailorLabel'))}</label>
            <select id="df-default-tailor" name="defaultTailorId" class="form-select">
              ${buildPersonOptions(tailors, initialDefaultTailorId, I18N.t('selectTailor'), (t) => `${t.name}${t.specialty ? ' (' + t.specialty + ')' : ''}`)}
            </select>
          </div>
        </div>
        <div id="df-worker-reminder" class="worker-reminder-box hidden"></div>

        <div class="form-grid-3">
          <div class="form-field">
            <div class="label-with-action">
              <label class="form-label" for="df-fabric-cost">${I18N.t('designEstFabricLabel')}</label>
              <button type="button" id="df-compare-fabric" class="inline-compare-btn">${I18N.t('compareInlineBtn')}</button>
            </div>
            <input id="df-fabric-cost" name="estFabricCost" type="number" min="0" inputmode="numeric" class="form-input" placeholder="0" value="${Number(d.estFabricCost) > 0 ? d.estFabricCost : ''}">
          </div>
          <div class="form-field">
            <div class="label-with-action">
              <label class="form-label" for="df-karigar-rate">${I18N.t('designEstKarigarLabel')}</label>
              <button type="button" id="df-compare-karigar" class="inline-compare-btn">${I18N.t('compareInlineBtn')}</button>
            </div>
            <input id="df-karigar-rate" name="estKarigarRate" type="number" min="0" inputmode="numeric" class="form-input" placeholder="0" value="${Number(d.estKarigarRate) > 0 ? d.estKarigarRate : ''}">
          </div>
          <div class="form-field">
            <div class="label-with-action">
              <label class="form-label" for="df-tailor-rate">${I18N.t('designEstTailorLabel')}</label>
              <button type="button" id="df-compare-tailor" class="inline-compare-btn">${I18N.t('compareInlineBtn')}</button>
            </div>
            <input id="df-tailor-rate" name="estTailorRate" type="number" min="0" inputmode="numeric" class="form-input" placeholder="0" value="${Number(d.estTailorRate) > 0 ? d.estTailorRate : ''}">
          </div>
        </div>

        <label class="checkbox-row" style="margin-top:-2px;">
          <input type="checkbox" name="makingIncludesStitching" ${d.makingIncludesStitching ? 'checked' : ''}>
          <span>${App.escapeHtml(I18N.t('makingIncludesStitchingLabel'))}</span>
        </label>

        ${
          Studio
            ? `<details class="collapsible-section" id="df-extra-details" ${initialExtraItems.length > 0 ? 'open' : ''}>
                <summary>
                  <span>${I18N.t('extraCostsTitle')}</span>
                  <span class="summary-right-group">${Studio.renderExtraCostsSummaryBadge('df_ext', initialExtraItems)}<span>▾</span></span>
                </summary>
                <div class="collapsible-content">
                  ${Studio.renderExtraCostsHtml('df_ext', initialExtraItems, { isOrder: false })}
                </div>
              </details>`
            : ''
        }

        <div class="form-grid-2">
          <div class="form-field">
            <label class="form-label" for="df-price">${I18N.t('designPriceLabel')}</label>
            <input id="df-price" name="estPrice" type="number" min="0" inputmode="numeric" class="form-input" placeholder="0" value="${Number(d.estPrice) > 0 ? d.estPrice : ''}">
          </div>
          <div class="form-field">
            <label class="form-label" for="df-cost">${I18N.t('designCostLabel')}</label>
            <input id="df-cost" name="estCost" type="number" min="0" inputmode="numeric" class="form-input" placeholder="0" value="${Number(d.estCost) > 0 ? d.estCost : ''}">
          </div>
        </div>

        <div class="design-profit-preview" id="df-profit-preview">
          <div class="costing-stat">
            <span>${I18N.t('totalCostLabel')}</span>
            <strong id="df-prev-cost" class="money-value">Rs 0</strong>
          </div>
          <div class="costing-stat" id="df-prev-profit-wrap">
            <span>${I18N.t('estProfitLabel')}</span>
            <strong id="df-prev-profit" class="money-value">Rs 0</strong>
          </div>
          <div class="costing-stat">
            <span>${I18N.t('marginLabel')}</span>
            <strong id="df-prev-margin" class="money-value">0%</strong>
          </div>
        </div>

        <div class="form-field">
          <label class="form-label" for="df-notes">${I18N.t('fieldNotes')}</label>
          <textarea id="df-notes" name="notes" class="form-textarea">${App.escapeHtml(d.notes || '')}</textarea>
        </div>

        ${
          linkedOrders.length > 0
            ? `<label class="checkbox-row">
                <input type="checkbox" name="syncLinkedOrders" checked>
                <span>${I18N.t('syncDesignToOrders')} (${linkedOrders.length})</span>
              </label>`
            : ''
        }

        <div class="form-actions">
          <button type="button" class="btn btn-outline" id="df-cancel">${I18N.t('cancel')}</button>
          <button type="submit" class="btn btn-primary">${I18N.t('save')}</button>
        </div>
      </form>`;

    const titleKey = variantOf ? 'addVariantTitle' : (fromOrder ? 'saveOrderAsDesignBtn' : (isEdit ? 'editDesignTitle' : 'addDesignTitle'));

    App.openModal(I18N.t(titleKey), html, (body) => {
      if (window.CarnationMaster) window.CarnationMaster.bindCombos(body);
      if (window.CarnationNotes) {
        window.CarnationNotes.attach(body, body.querySelector('#df-notes'), { head: 'order', allowManage: true });
      }

      const nameEl = body.querySelector('#df-name');
      const nameHintEl = body.querySelector('#df-name-hint');
      const codeEl = body.querySelector('#df-code');
      const colorEl = body.querySelector('#df-color');
      const garmentEl = body.querySelector('#df-garment');
      const craftEl = body.querySelector('#df-craft');
      const fabricEl = body.querySelector('#df-fabric');
      const defKarEl = body.querySelector('#df-default-karigar');
      const defTalEl = body.querySelector('#df-default-tailor');
      const workerReminderEl = body.querySelector('#df-worker-reminder');

      const updateWorkerReminder = () => {
        if (!workerReminderEl || !window.CarnationPeople || typeof window.CarnationPeople.renderWorkerReminderHtml !== 'function') return;
        const k = artisans.find((x) => x && x.id === defKarEl?.value);
        const tl = tailors.find((x) => x && x.id === defTalEl?.value);
        const parts = [];
        if (k) {
          const h = window.CarnationPeople.renderWorkerReminderHtml(k);
          if (h) parts.push(`<div>${h}</div>`);
        }
        if (tl) {
          const h = window.CarnationPeople.renderWorkerReminderHtml(tl);
          if (h) parts.push(`<div>${h}</div>`);
        }
        if (parts.length) {
          workerReminderEl.innerHTML = parts.join('<hr style="border:none;border-top:1px dashed var(--border);margin:6px 0;">');
          workerReminderEl.classList.remove('hidden');
        } else {
          workerReminderEl.innerHTML = '';
          workerReminderEl.classList.add('hidden');
        }
      };
      defKarEl?.addEventListener('change', updateWorkerReminder);
      defTalEl?.addEventListener('change', updateWorkerReminder);
      updateWorkerReminder();

      body.querySelector('#df-compare-fabric')?.addEventListener('click', () => {
        if (window.CarnationCompare) window.CarnationCompare.openQuickCompare('fabric', fabricEl?.value || '');
      });
      body.querySelector('#df-compare-karigar')?.addEventListener('click', () => {
        if (window.CarnationCompare) window.CarnationCompare.openQuickCompare('karigar', craftEl?.value || '');
      });
      body.querySelector('#df-compare-tailor')?.addEventListener('click', () => {
        if (window.CarnationCompare) window.CarnationCompare.openQuickCompare('tailor', garmentEl?.value || '');
      });

      let detectedPhotoShade = null;
      let userEditedVariantName = false;
      let activeNameStyle = 'color';
      let nameOffset = 0;

      const updateNameHint = () => {
        if (!nameEl || !nameHintEl) return;
        const val = nameEl.value.trim();
        if (!val || val.length < 2) {
          nameHintEl.textContent = '';
          nameHintEl.classList.add('hidden');
          nameHintEl.classList.remove('exact', 'is-similar');
          return;
        }
        if (Studio) {
          const matches = Studio.findSimilarDesigns(val, preloadedDesigns, excludeId);
          if (!matches.length) {
            nameHintEl.textContent = '';
            nameHintEl.classList.add('hidden');
            nameHintEl.classList.remove('exact', 'is-similar');
            return;
          }
          const exact = matches.some((m) => m.kind === 'exact');
          const listStr = matches
            .map((m) => `${m.design.code ? m.design.code + ' — ' : ''}${m.design.name}`)
            .join(' • ');
          const prefix = exact ? I18N.t('hintAlreadyExists') : I18N.t('similarDesignWarn');
          nameHintEl.textContent = `${prefix}: ${listStr}`;
          nameHintEl.classList.remove('hidden');
          nameHintEl.classList.toggle('exact', exact);
          nameHintEl.classList.toggle('is-similar', !exact);
        }
      };

      if (nameEl) {
        nameEl.addEventListener('input', () => {
          if (variantOf) userEditedVariantName = true;
          updateNameHint();
          if (trayEl && !trayEl.classList.contains('hidden')) {
            nameOffset = 0;
            renderNameChips();
          }
        });
      }

      if (App.attachLiveMatchHint && codeEl) {
        App.attachLiveMatchHint(
          codeEl,
          body.querySelector('#df-code-hint'),
          {
            getItems: () => preloadedDesigns,
            getLabel: (item) => `${item.code ? item.code + ' — ' : ''}${item.name}`,
            getMatchValue: (item) => item.code || '',
            minChars: 2
          }
        );
      }

      const suggestBtn = body.querySelector('#df-name-suggest-btn');
      const trayEl = body.querySelector('#df-name-tray');
      const chipsWrap = body.querySelector('#df-name-chips');
      const moreBtn = body.querySelector('#df-name-more');
      const photoColorBar = body.querySelector('#df-photo-color-bar');

      const renderPhotoColorBar = () => {
        if (!photoColorBar) return;
        if (!detectedPhotoShade) {
          photoColorBar.innerHTML = '';
          photoColorBar.classList.add('hidden');
          return;
        }
        photoColorBar.classList.remove('hidden');
        photoColorBar.innerHTML = `
          <span class="photo-color-label">${App.escapeHtml(I18N.t('detectedShadeLabel'))}:</span>
          <button type="button" class="photo-color-pill" id="df-apply-detected-color">
            <span class="photo-color-dot" style="background:${App.escapeHtml(detectedPhotoShade.hex)};"></span>
            <span>${App.escapeHtml(detectedPhotoShade.colorName)}</span>
            <span class="photo-color-apply">+ ${App.escapeHtml(I18N.t('applyShadeBtn'))}</span>
          </button>`;
        photoColorBar.querySelector('#df-apply-detected-color')?.addEventListener('click', () => {
          if (!colorEl) return;
          if (window.CarnationMaster && colorEl.tagName === 'SELECT') {
            window.CarnationMaster.setSelectValue(colorEl, 'colors', detectedPhotoShade.colorName);
          } else {
            colorEl.value = detectedPhotoShade.colorName;
          }
          colorEl.dispatchEvent(new Event('change'));
        });
      };

      const renderNameChips = () => {
        if (!Studio || !chipsWrap) return;
        const effectiveColor = (colorEl && colorEl.value) || (detectedPhotoShade ? detectedPhotoShade.colorName : '');
        const list = Studio.generateNameSuggestions({
          style: activeNameStyle,
          color: effectiveColor,
          garment: garmentEl ? garmentEl.value : '',
          craft: craftEl ? craftEl.value : '',
          fabric: fabricEl ? fabricEl.value : '',
          typed: nameEl ? nameEl.value : '',
          existingDesigns: preloadedDesigns,
          excludeId,
          offset: nameOffset,
          count: 6
        });
        chipsWrap.innerHTML = list
          .map((nm) => `<button type="button" class="name-chip" data-pick-name="${App.escapeHtml(nm)}">${App.escapeHtml(nm)}</button>`)
          .join('');
        chipsWrap.querySelectorAll('[data-pick-name]').forEach((btn) => {
          btn.addEventListener('click', () => {
            if (!nameEl) return;
            nameEl.value = btn.dataset.pickName || '';
            if (variantOf) userEditedVariantName = true;
            updateNameHint();
          });
        });
      };

      if (suggestBtn && trayEl) {
        suggestBtn.addEventListener('click', () => {
          const isOpen = !trayEl.classList.contains('hidden');
          trayEl.classList.toggle('hidden', isOpen);
          if (!isOpen) {
            renderPhotoColorBar();
            renderNameChips();
          }
        });
        trayEl.querySelectorAll('[data-name-style]').forEach((tab) => {
          tab.addEventListener('click', () => {
            activeNameStyle = tab.dataset.nameStyle || 'color';
            nameOffset = 0;
            trayEl.querySelectorAll('[data-name-style]').forEach((b) => b.classList.toggle('active', b === tab));
            renderNameChips();
          });
        });
        moreBtn?.addEventListener('click', () => {
          nameOffset += 1;
          renderNameChips();
        });
      }

      if (colorEl) {
        colorEl.addEventListener('change', () => {
          if (variantOf && Studio && !userEditedVariantName && nameEl) {
            nameEl.value = Studio.buildVariantName(variantOf.name, colorEl.value);
            updateNameHint();
          }
          if (trayEl && !trayEl.classList.contains('hidden')) {
            nameOffset = 0;
            renderNameChips();
          }
        });
      }
      [garmentEl, craftEl, fabricEl].forEach((el) => {
        el?.addEventListener('change', () => {
          if (trayEl && !trayEl.classList.contains('hidden') && activeNameStyle === 'formula') {
            nameOffset = 0;
            renderNameChips();
          }
        });
      });

      const fabCostEl = body.querySelector('#df-fabric-cost');
      const karCostEl = body.querySelector('#df-karigar-rate');
      const talCostEl = body.querySelector('#df-tailor-rate');
      const priceEl = body.querySelector('#df-price');
      const totalCostEl = body.querySelector('#df-cost');
      const prevCostEl = body.querySelector('#df-prev-cost');
      const prevProfitEl = body.querySelector('#df-prev-profit');
      const prevProfitWrap = body.querySelector('#df-prev-profit-wrap');
      const prevMarginEl = body.querySelector('#df-prev-margin');

      let extraCtrl = null;

      const updateProfitPreview = () => {
        const totalCost = Number(totalCostEl?.value) || 0;
        const sellPrice = Number(priceEl?.value) || 0;
        const profit = sellPrice - totalCost;
        const margin = sellPrice > 0 ? Math.round((profit / sellPrice) * 100) : 0;

        if (prevCostEl) prevCostEl.textContent = App.formatMoney(totalCost);
        if (prevProfitEl) prevProfitEl.textContent = App.formatMoney(profit);
        if (prevMarginEl) prevMarginEl.textContent = `${margin}%`;
        if (prevProfitWrap) {
          prevProfitWrap.classList.toggle('is-profit', sellPrice > 0 && profit >= 0);
          prevProfitWrap.classList.toggle('is-loss', profit < 0);
        }
      };

      const syncEstCostSum = () => {
        const extraTotal = extraCtrl ? extraCtrl.getTotal() : 0;
        const sum =
          (Number(fabCostEl?.value) || 0) +
          (Number(karCostEl?.value) || 0) +
          (Number(talCostEl?.value) || 0) +
          extraTotal;
        if (totalCostEl) {
          if (sum > 0) totalCostEl.value = String(Math.round(sum));
          else if (extraCtrl && extraCtrl.getItems().length === 0) {
            totalCostEl.value = '';
          }
        }
        updateProfitPreview();
      };

      [fabCostEl, karCostEl, talCostEl].forEach((el) => {
        if (el) el.addEventListener('input', syncEstCostSum);
      });
      [priceEl, totalCostEl].forEach((el) => {
        if (el) el.addEventListener('input', updateProfitPreview);
      });

      if (Studio) {
        extraCtrl = Studio.mountExtraCostsEditor(body, {
          prefix: 'df_ext',
          onChange: () => syncEstCostSum()
        });
      }
      updateProfitPreview();

      const fabricCtrl = window.CarnationFabric
        ? window.CarnationFabric.mountEditor(body, {
            prefix: 'df_fab',
            initialItems: initialFabricItems,
            getGarmentType: () => garmentEl?.value || '',
            getDefaultFabric: () => fabricEl?.value || '',
            getDefaultVariety: () => body.querySelector('#df-fabric-variety')?.value || '',
            onChange: ({ totalCost, items }) => {
              if (items.length > 0 && fabCostEl) {
                fabCostEl.value = totalCost > 0 ? String(totalCost) : '';
                syncEstCostSum();
              }
            }
          })
        : null;

      let lastScannedCover = '';
      const runColorDetect = (coverUrl) => {
        if (!Studio || !coverUrl) {
          detectedPhotoShade = null;
          lastScannedCover = '';
          renderPhotoColorBar();
          return;
        }
        if (coverUrl === lastScannedCover) return;
        lastScannedCover = coverUrl;
        Studio.detectColorFromDataUrl(coverUrl).then((res) => {
          if (lastScannedCover !== coverUrl) return;
          detectedPhotoShade = res;
          renderPhotoColorBar();
          if (trayEl && !trayEl.classList.contains('hidden')) {
            nameOffset = 0;
            renderNameChips();
          }
        });
      };

      const photoPicker = Photos
        ? Photos.mountPicker(body, {
            idPrefix: 'df-photo',
            initialPhotos,
            max: 8,
            variant: 'box',
            onChange: (list) => {
              runColorDetect(list && list[0] ? list[0] : '');
            }
          })
        : null;

      if (initialPhotos[0]) runColorDetect(initialPhotos[0]);
      if (fromOrder && initialName) updateNameHint();

      body.querySelector('#df-cancel').addEventListener('click', App.closeModal);
      body.querySelector('#design-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        try {
          const form = e.target;
          const name = form.querySelector('[name="name"]').value.trim();
          if (!name) {
            App.showToast(I18N.t('requiredName'), true);
            return;
          }

          const codeVal = form.querySelector('[name="code"]').value.trim() || code;
          const existingAll = await DB.getAll('designs');
          const normName = App.normalizeText(name);
          const normCode = App.normalizeText(codeVal);

          const dup = existingAll.find((x) => {
            if (!x || x.id === excludeId) return false;
            return App.normalizeText(x.name) === normName || (normCode && App.normalizeText(x.code) === normCode);
          });
          if (dup) {
            App.showToast(I18N.t('duplicateDesign'), true);
            return;
          }

          const estFabricCost = Number(form.querySelector('[name="estFabricCost"]')?.value) || 0;
          const estKarigarRate = Number(form.querySelector('[name="estKarigarRate"]')?.value) || 0;
          const estTailorRate = Number(form.querySelector('[name="estTailorRate"]')?.value) || 0;
          const extraCostItems = extraCtrl ? extraCtrl.getItems() : [];
          const estExtraCosts = extraCostItems.reduce((s, it) => s + (Number(it.amount) || 0), 0);
          const manualEstCost = Number(form.querySelector('[name="estCost"]')?.value) || 0;
          const sumBreakdown = estFabricCost + estKarigarRate + estTailorRate + estExtraCosts;

          const record = {
            id: isEdit ? existing.id : App.generateId('dsn'),
            code: codeVal,
            name,
            parentDesignId: parentDesignId || '',
            parentDesignCode: parentDesignCode || '',
            garmentType: form.querySelector('[name="garmentType"]').value.trim(),
            craft: form.querySelector('[name="craft"]').value.trim(),
            defaultColor: form.querySelector('[name="defaultColor"]')?.value.trim() || '',
            estDays: Number(form.querySelector('[name="estDays"]')?.value) || 0,
            defaultKarigarId: form.querySelector('[name="defaultKarigarId"]')?.value || '',
            defaultTailorId: form.querySelector('[name="defaultTailorId"]')?.value || '',
            fabricItems: fabricCtrl ? fabricCtrl.getItems() : [],
            extraCostItems,
            estExtraCosts,
            estFabricCost,
            estKarigarRate,
            estTailorRate,
            estPrice: Number(form.querySelector('[name="estPrice"]').value) || 0,
            estCost: manualEstCost > 0 ? manualEstCost : sumBreakdown,
            makingIncludesStitching: Boolean(form.querySelector('[name="makingIncludesStitching"]')?.checked),
            fabricNotes: form.querySelector('[name="fabricNotes"]').value.trim(),
            fabricVariety: form.querySelector('[name="fabricVariety"]')?.value.trim() || '',
            notes: form.querySelector('[name="notes"]').value.trim(),
            ...(Photos && photoPicker ? Photos.toFields(photoPicker.getPhotos()) : { photos: initialPhotos, photo: initialPhotos[0] || '' }),
            createdAt: isEdit ? (existing.createdAt || new Date().toISOString()) : new Date().toISOString(),
            updatedAt: new Date().toISOString()
          };

          await DB.put('designs', record);
          if (window.CarnationNotes && record.notes) {
            await window.CarnationNotes.autoLearn('order', record.notes);
          }

          // Link originating order back to the newly created design
          if (fromOrder && !fromOrder.designId) {
            const ordToUpdate = {
              ...fromOrder,
              designId: record.id,
              designName: record.name,
              customDesignName: false,
              updatedAt: new Date().toISOString()
            };
            await DB.put('orders', ordToUpdate);
          }

          if (isEdit && linkedOrders.length > 0 && form.querySelector('[name="syncLinkedOrders"]')?.checked) {
            for (const ord of linkedOrders) {
              ord.designName = record.name;
              ord.customDesignName = false;
              if (
                existing.garmentType &&
                record.garmentType &&
                App.normalizeText(ord.garmentType) === App.normalizeText(existing.garmentType)
              ) {
                ord.garmentType = record.garmentType;
              }
              if (window.CarnationFabric) {
                ord.customizations = window.CarnationFabric.computeCustomizations(record, ord);
              }
              ord.updatedAt = new Date().toISOString();
              await DB.put('orders', ord);
            }
          }

          App.closeModal();
          App.showToast(I18N.t('savedOk'));
          await App.refreshAll();
        } catch (err) {
          console.error('[Design Save Error]', err);
          App.showToast(err && err.message ? err.message : 'Save failed', true);
        }
      });
    });
  }

  async function openDesignById(id) {
    if (!id) return;
    const record = await DB.get('designs', id);
    if (record) openDesignForm(record);
  }

  async function render() {
    const grid = document.getElementById('designs-grid');
    if (!grid) return;

    const [designs, orders] = await Promise.all([
      DB.getAll('designs'),
      DB.getAll('orders')
    ]);
    const badge = document.getElementById('count-designs');
    if (badge) badge.textContent = String(designs.length);

    const orderCountMap = new Map();
    (orders || []).forEach((o) => {
      if (!o || !o.designId || o.status === 'cancelled') return;
      orderCountMap.set(o.designId, (orderCountMap.get(o.designId) || 0) + 1);
    });

    const query = (document.getElementById('designs-search')?.value || '').trim().toLowerCase();
    const filtered = designs
      .filter((d) => !query || `${d.name} ${d.code || ''} ${d.parentDesignCode || ''} ${d.garmentType || ''} ${d.craft || ''} ${d.defaultColor || ''} ${d.fabricNotes || ''} ${d.fabricVariety || ''}`.toLowerCase().includes(query))
      .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));

    if (!filtered.length) {
      grid.innerHTML = `
        <div class="card empty-state" style="grid-column: 1 / -1;">
          <div class="empty-icon">${placeholderSvg}</div>
          <h3>${I18N.t('noDesignsTitle')}</h3>
          <p>${I18N.t('noDesignsDesc')}</p>
        </div>`;
      return;
    }

    grid.innerHTML = filtered
      .map((d) => {
        const fabYards =
          window.CarnationFabric && Array.isArray(d.fabricItems) && d.fabricItems.length
            ? window.CarnationFabric.calcTotals(d.fabricItems).totalYards
            : 0;
        const bookedCount = orderCountMap.get(d.id) || 0;
        const chips = [];
        if (d.parentDesignCode) chips.push(`<span class="meta-tag variant-tag">${App.escapeHtml(I18N.t('variantChipLabel'))} • ${App.escapeHtml(d.parentDesignCode)}</span>`);
        if (bookedCount > 0) chips.push(`<span class="meta-tag design-orders-chip">${bookedCount} ${App.escapeHtml(I18N.t('designOrdersBadge'))}</span>`);
        if (d.defaultColor) chips.push(`<span class="meta-tag">${App.escapeHtml(d.defaultColor)}</span>`);
        if (d.fabricVariety) chips.push(`<span class="meta-tag gold">${App.escapeHtml(d.fabricVariety)}</span>`);
        if (fabYards > 0) chips.push(`<span class="meta-tag">${window.CarnationFabric.formatQty(fabYards)} ${I18N.t('fabricUnitYds')}</span>`);
        if (Number(d.estDays) > 0) chips.push(`<span class="meta-tag">${d.estDays}d</span>`);

        const dPhotos = window.CarnationPhotos ? window.CarnationPhotos.getList(d) : (d.photo ? [d.photo] : []);
        const displayCost = getDesignTotalCost(d);

        return `
      <div class="design-card">
        <div class="design-thumb-wrap" ${dPhotos.length ? `data-view-design-photos="${App.escapeHtml(d.id)}" style="cursor:pointer;"` : ''}>
          ${dPhotos.length ? `<img src="${dPhotos[0]}" alt="${App.escapeHtml(d.name)}">` : placeholderSvg}
          <span class="design-code-badge">${App.escapeHtml(d.code || 'DSN')}</span>
          ${dPhotos.length > 1 ? `<span class="photo-count-badge design-photo-count">${dPhotos.length}</span>` : ''}
        </div>
        <div class="design-card-body">
          <h4 class="design-card-title">${App.escapeHtml(d.name)}</h4>
          <div class="design-card-meta">${App.escapeHtml([d.garmentType, d.craft].filter(Boolean).join(' • ') || '—')}</div>
          ${chips.length ? `<div class="card-meta-row" style="margin-top:4px;">${chips.join('')}</div>` : ''}
          ${
            Number(d.estPrice) > 0 || displayCost > 0
              ? `<div class="design-price-block">
                  ${Number(d.estPrice) > 0 ? `<div class="amount-text money-value">${App.formatMoney(d.estPrice)}</div>` : ''}
                  ${displayCost > 0 ? `<div class="design-cost-text money-value">${App.escapeHtml(I18N.t('designCostShort'))}: ${App.formatMoney(displayCost)}</div>` : ''}
                </div>`
              : ''
          }
          <div class="design-card-actions">
            <button type="button" class="btn btn-primary btn-sm" data-use-design="${App.escapeHtml(d.id)}">${I18N.t('useInOrder')}</button>
            <button type="button" class="btn btn-variant btn-sm" data-variant-design="${App.escapeHtml(d.id)}">+ ${App.escapeHtml(I18N.t('addVariantBtn'))}</button>
            <div class="design-icon-row">
              <button type="button" class="btn btn-outline btn-sm" data-edit-design="${App.escapeHtml(d.id)}">${I18N.t('edit')}</button>
              <button type="button" class="btn btn-danger btn-sm" data-del-design="${App.escapeHtml(d.id)}">${I18N.t('delete')}</button>
            </div>
          </div>
        </div>
      </div>`;
      })
      .join('');

    grid.querySelectorAll('[data-view-design-photos]').forEach((wrap) => {
      wrap.addEventListener('click', () => {
        const d = designs.find((x) => x.id === wrap.dataset.viewDesignPhotos);
        if (!d || !window.CarnationPhotos) return;
        const list = window.CarnationPhotos.getList(d);
        if (list.length) window.CarnationPhotos.openLightbox(list, 0);
      });
    });

    grid.querySelectorAll('[data-use-design]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (window.CarnationOrders) {
          window.CarnationOrders.openOrderForm({ prefillDesignId: btn.dataset.useDesign });
        }
      });
    });

    grid.querySelectorAll('[data-variant-design]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const record = await DB.get('designs', btn.dataset.variantDesign);
        if (record) openDesignForm(null, { variantOf: record });
      });
    });

    grid.querySelectorAll('[data-edit-design]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const record = await DB.get('designs', btn.dataset.editDesign);
        if (record) openDesignForm(record);
      });
    });

    grid.querySelectorAll('[data-del-design]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        if (!window.confirm(I18N.t('confirmDelete'))) return;
        await DB.delete('designs', btn.dataset.delDesign);
        App.showToast(I18N.t('deletedOk'));
        await App.refreshAll();
      });
    });
  }

  async function syncLinkedOrders() {
    try {
      const [designs, orders] = await Promise.all([DB.getAll('designs'), DB.getAll('orders')]);
      const designMap = new Map(designs.filter((d) => d && d.id).map((d) => [d.id, d]));
      for (const ord of orders) {
        if (!ord || !ord.designId || ord.customDesignName) continue;
        const d = designMap.get(ord.designId);
        if (d && d.name && ord.designName !== d.name) {
          ord.designName = d.name;
          ord.updatedAt = new Date().toISOString();
          await DB.put('orders', ord);
        }
      }
    } catch (err) {
      console.warn('[CarnationDesigns] syncLinkedOrders warning:', err);
    }
  }

  function bindStaticControls() {
    document.getElementById('btn-new-design')?.addEventListener('click', () => openDesignForm());
    document.getElementById('designs-search')?.addEventListener('input', render);
  }

  document.addEventListener('DOMContentLoaded', bindStaticControls);

  window.CarnationDesigns = {
    render,
    openDesignForm,
    openDesignById,
    syncLinkedOrders,
    getDesignTotalCost
  };
})();
