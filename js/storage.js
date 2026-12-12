window.PortfolioStorage = (() => {
  const SETTINGS_KEY = 'lawrence_portfolio_os_settings_v1';
  const NOTES_KEY = 'lawrence_portfolio_os_notes_v1';
  const DB_NAME = 'lawrence_portfolio_os_db';
  const DB_STORE = 'photos';
  const DB_VERSION = 1;

  const DEFAULT_SETTINGS = {
    theme: 'dark',
    accent: 'blue',
    layoutMode: 'auto', // 'auto' | 'desktop' | 'mobile'
    desktopWallpaper: '/images/wallpapers/sequoia-dusk.svg',
    mobileWallpaper: '/images/wallpapers/ios-bloom.svg',
    dockMagnify: true,
    reduceMotion: false
  };

  function loadSettings() {
    try {
      const raw = localStorage.getItem(SETTINGS_KEY);
      if (!raw) return { ...DEFAULT_SETTINGS };
      return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
    } catch {
      return { ...DEFAULT_SETTINGS };
    }
  }

  function saveSettings(settings) {
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch {
      // Ignore quota errors on private browsing
    }
  }

  function loadCustomNotes() {
    try {
      const raw = localStorage.getItem(NOTES_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  function saveCustomNotes(notes) {
    try {
      localStorage.setItem(NOTES_KEY, JSON.stringify(notes));
    } catch {
      // Ignore storage errors
    }
  }

  function openDB() {
    return new Promise((resolve, reject) => {
      if (!window.indexedDB) {
        reject(new Error('IndexedDB unavailable'));
        return;
      }
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(DB_STORE)) {
          db.createObjectStore(DB_STORE, { keyPath: 'id' });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  async function getUploadedPhotos() {
    try {
      const db = await openDB();
      return await new Promise((resolve, reject) => {
        const tx = db.transaction(DB_STORE, 'readonly');
        const store = tx.objectStore(DB_STORE);
        const req = store.getAll();
        req.onsuccess = () => resolve((req.result || []).sort((a, b) => b.createdAt - a.createdAt));
        req.onerror = () => reject(req.error);
      });
    } catch {
      return [];
    }
  }

  async function addUploadedPhoto(photoObj) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(DB_STORE, 'readwrite');
      tx.objectStore(DB_STORE).put(photoObj);
      tx.oncomplete = () => resolve(photoObj);
      tx.onerror = () => reject(tx.error);
    });
  }

  async function deleteUploadedPhoto(id) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(DB_STORE, 'readwrite');
      tx.objectStore(DB_STORE).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  return {
    DEFAULT_SETTINGS,
    loadSettings,
    saveSettings,
    loadCustomNotes,
    saveCustomNotes,
    getUploadedPhotos,
    addUploadedPhoto,
    deleteUploadedPhoto
  };
})();
