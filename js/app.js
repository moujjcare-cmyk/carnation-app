/**
 * Carnation By Hina — Main App Controller (Phase 1 Foundation)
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

  function formatBytes(bytes) {
    if (!bytes || bytes <= 0) return '0 KB';
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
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

  function updateFloatingButtons() {
    const topBtn = document.getElementById('btn-scroll-top');
    const backBtn = document.getElementById('btn-nav-back');
    if (topBtn) {
      topBtn.classList.toggle('visible', window.scrollY > 180);
    }
    if (backBtn) {
      backBtn.classList.toggle('visible', state.tabHistory.length > 0);
    }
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
  }

  async function refreshDashboardAndStorage() {
    try {
      const [orders, stats] = await Promise.all([
        DB.getAll('orders'),
        DB.getStats()
      ]);

      const withKarigar = orders.filter((o) => o && o.status === 'karigar').length;
      const withTailor = orders.filter((o) => o && o.status === 'tailor').length;
      const pendingBalance = orders.reduce((sum, o) => {
        if (!o) return sum;
        const total = Number(o.totalAmount) || 0;
        const paid = Number(o.advanceAmount) || 0;
        return sum + Math.max(0, total - paid);
      }, 0);

      const elOrders = document.getElementById('stat-orders');
      const elKarigar = document.getElementById('stat-karigar');
      const elTailor = document.getElementById('stat-tailor');
      const elBalance = document.getElementById('stat-balance');

      if (elOrders) elOrders.textContent = String(orders.length);
      if (elKarigar) elKarigar.textContent = String(withKarigar);
      if (elTailor) elTailor.textContent = String(withTailor);
      if (elBalance) elBalance.textContent = `Rs ${pendingBalance.toLocaleString('en-PK')}`;

      const elTotal = document.getElementById('storage-total-records');
      const elUsage = document.getElementById('storage-usage-text');
      if (elTotal) elTotal.textContent = String(stats.totalRecords);
      if (elUsage) {
        elUsage.textContent = formatBytes(stats.dataBytes);
      }
    } catch (err) {
      console.warn('[Carnation] Stats refresh warning:', err);
    }
  }

  async function handleExportJSON() {
    try {
      const payload = await DB.exportAllJSON();
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const dateStr = new Date().toISOString().slice(0, 10);
      const filename = `carnation-backup-${dateStr}.json`;

      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);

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
      await refreshDashboardAndStorage();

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

    // Quick jump buttons
    document.querySelectorAll('[data-jump-tab]').forEach((btn) => {
      btn.addEventListener('click', () => setTab(btn.dataset.jumpTab));
    });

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
      if (state.drawerOpen) {
        closeDrawer();
        return;
      }
      if (state.tabHistory.length > 0) {
        const prev = state.tabHistory.pop();
        setTab(prev, { fromHistory: true, pushHistory: false });
      }
    });

    // Touch Swipe Gestures (RTL-aware)
    let touchStartX = 0;
    let touchStartY = 0;
    let touchStartTime = 0;
    let touchIgnored = false;

    document.addEventListener('touchstart', (e) => {
      if (!e.touches || e.touches.length !== 1) {
        touchIgnored = true;
        return;
      }
      const target = e.target;
      if (target && target.closest('input, textarea, select, .pipeline-strip')) {
        touchIgnored = true;
        return;
      }
      touchIgnored = false;
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
      touchStartTime = Date.now();
    }, { passive: true });

    document.addEventListener('touchend', (e) => {
      if (touchIgnored || !e.changedTouches || e.changedTouches.length !== 1) return;
      const dx = e.changedTouches[0].clientX - touchStartX;
      const dy = e.changedTouches[0].clientY - touchStartY;
      const dt = Date.now() - touchStartTime;
      const isRtl = document.documentElement.dir === 'rtl';

      if (dt > 450 || Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy) * 1.6) return;

      // Close drawer with swipe toward start edge
      if (state.drawerOpen) {
        if ((isRtl && dx > 60) || (!isRtl && dx < -60)) {
          closeDrawer();
        }
        return;
      }

      // Edge swipe inward opens drawer
      const nearStartEdge = isRtl
        ? touchStartX > window.innerWidth - 32
        : touchStartX < 32;
      if (nearStartEdge && ((isRtl && dx < -60) || (!isRtl && dx > 60))) {
        openDrawer();
        return;
      }

      // Horizontal tab switching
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
      await refreshDashboardAndStorage();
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
