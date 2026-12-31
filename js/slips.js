/**
 * Carnation By Hina — 3 Role-Based Slips Module (Phase 3)
 * Strict privacy filtering per role: Customer Slip, Karigar Work Slip, Tailor Slip.
 * Supports WhatsApp Share, Copy Text, and clean Print / PDF.
 */
(function () {
  const I18N = window.CarnationI18n;
  const App = window.CarnationApp;

  function renderButtonsHtml() {
    return `
      <div class="detail-section">
        <h4 class="detail-section-title">${I18N.t('slipsSectionTitle')}</h4>
        <div class="slips-action-grid">
          <button type="button" class="slip-role-btn customer" data-open-slip="customer">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle>
            </svg>
            <span>${I18N.t('slipBtnCustomer')}</span>
          </button>
          <button type="button" class="slip-role-btn karigar" data-open-slip="karigar">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="m12 3 1.9 5.8a2 2 0 0 0 1.3 1.3L21 12l-5.8 1.9a2 2 0 0 0-1.3 1.3L12 21l-1.9-5.8a2 2 0 0 0-1.3-1.3L3 12l5.8-1.9a2 2 0 0 0 1.3-1.3Z"></path>
            </svg>
            <span>${I18N.t('slipBtnKarigar')}</span>
          </button>
          <button type="button" class="slip-role-btn tailor" data-open-slip="tailor">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="6" cy="6" r="3"></circle><circle cx="6" cy="18" r="3"></circle>
              <path d="M20 4 8.12 15.88"></path><path d="M14.47 14.48 20 20"></path><path d="M8.12 8.12 12 12"></path>
            </svg>
            <span>${I18N.t('slipBtnTailor')}</span>
          </button>
        </div>
      </div>`;
  }

  function formatStage(s) {
    if (window.CarnationKhata && typeof window.CarnationKhata.stageLabel === 'function') {
      return window.CarnationKhata.stageLabel(s);
    }
    const map = {
      new: 'stageNew',
      fabric: 'stageFabric',
      designing: 'stageDesigning',
      karigar: 'stageKarigar',
      tailor: 'stageTailor',
      finishing: 'stageFinishing',
      ready: 'stageReady',
      delivered: 'stageDelivered'
    };
    return I18N.t(map[s] || 'stageNew');
  }

  function formatMethod(m) {
    if (window.CarnationKhata && typeof window.CarnationKhata.methodLabel === 'function') {
      return window.CarnationKhata.methodLabel(m);
    }
    const map = {
      cash: 'methodCash',
      jazzcash: 'methodJazzCash',
      easypaisa: 'methodEasyPaisa',
      bank: 'methodBank',
      other: 'methodOther'
    };
    return I18N.t(map[m] || 'methodCash');
  }

  function buildRolePayments(payments, role) {
    if (!Array.isArray(payments) || !payments.length) return [];
    return payments
      .filter((p) => p && p.partyType === role && Number(p.amount) > 0)
      .slice()
      .sort((a, b) => (b.date || '').localeCompare(a.date || '') || (b.createdAt || '').localeCompare(a.createdAt || ''))
      .map((p) => ({
        date: p.date || '',
        amount: App.formatMoney(p.amount),
        method: formatMethod(p.method),
        stage: role === 'customer' && p.stageAtPayment ? formatStage(p.stageAtPayment) : '',
        note: p.note || ''
      }));
  }

  function formatPaymentLine(p) {
    const stagePart = p.stage ? ` • ${p.stage}` : '';
    const notePart = p.note ? ` — ${p.note}` : '';
    return `${p.date || '—'} — ${p.amount} (${p.method}${stagePart})${notePart}`;
  }

  function buildSlipData(role, context) {
    const { order, customer, karigar, tailor } = context;
    const payments = Array.isArray(context.payments) ? context.payments : [];
    const diary = Array.isArray(order.diary) ? order.diary : [];
    const total = Number(order.totalAmount) || 0;
    const advance = Number(order.advanceAmount) || 0;
    const balance = Math.max(0, total - advance);

    const instructions = [];
    const photos = [];
    const photoSeen = new Set();
    const getPhotosList = (obj) =>
      window.CarnationPhotos
        ? window.CarnationPhotos.getList(obj)
        : (obj && typeof obj.photo === 'string' && obj.photo.trim() ? [obj.photo.trim()] : []);
    const pushUniquePhotos = (list) => {
      (Array.isArray(list) ? list : []).forEach((src) => {
        if (src && !photoSeen.has(src)) {
          photoSeen.add(src);
          photos.push(src);
        }
      });
    };

    // Safe non-price customizations (never include internalOnly price diffs)
    const customizations = [];
    if (Array.isArray(order.customizations)) {
      order.customizations.forEach((c) => {
        if (c && !c.internalOnly && c.from !== undefined && c.to !== undefined) {
          customizations.push(`${I18N.t(c.labelKey)}: ${c.from} → ${c.to}`);
        }
      });
    }
    if (order.customizationNotes && String(order.customizationNotes).trim()) {
      customizations.push(String(order.customizationNotes).trim());
    }

    // Safe fabric yardage summary (STRICTLY NO rate, cost, vendor, or paidAmount)
    const fabricSummary =
      Array.isArray(order.fabricItems) && order.fabricItems.length > 0
        ? order.fabricItems
            .filter((it) => it && (it.part || it.fabric || it.variety || Number(it.yards) > 0))
            .map((it) => ({
              part: it.part || '',
              fabric: it.fabric || '',
              variety: it.variety || '',
              yards: Number(it.yards) || 0,
              unit: it.unit === 'm' ? 'm' : 'yds'
            }))
        : [];
    const primaryFabricDisplay =
      window.CarnationFabric && typeof window.CarnationFabric.formatFabricWithVariety === 'function'
        ? window.CarnationFabric.formatFabricWithVariety(order.fabricNotes, order.fabricVariety)
        : (order.fabricNotes || '');

    if (role === 'customer') {
      if (order.notes) instructions.push(order.notes);
      diary.forEach((e) => {
        if (!e) return;
        if (e.tag === 'customer' || e.tag === 'date' || e.pinned) {
          if (e.tag === 'date' && e.newDate) {
            instructions.push(`${e.oldDate || '—'} → ${e.newDate}${e.text ? ' — ' + e.text : ''}`);
          } else if (e.text) {
            instructions.push(e.text);
          }
        }
      });
      return {
        headerTitle: I18N.t('slipCustomerHeader'),
        privacyNote: '',
        targetPhone: customer ? App.formatWaPhone(customer.phone) : '',
        fields: [
          { label: I18N.t('customerLabel'), value: customer ? customer.name : '—' },
          { label: I18N.t('orderStageLabel'), value: formatStage(order.status || 'new') },
          { label: I18N.t('orderDeliveryDateLabel'), value: order.deliveryDate || '—' },
          { label: I18N.t('orderDesignNameLabel'), value: order.designName || '—' },
          { label: I18N.t('orderGarmentTypeLabel'), value: order.garmentType || '—' },
          { label: I18N.t('orderColorLabel'), value: order.color || '—' },
          { label: I18N.t('orderTotalLabel'), value: App.formatMoney(total) },
          { label: I18N.t('orderAdvanceLabel'), value: App.formatMoney(advance) },
          { label: I18N.t('orderBalanceLabel'), value: App.formatMoney(balance) }
        ],
        measurements: [],
        dupattaNotes: '',
        customizations,
        fabricSummary,
        rolePayments: buildRolePayments(payments, 'customer'),
        instructions,
        photos: getPhotosList(order)
      };
    }

    if (role === 'karigar') {
      // Strict privacy: NO customer name/phone, NO selling price/balance/advance, NO tailor rate, NO fabric rates/vendors
      pushUniquePhotos(getPhotosList(order));
      diary.forEach((e) => {
        if (!e) return;
        if (e.tag === 'karigar' || e.pinned) {
          if (e.text) instructions.push(e.text);
          pushUniquePhotos(getPhotosList(e));
        }
      });
      const kFields = [
        { label: I18N.t('orderDesignNameLabel'), value: order.designName || '—' },
        { label: I18N.t('orderGarmentTypeLabel'), value: order.garmentType || '—' },
        { label: I18N.t('orderColorLabel'), value: order.color || '—' },
        { label: I18N.t('orderFabricLabel'), value: primaryFabricDisplay || '—' },
        { label: I18N.t('slipDeadline'), value: order.karigarDeadline || order.deliveryDate || '—' }
      ];
      const karRate = Number(order.karigarRate) || 0;
      const karAdv = Number(order.karigarAdvance) || 0;
      if (karRate > 0 || karAdv > 0) {
        kFields.push({ label: I18N.t('orderKarigarRateLabel'), value: App.formatMoney(karRate) });
        kFields.push({ label: I18N.t('slipPaidSoFar'), value: App.formatMoney(karAdv) });
        kFields.push({ label: I18N.t('slipRemainingDue'), value: App.formatMoney(Math.max(0, karRate - karAdv)) });
      }
      return {
        headerTitle: I18N.t('slipKarigarHeader'),
        privacyNote: I18N.t('slipPrivacyNoteKarigar'),
        targetPhone: karigar ? App.formatWaPhone(karigar.phone) : '',
        fields: kFields,
        measurements: [],
        dupattaNotes: '',
        customizations,
        fabricSummary,
        rolePayments: buildRolePayments(payments, 'karigar'),
        instructions,
        photos
      };
    }

    // Tailor Slip — Strict privacy: NO customer name/phone, NO selling price/advance/balance, NO karigar rate, NO fabric rates/vendors
    const People = window.CarnationPeople;
    const mObj = order.measurements || {};
    const measurements = People
      ? People.MEASUREMENT_FIELDS.filter((f) => String(mObj[f.key] || '').trim() !== '').map((f) => ({
          label: I18N.t(f.labelKey),
          value: mObj[f.key]
        }))
      : [];

    pushUniquePhotos(getPhotosList(order));
    diary.forEach((e) => {
      if (!e) return;
      if (e.tag === 'tailor' || e.pinned) {
        if (e.text) instructions.push(e.text);
        pushUniquePhotos(getPhotosList(e));
      }
    });

    const tFields = [
      { label: I18N.t('orderGarmentTypeLabel'), value: order.garmentType || '—' },
      { label: I18N.t('orderColorLabel'), value: order.color || '—' },
      { label: I18N.t('orderFabricLabel'), value: primaryFabricDisplay || '—' },
      { label: I18N.t('slipDeadline'), value: order.tailorDeadline || order.deliveryDate || '—' }
    ];
    const talRate = Number(order.tailorRate) || 0;
    const talAdv = Number(order.tailorAdvance) || 0;
    if (talRate > 0 || talAdv > 0) {
      tFields.push({ label: I18N.t('orderTailorRateLabel'), value: App.formatMoney(talRate) });
      tFields.push({ label: I18N.t('slipPaidSoFar'), value: App.formatMoney(talAdv) });
      tFields.push({ label: I18N.t('slipRemainingDue'), value: App.formatMoney(Math.max(0, talRate - talAdv)) });
    }

    return {
      headerTitle: I18N.t('slipTailorHeader'),
      privacyNote: I18N.t('slipPrivacyNoteTailor'),
      targetPhone: tailor ? App.formatWaPhone(tailor.phone) : '',
      fields: tFields,
      measurements,
      dupattaNotes: mObj.dupattaNotes || '',
      customizations,
      fabricSummary,
      rolePayments: buildRolePayments(payments, 'tailor'),
      instructions,
      photos
    };
  }

  function formatFabricLine(it) {
    const unitLabel = it.unit === 'm' ? I18N.t('fabricUnitM') : I18N.t('fabricUnitYds');
    const qty = Number(it.yards) > 0 ? ` (${it.yards} ${unitLabel})` : '';
    const fabDisplay =
      window.CarnationFabric && typeof window.CarnationFabric.formatFabricWithVariety === 'function'
        ? window.CarnationFabric.formatFabricWithVariety(it.fabric, it.variety)
        : (it.fabric || '');
    const fab = fabDisplay ? `: ${fabDisplay}` : '';
    return `${it.part || 'Fabric'}${fab}${qty}`;
  }

  function buildWhatsAppText(order, data) {
    const lines = [];
    lines.push(`*Carnation By Hina — ${data.headerTitle}*`);
    lines.push(`*${I18N.t('orderCodeLabel')}:* ${order.orderCode || '—'}`);
    lines.push('------------------------');
    data.fields.forEach((f) => {
      lines.push(`• *${f.label}:* ${f.value}`);
    });

    if (Array.isArray(data.rolePayments) && data.rolePayments.length) {
      lines.push('');
      lines.push(`*${I18N.t('slipPaymentHistoryTitle')}:*`);
      data.rolePayments.forEach((p) => {
        lines.push(`• ${formatPaymentLine(p)}`);
      });
    }

    if (Array.isArray(data.customizations) && data.customizations.length) {
      lines.push('');
      lines.push(`*${I18N.t('slipCustomizationsTitle')}:*`);
      data.customizations.forEach((txt) => {
        lines.push(`★ ${txt}`);
      });
    }

    if (Array.isArray(data.fabricSummary) && data.fabricSummary.length) {
      lines.push('');
      lines.push(`*${I18N.t('slipFabricBreakdownTitle')}:*`);
      data.fabricSummary.forEach((it) => {
        lines.push(`- ${formatFabricLine(it)}`);
      });
    }

    if (data.measurements.length || data.dupattaNotes) {
      lines.push('');
      lines.push(`*${I18N.t('orderMeasurementsTitle')}:*`);
      data.measurements.forEach((m) => {
        lines.push(`• ${m.label}: ${m.value}`);
      });
      if (data.dupattaNotes) {
        lines.push(`• ${I18N.t('mDupattaNotes')}: ${data.dupattaNotes}`);
      }
    }

    if (data.instructions.length) {
      lines.push('');
      lines.push(`*${I18N.t('diaryTitle')}:*`);
      data.instructions.forEach((txt) => {
        lines.push(`- ${txt}`);
      });
    }

    return lines.join('\n');
  }

  function openSlip(role, context) {
    const { order } = context;
    const data = buildSlipData(role, context);
    const waText = buildWhatsAppText(order, data);
    const waUrl = data.targetPhone
      ? `https://wa.me/${data.targetPhone}?text=${encodeURIComponent(waText)}`
      : `https://wa.me/?text=${encodeURIComponent(waText)}`;

    const slipCardHtml = `
      <div class="slip-preview-card" id="active-slip-preview">
        <div class="slip-head">
          <div class="slip-brand">
            <img src="./icons/icon-192.png" alt="Carnation">
            <div>
              <strong>CARNATION</strong>
              <span>${App.escapeHtml(data.headerTitle)}</span>
            </div>
          </div>
          <span class="slip-code-pill">${App.escapeHtml(order.orderCode || '')}</span>
        </div>

        ${data.privacyNote ? `<div class="slip-privacy-note">${App.escapeHtml(data.privacyNote)}</div>` : ''}

        <div class="slip-kv-grid">
          ${data.fields.map((f) => `<div class="slip-kv"><span>${App.escapeHtml(f.label)}</span><strong>${App.escapeHtml(f.value)}</strong></div>`).join('')}
        </div>

        ${
          Array.isArray(data.rolePayments) && data.rolePayments.length
            ? `<div class="slip-section">
                <h5>${I18N.t('slipPaymentHistoryTitle')}</h5>
                <ul class="slip-notes-list">${data.rolePayments.map((p) => `<li>${App.escapeHtml(formatPaymentLine(p))}</li>`).join('')}</ul>
              </div>`
            : ''
        }

        ${
          Array.isArray(data.customizations) && data.customizations.length
            ? `<div class="slip-section slip-custom-section">
                <h5>${I18N.t('slipCustomizationsTitle')}</h5>
                <ul class="slip-notes-list">${data.customizations.map((t) => `<li><strong>${App.escapeHtml(t)}</strong></li>`).join('')}</ul>
              </div>`
            : ''
        }

        ${
          Array.isArray(data.fabricSummary) && data.fabricSummary.length
            ? `<div class="slip-section">
                <h5>${I18N.t('slipFabricBreakdownTitle')}</h5>
                <ul class="slip-notes-list">${data.fabricSummary.map((it) => `<li>${App.escapeHtml(formatFabricLine(it))}</li>`).join('')}</ul>
              </div>`
            : ''
        }

        ${
          data.measurements.length || data.dupattaNotes
            ? `<div class="slip-section">
                <h5>${I18N.t('orderMeasurementsTitle')}</h5>
                <div class="slip-kv-grid" style="margin-bottom:0;">
                  ${data.measurements.map((m) => `<div class="slip-kv"><span>${App.escapeHtml(m.label)}</span><strong>${App.escapeHtml(m.value)}</strong></div>`).join('')}
                </div>
                ${data.dupattaNotes ? `<p style="margin:6px 0 0; font-size:12px;"><strong>${I18N.t('mDupattaNotes')}:</strong> ${App.escapeHtml(data.dupattaNotes)}</p>` : ''}
              </div>`
            : ''
        }

        <div class="slip-section">
          <h5>${I18N.t('diaryTitle')}</h5>
          ${
            data.instructions.length
              ? `<ul class="slip-notes-list">${data.instructions.map((t) => `<li>${App.escapeHtml(t)}</li>`).join('')}</ul>`
              : `<p style="margin:0; color:#6D5D63; font-size:12px;">${I18N.t('slipNoInstructions')}</p>`
          }
        </div>

        ${
          data.photos.length
            ? `<div class="slip-section">
                <h5>${I18N.t('photoPreviewTitle')} (${data.photos.length})</h5>
                <div class="slip-photos-grid">
                  ${data.photos.map((src, idx) => `<img src="${src}" alt="Ref ${idx + 1}" data-slip-photo-idx="${idx}">`).join('')}
                </div>
              </div>`
            : ''
        }
      </div>`;

    const fullHtml = `
      ${slipCardHtml}
      <div class="slip-actions-row">
        <a href="${waUrl}" target="_blank" rel="noopener" class="btn btn-wa">${I18N.t('slipSendWa')}</a>
        <div class="slip-actions-sub">
          <button type="button" id="slip-copy-btn" class="btn btn-outline btn-sm">${I18N.t('slipCopy')}</button>
          <button type="button" id="slip-print-btn" class="btn btn-primary btn-sm">${I18N.t('slipPrint')}</button>
        </div>
      </div>`;

    App.openSubModal(data.headerTitle, fullHtml, (body) => {
      body.querySelectorAll('[data-slip-photo-idx]').forEach((img) => {
        img.addEventListener('click', () => {
          if (window.CarnationPhotos) {
            window.CarnationPhotos.openLightbox(data.photos, Number(img.dataset.slipPhotoIdx) || 0);
          }
        });
      });

      body.querySelector('#slip-copy-btn').addEventListener('click', async () => {
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(waText);
          } else {
            const ta = document.createElement('textarea');
            ta.value = waText;
            document.body.appendChild(ta);
            ta.select();
            document.execCommand('copy');
            ta.remove();
          }
          App.showToast(I18N.t('slipCopied'));
        } catch (_) {
          App.showToast(I18N.t('slipCopied'));
        }
      });

      body.querySelector('#slip-print-btn').addEventListener('click', () => {
        const printArea = document.getElementById('print-slip-area');
        const preview = body.querySelector('#active-slip-preview');
        if (!printArea || !preview) return;
        printArea.innerHTML = preview.outerHTML;
        window.print();
      });
    });
  }

  function mountButtons(container, context) {
    container.querySelectorAll('[data-open-slip]').forEach((btn) => {
      btn.addEventListener('click', () => {
        openSlip(btn.dataset.openSlip, context);
      });
    });
  }

  window.CarnationSlips = {
    renderButtonsHtml,
    mountButtons,
    openSlip,
    buildSlipData,
    buildWhatsAppText
  };
})();
