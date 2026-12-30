/**
 * Carnation By Hina — Single-File Folder Backup, Auto-Save & Weekly Google Drive (v1.6.3)
 * Keeps a single fixed filename (`carnation-backup.json`) instead of dated clutter.
 * Supports File System Access API in-place overwrite + silent debounced auto-save on desktop,
 * and 1-tap Share to Google Drive / Folder + weekly reminder banner on mobile.
 */
(function () {
  const DB = window.CarnationDB;
  const I18N = window.CarnationI18n;
  const App = window.CarnationApp;

  const BACKUP_FILENAME = 'carnation-backup.json';
  const DAY_MS = 86400000;
  let autoSaveTimer = null;
  let controlsBound = false;

  function tr(key) {
    return I18N && typeof I18N.t === 'function' ? I18N.t(key) : key;
  }

  function esc(str) {
    if (App && typeof App.escapeHtml === 'function') return App.escapeHtml(str);
    return String(str === undefined || str === null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function supportsFilePicker() {
    return typeof window !== 'undefined' && typeof window.showSaveFilePicker === 'function';
  }

  function supportsFileShare(fileObj) {
    try {
      return Boolean(
        typeof navigator !== 'undefined' &&
        typeof navigator.share === 'function' &&
        typeof navigator.canShare === 'function' &&
        fileObj &&
        navigator.canShare({ files: [fileObj] })
      );
    } catch (_) {
      return false;
    }
  }

  /**
   * Pure testable helper: computes backup freshness & weekly Drive reminder status.
   */
  function getBackupStatus(lastBackupAt, lastDriveBackupAt, nowMs = Date.now()) {
    const parseDays = (ts) => {
      if (!ts) return null;
      const ms = new Date(ts).getTime();
      if (Number.isNaN(ms)) return null;
      return Math.max(0, Math.floor((nowMs - ms) / DAY_MS));
    };

    const localDaysAgo = parseDays(lastBackupAt);
    const driveDaysAgo = parseDays(lastDriveBackupAt);

    return {
      localDate: lastBackupAt ? String(lastBackupAt).slice(0, 10) : '',
      driveDate: lastDriveBackupAt ? String(lastDriveBackupAt).slice(0, 10) : '',
      localDaysAgo,
      driveDaysAgo,
      needsLocal: localDaysAgo === null || localDaysAgo >= 7,
      needsWeeklyDrive: driveDaysAgo === null || driveDaysAgo >= 7
    };
  }

  async function buildBackupJson() {
    const payload = await DB.exportAllJSON();
    return JSON.stringify(payload, null, 2);
  }

  function triggerSingleFileDownload(jsonText, filename = BACKUP_FILENAME) {
    const blob = new Blob([jsonText], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  async function writeToHandle(handle, jsonText, allowPrompt = false) {
    if (!handle || typeof handle.createWritable !== 'function') return false;
    try {
      let perm = 'granted';
      if (typeof handle.queryPermission === 'function') {
        perm = await handle.queryPermission({ mode: 'readwrite' });
      }
      if (perm !== 'granted') {
        if (!allowPrompt || typeof handle.requestPermission !== 'function') return false;
        perm = await handle.requestPermission({ mode: 'readwrite' });
      }
      if (perm !== 'granted') return false;

      const writable = await handle.createWritable();
      await writable.write(jsonText);
      await writable.close();
      return true;
    } catch (err) {
      console.warn('[CarnationBackup] Linked file write skipped:', err);
      return false;
    }
  }

  async function writeToLinkedHandle(jsonText, allowPrompt = false) {
    const handle = await DB.getMeta('backupFileHandle', null);
    if (!handle) return false;
    return writeToHandle(handle, jsonText, allowPrompt);
  }

  async function linkBackupFile() {
    if (!supportsFilePicker()) return;
    try {
      const handle = await window.showSaveFilePicker({
        suggestedName: BACKUP_FILENAME,
        types: [
          {
            description: 'JSON Backup',
            accept: { 'application/json': ['.json'] }
          }
        ]
      });
      await DB.setMeta('backupFileHandle', handle);
      const jsonText = await buildBackupJson();
      const ok = await writeToHandle(handle, jsonText, true);
      if (ok) {
        await DB.setMeta('lastBackupAt', new Date().toISOString());
      }
      App.showToast(tr('backupFileLinked'));
      await renderStatusUI();
    } catch (err) {
      if (err && err.name === 'AbortError') return;
      console.error('[CarnationBackup] Link error:', err);
      App.showToast(tr('toastExportError'), true);
    }
  }

  async function unlinkBackupFile() {
    try {
      await DB.setMeta('backupFileHandle', null);
      App.showToast(tr('backupFileUnlinked'));
      await renderStatusUI();
    } catch (err) {
      console.error('[CarnationBackup] Unlink error:', err);
    }
  }

  async function saveLocalBackup() {
    try {
      const jsonText = await buildBackupJson();
      const wroteInPlace = await writeToLinkedHandle(jsonText, true);
      if (wroteInPlace) {
        await DB.setMeta('lastBackupAt', new Date().toISOString());
        await renderStatusUI();
        App.showToast(tr('toastBackupOverwritten'));
        return true;
      }
      triggerSingleFileDownload(jsonText, BACKUP_FILENAME);
      await DB.setMeta('lastBackupAt', new Date().toISOString());
      await renderStatusUI();
      App.showToast(tr('toastExportSuccess'));
      return true;
    } catch (err) {
      console.error('[CarnationBackup] Save error:', err);
      App.showToast(tr('toastExportError'), true);
      return false;
    }
  }

  function scheduleAutoBackup() {
    if (!supportsFilePicker()) return;
    if (autoSaveTimer) clearTimeout(autoSaveTimer);
    autoSaveTimer = setTimeout(async () => {
      try {
        const enabled = await DB.getMeta('autoSaveBackup', true);
        if (!enabled) return;
        const handle = await DB.getMeta('backupFileHandle', null);
        if (!handle) return;
        const jsonText = await buildBackupJson();
        const ok = await writeToHandle(handle, jsonText, false);
        if (ok) {
          await DB.setMeta('lastBackupAt', new Date().toISOString());
          await renderStatusUI();
        }
      } catch (err) {
        console.warn('[CarnationBackup] Auto-save warning:', err);
      }
    }, 1800);
  }

  async function shareToDriveOrFolder() {
    try {
      const jsonText = await buildBackupJson();
      const folderName = (await DB.getMeta('driveFolderName', 'Carnation Backups')) || 'Carnation Backups';
      const driveUrl = (await DB.getMeta('driveFolderUrl', '')) || 'https://drive.google.com/drive/my-drive';
      const fileObj = typeof File === 'function'
        ? new File([jsonText], BACKUP_FILENAME, { type: 'application/json' })
        : null;

      if (supportsFileShare(fileObj)) {
        try {
          await navigator.share({
            files: [fileObj],
            title: 'Carnation Backup',
            text: `${folderName} — ${BACKUP_FILENAME}`
          });
          const nowIso = new Date().toISOString();
          await DB.setMeta('lastDriveBackupAt', nowIso);
          await DB.setMeta('lastBackupAt', nowIso);
          await renderStatusUI();
          App.showToast(tr('toastDriveBackupDone'));
          return true;
        } catch (shareErr) {
          if (shareErr && shareErr.name === 'AbortError') return false;
          console.warn('[CarnationBackup] Share fallback:', shareErr);
        }
      }

      // Desktop / fallback: save single file & open saved Google Drive folder
      const wroteInPlace = await writeToLinkedHandle(jsonText, true);
      if (!wroteInPlace) {
        triggerSingleFileDownload(jsonText, BACKUP_FILENAME);
      }
      const nowIso = new Date().toISOString();
      await DB.setMeta('lastBackupAt', nowIso);
      await DB.setMeta('lastDriveBackupAt', nowIso);
      await renderStatusUI();
      try {
        window.open(driveUrl, '_blank', 'noopener');
      } catch (_) {}
      App.showToast(tr('toastDriveBackupOpen'));
      return true;
    } catch (err) {
      console.error('[CarnationBackup] Drive backup error:', err);
      App.showToast(tr('toastExportError'), true);
      return false;
    }
  }

  async function renderStatusUI(totalRecordsHint = null) {
    try {
      const [lastBackupAt, lastDriveBackupAt, handle, autoSave, folderName, folderUrl, stats] = await Promise.all([
        DB.getMeta('lastBackupAt', null),
        DB.getMeta('lastDriveBackupAt', null),
        DB.getMeta('backupFileHandle', null),
        DB.getMeta('autoSaveBackup', true),
        DB.getMeta('driveFolderName', 'Carnation Backups'),
        DB.getMeta('driveFolderUrl', ''),
        totalRecordsHint === null ? DB.getStats() : Promise.resolve({ totalRecords: totalRecordsHint })
      ]);

      const totalRecords = Number(stats && stats.totalRecords) || 0;
      const status = getBackupStatus(lastBackupAt, lastDriveBackupAt);
      const hasPicker = supportsFilePicker();

      // Local backup line
      const elLocal = document.getElementById('last-backup-info');
      if (elLocal) {
        const linkedSuffix = handle && handle.name ? ` • ${tr('linkedFileLabel')} ${handle.name}` : '';
        if (status.localDate) {
          elLocal.textContent = `${tr('lastBackupLabel')} ${status.localDate}${linkedSuffix}`;
          elLocal.classList.add('has-backup');
        } else {
          elLocal.textContent = `${tr('noBackupYet')}${linkedSuffix}`;
          elLocal.classList.remove('has-backup');
        }
      }

      // Google Drive backup line
      const elDrive = document.getElementById('last-drive-backup-info');
      if (elDrive) {
        if (status.driveDate) {
          elDrive.textContent = `${tr('lastDriveBackupLabel')} ${status.driveDate}${status.needsWeeklyDrive ? ` (${status.driveDaysAgo}d)` : ''}`;
          elDrive.classList.toggle('has-backup', !status.needsWeeklyDrive);
        } else {
          elDrive.textContent = tr('noDriveBackupYet');
          elDrive.classList.remove('has-backup');
        }
      }

      // Desktop File System Access controls vs Mobile hint
      const linkRow = document.getElementById('backup-link-row');
      const mobileNote = document.getElementById('backup-mobile-note');
      const unlinkBtn = document.getElementById('btn-unlink-backup-file');
      const autoChk = document.getElementById('chk-autosave-backup');

      if (linkRow) linkRow.classList.toggle('hidden', !hasPicker);
      if (mobileNote) mobileNote.classList.toggle('hidden', hasPicker);
      if (unlinkBtn) unlinkBtn.classList.toggle('hidden', !handle);
      if (autoChk) autoChk.checked = Boolean(autoSave);

      // Drive folder preference inputs
      const fNameInp = document.getElementById('backup-drive-folder-name');
      const fUrlInp = document.getElementById('backup-drive-url');
      if (fNameInp && document.activeElement !== fNameInp) {
        fNameInp.value = folderName || 'Carnation Backups';
      }
      if (fUrlInp && document.activeElement !== fUrlInp) {
        fUrlInp.value = folderUrl || '';
      }

      // Dashboard weekly Drive backup reminder banner
      const banner = document.getElementById('dashboard-backup-banner');
      if (banner) {
        if (totalRecords > 0 && status.needsWeeklyDrive) {
          banner.classList.remove('hidden');
          const dueText = status.driveDate
            ? `${tr('dashWeeklyBackupDue')} (${status.driveDaysAgo}d)`
            : tr('dashWeeklyBackupDue');
          banner.innerHTML = `
            <div class="cashbox-mini-left">
              <strong style="font-size:12.5px; color:var(--gold);">${esc(dueText)}</strong>
              <span class="cashbox-label">${esc(folderName || 'Carnation Backups')} • ${esc(BACKUP_FILENAME)}</span>
            </div>
            <button type="button" class="btn btn-gold btn-sm" id="dash-btn-drive-backup">${esc(tr('dashBackupNowBtn'))}</button>`;
          banner.querySelector('#dash-btn-drive-backup')?.addEventListener('click', (e) => {
            e.stopPropagation();
            shareToDriveOrFolder();
          });
        } else {
          banner.classList.add('hidden');
          banner.innerHTML = '';
        }
      }
    } catch (err) {
      console.warn('[CarnationBackup] renderStatusUI warning:', err);
    }
  }

  function bindControls() {
    if (controlsBound) return;
    controlsBound = true;

    document.getElementById('btn-link-backup-file')?.addEventListener('click', linkBackupFile);
    document.getElementById('btn-unlink-backup-file')?.addEventListener('click', unlinkBackupFile);
    document.getElementById('btn-drive-backup')?.addEventListener('click', shareToDriveOrFolder);

    document.getElementById('chk-autosave-backup')?.addEventListener('change', async (e) => {
      await DB.setMeta('autoSaveBackup', Boolean(e.target.checked));
    });

    document.getElementById('btn-save-drive-prefs')?.addEventListener('click', async () => {
      const fName = (document.getElementById('backup-drive-folder-name')?.value || '').trim() || 'Carnation Backups';
      const fUrl = (document.getElementById('backup-drive-url')?.value || '').trim();
      await DB.setMeta('driveFolderName', fName);
      await DB.setMeta('driveFolderUrl', fUrl);
      App.showToast(tr('savedOk'));
      await renderStatusUI();
    });

    document.getElementById('btn-open-drive-folder')?.addEventListener('click', async () => {
      const driveUrl = (await DB.getMeta('driveFolderUrl', '')) || 'https://drive.google.com/drive/my-drive';
      try {
        window.open(driveUrl, '_blank', 'noopener');
      } catch (_) {}
    });
  }

  async function init() {
    bindControls();
    await renderStatusUI();
  }

  window.CarnationBackup = {
    BACKUP_FILENAME,
    supportsFilePicker,
    getBackupStatus,
    linkBackupFile,
    unlinkBackupFile,
    writeToLinkedHandle,
    saveLocalBackup,
    scheduleAutoBackup,
    shareToDriveOrFolder,
    renderStatusUI,
    init
  };
})();
