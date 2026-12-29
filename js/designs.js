/**
 * Carnation By Hina — Design Library Module
 * Stores signature designs with compressed photos in IndexedDB & pre-fills new Orders.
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

  async function nextDesignCode() {
    const designs = await DB.getAll('designs');
    const num = designs.length + 1;
    return `DSN-${String(num).padStart(2, '0')}`;
  }

  async function openDesignForm(existing = null) {
    const isEdit = Boolean(existing && existing.id);
    const d = existing || {};
    const code = isEdit ? (d.code || '') : await nextDesignCode();
    const excludeId = isEdit ? d.id : null;
    const preloadedDesigns = (await DB.getAll('designs')).filter((x) => x && x.id !== excludeId);
    let currentPhoto = d.photo || '';

    const html = `
      <form id="design-form" class="form-stack">
        <div class="photo-upload-box">
          <div id="df-preview-wrap">
            ${currentPhoto ? `<img src="${currentPhoto}" alt="Design" class="photo-preview">` : `<div class="item-thumb-placeholder" style="width:68px;height:68px;">${placeholderSvg}</div>`}
          </div>
          <div style="display:flex; flex-direction:column; gap:6px; flex:1;">
            <label class="form-label">${I18N.t('orderPhotoLabel')}</label>
            <div style="display:flex; gap:6px; flex-wrap:wrap;">
              <button type="button" id="df-choose-photo" class="btn btn-outline btn-sm">${I18N.t('choosePhoto')}</button>
              <button type="button" id="df-remove-photo" class="btn btn-danger btn-sm ${currentPhoto ? '' : 'hidden'}">${I18N.t('removePhoto')}</button>
            </div>
            <input type="file" id="df-photo-input" accept="image/*" class="hidden">
          </div>
        </div>

        <div class="form-grid-2">
          <div class="form-field">
            <label class="form-label" for="df-name">${I18N.t('designNameLabel')} *</label>
            <input id="df-name" name="name" type="text" class="form-input" required value="${App.escapeHtml(d.name || '')}" autocomplete="off">
            <div id="df-name-hint" class="live-match-hint hidden"></div>
          </div>
          <div class="form-field">
            <label class="form-label" for="df-code">${I18N.t('designCodeLabel')}</label>
            <input id="df-code" name="code" type="text" class="form-input" value="${App.escapeHtml(code)}" autocomplete="off">
            <div id="df-code-hint" class="live-match-hint hidden"></div>
          </div>
        </div>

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
            <label class="form-label" for="df-price">${I18N.t('designPriceLabel')}</label>
            <input id="df-price" name="estPrice" type="number" min="0" inputmode="numeric" class="form-input" placeholder="0" value="${Number(d.estPrice) > 0 ? d.estPrice : ''}">
          </div>
          <div class="form-field">
            <label class="form-label" for="df-cost">${I18N.t('designCostLabel')}</label>
            <input id="df-cost" name="estCost" type="number" min="0" inputmode="numeric" class="form-input" placeholder="0" value="${Number(d.estCost) > 0 ? d.estCost : ''}">
          </div>
        </div>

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
          <label class="form-label" for="df-notes">${I18N.t('fieldNotes')}</label>
          <textarea id="df-notes" name="notes" class="form-textarea">${App.escapeHtml(d.notes || '')}</textarea>
        </div>

        <div class="form-actions">
          <button type="button" class="btn btn-outline" id="df-cancel">${I18N.t('cancel')}</button>
          <button type="submit" class="btn btn-primary">${I18N.t('save')}</button>
        </div>
      </form>`;

    App.openModal(I18N.t(isEdit ? 'editDesignTitle' : 'addDesignTitle'), html, (body) => {
      if (window.CarnationMaster) window.CarnationMaster.bindCombos(body);

      if (App.attachLiveMatchHint) {
        App.attachLiveMatchHint(
          body.querySelector('#df-name'),
          body.querySelector('#df-name-hint'),
          {
            getItems: () => preloadedDesigns,
            getLabel: (item) => `${item.code ? item.code + ' — ' : ''}${item.name}`,
            getMatchValue: (item) => item.name || '',
            minChars: 2
          }
        );
        App.attachLiveMatchHint(
          body.querySelector('#df-code'),
          body.querySelector('#df-code-hint'),
          {
            getItems: () => preloadedDesigns,
            getLabel: (item) => `${item.code ? item.code + ' — ' : ''}${item.name}`,
            getMatchValue: (item) => item.code || '',
            minChars: 2
          }
        );
      }

      const photoInput = body.querySelector('#df-photo-input');
      const previewWrap = body.querySelector('#df-preview-wrap');
      const removeBtn = body.querySelector('#df-remove-photo');

      body.querySelector('#df-choose-photo').addEventListener('click', () => photoInput.click());
      photoInput.addEventListener('change', async (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        try {
          currentPhoto = await App.compressImage(file, 900, 0.72);
          previewWrap.innerHTML = `<img src="${currentPhoto}" alt="Design" class="photo-preview">`;
          removeBtn.classList.remove('hidden');
        } catch (err) {
          console.error('[Design photo error]', err);
          App.showToast(I18N.t('toastImageError'), true);
        }
        e.target.value = '';
      });

      removeBtn.addEventListener('click', () => {
        currentPhoto = '';
        previewWrap.innerHTML = `<div class="item-thumb-placeholder" style="width:68px;height:68px;">${placeholderSvg}</div>`;
        removeBtn.classList.add('hidden');
      });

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
          const excludeId = isEdit ? d.id : null;

          const dup = existingAll.find((x) => {
            if (!x || x.id === excludeId) return false;
            return App.normalizeText(x.name) === normName || (normCode && App.normalizeText(x.code) === normCode);
          });
          if (dup) {
            App.showToast(I18N.t('duplicateDesign'), true);
            return;
          }

          const record = {
            id: isEdit ? d.id : App.generateId('dsn'),
            code: codeVal,
            name,
            garmentType: form.querySelector('[name="garmentType"]').value.trim(),
            craft: form.querySelector('[name="craft"]').value.trim(),
            estPrice: Number(form.querySelector('[name="estPrice"]').value) || 0,
            estCost: Number(form.querySelector('[name="estCost"]').value) || 0,
            fabricNotes: form.querySelector('[name="fabricNotes"]').value.trim(),
            notes: form.querySelector('[name="notes"]').value.trim(),
            photo: currentPhoto,
            createdAt: d.createdAt || new Date().toISOString(),
            updatedAt: new Date().toISOString()
          };

          await DB.put('designs', record);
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

  async function render() {
    const grid = document.getElementById('designs-grid');
    if (!grid) return;

    const designs = await DB.getAll('designs');
    const badge = document.getElementById('count-designs');
    if (badge) badge.textContent = String(designs.length);

    const query = (document.getElementById('designs-search')?.value || '').trim().toLowerCase();
    const filtered = designs
      .filter((d) => !query || `${d.name} ${d.code || ''} ${d.garmentType || ''} ${d.craft || ''}`.toLowerCase().includes(query))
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
      .map(
        (d) => `
      <div class="design-card">
        <div class="design-thumb-wrap">
          ${d.photo ? `<img src="${d.photo}" alt="${App.escapeHtml(d.name)}">` : placeholderSvg}
          <span class="design-code-badge">${App.escapeHtml(d.code || 'DSN')}</span>
        </div>
        <div class="design-card-body">
          <h4 class="design-card-title">${App.escapeHtml(d.name)}</h4>
          <div class="design-card-meta">${App.escapeHtml([d.garmentType, d.craft].filter(Boolean).join(' • ') || '—')}</div>
          ${Number(d.estPrice) > 0 ? `<div class="amount-text money-value">${App.formatMoney(d.estPrice)}</div>` : ''}
          <div class="design-card-actions">
            <button type="button" class="btn btn-primary btn-sm" data-use-design="${App.escapeHtml(d.id)}">${I18N.t('useInOrder')}</button>
            <div class="design-icon-row">
              <button type="button" class="btn btn-outline btn-sm" data-edit-design="${App.escapeHtml(d.id)}">${I18N.t('edit')}</button>
              <button type="button" class="btn btn-danger btn-sm" data-del-design="${App.escapeHtml(d.id)}">${I18N.t('delete')}</button>
            </div>
          </div>
        </div>
      </div>`
      )
      .join('');

    grid.querySelectorAll('[data-use-design]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (window.CarnationOrders) {
          window.CarnationOrders.openOrderForm({ prefillDesignId: btn.dataset.useDesign });
        }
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

  function bindStaticControls() {
    document.getElementById('btn-new-design')?.addEventListener('click', () => openDesignForm());
    document.getElementById('designs-search')?.addEventListener('input', render);
  }

  document.addEventListener('DOMContentLoaded', bindStaticControls);

  window.CarnationDesigns = {
    render,
    openDesignForm
  };
})();
