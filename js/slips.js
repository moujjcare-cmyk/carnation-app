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
      delivered: 'stageDelivered',
      hold: 'stageHold',
      cancelled: 'stageCancelled'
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
        roleMaterials: [],
        roleMaterialsTitle: '',
        rolePayments: buildRolePayments(payments, 'customer'),
        instructions,
        photos: getPhotosList(order)
      };
    }

    if (role === 'karigar') {
      // Strict privacy: NO customer name/phone, NO selling price/balance/advance, NO tailor rate, NO fabric rates/vendors, NO item prices/calcExpr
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
      if (order.makingIncludesStitching) {
        kFields.push({ label: I18N.t('workScopeLabel'), value: I18N.t('makingIncludesStitchingShort') });
      }
      const karRate = Number(order.karigarRate) || 0;
      const karAdv = Number(order.karigarAdvance) || 0;
      if (karRate > 0 || karAdv > 0) {
        kFields.push({ label: I18N.t('orderKarigarRateLabel'), value: App.formatMoney(karRate) });
        kFields.push({ label: I18N.t('slipPaidSoFar'), value: App.formatMoney(karAdv) });
        kFields.push({ label: I18N.t('slipRemainingDue'), value: App.formatMoney(Math.max(0, karRate - karAdv)) });
      }
      const kMaterials = window.CarnationDesignStudio && typeof window.CarnationDesignStudio.getRoleSlipItems === 'function'
        ? window.CarnationDesignStudio.getRoleSlipItems(order, 'karigar')
        : [];
      return {
        headerTitle: I18N.t('slipKarigarHeader'),
        privacyNote: I18N.t('slipPrivacyNoteKarigar'),
        targetPhone: karigar ? App.formatWaPhone(karigar.phone) : '',
        fields: kFields,
        measurements: [],
        dupattaNotes: '',
        customizations,
        fabricSummary,
        roleMaterials: kMaterials,
        roleMaterialsTitle: I18N.t('slipKarigarMaterialsTitle'),
        rolePayments: buildRolePayments(payments, 'karigar'),
        instructions,
        photos
      };
    }

    // Tailor Slip — Strict privacy: NO customer name/phone, NO selling price/advance/balance, NO karigar rate, NO fabric rates/vendors, NO item prices/calcExpr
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
    const tMaterials = window.CarnationDesignStudio && typeof window.CarnationDesignStudio.getRoleSlipItems === 'function'
      ? window.CarnationDesignStudio.getRoleSlipItems(order, 'tailor')
      : [];

    return {
      headerTitle: I18N.t('slipTailorHeader'),
      privacyNote: I18N.t('slipPrivacyNoteTailor'),
      targetPhone: tailor ? App.formatWaPhone(tailor.phone) : '',
      fields: tFields,
      measurements,
      dupattaNotes: mObj.dupattaNotes || '',
      customizations,
      fabricSummary,
      roleMaterials: tMaterials,
      roleMaterialsTitle: I18N.t('slipTailorMaterialsTitle'),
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

    if (Array.isArray(data.roleMaterials) && data.roleMaterials.length) {
      lines.push('');
      lines.push(`*${data.roleMaterialsTitle || I18N.t('extraCostsRowLabel')}:*`);
      data.roleMaterials.forEach((txt) => {
        lines.push(`- ${txt}`);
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

  function loadImageSafe(src) {
    return new Promise((resolve) => {
      if (!src) {
        resolve(null);
        return;
      }
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = src;
    });
  }

  function wrapCanvasLines(ctx, text, maxWidth) {
    const raw = String(text == null ? '' : text);
    if (!raw) return [''];
    const paragraphs = raw.split(/\r?\n/);
    const lines = [];
    paragraphs.forEach((para) => {
      const words = para.split(/\s+/).filter(Boolean);
      if (!words.length) {
        lines.push('');
        return;
      }
      let cur = words[0];
      for (let i = 1; i < words.length; i += 1) {
        const test = `${cur} ${words[i]}`;
        if (ctx.measureText(test).width <= maxWidth) {
          cur = test;
        } else {
          lines.push(cur);
          cur = words[i];
        }
      }
      lines.push(cur);
    });
    return lines.length ? lines : [''];
  }

  function drawRoundedRect(ctx, x, y, w, h, r) {
    const rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.lineTo(x + w - rad, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
    ctx.lineTo(x + w, y + h - rad);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
    ctx.lineTo(x + rad, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
    ctx.lineTo(x, y + rad);
    ctx.quadraticCurveTo(x, y, x + rad, y);
    ctx.closePath();
  }

  async function renderSlipToCanvas(order, data) {
    const W = 900;
    const PAD = 36;
    const INNER_W = W - PAD * 2;
    const isRtl = I18N.getLang() === 'ur';
    const fontStack = isRtl
      ? '"Noto Nastaliq Urdu", "Segoe UI", Tahoma, Arial, sans-serif'
      : 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';

    const logoImg = await loadImageSafe('./icons/icon-192.png');
    const photoSrcs = Array.isArray(data.photos) ? data.photos.slice(0, 6) : [];
    const loadedPhotos = (await Promise.all(photoSrcs.map((src) => loadImageSafe(src)))).filter(Boolean);

    const measureCanvas = document.createElement('canvas');
    measureCanvas.width = W;
    measureCanvas.height = 100;
    const mCtx = measureCanvas.getContext('2d');

    const drawListSectionHeight = (title, items) => {
      if (!items || !items.length) return 0;
      mCtx.font = `500 22px ${fontStack}`;
      let h = 44;
      items.forEach((it) => {
        const ls = wrapCanvasLines(mCtx, `• ${it}`, INNER_W - 44);
        h += ls.length * 32 + 6;
      });
      return h + 28;
    };

    const kvHeight = (arr) => {
      if (!arr || !arr.length) return 0;
      const rows = Math.ceil(arr.length / 2);
      return rows * 76 + (rows - 1) * 12;
    };

    let H = 0;
    H += 148; // header
    H += 22;
    if (data.privacyNote) H += 52;
    H += kvHeight(data.fields) + 20;

    const paymentLines = (Array.isArray(data.rolePayments) ? data.rolePayments : []).map(formatPaymentLine);
    if (paymentLines.length) H += drawListSectionHeight(I18N.t('slipPaymentHistoryTitle'), paymentLines);
    if (Array.isArray(data.customizations) && data.customizations.length) {
      H += drawListSectionHeight(I18N.t('slipCustomizationsTitle'), data.customizations);
    }
    const fabLines = (Array.isArray(data.fabricSummary) ? data.fabricSummary : []).map(formatFabricLine);
    if (fabLines.length) H += drawListSectionHeight(I18N.t('slipFabricBreakdownTitle'), fabLines);
    const matLines = Array.isArray(data.roleMaterials) ? data.roleMaterials : [];
    const matTitle = data.roleMaterialsTitle || I18N.t('extraCostsRowLabel');
    if (matLines.length) H += drawListSectionHeight(matTitle, matLines);
    if ((data.measurements && data.measurements.length) || data.dupattaNotes) {
      H += 46 + kvHeight(data.measurements) + 22;
      if (data.dupattaNotes) {
        mCtx.font = `500 21px ${fontStack}`;
        H += wrapCanvasLines(mCtx, `${I18N.t('mDupattaNotes')}: ${data.dupattaNotes}`, INNER_W - 40).length * 30 + 16;
      }
    }
    const instLines = data.instructions && data.instructions.length ? data.instructions : [I18N.t('slipNoInstructions')];
    H += drawListSectionHeight(I18N.t('diaryTitle'), instLines);
    if (loadedPhotos.length) {
      const pRows = Math.ceil(loadedPhotos.length / 2);
      H += 48 + pRows * 260 + (pRows - 1) * 14 + 26;
    }
    H += 72; // footer

    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = Math.max(400, H);
    const ctx = canvas.getContext('2d');
    ctx.direction = isRtl ? 'rtl' : 'ltr';

    // Warm ivory background
    ctx.fillStyle = '#FFFDFB';
    ctx.fillRect(0, 0, W, canvas.height);

    // Header gradient
    const grad = ctx.createLinearGradient(0, 0, W, 148);
    grad.addColorStop(0, '#521329');
    grad.addColorStop(1, '#2B0A16');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, 148);
    ctx.fillStyle = '#DFB658';
    ctx.fillRect(0, 144, W, 4);

    if (logoImg) {
      ctx.save();
      drawRoundedRect(ctx, isRtl ? W - PAD - 78 : PAD, 33, 78, 78, 16);
      ctx.clip();
      ctx.drawImage(logoImg, isRtl ? W - PAD - 78 : PAD, 33, 78, 78);
      ctx.restore();
    }

    const brandX = isRtl ? W - PAD - (logoImg ? 96 : 0) : PAD + (logoImg ? 96 : 0);
    ctx.textAlign = isRtl ? 'right' : 'left';
    ctx.textBaseline = 'top';
    ctx.fillStyle = '#DFB658';
    ctx.font = `800 32px ${fontStack}`;
    ctx.fillText('CARNATION BY HINA', brandX, 38);
    ctx.fillStyle = '#F7EAF0';
    ctx.font = `600 22px ${fontStack}`;
    ctx.fillText(String(data.headerTitle || ''), brandX, 82);

    // Order code gold pill
    const codeText = String(order.orderCode || '');
    if (codeText) {
      ctx.font = `800 22px ${fontStack}`;
      const pillW = Math.max(128, ctx.measureText(codeText).width + 36);
      const pillX = isRtl ? PAD : W - PAD - pillW;
      ctx.fillStyle = '#DFB658';
      drawRoundedRect(ctx, pillX, 50, pillW, 46, 23);
      ctx.fill();
      ctx.fillStyle = '#2B0A16';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(codeText, pillX + pillW / 2, 73);
    }

    let y = 170;
    ctx.textBaseline = 'top';

    if (data.privacyNote) {
      ctx.fillStyle = '#F6ECE0';
      drawRoundedRect(ctx, PAD, y, INNER_W, 40, 10);
      ctx.fill();
      ctx.fillStyle = '#6B4E2E';
      ctx.font = `600 18px ${fontStack}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(data.privacyNote), W / 2, y + 20);
      ctx.textBaseline = 'top';
      y += 52;
    }

    const drawKvGrid = (arr) => {
      if (!arr || !arr.length) return;
      const colW = (INNER_W - 14) / 2;
      for (let i = 0; i < arr.length; i += 2) {
        for (let c = 0; c < 2; c += 1) {
          const item = arr[i + c];
          if (!item) continue;
          const x = isRtl ? W - PAD - colW - c * (colW + 14) : PAD + c * (colW + 14);
          ctx.fillStyle = '#FAF4EE';
          drawRoundedRect(ctx, x, y, colW, 74, 12);
          ctx.fill();
          ctx.strokeStyle = '#EADCD2';
          ctx.lineWidth = 1.5;
          ctx.stroke();

          ctx.textAlign = isRtl ? 'right' : 'left';
          const tx = isRtl ? x + colW - 16 : x + 16;
          ctx.fillStyle = '#7A5E68';
          ctx.font = `600 17px ${fontStack}`;
          ctx.fillText(String(item.label || ''), tx, y + 12, colW - 32);
          ctx.fillStyle = '#2A1019';
          ctx.font = `800 22px ${fontStack}`;
          ctx.fillText(String(item.value || '—'), tx, y + 38, colW - 32);
        }
        y += 86;
      }
      y += 8;
    };

    const drawListSection = (title, items, goldAccent = false) => {
      if (!items || !items.length) return;
      const secH = drawListSectionHeight(title, items) - 14;
      ctx.fillStyle = goldAccent ? '#FCF6E6' : '#FAF4EE';
      drawRoundedRect(ctx, PAD, y, INNER_W, secH, 14);
      ctx.fill();
      ctx.strokeStyle = goldAccent ? '#DFB658' : '#EADCD2';
      ctx.lineWidth = goldAccent ? 2 : 1.5;
      ctx.stroke();

      ctx.textAlign = isRtl ? 'right' : 'left';
      const tx = isRtl ? W - PAD - 20 : PAD + 20;
      ctx.fillStyle = goldAccent ? '#8C6616' : '#521329';
      ctx.font = `800 21px ${fontStack}`;
      ctx.fillText(String(title), tx, y + 14, INNER_W - 40);

      let ly = y + 48;
      ctx.fillStyle = '#2D141D';
      ctx.font = `500 21px ${fontStack}`;
      items.forEach((it) => {
        const ls = wrapCanvasLines(ctx, `• ${it}`, INNER_W - 44);
        ls.forEach((line) => {
          ctx.fillText(line, tx, ly);
          ly += 31;
        });
        ly += 6;
      });
      y += secH + 16;
    };

    drawKvGrid(data.fields);
    if (paymentLines.length) drawListSection(I18N.t('slipPaymentHistoryTitle'), paymentLines, false);
    if (Array.isArray(data.customizations) && data.customizations.length) {
      drawListSection(I18N.t('slipCustomizationsTitle'), data.customizations, true);
    }
    if (fabLines.length) drawListSection(I18N.t('slipFabricBreakdownTitle'), fabLines, false);
    if (matLines.length) drawListSection(matTitle, matLines, true);

    if ((data.measurements && data.measurements.length) || data.dupattaNotes) {
      ctx.textAlign = isRtl ? 'right' : 'left';
      ctx.fillStyle = '#521329';
      ctx.font = `800 22px ${fontStack}`;
      ctx.fillText(I18N.t('orderMeasurementsTitle'), isRtl ? W - PAD : PAD, y + 4);
      y += 40;
      drawKvGrid(data.measurements);
      if (data.dupattaNotes) {
        ctx.fillStyle = '#2D141D';
        ctx.font = `600 20px ${fontStack}`;
        wrapCanvasLines(ctx, `${I18N.t('mDupattaNotes')}: ${data.dupattaNotes}`, INNER_W - 24).forEach((ln) => {
          ctx.fillText(ln, isRtl ? W - PAD : PAD, y);
          y += 28;
        });
        y += 14;
      }
    }

    drawListSection(I18N.t('diaryTitle'), instLines, false);

    if (loadedPhotos.length) {
      ctx.textAlign = isRtl ? 'right' : 'left';
      ctx.fillStyle = '#521329';
      ctx.font = `800 22px ${fontStack}`;
      ctx.fillText(`${I18N.t('photoPreviewTitle')} (${loadedPhotos.length})`, isRtl ? W - PAD : PAD, y + 4);
      y += 42;
      const colW = (INNER_W - 14) / 2;
      const pH = 260;
      for (let i = 0; i < loadedPhotos.length; i += 2) {
        for (let c = 0; c < 2; c += 1) {
          const img = loadedPhotos[i + c];
          if (!img) continue;
          const x = isRtl ? W - PAD - colW - c * (colW + 14) : PAD + c * (colW + 14);
          ctx.save();
          drawRoundedRect(ctx, x, y, colW, pH, 14);
          ctx.clip();
          // Aspect-fill cover crop
          const scale = Math.max(colW / (img.naturalWidth || img.width || 1), pH / (img.naturalHeight || img.height || 1));
          const dw = (img.naturalWidth || img.width) * scale;
          const dh = (img.naturalHeight || img.height) * scale;
          ctx.drawImage(img, x + (colW - dw) / 2, y + (pH - dh) / 2, dw, dh);
          ctx.restore();
          ctx.strokeStyle = '#DFB658';
          ctx.lineWidth = 1.5;
          drawRoundedRect(ctx, x, y, colW, pH, 14);
          ctx.stroke();
        }
        y += pH + 14;
      }
      y += 12;
    }

    // Footer
    ctx.fillStyle = '#8C707A';
    ctx.font = `600 18px ${fontStack}`;
    ctx.textAlign = 'center';
    ctx.fillText(`Carnation By Hina  •  ${new Date().toISOString().slice(0, 10)}`, W / 2, canvas.height - 40);

    return canvas;
  }

  async function shareSlipAsImage(order, role, data, waText) {
    const canvas = await renderSlipToCanvas(order, data);
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.90));
    if (!blob) throw new Error('CANVAS_BLOB_FAILED');
    const safeCode = String(order.orderCode || 'order').replace(/[^a-zA-Z0-9_-]/g, '');
    const fileName = `${safeCode}-${role}-slip.jpg`;

    if (typeof File !== 'undefined' && navigator.share && navigator.canShare) {
      const file = new File([blob], fileName, { type: 'image/jpeg' });
      if (navigator.canShare({ files: [file] })) {
        try {
          await navigator.share({
            files: [file],
            title: `${order.orderCode || 'Carnation'} — ${data.headerTitle}`,
            text: waText
          });
          return { shared: true, fileName };
        } catch (err) {
          if (err && err.name === 'AbortError') return { aborted: true, fileName };
        }
      }
    }

    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1200);
    App.showToast(I18N.t('slipImageDownloadedToast'));
    return { downloaded: true, fileName };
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
          Array.isArray(data.roleMaterials) && data.roleMaterials.length
            ? `<div class="slip-section slip-custom-section">
                <h5>${App.escapeHtml(data.roleMaterialsTitle || I18N.t('extraCostsRowLabel'))}</h5>
                <ul class="slip-notes-list">${data.roleMaterials.map((txt) => `<li>${App.escapeHtml(txt)}</li>`).join('')}</ul>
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
        <button type="button" id="slip-share-img-btn" class="btn btn-gold">${I18N.t('slipShareImageBtn')}</button>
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

      const shareImgBtn = body.querySelector('#slip-share-img-btn');
      if (shareImgBtn) {
        shareImgBtn.addEventListener('click', async () => {
          const orig = shareImgBtn.textContent;
          shareImgBtn.disabled = true;
          shareImgBtn.textContent = I18N.t('slipGeneratingImg');
          try {
            await shareSlipAsImage(order, role, data, waText);
          } catch (err) {
            console.error('[Slip Image Share Error]', err);
            App.showToast(I18N.t('slipImageErrorToast'), true);
          } finally {
            shareImgBtn.disabled = false;
            shareImgBtn.textContent = orig;
          }
        });
      }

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
    buildWhatsAppText,
    renderSlipToCanvas,
    shareSlipAsImage
  };
})();
