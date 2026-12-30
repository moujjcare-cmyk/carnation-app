/**
 * Carnation By Hina — Multi-Photo Manager, Direct Camera & Adaptive Compressor
 * Supports multiple photos per record, direct mobile camera capture, adaptive JPEG compression,
 * fullscreen lightbox zoom, and 100% backward compatibility with legacy single `photo` strings.
 */
(function () {
  'use strict';

  const t = (key, fallback = '') => {
    const i18n = window.CarnationI18n;
    if (i18n && typeof i18n.t === 'function') {
      const val = i18n.t(key);
      if (val && val !== key) return val;
    }
    return fallback || key;
  };

  const esc = (str) => {
    const app = window.CarnationApp;
    if (app && typeof app.escapeHtml === 'function') return app.escapeHtml(str);
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  };

  const toast = (msg, isError = false) => {
    const app = window.CarnationApp;
    if (app && typeof app.showToast === 'function') app.showToast(msg, isError);
  };

  const ICONS = {
    camera: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"></path><circle cx="12" cy="13" r="3"></circle></svg>`,
    gallery: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="3"></rect><circle cx="9" cy="9" r="2"></circle><path d="m21 15-4.5-4.5L5 21"></path></svg>`,
    placeholder: `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="3"></rect><circle cx="9" cy="9" r="2"></circle><path d="m21 15-4.5-4.5L5 21"></path></svg>`,
    close: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"></path></svg>`
  };

  /* ---------- Backward-compatible data helpers ---------- */

  function cleanUnique(arr) {
    if (!Array.isArray(arr)) return [];
    const seen = new Set();
    const out = [];
    for (let i = 0; i < arr.length; i += 1) {
      const val = typeof arr[i] === 'string' ? arr[i].trim() : '';
      if (!val || seen.has(val)) continue;
      seen.add(val);
      out.push(val);
    }
    return out;
  }

  function getList(record) {
    if (!record || typeof record !== 'object') return [];
    const combined = [];
    if (Array.isArray(record.photos)) {
      for (let i = 0; i < record.photos.length; i += 1) {
        combined.push(record.photos[i]);
      }
    }
    if (typeof record.photo === 'string' && record.photo.trim()) {
      combined.push(record.photo);
    }
    return cleanUnique(combined);
  }

  function getCover(record) {
    return getList(record)[0] || '';
  }

  function toFields(arr) {
    const cleaned = cleanUnique(Array.isArray(arr) ? arr : []);
    return {
      photos: cleaned,
      photo: cleaned[0] || ''
    };
  }

  function estimateDataUrlBytes(dataUrl) {
    if (typeof dataUrl !== 'string' || !dataUrl) return 0;
    const commaIdx = dataUrl.indexOf(',');
    if (commaIdx === -1) return 0;
    const b64 = dataUrl.slice(commaIdx + 1).replace(/\s+/g, '');
    if (!b64) return 0;
    let padding = 0;
    if (b64.endsWith('==')) padding = 2;
    else if (b64.endsWith('=')) padding = 1;
    return Math.max(0, Math.floor((b64.length * 3) / 4) - padding);
  }

  function formatBytes(bytes) {
    const n = Number(bytes) || 0;
    if (n < 1024) return `${Math.round(n)} B`;
    const kb = n / 1024;
    if (kb < 1024) return `${Math.round(kb)} KB`;
    return `${(kb / 1024).toFixed(1)} MB`;
  }

  /* ---------- Adaptive Smart Camera / Gallery Compressor ---------- */

  function loadImageFromFile(file) {
    return new Promise((resolve, reject) => {
      const canObjUrl = typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function';
      if (canObjUrl) {
        const objUrl = URL.createObjectURL(file);
        const img = new Image();
        const cleanup = () => {
          try { URL.revokeObjectURL(objUrl); } catch (_) {}
        };
        img.onload = () => {
          cleanup();
          resolve(img);
        };
        img.onerror = () => {
          cleanup();
          // Fallback to FileReader in case blob URL loading failed on older WebViews
          const reader = new FileReader();
          reader.onerror = () => reject(new Error('READ_ERROR'));
          reader.onload = () => {
            const img2 = new Image();
            img2.onerror = () => reject(new Error('IMAGE_LOAD_ERROR'));
            img2.onload = () => resolve(img2);
            img2.src = reader.result;
          };
          reader.readAsDataURL(file);
        };
        img.src = objUrl;
        return;
      }

      const reader = new FileReader();
      reader.onerror = () => reject(new Error('READ_ERROR'));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error('IMAGE_LOAD_ERROR'));
        img.onload = () => resolve(img);
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function renderToJpeg(img, width, height, quality) {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(img, 0, 0, width, height);
    return canvas.toDataURL('image/jpeg', quality);
  }

  async function compressFile(file, opts = {}) {
    const maxDim = Number(opts.maxDim) || 800;
    const initialQuality = Number(opts.quality) || 0.72;
    const maxBytes = (Number(opts.maxKB) || 120) * 1024;

    if (!file) throw new Error('INVALID_IMAGE');
    // Android camera intents sometimes omit MIME type (file.type === '')
    if (file.type && !file.type.startsWith('image/')) {
      throw new Error('INVALID_IMAGE');
    }

    const img = await loadImageFromFile(file);
    let width = img.naturalWidth || img.width || 1;
    let height = img.naturalHeight || img.height || 1;

    if (width > maxDim || height > maxDim) {
      if (width >= height) {
        height = Math.max(1, Math.round((height * maxDim) / width));
        width = maxDim;
      } else {
        width = Math.max(1, Math.round((width * maxDim) / height));
        height = maxDim;
      }
    }

    let dataUrl = renderToJpeg(img, width, height, initialQuality);
    let compressedBytes = estimateDataUrlBytes(dataUrl);

    const steps = [0.60, 0.50, 0.42];
    for (let i = 0; i < steps.length && compressedBytes > maxBytes; i += 1) {
      const q = steps[i];
      if (q >= initialQuality) continue;
      dataUrl = renderToJpeg(img, width, height, q);
      compressedBytes = estimateDataUrlBytes(dataUrl);
    }

    if (compressedBytes > maxBytes && Math.max(width, height) > 560) {
      width = Math.max(1, Math.round(width * 0.78));
      height = Math.max(1, Math.round(height * 0.78));
      dataUrl = renderToJpeg(img, width, height, 0.50);
      compressedBytes = estimateDataUrlBytes(dataUrl);
    }

    return {
      dataUrl,
      width,
      height,
      originalBytes: Number(file.size) || 0,
      compressedBytes
    };
  }

  async function compressFiles(fileList, opts = {}) {
    const files = Array.from(fileList || []);
    const limit = typeof opts.remainingSlots === 'number' ? Math.max(0, opts.remainingSlots) : files.length;
    const toProcess = files.slice(0, limit);
    const items = [];
    let failedCount = 0;
    let totalOriginalBytes = 0;
    let totalCompressedBytes = 0;

    // Sequential loop prevents mobile RAM spikes on multi-shot selections
    for (let i = 0; i < toProcess.length; i += 1) {
      try {
        const res = await compressFile(toProcess[i], opts);
        items.push(res);
        totalOriginalBytes += res.originalBytes;
        totalCompressedBytes += res.compressedBytes;
      } catch (err) {
        failedCount += 1;
        console.warn('[CarnationPhotos] Skipped invalid/corrupt image:', err);
      }
    }

    return { items, failedCount, totalOriginalBytes, totalCompressedBytes };
  }

  /* ---------- Fullscreen Multi-Photo Lightbox ---------- */

  let lbEl = null;
  let lbPhotos = [];
  let lbIndex = 0;
  let lbTouchStartX = 0;

  function ensureLightbox() {
    if (lbEl) return lbEl;
    const el = document.createElement('div');
    el.id = 'photo-lightbox';
    el.className = 'photo-lightbox';
    el.setAttribute('aria-hidden', 'true');
    el.innerHTML = `
      <div class="photo-lightbox-backdrop" data-lb-close></div>
      <div class="photo-lightbox-stage">
        <button type="button" class="photo-lightbox-close" data-lb-close aria-label="Close">${ICONS.close}</button>
        <img id="photo-lightbox-img" class="photo-lightbox-img" alt="">
        <div id="photo-lightbox-nav" class="photo-lightbox-nav">
          <button type="button" class="photo-lightbox-nav-btn" data-lb-prev aria-label="Previous">‹</button>
          <span id="photo-lightbox-counter" class="photo-lightbox-counter">1 / 1</span>
          <button type="button" class="photo-lightbox-nav-btn" data-lb-next aria-label="Next">›</button>
        </div>
      </div>`;
    document.body.appendChild(el);

    const step = (delta) => {
      if (lbPhotos.length <= 1) return;
      lbIndex = (lbIndex + delta + lbPhotos.length) % lbPhotos.length;
      updateLightboxView();
    };

    el.querySelectorAll('[data-lb-close]').forEach((btn) => {
      btn.addEventListener('click', closeLightbox);
    });
    el.querySelector('[data-lb-prev]').addEventListener('click', () => step(-1));
    el.querySelector('[data-lb-next]').addEventListener('click', () => step(1));

    const stage = el.querySelector('.photo-lightbox-stage');
    stage.addEventListener('touchstart', (e) => {
      if (e.touches && e.touches.length === 1) lbTouchStartX = e.touches[0].clientX;
    }, { passive: true });
    stage.addEventListener('touchend', (e) => {
      if (!e.changedTouches || !e.changedTouches.length || lbPhotos.length <= 1) return;
      const dx = e.changedTouches[0].clientX - lbTouchStartX;
      if (Math.abs(dx) > 45) {
        step(dx < 0 ? 1 : -1);
      }
    }, { passive: true });

    document.addEventListener('keydown', (e) => {
      if (!lbEl || !lbEl.classList.contains('open')) return;
      if (e.key === 'Escape') closeLightbox();
      else if (e.key === 'ArrowLeft') step(-1);
      else if (e.key === 'ArrowRight') step(1);
    });

    lbEl = el;
    return el;
  }

  function updateLightboxView() {
    if (!lbEl || !lbPhotos.length) return;
    const img = lbEl.querySelector('#photo-lightbox-img');
    const nav = lbEl.querySelector('#photo-lightbox-nav');
    const counter = lbEl.querySelector('#photo-lightbox-counter');
    img.src = lbPhotos[lbIndex];
    counter.textContent = `${lbIndex + 1} / ${lbPhotos.length}`;
    nav.classList.toggle('hidden', lbPhotos.length <= 1);
  }

  function openLightbox(photos, startIndex = 0) {
    const cleaned = cleanUnique(Array.isArray(photos) ? photos : (photos ? [photos] : []));
    if (!cleaned.length) return;
    lbPhotos = cleaned;
    lbIndex = Math.max(0, Math.min(cleaned.length - 1, Number(startIndex) || 0));
    const el = ensureLightbox();
    updateLightboxView();
    el.classList.add('open');
    el.setAttribute('aria-hidden', 'false');
  }

  function closeLightbox() {
    if (!lbEl) return;
    lbEl.classList.remove('open');
    lbEl.setAttribute('aria-hidden', 'true');
  }

  /* ---------- Reusable Multi-Photo Picker ---------- */

  function renderPickerHtml(opts = {}) {
    const idPrefix = opts.idPrefix || 'mp';
    const labelKey = opts.labelKey || 'orderPhotoLabel';
    const max = Number(opts.max) || 8;
    const photos = cleanUnique(opts.photos || []).slice(0, max);
    const variant = opts.variant === 'inline' ? 'inline' : 'box';

    if (variant === 'inline') {
      return `
        <div id="${esc(idPrefix)}-strip" class="diary-attach-strip ${photos.length ? '' : 'hidden'}"></div>
        <input type="file" id="${esc(idPrefix)}-camera-input" accept="image/*" capture="environment" class="hidden">
        <input type="file" id="${esc(idPrefix)}-gallery-input" accept="image/*" multiple class="hidden">
      `;
    }

    return `
      <div class="photo-upload-box multi-photo-box" id="${esc(idPrefix)}-box">
        <div class="photo-box-head">
          <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
            <label class="form-label" style="margin:0;">${esc(t(labelKey, 'Reference Photos'))}</label>
            <span id="${esc(idPrefix)}-count" class="photo-count-pill">${photos.length} / ${max}</span>
          </div>
          <button type="button" id="${esc(idPrefix)}-clear-all" class="btn btn-danger btn-sm ${photos.length >= 2 ? '' : 'hidden'}">${esc(t('clearAllPhotos', 'Clear All'))}</button>
        </div>

        <div id="${esc(idPrefix)}-grid" class="photo-thumbs-grid"></div>

        <div class="photo-actions-row">
          <button type="button" id="${esc(idPrefix)}-camera-btn" class="btn btn-outline btn-sm photo-action-btn">
            ${ICONS.camera}
            <span>${esc(t('takePhotoCamera', 'Camera'))}</span>
          </button>
          <button type="button" id="${esc(idPrefix)}-gallery-btn" class="btn btn-outline btn-sm photo-action-btn">
            ${ICONS.gallery}
            <span>${esc(t('chooseFromGallery', 'Gallery (Multi)'))}</span>
          </button>
          <input type="file" id="${esc(idPrefix)}-camera-input" accept="image/*" capture="environment" class="hidden">
          <input type="file" id="${esc(idPrefix)}-gallery-input" accept="image/*" multiple class="hidden">
        </div>

        <div id="${esc(idPrefix)}-meta" class="photo-meta-hint"></div>
      </div>`;
  }

  function mountPicker(container, opts = {}) {
    const idPrefix = opts.idPrefix || 'mp';
    const max = Number(opts.max) || 8;
    const variant = opts.variant === 'inline' ? 'inline' : 'box';
    const onChange = typeof opts.onChange === 'function' ? opts.onChange : null;

    let photos = cleanUnique(opts.initialPhotos || []).slice(0, max);
    let busy = false;

    const gridEl = container.querySelector(variant === 'inline' ? `#${idPrefix}-strip` : `#${idPrefix}-grid`);
    const countEl = container.querySelector(`#${idPrefix}-count`);
    const clearAllBtn = container.querySelector(`#${idPrefix}-clear-all`);
    const metaEl = container.querySelector(`#${idPrefix}-meta`);
    const camBtn = container.querySelector(`#${idPrefix}-camera-btn`);
    const galBtn = container.querySelector(`#${idPrefix}-gallery-btn`);
    const camInput = container.querySelector(`#${idPrefix}-camera-input`);
    const galInput = container.querySelector(`#${idPrefix}-gallery-input`);

    const camBtnOrigHtml = camBtn ? camBtn.innerHTML : '';
    const galBtnOrigHtml = galBtn ? galBtn.innerHTML : '';

    const setBusy = (state) => {
      busy = state;
      if (camBtn) {
        camBtn.disabled = state;
        camBtn.innerHTML = state ? `<span>${esc(t('photoCompressing', 'Compressing...'))}</span>` : camBtnOrigHtml;
      }
      if (galBtn) {
        galBtn.disabled = state;
        galBtn.innerHTML = state ? `<span>${esc(t('photoCompressing', 'Compressing...'))}</span>` : galBtnOrigHtml;
      }
    };

    const emitChange = () => {
      if (onChange) onChange([...photos]);
    };

    const renderGrid = () => {
      if (countEl) countEl.textContent = `${photos.length} / ${max}`;
      if (clearAllBtn) clearAllBtn.classList.toggle('hidden', photos.length < 2);

      if (metaEl) {
        if (photos.length === 0) {
          metaEl.textContent = t('photoEmptyHint', 'Auto-compressed for fast offline saving');
        } else {
          const totalBytes = photos.reduce((sum, src) => sum + estimateDataUrlBytes(src), 0);
          metaEl.textContent = `${t('photoTotalSizeHint', 'Total size')}: ${formatBytes(totalBytes)}`;
        }
      }

      if (!gridEl) return;

      if (variant === 'inline') {
        gridEl.classList.toggle('hidden', photos.length === 0);
      }

      if (photos.length === 0) {
        gridEl.innerHTML =
          variant === 'box'
            ? `<div class="photo-empty-slot">${ICONS.placeholder}</div>`
            : '';
        return;
      }

      gridEl.innerHTML = photos
        .map(
          (src, idx) => `
          <div class="photo-thumb-item">
            <img src="${src}" alt="Photo ${idx + 1}" data-mp-zoom="${idx}">
            <button type="button" class="photo-thumb-remove" data-mp-remove="${idx}" aria-label="Remove">×</button>
            ${
              variant === 'box'
                ? idx === 0
                  ? `<span class="photo-cover-badge">${esc(t('photoCoverBadge', 'Cover'))}</span>`
                  : `<button type="button" class="photo-thumb-cover" data-mp-cover="${idx}" title="${esc(t('setAsCoverTitle', 'Set as cover'))}">★</button>`
                : ''
            }
          </div>`
        )
        .join('');

      gridEl.querySelectorAll('[data-mp-zoom]').forEach((img) => {
        img.addEventListener('click', () => {
          openLightbox(photos, Number(img.dataset.mpZoom) || 0);
        });
      });

      gridEl.querySelectorAll('[data-mp-remove]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const idx = Number(btn.dataset.mpRemove);
          if (idx >= 0 && idx < photos.length) {
            photos.splice(idx, 1);
            renderGrid();
            emitChange();
          }
        });
      });

      gridEl.querySelectorAll('[data-mp-cover]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const idx = Number(btn.dataset.mpCover);
          if (idx > 0 && idx < photos.length) {
            const [picked] = photos.splice(idx, 1);
            photos.unshift(picked);
            renderGrid();
            emitChange();
          }
        });
      });
    };

    const handleFiles = async (e) => {
      const files = e.target.files;
      if (!files || !files.length) return;
      if (busy) {
        e.target.value = '';
        return;
      }

      const remaining = max - photos.length;
      if (remaining <= 0) {
        toast(t('photoLimitReached', `Maximum ${max} photos allowed`).replace('{max}', String(max)), true);
        e.target.value = '';
        return;
      }

      const requestedCount = files.length;
      setBusy(true);
      try {
        const res = await compressFiles(files, { remainingSlots: remaining });
        const existingSet = new Set(photos);
        let added = 0;
        res.items.forEach((item) => {
          if (item.dataUrl && !existingSet.has(item.dataUrl) && photos.length < max) {
            existingSet.add(item.dataUrl);
            photos.push(item.dataUrl);
            added += 1;
          }
        });
        renderGrid();
        if (added > 0) {
          emitChange();
          const beforeStr = formatBytes(res.totalOriginalBytes);
          const afterStr = formatBytes(res.totalCompressedBytes);
          const msg =
            res.totalOriginalBytes > 0
              ? t('photosAddedToast', `{count} photo(s) added ({before} → {after})`)
                  .replace('{count}', String(added))
                  .replace('{before}', beforeStr)
                  .replace('{after}', afterStr)
              : `+${added}`;
          toast(msg);
        }
        if (requestedCount > remaining) {
          toast(t('photoLimitReached', `Maximum ${max} photos allowed`).replace('{max}', String(max)), true);
        } else if (res.failedCount > 0 && added === 0) {
          toast(t('toastImageError', 'Could not process image'), true);
        }
      } catch (err) {
        console.error('[CarnationPhotos] handleFiles error:', err);
        toast(t('toastImageError', 'Could not process image'), true);
      } finally {
        setBusy(false);
        e.target.value = '';
      }
    };

    camBtn?.addEventListener('click', () => {
      if (photos.length >= max) {
        toast(t('photoLimitReached', `Maximum ${max} photos allowed`).replace('{max}', String(max)), true);
        return;
      }
      camInput?.click();
    });
    galBtn?.addEventListener('click', () => {
      if (photos.length >= max) {
        toast(t('photoLimitReached', `Maximum ${max} photos allowed`).replace('{max}', String(max)), true);
        return;
      }
      galInput?.click();
    });
    camInput?.addEventListener('change', handleFiles);
    galInput?.addEventListener('change', handleFiles);
    clearAllBtn?.addEventListener('click', () => {
      photos = [];
      renderGrid();
      emitChange();
    });

    renderGrid();

    return {
      getPhotos: () => [...photos],
      setPhotos: (arr) => {
        photos = cleanUnique(arr || []).slice(0, max);
        renderGrid();
      },
      clear: () => {
        photos = [];
        renderGrid();
      }
    };
  }

  /* ---------- Reusable Detail Gallery ---------- */

  function renderGalleryHtml(photos, idPrefix = 'dg') {
    const cleaned = cleanUnique(photos || []);
    if (!cleaned.length) return '';

    if (cleaned.length === 1) {
      return `
        <div class="detail-gallery" id="${esc(idPrefix)}-gallery">
          <img src="${cleaned[0]}" alt="Photo" class="detail-photo detail-gallery-hero" data-gallery-idx="0">
        </div>`;
    }

    return `
      <div class="detail-gallery" id="${esc(idPrefix)}-gallery">
        <div class="detail-gallery-hero-wrap" data-gallery-idx="0">
          <img src="${cleaned[0]}" alt="Photo 1" class="detail-photo detail-gallery-hero">
          <span class="detail-gallery-badge">1 / ${cleaned.length}</span>
        </div>
        <div class="detail-gallery-strip">
          ${cleaned
            .map(
              (src, idx) =>
                `<img src="${src}" alt="Photo ${idx + 1}" class="detail-gallery-thumb ${idx === 0 ? 'is-cover' : ''}" data-gallery-idx="${idx}">`
            )
            .join('')}
        </div>
      </div>`;
  }

  function bindGallery(container, photos, idPrefix = 'dg') {
    const cleaned = cleanUnique(photos || []);
    if (!cleaned.length || !container) return;
    const wrap = container.querySelector(`#${idPrefix}-gallery`);
    if (!wrap) return;
    wrap.querySelectorAll('[data-gallery-idx]').forEach((el) => {
      el.addEventListener('click', () => {
        openLightbox(cleaned, Number(el.dataset.galleryIdx) || 0);
      });
    });
  }

  window.CarnationPhotos = {
    getList,
    getCover,
    toFields,
    estimateDataUrlBytes,
    formatBytes,
    compressFile,
    compressFiles,
    openLightbox,
    closeLightbox,
    renderPickerHtml,
    mountPicker,
    renderGalleryHtml,
    bindGallery
  };
})();
