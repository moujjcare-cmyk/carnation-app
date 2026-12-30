/**
 * Carnation By Hina — Order Diary & Instructions Timeline Module (Phase 3)
 * Tags: Customer, Karigar, Tailor, Date Change | Pin to Top | Photos | Voice-to-Text | Date History
 */
(function () {
  const DB = window.CarnationDB;
  const I18N = window.CarnationI18n;
  const App = window.CarnationApp;

  const TAGS = ['customer', 'karigar', 'tailor', 'date'];
  let activeFilter = 'all';

  function tagLabel(tag) {
    const map = {
      all: 'tagAll',
      customer: 'tagCustomer',
      karigar: 'tagKarigar',
      tailor: 'tagTailor',
      date: 'tagDate'
    };
    return I18N.t(map[tag] || 'tagCustomer');
  }

  function formatTimestamp(iso) {
    if (!iso) return '';
    try {
      const d = new Date(iso);
      return d.toLocaleDateString(I18N.getLang() === 'ur' ? 'ur-PK' : 'en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
      });
    } catch (_) {
      return String(iso).slice(0, 10);
    }
  }

  function renderPinnedHtml(order) {
    const diary = Array.isArray(order.diary) ? order.diary : [];
    const pinned = diary.filter((e) => e && e.pinned);
    if (!pinned.length) return '';

    return `
      <div class="pinned-box">
        <h4 class="pinned-box-title">
          <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M12 17v5"></path><path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V17h14v-1.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V6a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1Z"></path>
          </svg>
          <span>${I18N.t('pinnedTitle')} (${pinned.length})</span>
        </h4>
        ${pinned
          .map(
            (item) => `
          <div class="pinned-item">
            <span class="badge tag-badge-${item.tag || 'customer'}">${tagLabel(item.tag || 'customer')}</span>
            <span class="diary-entry-date" style="margin-inline-start:6px;">${formatTimestamp(item.createdAt)}</span>
            ${item.newDate ? `<div class="card-sub" style="margin-top:3px;"><strong>${App.escapeHtml(item.oldDate || '—')} → ${App.escapeHtml(item.newDate)}</strong></div>` : ''}
            ${item.text ? `<p>${App.escapeHtml(item.text)}</p>` : ''}
          </div>`
          )
          .join('')}
      </div>`;
  }

  function renderEntriesList(order) {
    const diary = Array.isArray(order.diary) ? order.diary : [];
    const filtered = diary
      .filter((e) => e && (activeFilter === 'all' || e.tag === activeFilter))
      .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));

    if (!filtered.length) {
      return `<p class="card-sub" style="text-align:center; padding:12px 0;">${I18N.t('diaryEmpty')}</p>`;
    }

    return filtered
      .map(
        (entry) => `
      <div class="diary-entry ${entry.pinned ? 'is-pinned' : ''}">
        <div class="diary-entry-head">
          <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
            <span class="badge tag-badge-${entry.tag || 'customer'}">${tagLabel(entry.tag || 'customer')}</span>
            ${entry.pinned ? `<span class="meta-tag gold">PIN</span>` : ''}
          </div>
          <span class="diary-entry-date">${formatTimestamp(entry.createdAt)}</span>
        </div>
        ${entry.newDate ? `<div class="card-sub" style="margin:0;"><strong>${App.escapeHtml(entry.oldDate || '—')} → ${App.escapeHtml(entry.newDate)}</strong></div>` : ''}
        ${entry.text ? `<p class="diary-entry-text">${App.escapeHtml(entry.text)}</p>` : ''}
        ${(() => {
          const ePhotos = window.CarnationPhotos ? window.CarnationPhotos.getList(entry) : (entry.photo ? [entry.photo] : []);
          if (!ePhotos.length) return '';
          return `<div class="diary-photos-row">${ePhotos
            .map(
              (src, idx) =>
                `<img src="${src}" alt="${I18N.t('photoPreviewTitle')}" class="diary-photo-thumb" data-zoom-entry="${App.escapeHtml(entry.id)}" data-zoom-idx="${idx}">`
            )
            .join('')}</div>`;
        })()}
        <div class="diary-entry-actions">
          <button type="button" class="btn btn-outline btn-sm" data-diary-pin="${App.escapeHtml(entry.id)}">${entry.pinned ? I18N.t('unpinBtn') : I18N.t('pinBtn')}</button>
          <button type="button" class="btn btn-danger btn-sm" data-diary-del="${App.escapeHtml(entry.id)}">${I18N.t('delete')}</button>
        </div>
      </div>`
      )
      .join('');
  }

  function renderSectionHtml(order) {
    const history = Array.isArray(order.dateHistory) ? order.dateHistory : [];
    const historyHtml = history.length
      ? `
        <div class="date-history-box">
          <h5 class="detail-section-title" style="color:#5BB8F5; margin-bottom:6px;">${I18N.t('dateHistoryTitle')}</h5>
          ${history
            .slice()
            .reverse()
            .map(
              (h) => `
            <div class="date-history-row">
              <strong>${App.escapeHtml(h.oldDate || '—')} → ${App.escapeHtml(h.newDate || '—')}</strong>
              ${h.reason ? ` — ${App.escapeHtml(h.reason)}` : ''}
              <span class="diary-entry-date" style="margin-inline-start:6px;">(${formatTimestamp(h.createdAt)})</span>
            </div>`
            )
            .join('')}
        </div>`
      : '';

    return `
      <div class="detail-section" id="diary-section">
        <h4 class="detail-section-title">${I18N.t('diaryTitle')}</h4>

        ${historyHtml}

        <div class="diary-composer">
          <div class="diary-mini-label">${I18N.t('diaryChooseTagLabel')}</div>
          <div class="tag-pill-row" id="diary-tag-picker">
            ${TAGS.map((t, i) => `<button type="button" class="tag-pill ${i === 0 ? 'active' : ''}" data-tag="${t}">${tagLabel(t)}</button>`).join('')}
          </div>

          <div id="diary-date-field" class="form-field hidden">
            <label class="form-label" for="diary-new-date">${I18N.t('diaryNewDateLabel')}</label>
            <input type="date" id="diary-new-date" class="form-input" value="${App.escapeHtml(order.deliveryDate || '')}">
          </div>

          <textarea id="diary-text" class="form-textarea" placeholder="${App.escapeHtml(I18N.t('diaryPlaceholder'))}"></textarea>

          ${
            window.CarnationPhotos
              ? window.CarnationPhotos.renderPickerHtml({
                  idPrefix: 'diary-photo',
                  max: 6,
                  variant: 'inline'
                })
              : ''
          }

          <div class="diary-tools-row">
            <button type="button" id="diary-voice-btn" class="btn btn-outline btn-sm voice-btn">
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"></path>
                <path d="M19 10v2a7 7 0 0 1-14 0v-2"></path><line x1="12" y1="19" x2="12" y2="22"></line>
              </svg>
              <span id="diary-voice-label">${I18N.t('voiceStart')}</span>
            </button>

            <button type="button" id="diary-photo-camera-btn" class="btn btn-outline btn-sm">
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"></path>
                <circle cx="12" cy="13" r="3"></circle>
              </svg>
              <span>${I18N.t('takePhotoCamera')}</span>
            </button>

            <button type="button" id="diary-photo-gallery-btn" class="btn btn-outline btn-sm">
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <rect x="3" y="3" width="18" height="18" rx="3"></rect><circle cx="9" cy="9" r="2"></circle><path d="m21 15-4.5-4.5L5 21"></path>
              </svg>
              <span>${I18N.t('chooseFromGallery')}</span>
            </button>

            <label class="checkbox-row" style="margin-inline-start:auto; font-size:12px;">
              <input type="checkbox" id="diary-pin-check">
              <span>${I18N.t('diaryPinLabel')}</span>
            </label>
          </div>

          <button type="button" id="diary-add-btn" class="btn btn-primary btn-sm">${I18N.t('diaryAddBtn')}</button>
        </div>

        <div class="diary-mini-label">${I18N.t('diaryFilterNotesLabel')}</div>
        <div class="tag-pill-row" id="diary-filter-row">
          ${['all', ...TAGS].map((t) => `<button type="button" class="tag-pill ${activeFilter === t ? 'active' : ''}" data-tag="${t}" data-diary-filter="${t}">${tagLabel(t)}</button>`).join('')}
        </div>

        <div id="diary-entries-wrap" class="diary-list">
          ${renderEntriesList(order)}
        </div>
      </div>`;
  }

  function mount(container, order, onOrderUpdated) {
    const section = container.querySelector('#diary-section');
    if (!section) return;

    let selectedTag = 'customer';
    let recognition = null;
    let isRecording = false;

    const dateField = section.querySelector('#diary-date-field');
    const newDateInput = section.querySelector('#diary-new-date');
    const textInput = section.querySelector('#diary-text');
    const pinCheck = section.querySelector('#diary-pin-check');
    const voiceBtn = section.querySelector('#diary-voice-btn');
    const voiceLabel = section.querySelector('#diary-voice-label');
    const entriesWrap = section.querySelector('#diary-entries-wrap');
    const photoPicker = window.CarnationPhotos
      ? window.CarnationPhotos.mountPicker(section, {
          idPrefix: 'diary-photo',
          initialPhotos: [],
          max: 6,
          variant: 'inline'
        })
      : null;

    if (window.CarnationNotes && textInput) {
      window.CarnationNotes.attach(section, textInput, { head: 'order', allowManage: true });
    }

    // Role tag picker
    section.querySelectorAll('#diary-tag-picker .tag-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedTag = btn.dataset.tag;
        section.querySelectorAll('#diary-tag-picker .tag-pill').forEach((b) => {
          b.classList.toggle('active', b === btn);
        });
        dateField.classList.toggle('hidden', selectedTag !== 'date');
      });
    });

    // Voice-to-Text
    voiceBtn.addEventListener('click', () => {
      const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SR) {
        App.showToast(I18N.t('voiceUnsupported'), true);
        return;
      }
      if (isRecording && recognition) {
        recognition.stop();
        return;
      }
      try {
        recognition = new SR();
        recognition.lang = I18N.getLang() === 'ur' ? 'ur-PK' : 'en-US';
        recognition.interimResults = false;
        recognition.maxAlternatives = 1;

        recognition.onstart = () => {
          isRecording = true;
          voiceBtn.classList.add('recording');
          voiceLabel.textContent = I18N.t('voiceListening');
        };

        recognition.onresult = (event) => {
          const transcript = event.results?.[0]?.[0]?.transcript || '';
          if (transcript) {
            textInput.value = textInput.value ? `${textInput.value.trim()} ${transcript}` : transcript;
          }
        };

        recognition.onerror = () => {
          isRecording = false;
          voiceBtn.classList.remove('recording');
          voiceLabel.textContent = I18N.t('voiceStart');
        };

        recognition.onend = () => {
          isRecording = false;
          voiceBtn.classList.remove('recording');
          voiceLabel.textContent = I18N.t('voiceStart');
        };

        recognition.start();
      } catch (_) {
        App.showToast(I18N.t('voiceUnsupported'), true);
      }
    });

    // Add Diary Note
    section.querySelector('#diary-add-btn').addEventListener('click', async () => {
      const text = textInput.value.trim();
      const newDate = selectedTag === 'date' ? newDateInput.value : '';
      const attachedPhotos = photoPicker ? photoPicker.getPhotos() : [];

      if (!text && attachedPhotos.length === 0 && !(selectedTag === 'date' && newDate)) {
        App.showToast(I18N.t('diaryNoteRequired'), true);
        return;
      }

      if (!Array.isArray(order.diary)) order.diary = [];
      if (!Array.isArray(order.dateHistory)) order.dateHistory = [];

      const oldDate = order.deliveryDate || '';
      const photoFields = window.CarnationPhotos
        ? window.CarnationPhotos.toFields(attachedPhotos)
        : { photos: attachedPhotos, photo: attachedPhotos[0] || '' };
      const entry = {
        id: App.generateId('dry'),
        tag: selectedTag,
        text,
        ...photoFields,
        pinned: Boolean(pinCheck.checked),
        oldDate: selectedTag === 'date' && newDate ? oldDate : '',
        newDate: selectedTag === 'date' && newDate ? newDate : '',
        createdAt: new Date().toISOString()
      };

      order.diary.push(entry);

      if (selectedTag === 'date' && newDate && newDate !== oldDate) {
        order.dateHistory.push({
          id: App.generateId('dt'),
          oldDate,
          newDate,
          reason: text,
          createdAt: entry.createdAt
        });
        order.deliveryDate = newDate;
        App.showToast(I18N.t('dateChangedToast'));
      } else {
        App.showToast(I18N.t('savedOk'));
      }

      order.updatedAt = new Date().toISOString();
      await DB.put('orders', order);
      if (window.CarnationNotes && text) {
        await window.CarnationNotes.autoLearn('order', text);
      }
      await App.refreshAll();
      if (typeof onOrderUpdated === 'function') onOrderUpdated(order);
    });

    const bindEntryActions = () => {
      entriesWrap.querySelectorAll('[data-diary-pin]').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const entry = (order.diary || []).find((x) => x.id === btn.dataset.diaryPin);
          if (!entry) return;
          entry.pinned = !entry.pinned;
          order.updatedAt = new Date().toISOString();
          await DB.put('orders', order);
          if (typeof onOrderUpdated === 'function') onOrderUpdated(order);
        });
      });

      entriesWrap.querySelectorAll('[data-diary-del]').forEach((btn) => {
        btn.addEventListener('click', async () => {
          if (!window.confirm(I18N.t('confirmDelete'))) return;
          order.diary = (order.diary || []).filter((x) => x.id !== btn.dataset.diaryDel);
          order.updatedAt = new Date().toISOString();
          await DB.put('orders', order);
          App.showToast(I18N.t('deletedOk'));
          if (typeof onOrderUpdated === 'function') onOrderUpdated(order);
        });
      });

      entriesWrap.querySelectorAll('[data-zoom-entry]').forEach((img) => {
        img.addEventListener('click', () => {
          const entry = (order.diary || []).find((x) => x.id === img.dataset.zoomEntry);
          if (!entry) return;
          const ePhotos = window.CarnationPhotos ? window.CarnationPhotos.getList(entry) : (entry.photo ? [entry.photo] : []);
          if (!ePhotos.length) return;
          const idx = Number(img.dataset.zoomIdx) || 0;
          if (window.CarnationPhotos) {
            window.CarnationPhotos.openLightbox(ePhotos, idx);
          } else {
            App.openSubModal(
              I18N.t('photoPreviewTitle'),
              `<img src="${ePhotos[idx] || ePhotos[0]}" alt="Zoom" style="width:100%; border-radius:12px; display:block;">`
            );
          }
        });
      });
    };

    // Filter chips
    section.querySelectorAll('[data-diary-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeFilter = btn.dataset.diaryFilter;
        section.querySelectorAll('[data-diary-filter]').forEach((b) => {
          b.classList.toggle('active', b === btn);
        });
        entriesWrap.innerHTML = renderEntriesList(order);
        bindEntryActions();
      });
    });

    bindEntryActions();
  }

  window.CarnationDiary = {
    renderPinnedHtml,
    renderSectionHtml,
    mount
  };
})();
