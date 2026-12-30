/**
 * Carnation By Hina — IndexedDB Storage Engine (CarnationDB v1)
 * Keeps all business records & photos privately on the user's device.
 * Supports full JSON export/import backup.
 */
(function () {
  const DB_NAME = 'CarnationDB';
  const DB_VERSION = 1;
  const DATA_STORES = ['orders', 'customers', 'artisans', 'tailors', 'designs', 'ledger'];
  const ALL_STORES = [...DATA_STORES, 'meta'];

  let dbInstance = null;

  function openDB() {
    if (dbInstance) return Promise.resolve(dbInstance);

    return new Promise((resolve, reject) => {
      if (!('indexedDB' in window)) {
        reject(new Error('IndexedDB is not supported in this browser.'));
        return;
      }

      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onupgradeneeded = (event) => {
        const db = event.target.result;
        DATA_STORES.forEach((storeName) => {
          if (!db.objectStoreNames.contains(storeName)) {
            db.createObjectStore(storeName, { keyPath: 'id' });
          }
        });
        if (!db.objectStoreNames.contains('meta')) {
          db.createObjectStore('meta', { keyPath: 'key' });
        }
      };

      request.onsuccess = (event) => {
        dbInstance = event.target.result;
        dbInstance.onversionchange = () => {
          dbInstance.close();
          dbInstance = null;
        };
        resolve(dbInstance);
      };

      request.onerror = () => reject(request.error || new Error('Failed to open IndexedDB.'));
    });
  }

  function withStore(storeName, mode, operation) {
    return openDB().then((db) => {
      return new Promise((resolve, reject) => {
        const tx = db.transaction(storeName, mode);
        const store = tx.objectStore(storeName);
        let request;
        let result;
        let settled = false;

        const fail = (err) => {
          if (!settled) {
            settled = true;
            reject(err || new Error('IndexedDB transaction failed.'));
          }
        };

        tx.onabort = () => fail(tx.error || request?.error);
        tx.onerror = () => fail(tx.error || request?.error);

        try {
          request = operation(store);
        } catch (err) {
          fail(err);
          return;
        }

        if (request && typeof request.onsuccess !== 'undefined') {
          request.onsuccess = () => {
            result = request.result;
            if (mode !== 'readwrite' && !settled) {
              settled = true;
              resolve(result);
            }
          };
          request.onerror = () => fail(request.error);
        }

        if (mode === 'readwrite' || !request || typeof request.onsuccess === 'undefined') {
          tx.oncomplete = () => {
            if (!settled) {
              settled = true;
              resolve(result);
            }
          };
        }
      });
    });
  }

  const CarnationDB = {
    DB_NAME,
    DB_VERSION,
    DATA_STORES,

    init() {
      return openDB();
    },

    getAll(storeName) {
      return withStore(storeName, 'readonly', (store) => store.getAll()).then(
        (res) => (Array.isArray(res) ? res : [])
      );
    },

    get(storeName, id) {
      return withStore(storeName, 'readonly', (store) => store.get(id));
    },

    put(storeName, item) {
      if (!item || typeof item !== 'object') {
        return Promise.reject(new Error('Invalid record.'));
      }
      return withStore(storeName, 'readwrite', (store) => store.put(item)).then(() => item);
    },

    delete(storeName, id) {
      return withStore(storeName, 'readwrite', (store) => store.delete(id));
    },

    clear(storeName) {
      return withStore(storeName, 'readwrite', (store) => store.clear());
    },

    getMeta(key, fallback = null) {
      return withStore('meta', 'readonly', (store) => store.get(key)).then((row) =>
        row && typeof row.value !== 'undefined' ? row.value : fallback
      );
    },

    setMeta(key, value) {
      return withStore('meta', 'readwrite', (store) =>
        store.put({ key, value, updatedAt: new Date().toISOString() })
      ).then(() => value);
    },

    async getStats() {
      await openDB();
      const counts = {};
      let totalRecords = 0;
      let dataBytes = 0;
      for (const name of DATA_STORES) {
        const items = await this.getAll(name);
        counts[name] = items.length;
        totalRecords += items.length;
        if (items.length > 0) {
          dataBytes += new Blob([JSON.stringify(items)]).size;
        }
      }
      let quota = null;
      if (navigator.storage && navigator.storage.estimate) {
        try {
          quota = await navigator.storage.estimate();
        } catch (_) {
          quota = null;
        }
      }
      return { counts, totalRecords, dataBytes, quota };
    },

    async exportAllJSON() {
      await openDB();
      const data = {};
      for (const name of DATA_STORES) {
        data[name] = await this.getAll(name);
      }
      const metaRows = await this.getAll('meta');
      const meta = {};
      metaRows.forEach((row) => {
        if (row.key === 'backupFileHandle') return;
        meta[row.key] = row.value;
      });
      return {
        app: 'Carnation By Hina',
        schemaVersion: DB_VERSION,
        exportedAt: new Date().toISOString(),
        data,
        meta
      };
    },

    async importAllJSON(payload) {
      if (!payload || typeof payload !== 'object' || !payload.data || typeof payload.data !== 'object') {
        throw new Error('INVALID_BACKUP_FORMAT');
      }

      const db = await openDB();
      let importedCount = 0;

      await new Promise((resolve, reject) => {
        const tx = db.transaction(ALL_STORES, 'readwrite');

        for (const name of DATA_STORES) {
          if (Array.isArray(payload.data[name])) {
            const store = tx.objectStore(name);
            store.clear();
            payload.data[name].forEach((record) => {
              if (record && typeof record === 'object' && record.id !== undefined && record.id !== null) {
                store.put(record);
                importedCount += 1;
              }
            });
          }
        }

        if (payload.meta && typeof payload.meta === 'object') {
          const metaStore = tx.objectStore('meta');
          Object.entries(payload.meta).forEach(([key, value]) => {
            if (key === 'backupFileHandle') return;
            metaStore.put({ key, value, updatedAt: new Date().toISOString() });
          });
        }

        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error || new Error('Import transaction failed.'));
      });

      return { importedCount };
    }
  };

  window.CarnationDB = CarnationDB;
})();
