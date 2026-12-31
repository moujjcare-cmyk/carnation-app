/**
 * Carnation By Hina — Main App Controller
 * Shared utilities (window.CarnationApp), sticky stats bar, modal, drawer, gestures & SW.
 */
(function () {
  const DB = window.CarnationDB;
  const I18N = window.CarnationI18n;

  const TAB_ORDER = ['dashboard', 'orders', 'people', 'khata', 'settings'];

  const state = {
    tab: 'dashboard',
    lang: 'ur',
    theme: 'dark',
    privacy: false,
    drawerOpen: false,
    modalOpen: false,
    subModalOpen: false,
    tabHistory: [],
    deferredInstallPrompt: null
  };

  let toastTimer = null;

  function showToast(message, isError = false) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = message;
    el.classList.toggle('error', Boolean(isError));
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.classList.remove('show');
    }, 2800);
  }

  function escapeHtml(str) {
    return String(str === undefined || str === null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function normalizeText(str) {
    return String(str || '').trim().toLowerCase().replace(/\s+/g, ' ');
  }

  function normalizePhone(phone) {
    return String(phone || '').replace(/\D/g, '');
  }

  function generateId(prefix = 'rec') {
    return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  }

  function formatMoney(num) {
    const val = Math.round(Number(num) || 0);
    return `Rs ${val.toLocaleString('en-PK')}`;
  }

  function formatBytes(bytes) {
    if (!bytes || bytes <= 0) return '0 KB';
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }

  function formatWaPhone(phone) {
    const digits = String(phone || '').replace(/[^\d+]/g, '');
    if (!digits) return '';
    if (digits.startsWith('+')) return digits.slice(1);
    if (digits.startsWith('03') && digits.length === 11) return `92${digits.slice(1)}`;
    if (digits.startsWith('0') && digits.length >= 10) return `92${digits.slice(1)}`;
    return digits;
  }

  function compressImage(file, maxDim = 800, quality = 0.72) {
    if (window.CarnationPhotos && typeof window.CarnationPhotos.compressFile === 'function') {
      return window.CarnationPhotos.compressFile(file, { maxDim, quality }).then((r) => r.dataUrl);
    }
    return new Promise((resolve, reject) => {
      if (!file || (file.type && !file.type.startsWith('image/'))) {
        reject(new Error('INVALID_IMAGE'));
        return;
      }
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('READ_ERROR'));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error('IMAGE_LOAD_ERROR'));
        img.onload = () => {
          let { width, height } = img;
          if (width > maxDim || height > maxDim) {
            if (width >= height) {
              height = Math.round((height * maxDim) / width);
              width = maxDim;
            } else {
              width = Math.round((width * maxDim) / height);
              height = maxDim;
            }
          }
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, width, height);
          ctx.drawImage(img, 0, 0, width, height);
          try {
            resolve(canvas.toDataURL('image/jpeg', quality));
          } catch (err) {
            reject(err);
          }
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function openModal(title, htmlContent, onMount) {
    const modal = document.getElementById('app-modal');
    const backdrop = document.getElementById('modal-backdrop');
    const titleEl = document.getElementById('modal-title');
    const bodyEl = document.getElementById('modal-body');
    if (!modal || !backdrop || !titleEl || !bodyEl) return;

    titleEl.textContent = title || '';
    bodyEl.innerHTML = htmlContent || '';
    bodyEl.scrollTop = 0;

    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    backdrop.classList.add('open');
    backdrop.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    state.modalOpen = true;

    if (typeof onMount === 'function') {
      onMount(bodyEl);
    }
  }

  function closeModal() {
    const modal = document.getElementById('app-modal');
    const backdrop = document.getElementById('modal-backdrop');
    if (modal) {
      modal.classList.remove('open');
      modal.setAttribute('aria-hidden', 'true');
    }
    if (backdrop) {
      backdrop.classList.remove('open');
      backdrop.setAttribute('aria-hidden', 'true');
    }
    document.body.style.overflow = '';
    state.modalOpen = false;
  }

  function openSubModal(title, htmlContent, onMount) {
    const modal = document.getElementById('sub-modal');
    const backdrop = document.getElementById('sub-modal-backdrop');
    const titleEl = document.getElementById('sub-modal-title');
    const bodyEl = document.getElementById('sub-modal-body');
    if (!modal || !backdrop || !titleEl || !bodyEl) return;

    titleEl.textContent = title || '';
    bodyEl.innerHTML = htmlContent || '';
    bodyEl.scrollTop = 0;

    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    backdrop.classList.add('open');
    backdrop.setAttribute('aria-hidden', 'false');
    state.subModalOpen = true;

    if (typeof onMount === 'function') {
      onMount(bodyEl);
    }
  }

  function closeSubModal() {
    const modal = document.getElementById('sub-modal');
    const backdrop = document.getElementById('sub-modal-backdrop');
    if (modal) {
      modal.classList.remove('open');
      modal.setAttribute('aria-hidden', 'true');
    }
    if (backdrop) {
      backdrop.classList.remove('open');
      backdrop.setAttribute('aria-hidden', 'true');
    }
    state.subModalOpen = false;
  }

  function openDrawer() {
    state.drawerOpen = true;
    const drawer = document.getElementById('app-drawer');
    const backdrop = document.getElementById('drawer-backdrop');
    if (drawer) {
      drawer.classList.add('open');
      drawer.setAttribute('aria-hidden', 'false');
    }
    if (backdrop) {
      backdrop.classList.add('open');
      backdrop.setAttribute('aria-hidden', 'false');
    }
  }

  function closeDrawer() {
    state.drawerOpen = false;
    const drawer = document.getElementById('app-drawer');
    const backdrop = document.getElementById('drawer-backdrop');
    if (drawer) {
      drawer.classList.remove('open');
      drawer.setAttribute('aria-hidden', 'true');
    }
    if (backdrop) {
      backdrop.classList.remove('open');
      backdrop.setAttribute('aria-hidden', 'true');
    }
  }

  function updateStickyStats() {
    const statsGrid = document.querySelector('#view-dashboard .stats-grid');
    if (statsGrid) {
      statsGrid.classList.toggle('is-stuck', state.tab === 'dashboard' && window.scrollY > 36);
    }
  }

  function updateFloatingButtons() {
    const topBtn = document.getElementById('btn-scroll-top');
    const backBtn = document.getElementById('btn-nav-back');
    if (topBtn) {
      topBtn.classList.toggle('visible', window.scrollY > 180);
    }
    if (backBtn) {
      backBtn.classList.toggle('visible', state.tabHistory.length > 0);
    }
    updateStickyStats();
  }

  function setTab(tabName, options = {}) {
    if (!TAB_ORDER.includes(tabName)) return;
    const { fromHistory = false, pushHistory = true } = options;

    if (tabName === state.tab) {
      closeDrawer();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (!fromHistory && pushHistory) {
      state.tabHistory.push(state.tab);
      if (state.tabHistory.length > 20) state.tabHistory.shift();
      try {
        history.pushState({ tab: tabName }, '');
      } catch (_) {}
    }

    state.tab = tabName;

    document.querySelectorAll('.view').forEach((v) => {
      v.classList.toggle('active', v.id === `view-${tabName}`);
    });
    document.querySelectorAll('.nav-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.tab === tabName);
    });
    document.querySelectorAll('[data-drawer-tab]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.drawerTab === tabName);
    });

    closeDrawer();
    window.scrollTo({ top: 0, behavior: 'smooth' });
    updateFloatingButtons();
  }

  function goBackTab() {
    if (state.subModalOpen) {
      closeSubModal();
      return;
    }
    if (state.modalOpen) {
      closeModal();
      return;
    }
    if (state.drawerOpen) {
      closeDrawer();
      return;
    }
    if (state.tabHistory.length > 0) {
      const prev = state.tabHistory.pop();
      setTab(prev, { fromHistory: true, pushHistory: false });
    }
  }

  function applyTheme(theme) {
    state.theme = theme === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', state.theme);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', state.theme === 'dark' ? '#160D10' : '#8E1F3B');
    }
    document.querySelectorAll('[data-set-theme]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.setTheme === state.theme);
    });
  }

  function applyPrivacy(enabled) {
    state.privacy = Boolean(enabled);
    document.body.classList.toggle('privacy-on', state.privacy);
    const eyeOpen = document.getElementById('icon-eye-open');
    const eyeClosed = document.getElementById('icon-eye-closed');
    if (eyeOpen && eyeClosed) {
      eyeOpen.classList.toggle('hidden', state.privacy);
      eyeClosed.classList.toggle('hidden', !state.privacy);
    }
    const label = document.getElementById('settings-privacy-label');
    if (label) {
      label.setAttribute('data-i18n', state.privacy ? 'privacyOn' : 'privacyOff');
      label.textContent = I18N.t(state.privacy ? 'privacyOn' : 'privacyOff');
    }
  }

  function applyLang(lang) {
    state.lang = I18N.applyLanguage(lang);
    document.querySelectorAll('[data-set-lang]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.setLang === state.lang);
    });
    applyPrivacy(state.privacy);
    refreshModules();
  }

  async function refreshDashboardAndStorage() {
    try {
      const [orders, customers, artisans, tailors, ledger, wc, stats] = await Promise.all([
        DB.getAll('orders'),
        DB.getAll('customers'),
        DB.getAll('artisans'),
        DB.getAll('tailors'),
        DB.getAll('ledger'),
        DB.getMeta('workingCapital', null),
        DB.getStats()
      ]);

      const activeOrders = orders.filter((o) => o && o.status !== 'cancelled');
      const withKarigar = activeOrders.filter((o) => o.status === 'karigar').length;
      const withTailor = activeOrders.filter((o) => o.status === 'tailor').length;
      const pendingBalance = activeOrders.reduce((sum, o) => {
        const total = Number(o.totalAmount) || 0;
        const paid = Number(o.advanceAmount) || 0;
        return sum + Math.max(0, total - paid);
      }, 0);

      const elOrders = document.getElementById('stat-orders');
      const elKarigar = document.getElementById('stat-karigar');
      const elTailor = document.getElementById('stat-tailor');
      const elBalance = document.getElementById('stat-balance');

      if (elOrders) elOrders.textContent = String(activeOrders.length);
      if (elKarigar) elKarigar.textContent = String(withKarigar);
      if (elTailor) elTailor.textContent = String(withTailor);
      if (elBalance) elBalance.textContent = formatMoney(pendingBalance);

      // Dashboard Live Cashbox
      const elCash = document.getElementById('dash-live-cash');
      if (elCash && window.CarnationKhata) {
        const summary = window.CarnationKhata.computeCashboxSummary(wc, orders, ledger);
        elCash.textContent = formatMoney(summary.liveCash);
      }

      // Dashboard Live Order Pipeline & Currently Out with Workers
      if (window.CarnationPipeline && typeof window.CarnationPipeline.renderDashboardWidgets === 'function') {
        window.CarnationPipeline.renderDashboardWidgets({ orders, customers, artisans, tailors });
      }

      // Dashboard Upcoming (7 days) & Overdue Delivery Alerts
      const alertsList = document.getElementById('dashboard-alerts-list');
      const alertsCount = document.getElementById('dash-alerts-count');
      if (alertsList) {
        const custMap = new Map(customers.map((c) => [c.id, c]));
        const now = new Date();
        const todayMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
        const dayMs = 86400000;
        const alerts = [];

        orders.forEach((o) => {
          if (!o || o.status === 'delivered' || o.status === 'hold' || o.status === 'cancelled') return;
          const checks = [
            { date: o.deliveryDate, labelKey: 'orderDeliveryDateLabel' },
            { date: o.karigarDeadline, labelKey: 'orderKarigarDeadlineLabel' },
            { date: o.tailorDeadline, labelKey: 'orderTailorDeadlineLabel' }
          ];
          checks.forEach((chk) => {
            if (!chk.date) return;
            const parsed = new Date(`${chk.date}T00:00:00`).getTime();
            if (Number.isNaN(parsed)) return;
            const diffDays = Math.round((parsed - todayMidnight) / dayMs);
            if (diffDays <= 7) {
              alerts.push({
                orderId: o.id,
                orderCode: o.orderCode || '—',
                title: custMap.get(o.customerId)?.name || o.designName || o.garmentType || '—',
                date: chk.date,
                labelKey: chk.labelKey,
                diffDays
              });
            }
          });
        });

        alerts.sort((a, b) => a.diffDays - b.diffDays);
        if (alertsCount) alertsCount.textContent = String(alerts.length);

        if (!alerts.length) {
          alertsList.innerHTML = `<div class="alerts-all-good">${escapeHtml(I18N.t('dashAlertsAllGood'))}</div>`;
        } else {
          alertsList.innerHTML = alerts
            .slice(0, 6)
            .map((a) => {
              let badgeClass = 'alert-badge-soon';
              let badgeText = '';
              if (a.diffDays < 0) {
                badgeClass = 'alert-badge-overdue';
                badgeText = `${I18N.t('overdueBadge')} (${Math.abs(a.diffDays)}d)`;
              } else if (a.diffDays === 0) {
                badgeClass = 'alert-badge-overdue';
                badgeText = I18N.t('dashDueToday');
              } else {
                badgeText = `${I18N.t('dashDueInDays')} ${a.diffDays}d`;
              }
              return `
                <div class="alert-row" data-alert-order="${escapeHtml(a.orderId)}" role="button" tabindex="0">
                  <div class="alert-main">
                    <strong>${escapeHtml(a.orderCode)} — ${escapeHtml(a.title)}</strong>
                    <span>${escapeHtml(I18N.t(a.labelKey))} • ${escapeHtml(a.date)}</span>
                  </div>
                  <span class="badge ${badgeClass}">${escapeHtml(badgeText)}</span>
                </div>`;
            })
            .join('');
          alertsList.querySelectorAll('[data-alert-order]').forEach((row) => {
            row.addEventListener('click', () => {
              if (window.CarnationOrders) {
                window.CarnationOrders.openOrderDetail(row.dataset.alertOrder);
              }
            });
          });
        }
      }

      const elTotal = document.getElementById('storage-total-records');
      const elUsage = document.getElementById('storage-usage-text');
      if (elTotal) elTotal.textContent = String(stats.totalRecords);
      if (elUsage) elUsage.textContent = formatBytes(stats.dataBytes);

      await loadLastBackupInfo(stats.totalRecords);
      await loadWorkingCapital();
    } catch (err) {
      console.warn('[Carnation] Stats refresh warning:', err);
    }
  }

  async function loadLastBackupInfo(totalRecordsHint = null) {
    try {
      if (window.CarnationBackup && typeof window.CarnationBackup.renderStatusUI === 'function') {
        await window.CarnationBackup.renderStatusUI(totalRecordsHint);
        return;
      }
      const el = document.getElementById('last-backup-info');
      if (!el) return;
      const ts = await DB.getMeta('lastBackupAt', null);
      if (ts) {
        const dateStr = String(ts).slice(0, 10);
        el.textContent = `${I18N.t('lastBackupLabel')} ${dateStr}`;
        el.classList.add('has-backup');
      } else {
        el.textContent = I18N.t('noBackupYet');
        el.classList.remove('has-backup');
      }
    } catch (err) {
      console.warn('[Carnation] Last backup load warning:', err);
    }
  }

  async function loadWorkingCapital() {
    try {
      const wc = (await DB.getMeta('workingCapital', null)) || { openingCash: 0, note: '' };
      const openingCash = Number(wc.openingCash) || 0;
      const badge = document.getElementById('wc-current-badge');
      const amountInp = document.getElementById('wc-amount-input');
      const noteInp = document.getElementById('wc-note-input');
      if (badge) badge.textContent = formatMoney(openingCash);
      if (amountInp && document.activeElement !== amountInp) {
        amountInp.value = openingCash > 0 ? String(openingCash) : '';
      }
      if (noteInp && document.activeElement !== noteInp) {
        noteInp.value = wc.note || '';
      }
    } catch (err) {
      console.warn('[Carnation] Working capital load warning:', err);
    }
  }

  function refreshModules() {
    loadWorkingCapital();
    loadLastBackupInfo();
    if (window.CarnationMaster && typeof window.CarnationMaster.renderSettingsCard === 'function') {
      window.CarnationMaster.renderSettingsCard();
    }
    if (window.CarnationNotes && typeof window.CarnationNotes.renderSettingsCard === 'function') {
      window.CarnationNotes.renderSettingsCard();
    }
    if (window.CarnationKhata && typeof window.CarnationKhata.render === 'function') {
      window.CarnationKhata.render();
    }
    if (window.CarnationCompare && typeof window.CarnationCompare.render === 'function') {
      window.CarnationCompare.render();
    }
    if (window.CarnationPeople && typeof window.CarnationPeople.render === 'function') {
      window.CarnationPeople.render();
    }
    if (window.CarnationDesigns && typeof window.CarnationDesigns.render === 'function') {
      window.CarnationDesigns.render();
    }
    if (window.CarnationOrders && typeof window.CarnationOrders.render === 'function') {
      window.CarnationOrders.render();
    }
  }

  async function refreshAll() {
    await refreshDashboardAndStorage();
    refreshModules();
    if (window.CarnationBackup && typeof window.CarnationBackup.scheduleAutoBackup === 'function') {
      window.CarnationBackup.scheduleAutoBackup();
    }
  }

  async function handleExportJSON() {
    if (window.CarnationBackup && typeof window.CarnationBackup.saveLocalBackup === 'function') {
      return window.CarnationBackup.saveLocalBackup();
    }
    try {
      const payload = await DB.exportAllJSON();
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const filename = 'carnation-backup.json';

      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);

      await DB.setMeta('lastBackupAt', new Date().toISOString());
      await loadLastBackupInfo();

      showToast(I18N.t('toastExportSuccess'));
    } catch (err) {
      console.error('[Carnation Export Error]', err);
      showToast(I18N.t('toastExportError'), true);
    }
  }

  async function handleImportFile(file) {
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const { importedCount } = await DB.importAllJSON(parsed);

      const savedLang = await DB.getMeta('lang', state.lang);
      const savedTheme = await DB.getMeta('theme', state.theme);
      applyLang(savedLang);
      applyTheme(savedTheme);
      if (window.CarnationMaster && typeof window.CarnationMaster.init === 'function') {
        await window.CarnationMaster.init();
      }
      if (window.CarnationNotes && typeof window.CarnationNotes.init === 'function') {
        await window.CarnationNotes.init();
      }
      if (window.CarnationPeople && typeof window.CarnationPeople.initVendors === 'function') {
        await window.CarnationPeople.initVendors();
      }
      if (window.CarnationDesigns && typeof window.CarnationDesigns.syncLinkedOrders === 'function') {
        await window.CarnationDesigns.syncLinkedOrders();
      }
      if (window.CarnationKhata && typeof window.CarnationKhata.ensureOrderLedgerSynced === 'function') {
        await window.CarnationKhata.ensureOrderLedgerSynced();
      }
      await refreshAll();

      showToast(`${I18N.t('toastImportSuccess')} (${importedCount})`);
    } catch (err) {
      console.error('[Carnation Import Error]', err);
      showToast(I18N.t('toastImportError'), true);
    }
  }

  function bindEvents() {
    // Bottom navigation tabs
    document.querySelectorAll('.nav-btn').forEach((btn) => {
      btn.addEventListener('click', () => setTab(btn.dataset.tab));
    });

    // Quick jump buttons & stat cards
    document.querySelectorAll('[data-jump-tab]').forEach((btn) => {
      btn.addEventListener('click', () => setTab(btn.dataset.jumpTab));
    });

    // Quick New Order button on Dashboard
    const quickNewOrder = document.getElementById('quick-new-order-btn');
    if (quickNewOrder) {
      quickNewOrder.addEventListener('click', () => {
        if (window.CarnationOrders && typeof window.CarnationOrders.openOrderForm === 'function') {
          window.CarnationOrders.openOrderForm();
        }
      });
    }

    // Sub-tab groups (People / Khata & Designs)
    document.querySelectorAll('.subtabs').forEach((group) => {
      const groupName = group.dataset.subtabGroup;
      group.querySelectorAll('.subtab-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const target = btn.dataset.subtab;
          group.querySelectorAll('.subtab-btn').forEach((b) => {
            b.classList.toggle('active', b === btn);
          });
          document
            .querySelectorAll(`.subpanel[data-subpanel-group="${groupName}"]`)
            .forEach((panel) => {
              panel.classList.toggle('active', panel.dataset.subpanel === target);
            });
        });
      });
    });

    // Header Language toggle
    const headerLangBtn = document.getElementById('btn-lang-toggle');
    if (headerLangBtn) {
      headerLangBtn.addEventListener('click', async () => {
        const nextLang = state.lang === 'ur' ? 'en' : 'ur';
        applyLang(nextLang);
        await DB.setMeta('lang', nextLang);
      });
    }

    // Settings Language toggle
    document.querySelectorAll('[data-set-lang]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const nextLang = btn.dataset.setLang;
        applyLang(nextLang);
        await DB.setMeta('lang', nextLang);
      });
    });

    // Settings Theme toggle
    document.querySelectorAll('[data-set-theme]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const nextTheme = btn.dataset.setTheme;
        applyTheme(nextTheme);
        await DB.setMeta('theme', nextTheme);
      });
    });

    // Privacy toggles (header + settings)
    const togglePrivacy = async () => {
      const next = !state.privacy;
      applyPrivacy(next);
      await DB.setMeta('privacy', next);
      showToast(I18N.t(next ? 'toastPrivacyOn' : 'toastPrivacyOff'));
    };

    const headerPrivacyBtn = document.getElementById('btn-privacy-toggle');
    const settingsPrivacyBtn = document.getElementById('settings-privacy-btn');
    if (headerPrivacyBtn) headerPrivacyBtn.addEventListener('click', togglePrivacy);
    if (settingsPrivacyBtn) settingsPrivacyBtn.addEventListener('click', togglePrivacy);

    // Working Capital / Opening Cash Save
    const saveWcBtn = document.getElementById('btn-save-wc');
    if (saveWcBtn) {
      saveWcBtn.addEventListener('click', async () => {
        try {
          const amountInp = document.getElementById('wc-amount-input');
          const noteInp = document.getElementById('wc-note-input');
          const openingCash = Math.max(0, Number(amountInp?.value) || 0);
          const note = (noteInp?.value || '').trim();
          await DB.setMeta('workingCapital', { openingCash, note, updatedAt: new Date().toISOString() });
          await loadWorkingCapital();
          showToast(I18N.t('savedOk'));
        } catch (err) {
          console.error('[Working Capital Save Error]', err);
          showToast(err && err.message ? err.message : 'Save failed', true);
        }
      });
    }

    // JSON Backup & Restore
    const quickBackup = document.getElementById('quick-backup-btn');
    const exportBtn = document.getElementById('btn-export-json');
    const importBtn = document.getElementById('btn-import-json');
    const fileInput = document.getElementById('import-file-input');

    if (quickBackup) quickBackup.addEventListener('click', handleExportJSON);
    if (exportBtn) exportBtn.addEventListener('click', handleExportJSON);
    if (importBtn && fileInput) {
      importBtn.addEventListener('click', () => fileInput.click());
      fileInput.addEventListener('change', (e) => {
        const file = e.target.files && e.target.files[0];
        handleImportFile(file);
        e.target.value = '';
      });
    }

    // Modal & Nested Sub-Modal Close Controls
    const modalCloseBtn = document.getElementById('btn-modal-close');
    const modalBackdrop = document.getElementById('modal-backdrop');
    if (modalCloseBtn) modalCloseBtn.addEventListener('click', closeModal);
    if (modalBackdrop) modalBackdrop.addEventListener('click', closeModal);

    const subModalCloseBtn = document.getElementById('btn-sub-modal-close');
    const subModalBackdrop = document.getElementById('sub-modal-backdrop');
    if (subModalCloseBtn) subModalCloseBtn.addEventListener('click', closeSubModal);
    if (subModalBackdrop) subModalBackdrop.addEventListener('click', closeSubModal);

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (state.subModalOpen) closeSubModal();
        else if (state.modalOpen) closeModal();
        else if (state.drawerOpen) closeDrawer();
      }
    });

    // Hamburger Drawer controls
    const menuOpenBtn = document.getElementById('btn-menu-open');
    const menuCloseBtn = document.getElementById('btn-menu-close');
    const drawerBackdrop = document.getElementById('drawer-backdrop');
    if (menuOpenBtn) menuOpenBtn.addEventListener('click', openDrawer);
    if (menuCloseBtn) menuCloseBtn.addEventListener('click', closeDrawer);
    if (drawerBackdrop) drawerBackdrop.addEventListener('click', closeDrawer);

    document.querySelectorAll('[data-drawer-tab]').forEach((btn) => {
      btn.addEventListener('click', () => setTab(btn.dataset.drawerTab));
    });

    const drawerThemeBtn = document.getElementById('drawer-theme-btn');
    if (drawerThemeBtn) {
      drawerThemeBtn.addEventListener('click', async () => {
        const nextTheme = state.theme === 'dark' ? 'light' : 'dark';
        applyTheme(nextTheme);
        await DB.setMeta('theme', nextTheme);
        closeDrawer();
      });
    }

    const drawerLangBtn = document.getElementById('drawer-lang-btn');
    if (drawerLangBtn) {
      drawerLangBtn.addEventListener('click', async () => {
        const nextLang = state.lang === 'ur' ? 'en' : 'ur';
        applyLang(nextLang);
        await DB.setMeta('lang', nextLang);
        closeDrawer();
      });
    }

    const drawerPrivacyBtn = document.getElementById('drawer-privacy-btn');
    if (drawerPrivacyBtn) {
      drawerPrivacyBtn.addEventListener('click', async () => {
        await togglePrivacy();
        closeDrawer();
      });
    }

    const drawerBackupBtn = document.getElementById('drawer-backup-btn');
    if (drawerBackupBtn) {
      drawerBackupBtn.addEventListener('click', () => {
        closeDrawer();
        handleExportJSON();
      });
    }

    const drawerCompareBtn = document.getElementById('drawer-compare-btn');
    if (drawerCompareBtn) {
      drawerCompareBtn.addEventListener('click', () => {
        closeDrawer();
        setTab('khata');
        const khataGroup = document.querySelector('.subtabs[data-subtab-group="khata"]');
        if (khataGroup) {
          khataGroup.querySelectorAll('.subtab-btn').forEach((b) => {
            b.classList.toggle('active', b.dataset.subtab === 'compare');
          });
        }
        document.querySelectorAll('.subpanel[data-subpanel-group="khata"]').forEach((panel) => {
          panel.classList.toggle('active', panel.dataset.subpanel === 'compare');
        });
        if (window.CarnationCompare && typeof window.CarnationCompare.render === 'function') {
          window.CarnationCompare.render();
        }
      });
    }

    const openGuideHandler = () => {
      closeDrawer();
      if (window.CarnationGuide && typeof window.CarnationGuide.openGuide === 'function') {
        window.CarnationGuide.openGuide();
      }
    };
    const drawerGuideBtn = document.getElementById('drawer-guide-btn');
    const settingsGuideBtn = document.getElementById('btn-open-guide');
    if (drawerGuideBtn) drawerGuideBtn.addEventListener('click', openGuideHandler);
    if (settingsGuideBtn) settingsGuideBtn.addEventListener('click', openGuideHandler);

    // Floating Scroll-to-Top & Back buttons
    const scrollTopBtn = document.getElementById('btn-scroll-top');
    const navBackBtn = document.getElementById('btn-nav-back');
    if (scrollTopBtn) {
      scrollTopBtn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }
    if (navBackBtn) {
      navBackBtn.addEventListener('click', () => goBackTab());
    }

    window.addEventListener('scroll', updateFloatingButtons, { passive: true });

    // Android / Browser hardware Back gesture support
    window.addEventListener('popstate', () => {
      if (state.subModalOpen) {
        closeSubModal();
        return;
      }
      if (state.modalOpen) {
        closeModal();
        return;
      }
      if (state.drawerOpen) {
        closeDrawer();
        return;
      }
      if (state.tabHistory.length > 0) {
        const prev = state.tabHistory.pop();
        setTab(prev, { fromHistory: true, pushHistory: false });
      }
    });

    // Touch Swipe Gestures (RTL-aware, disabled while modal is open)
    let touchStartX = 0;
    let touchStartY = 0;
    let touchStartTime = 0;
    let touchIgnored = false;

    document.addEventListener('touchstart', (e) => {
      if (state.modalOpen || state.subModalOpen || !e.touches || e.touches.length !== 1) {
        touchIgnored = true;
        return;
      }
      const target = e.target;
      if (target && target.closest('input, textarea, select, .stage-filter-strip, .pipeline-strip')) {
        touchIgnored = true;
        return;
      }
      touchIgnored = false;
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
      touchStartTime = Date.now();
    }, { passive: true });

    document.addEventListener('touchend', (e) => {
      if (touchIgnored || state.modalOpen || state.subModalOpen || !e.changedTouches || e.changedTouches.length !== 1) return;
      const dx = e.changedTouches[0].clientX - touchStartX;
      const dy = e.changedTouches[0].clientY - touchStartY;
      const dt = Date.now() - touchStartTime;
      const isRtl = document.documentElement.dir === 'rtl';

      if (dt > 450 || Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy) * 1.6) return;

      if (state.drawerOpen) {
        if ((isRtl && dx > 60) || (!isRtl && dx < -60)) {
          closeDrawer();
        }
        return;
      }

      const nearStartEdge = isRtl
        ? touchStartX > window.innerWidth - 32
        : touchStartX < 32;
      if (nearStartEdge && ((isRtl && dx < -60) || (!isRtl && dx > 60))) {
        openDrawer();
        return;
      }

      if (Math.abs(dx) > 75) {
        const idx = TAB_ORDER.indexOf(state.tab);
        if (idx === -1) return;
        const goNext = isRtl ? dx > 0 : dx < 0;
        const nextIdx = goNext ? idx + 1 : idx - 1;
        if (nextIdx >= 0 && nextIdx < TAB_ORDER.length) {
          setTab(TAB_ORDER[nextIdx]);
        }
      }
    }, { passive: true });

    // PWA Install Prompt
    const installBtn = document.getElementById('btn-install');
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      state.deferredInstallPrompt = e;
      if (installBtn) installBtn.classList.remove('hidden');
    });

    if (installBtn) {
      installBtn.addEventListener('click', async () => {
        if (!state.deferredInstallPrompt) return;
        state.deferredInstallPrompt.prompt();
        const choice = await state.deferredInstallPrompt.userChoice;
        if (choice && choice.outcome === 'accepted') {
          showToast(I18N.t('toastInstalled'));
        }
        state.deferredInstallPrompt = null;
        installBtn.classList.add('hidden');
      });
    }

    window.addEventListener('appinstalled', () => {
      if (installBtn) installBtn.classList.add('hidden');
    });
  }

  function registerServiceWorker() {
    if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
      navigator.serviceWorker
        .register('./sw.js')
        .catch((err) => console.warn('[SW Register Warning]', err));
    }
  }

  function attachLiveMatchHint(inputEl, hintEl, opts = {}) {
    if (!inputEl || !hintEl) return;
    const {
      getItems = () => [],
      getLabel = (item) => (typeof item === 'string' ? item : item.name || ''),
      getMatchValue = (item) => (typeof item === 'string' ? item : item.name || ''),
      minChars = 2,
      mode = 'text',
      onPick = null
    } = opts;

    const update = () => {
      const raw = inputEl.value || '';
      const q = mode === 'phone' ? normalizePhone(raw) : normalizeText(raw);
      if (q.length < minChars) {
        hintEl.classList.add('hidden');
        hintEl.classList.remove('exact');
        hintEl.innerHTML = '';
        return;
      }

      const items = getItems() || [];
      let hasExact = false;
      const matches = [];

      for (const item of items) {
        const mvRaw = getMatchValue(item);
        const mv = mode === 'phone' ? normalizePhone(mvRaw) : normalizeText(mvRaw);
        if (!mv) continue;
        if (mv === q) {
          hasExact = true;
          matches.unshift({ item, label: getLabel(item), exact: true });
        } else if (mv.includes(q)) {
          matches.push({ item, label: getLabel(item), exact: false });
        }
        if (matches.length >= 6) break;
      }

      if (!matches.length) {
        hintEl.classList.add('hidden');
        hintEl.classList.remove('exact');
        hintEl.innerHTML = '';
        return;
      }

      hintEl.classList.remove('hidden');
      hintEl.classList.toggle('exact', hasExact);
      const labelText = I18N.t(hasExact ? 'hintAlreadyExists' : 'hintSimilarFound');

      const chipsHtml = matches
        .slice(0, 5)
        .map((m, i) => {
          const safe = escapeHtml(m.label);
          if (typeof onPick === 'function') {
            return `<button type="button" class="match-chip" data-match-idx="${i}">${safe}</button>`;
          }
          return `<span class="match-chip">${safe}</span>`;
        })
        .join('');

      hintEl.innerHTML = `<div class="live-match-label">${escapeHtml(labelText)}</div><div class="match-chip-row">${chipsHtml}</div>`;

      if (typeof onPick === 'function') {
        hintEl.querySelectorAll('[data-match-idx]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const idx = Number(btn.dataset.matchIdx);
            const picked = matches[idx];
            if (picked) onPick(picked.item);
          });
        });
      }
    };

    inputEl.addEventListener('input', update);
  }

  // Public shared API for feature modules
  window.CarnationApp = {
    showToast,
    escapeHtml,
    normalizeText,
    normalizePhone,
    attachLiveMatchHint,
    generateId,
    formatMoney,
    formatWaPhone,
    compressImage,
    openModal,
    closeModal,
    openSubModal,
    closeSubModal,
    setTab,
    refreshAll,
    refreshDashboardAndStorage
  };

  async function init() {
    try {
      await DB.init();
      const [savedLang, savedTheme, savedPrivacy] = await Promise.all([
        DB.getMeta('lang', 'ur'),
        DB.getMeta('theme', 'dark'),
        DB.getMeta('privacy', false)
      ]);
      applyLang(savedLang);
      applyTheme(savedTheme);
      applyPrivacy(savedPrivacy);
      if (window.CarnationMaster && typeof window.CarnationMaster.init === 'function') {
        await window.CarnationMaster.init();
      }
      if (window.CarnationNotes && typeof window.CarnationNotes.init === 'function') {
        await window.CarnationNotes.init();
      }
      if (window.CarnationBackup && typeof window.CarnationBackup.init === 'function') {
        await window.CarnationBackup.init();
      }
      if (window.CarnationPeople && typeof window.CarnationPeople.initVendors === 'function') {
        await window.CarnationPeople.initVendors();
      }
      if (window.CarnationDesigns && typeof window.CarnationDesigns.syncLinkedOrders === 'function') {
        await window.CarnationDesigns.syncLinkedOrders();
      }
      if (window.CarnationKhata && typeof window.CarnationKhata.ensureOrderLedgerSynced === 'function') {
        await window.CarnationKhata.ensureOrderLedgerSynced();
      }
      await refreshAll();
    } catch (err) {
      console.error('[Carnation Init Error]', err);
      applyLang('ur');
      applyTheme('dark');
      applyPrivacy(false);
      showToast(I18N.t('toastStorageError'), true);
    }

    try {
      history.replaceState({ tab: state.tab }, '');
    } catch (_) {}

    bindEvents();
    updateFloatingButtons();
    registerServiceWorker();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
