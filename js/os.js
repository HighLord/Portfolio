window.PortfolioOS = (() => {
  const Data = window.PortfolioData;
  const Storage = window.PortfolioStorage;
  const AppsUI = window.PortfolioApps;

  let settings = Storage.loadSettings();
  let topZ = 30;
  let openWindows = []; // { id, appId, el, minimized, maximized, prevRect }
  let activeIosAppId = null;
  let iosPage = 0;
  let toastTimer = null;
  let customIosBackHandler = null;
  let currentIosApp = null;

  const $ = (sel) => document.querySelector(sel);

  function isMobileEffective() {
    if (settings.layoutMode === 'mobile') return true;
    if (settings.layoutMode === 'desktop') return false;
    return window.innerWidth < 768;
  }

  function applySettingsToDom() {
    const root = document.documentElement;
    root.setAttribute('data-theme', settings.theme);
    root.setAttribute('data-accent', settings.accent);
    root.setAttribute('data-reduce-motion', settings.reduceMotion ? 'true' : 'false');

    const effectiveMobile = isMobileEffective();
    root.setAttribute('data-effective-device', effectiveMobile ? 'mobile' : 'desktop');
    root.setAttribute('data-forced-mobile', settings.layoutMode === 'mobile' && window.innerWidth >= 768 ? 'true' : 'false');

    const exitPreviewBtn = $('#iphone-exit-preview');
    if (exitPreviewBtn) {
      exitPreviewBtn.hidden = !(settings.layoutMode === 'mobile' && window.innerWidth >= 768 && !activeIosAppId);
    }

    const wallpaperUrl = effectiveMobile ? settings.mobileWallpaper : settings.desktopWallpaper;
    const wpEl = $('#os-wallpaper');
    if (wpEl) {
      wpEl.style.backgroundImage = `url("${wallpaperUrl}")`;
    }

    const deviceEl = $('#iphone-device');
    if (deviceEl && effectiveMobile) {
      deviceEl.style.setProperty('--ios-wallpaper', `url("${settings.mobileWallpaper}")`);
    }

    // Update Theme icons & labels
    const sunOrMoon = settings.theme === 'dark' ? '🌙' : '☀️';
    const macThemeIcon = $('#mac-theme-icon');
    const ccThemeIcon = $('#cc-theme-icon');
    const ccThemeLabel = $('#cc-theme-label');
    const iosQuickTheme = $('#ios-quick-theme');
    if (macThemeIcon) macThemeIcon.textContent = sunOrMoon;
    if (ccThemeIcon) ccThemeIcon.textContent = sunOrMoon;
    if (ccThemeLabel) ccThemeLabel.textContent = settings.theme === 'dark' ? 'Dark Mode' : 'Light Mode';
    if (iosQuickTheme) iosQuickTheme.textContent = sunOrMoon;

    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) {
      themeMeta.setAttribute('content', settings.theme === 'dark' ? '#0b0f19' : '#f1f5f9');
    }
  }

  function updateSettings(patch) {
    settings = { ...settings, ...patch };
    Storage.saveSettings(settings);
    applySettingsToDom();
  }

  function resetSettings() {
    settings = { ...Storage.DEFAULT_SETTINGS };
    Storage.saveSettings(settings);
    applySettingsToDom();
    showToast('Settings restored to defaults.');
  }

  function setWallpaper(src, target = 'both') {
    const patch = {};
    if (target === 'desktop' || target === 'both') patch.desktopWallpaper = src;
    if (target === 'mobile' || target === 'both') patch.mobileWallpaper = src;
    updateSettings(patch);
    showToast('Wallpaper updated!');
  }

  function showToast(message, action) {
    const toast = $('#os-toast');
    if (!toast) return;
    clearTimeout(toastTimer);

    toast.innerHTML = '';
    const textSpan = document.createElement('span');
    textSpan.textContent = message;
    toast.appendChild(textSpan);

    if (action && action.copyValue) {
      const copyBtn = document.createElement('button');
      copyBtn.className = 'toast-btn';
      copyBtn.textContent = 'Copy';
      copyBtn.addEventListener('click', () => {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(action.copyValue).then(() => {
            copyBtn.textContent = 'Copied!';
          });
        }
      });
      toast.appendChild(copyBtn);
    }

    if (action && action.href) {
      const link = document.createElement('a');
      link.className = 'toast-btn primary';
      link.href = action.href;
      link.textContent = action.label || 'Open';
      if (action.external) {
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
      }
      toast.appendChild(link);
    }

    toast.classList.add('visible');
    toastTimer = setTimeout(() => {
      toast.classList.remove('visible');
    }, 4500);
  }

  function pulseDynamicIsland(text) {
    const island = $('#ios-dynamic-island');
    const label = $('#island-label');
    if (!island || !label) return;
    label.textContent = text;
    island.classList.add('expanded');
    setTimeout(() => {
      island.classList.remove('expanded');
      label.textContent = 'Lawrence OS';
    }, 1800);
  }

  // ==================== NATIVE LINKS (PHONE, MAIL, WHATSAPP, SOCIALS) ====================
  function triggerNativeApp(appId) {
    const app = Data.getApp(appId);
    if (!app || app.kind !== 'native') return;

    pulseDynamicIsland(app.name);

    if (app.external) {
      window.open(app.href, '_blank', 'noopener,noreferrer');
      showToast(`Opening ${app.name} (${app.displayValue})`, {
        href: app.href,
        label: 'Open ↗',
        external: true
      });
    } else {
      // Programmatic anchor click triggers OS tel: / mailto: handlers reliably
      const a = document.createElement('a');
      a.href = app.href;
      a.style.display = 'none';
      document.body.appendChild(a);
      a.click();
      a.remove();

      showToast(`${app.name}: ${app.displayValue}`, {
        copyValue: app.displayValue,
        href: app.href,
        label: app.actionLabel
      });
    }
  }

  // ==================== OPEN APP DISPATCHER ====================
  function openApp(appId, payload) {
    const app = Data.getApp(appId);
    if (!app) return;

    if (app.kind === 'native') {
      triggerNativeApp(appId);
      return;
    }

    if (app.kind === 'external' && !(payload && (payload.url || payload.href))) {
      window.open(app.url, '_blank', 'noopener,noreferrer');
      return;
    }

    closeLaunchpad();
    closeAllMenus();

    if (isMobileEffective()) {
      openIosApp(app, payload);
    } else {
      openMacWindow(app, payload);
    }
  }

  // ==================== DESKTOP (macOS) WINDOW MANAGER ====================
  function updateActiveAppTitle() {
    const visibleWins = openWindows.filter((w) => !w.minimized);
    const activeLabel = $('#mac-active-app');
    if (!activeLabel) return;
    if (!visibleWins.length) {
      activeLabel.textContent = 'Finder';
      return;
    }
    const topWin = visibleWins.reduce((a, b) => (Number(a.el.style.zIndex) > Number(b.el.style.zIndex) ? a : b));
    const app = Data.getApp(topWin.appId);
    activeLabel.textContent = app ? app.name : 'Finder';
  }

  function refreshDockIndicators() {
    document.querySelectorAll('#mac-dock .dock-item').forEach((btn) => {
      const id = btn.dataset.appId;
      const isOpen = openWindows.some((w) => w.appId === id);
      btn.classList.toggle('running', isOpen);
    });
  }

  function focusWindow(win) {
    topZ += 1;
    win.el.style.zIndex = String(topZ);
    win.minimized = false;
    win.el.classList.remove('minimized');
    openWindows.forEach((w) => w.el.classList.toggle('focused', w.id === win.id));
    updateActiveAppTitle();
  }

  function closeWindow(winId) {
    const idx = openWindows.findIndex((w) => w.id === winId);
    if (idx === -1) return;
    const [win] = openWindows.splice(idx, 1);
    win.el.remove();
    refreshDockIndicators();
    updateActiveAppTitle();
  }

  function minimizeWindow(win) {
    win.minimized = true;
    win.el.classList.add('minimized');
    win.el.classList.remove('focused');
    updateActiveAppTitle();
  }

  function toggleMaximizeWindow(win) {
    const layer = $('#mac-windows-layer');
    if (!layer) return;
    if (!win.maximized) {
      win.prevRect = {
        left: win.el.style.left,
        top: win.el.style.top,
        width: win.el.style.width,
        height: win.el.style.height
      };
      win.el.style.left = '8px';
      win.el.style.top = '8px';
      win.el.style.width = `${Math.max(320, layer.clientWidth - 16)}px`;
      win.el.style.height = `${Math.max(320, layer.clientHeight - 16)}px`;
      win.maximized = true;
    } else if (win.prevRect) {
      win.el.style.left = win.prevRect.left;
      win.el.style.top = win.prevRect.top;
      win.el.style.width = win.prevRect.width;
      win.el.style.height = win.prevRect.height;
      win.maximized = false;
    }
  }

  function openMacWindow(app, payload) {
    // Reuse existing window for the same app unless Safari gets a new URL payload
    const existing = openWindows.find((w) => w.appId === app.id);
    if (existing) {
      focusWindow(existing);
      if (payload && app.id === 'safari') {
        const body = existing.el.querySelector('.mac-win-body');
        AppsUI.renderAppBody(body, app, api, payload);
      }
      return;
    }

    const layer = $('#mac-windows-layer');
    if (!layer) return;

    const offset = (openWindows.length % 6) * 26;
    const defaultW = Math.min(app.id === 'settings' ? 760 : 880, Math.max(540, layer.clientWidth - 80));
    const defaultH = Math.min(600, Math.max(420, layer.clientHeight - 60));
    const left = Math.max(20, Math.round((layer.clientWidth - defaultW) / 2) + offset);
    const top = Math.max(12, Math.round((layer.clientHeight - defaultH) / 2) - 18 + offset);

    const winEl = document.createElement('section');
    winEl.className = 'mac-window';
    winEl.style.left = `${left}px`;
    winEl.style.top = `${top}px`;
    winEl.style.width = `${defaultW}px`;
    winEl.style.height = `${defaultH}px`;

    winEl.innerHTML = `
      <header class="mac-win-titlebar">
        <div class="mac-traffic-lights">
          <button class="tl close" title="Close" aria-label="Close Window"></button>
          <button class="tl min" title="Minimize" aria-label="Minimize Window"></button>
          <button class="tl max" title="Zoom" aria-label="Maximize Window"></button>
        </div>
        <div class="mac-win-title">
          ${AppsUI.renderIconBadge(app, 'xs')}
          <span>${app.name}</span>
        </div>
        <div class="mac-win-spacer"></div>
      </header>
      <div class="mac-win-body"></div>
      <div class="mac-win-resize" aria-hidden="true"></div>
    `;

    layer.appendChild(winEl);

    const winObj = {
      id: 'win-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
      appId: app.id,
      el: winEl,
      minimized: false,
      maximized: false,
      prevRect: null
    };
    openWindows.push(winObj);

    const body = winEl.querySelector('.mac-win-body');
    AppsUI.renderAppBody(body, app, api, payload);

    winEl.addEventListener('mousedown', () => focusWindow(winObj));
    winEl.querySelector('.tl.close').addEventListener('click', (e) => {
      e.stopPropagation();
      closeWindow(winObj.id);
    });
    winEl.querySelector('.tl.min').addEventListener('click', (e) => {
      e.stopPropagation();
      minimizeWindow(winObj);
    });
    winEl.querySelector('.tl.max').addEventListener('click', (e) => {
      e.stopPropagation();
      toggleMaximizeWindow(winObj);
    });

    makeWindowDraggable(winObj);
    makeWindowResizable(winObj);
    focusWindow(winObj);
    refreshDockIndicators();
  }

  function makeWindowDraggable(win) {
    const titlebar = win.el.querySelector('.mac-win-titlebar');
    let dragging = false;
    let startX = 0;
    let startY = 0;
    let origLeft = 0;
    let origTop = 0;

    titlebar.addEventListener('dblclick', (e) => {
      if (e.target.closest('.mac-traffic-lights')) return;
      toggleMaximizeWindow(win);
    });

    titlebar.addEventListener('mousedown', (e) => {
      if (e.target.closest('.mac-traffic-lights')) return;
      dragging = true;
      startX = e.clientX;
      startY = e.clientY;
      origLeft = parseInt(win.el.style.left, 10) || 0;
      origTop = parseInt(win.el.style.top, 10) || 0;
      win.el.classList.add('dragging');
      document.body.classList.add('is-dragging-window');
    });

    window.addEventListener('mousemove', (e) => {
      if (!dragging) return;
      const layer = $('#mac-windows-layer');
      const maxLeft = layer ? layer.clientWidth - 120 : window.innerWidth - 120;
      const maxTop = layer ? layer.clientHeight - 44 : window.innerHeight - 80;
      const nextLeft = Math.max(-win.el.offsetWidth + 120, Math.min(maxLeft, origLeft + (e.clientX - startX)));
      const nextTop = Math.max(0, Math.min(maxTop, origTop + (e.clientY - startY)));
      win.el.style.left = `${nextLeft}px`;
      win.el.style.top = `${nextTop}px`;
      win.maximized = false;
    });

    window.addEventListener('mouseup', () => {
      if (!dragging) return;
      dragging = false;
      win.el.classList.remove('dragging');
      document.body.classList.remove('is-dragging-window');
    });
  }

  function makeWindowResizable(win) {
    const handle = win.el.querySelector('.mac-win-resize');
    let resizing = false;
    let startX = 0;
    let startY = 0;
    let startW = 0;
    let startH = 0;

    handle.addEventListener('mousedown', (e) => {
      e.stopPropagation();
      resizing = true;
      startX = e.clientX;
      startY = e.clientY;
      startW = win.el.offsetWidth;
      startH = win.el.offsetHeight;
      document.body.classList.add('is-dragging-window');
    });

    window.addEventListener('mousemove', (e) => {
      if (!resizing) return;
      win.el.style.width = `${Math.max(400, startW + (e.clientX - startX))}px`;
      win.el.style.height = `${Math.max(300, startH + (e.clientY - startY))}px`;
      win.maximized = false;
    });

    window.addEventListener('mouseup', () => {
      if (!resizing) return;
      resizing = false;
      document.body.classList.remove('is-dragging-window');
    });
  }

  // ==================== DESKTOP ICONS, DOCK & LAUNCHPAD ====================
  function renderDesktopIcons() {
    const grid = $('#mac-desktop-icons');
    if (!grid) return;
    const desktopApps = Data.APPS.filter((a) => a.inDesktopGrid);
    grid.innerHTML = desktopApps
      .map(
        (app) => `
        <button class="desktop-icon" data-open-app="${app.id}" title="${app.name}">
          ${AppsUI.renderIconBadge(app, 'md')}
          <span>${app.shortName || app.name}</span>
        </button>
      `
      )
      .join('');

    grid.querySelectorAll('[data-open-app]').forEach((btn) => {
      btn.addEventListener('click', () => openApp(btn.dataset.openApp));
    });
  }

  function renderMacDock() {
    const dock = $('#mac-dock');
    if (!dock) return;

    const systemDock = Data.APPS.filter((a) => a.inDockDesktop && a.kind === 'system');
    const socialDock = Data.APPS.filter((a) => a.inDockDesktop && a.kind === 'native');

    dock.innerHTML = `
      <button class="dock-item" data-launchpad-trigger="true" title="Launchpad">
        <span class="app-icon-badge md" style="background:linear-gradient(145deg,#38bdf8,#6366f1)">
          <svg viewBox="0 0 48 48" fill="#fff">
            <rect x="11" y="11" width="7" height="7" rx="2"/><rect x="20.5" y="11" width="7" height="7" rx="2"/><rect x="30" y="11" width="7" height="7" rx="2"/>
            <rect x="11" y="20.5" width="7" height="7" rx="2"/><rect x="20.5" y="20.5" width="7" height="7" rx="2"/><rect x="30" y="20.5" width="7" height="7" rx="2"/>
            <rect x="11" y="30" width="7" height="7" rx="2"/><rect x="20.5" y="30" width="7" height="7" rx="2"/><rect x="30" y="30" width="7" height="7" rx="2"/>
          </svg>
        </span>
        <span class="dock-tooltip">Launchpad</span>
      </button>
      ${systemDock
        .map(
          (app) => `
          <button class="dock-item" data-app-id="${app.id}" title="${app.name}">
            ${AppsUI.renderIconBadge(app, 'md')}
            <span class="dock-tooltip">${app.name}</span>
            <span class="dock-dot"></span>
          </button>
        `
        )
        .join('')}
      <span class="dock-separator" aria-hidden="true"></span>
      ${socialDock
        .map(
          (app) => `
          <button class="dock-item" data-app-id="${app.id}" title="${app.name}">
            ${AppsUI.renderIconBadge(app, 'md')}
            <span class="dock-tooltip">${app.name}</span>
          </button>
        `
        )
        .join('')}
    `;

    dock.querySelector('[data-launchpad-trigger]').addEventListener('click', toggleLaunchpad);
    dock.querySelectorAll('[data-app-id]').forEach((btn) => {
      btn.addEventListener('click', () => openApp(btn.dataset.appId));
    });

    // Subtle macOS Dock Magnification
    dock.addEventListener('mousemove', (e) => {
      if (!settings.dockMagnify || settings.reduceMotion) return;
      const items = dock.querySelectorAll('.dock-item');
      items.forEach((item) => {
        const rect = item.getBoundingClientRect();
        const center = rect.left + rect.width / 2;
        const dist = Math.abs(e.clientX - center);
        const scale = dist < 110 ? 1 + (1 - dist / 110) * 0.38 : 1;
        item.style.transform = `translateY(${-(scale - 1) * 18}px) scale(${scale.toFixed(3)})`;
      });
    });

    dock.addEventListener('mouseleave', () => {
      dock.querySelectorAll('.dock-item').forEach((item) => {
        item.style.transform = '';
      });
    });
  }

  function renderLaunchpad(query = '') {
    const grid = $('#launchpad-grid');
    if (!grid) return;
    const q = query.trim().toLowerCase();
    const filtered = Data.APPS.filter((a) => !q || a.name.toLowerCase().includes(q) || (a.category || '').toLowerCase().includes(q));

    grid.innerHTML = filtered
      .map(
        (app) => `
        <button class="launchpad-item" data-open-app="${app.id}">
          ${AppsUI.renderIconBadge(app, 'lg')}
          <span>${app.name}</span>
        </button>
      `
      )
      .join('');

    grid.querySelectorAll('[data-open-app]').forEach((btn) => {
      btn.addEventListener('click', () => openApp(btn.dataset.openApp));
    });
  }

  function toggleLaunchpad() {
    const lp = $('#mac-launchpad');
    if (!lp) return;
    const isHidden = lp.hidden;
    lp.hidden = !isHidden;
    if (isHidden) {
      const search = $('#launchpad-search');
      if (search) search.value = '';
      renderLaunchpad('');
      setTimeout(() => search && search.focus(), 50);
    }
  }

  function closeLaunchpad() {
    const lp = $('#mac-launchpad');
    if (lp) lp.hidden = true;
  }

  // ==================== MOBILE (iPhone) SHELL ====================
  function renderIosHome() {
    const page0 = $('#ios-grid-page-0');
    const page1 = $('#ios-grid-page-1');
    const dock = $('#ios-dock');
    if (!page0 || !page1 || !dock) return;

    const p0Apps = Data.APPS.filter((a) => a.iosPage === 0 && !a.inDockMobile);
    const p1Apps = Data.APPS.filter((a) => a.iosPage === 1 && !a.inDockMobile);
    const dockApps = Data.APPS.filter((a) => a.inDockMobile);

    const renderTile = (app) => `
      <button class="ios-app-tile" data-open-app="${app.id}">
        ${AppsUI.renderIconBadge(app, 'ios')}
        <span>${app.shortName || app.name}</span>
      </button>
    `;

    page0.innerHTML = p0Apps.map(renderTile).join('');
    page1.innerHTML = p1Apps.map(renderTile).join('');
    dock.innerHTML = dockApps
      .map(
        (app) => `
        <button class="ios-dock-tile" data-open-app="${app.id}" aria-label="${app.name}">
          ${AppsUI.renderIconBadge(app, 'ios')}
        </button>
      `
      )
      .join('');

    document.querySelectorAll('#mobile-shell [data-open-app]').forEach((btn) => {
      btn.addEventListener('click', () => openApp(btn.dataset.openApp));
    });
  }

  function setIosPage(pageIdx) {
    iosPage = Math.max(0, Math.min(1, pageIdx));
    const track = $('#ios-pages-track');
    if (track) {
      track.style.transform = `translateX(-${iosPage * 50}%)`;
    }
    document.querySelectorAll('#ios-page-dots .ios-dot').forEach((dot) => {
      dot.classList.toggle('active', Number(dot.dataset.page) === iosPage);
    });
  }

  function setIosAppChrome(opts = {}) {
    const view = $('#ios-app-view');
    const backBtn = $('#ios-app-back');
    const titleEl = $('#ios-app-title');
    const extra = $('#ios-app-header-extra');
    if (!backBtn || !titleEl) return;

    const label = opts.backLabel || 'Home';
    backBtn.innerHTML = `<span>‹</span> ${label}`;
    customIosBackHandler = typeof opts.onBack === 'function' ? opts.onBack : null;

    if (opts.title !== undefined && opts.title !== null) {
      titleEl.textContent = opts.title;
    } else if (currentIosApp) {
      titleEl.textContent = currentIosApp.name;
    }

    if (extra && currentIosApp) {
      extra.innerHTML = opts.hideYear || !currentIosApp.year ? '' : `<span class="ios-app-year">${currentIosApp.year}</span>`;
    }

    if (view) {
      view.classList.toggle('live-app-open', Boolean(opts.liveMode));
    }
  }

  function openIosApp(app, payload) {
    const view = $('#ios-app-view');
    const title = $('#ios-app-title');
    const body = $('#ios-app-body');
    const extra = $('#ios-app-header-extra');
    if (!view || !title || !body) return;

    activeIosAppId = app.id;
    currentIosApp = app;
    customIosBackHandler = null;
    applySettingsToDom();
    title.textContent = app.name;
    if (extra) {
      extra.innerHTML = app.year ? `<span class="ios-app-year">${app.year}</span>` : '';
    }
    const backBtn = $('#ios-app-back');
    if (backBtn) {
      backBtn.innerHTML = '<span>‹</span> Home';
    }
    body.innerHTML = '';
    AppsUI.renderAppBody(body, app, api, payload);
    view.hidden = false;
    requestAnimationFrame(() => view.classList.add('open'));
    pulseDynamicIsland(app.shortName || app.name);
  }

  function closeIosApp() {
    const view = $('#ios-app-view');
    if (!view || view.hidden) return;
    customIosBackHandler = null;
    currentIosApp = null;
    view.classList.remove('open');
    view.classList.remove('live-app-open');
    activeIosAppId = null;
    applySettingsToDom();
    setTimeout(() => {
      if (!activeIosAppId) view.hidden = true;
    }, 240);
  }

  function handleIosBackClick() {
    if (typeof customIosBackHandler === 'function') {
      customIosBackHandler();
      return;
    }
    closeIosApp();
  }

  // ==================== MENU BAR, CLOCK & EVENTS ====================
  function closeAllMenus() {
    document.querySelectorAll('.mac-dropdown.open').forEach((m) => m.classList.remove('open'));
    const cc = $('#mac-control-center');
    if (cc) cc.hidden = true;
  }

  function updateClocks() {
    const now = new Date();
    const macClock = $('#mac-clock');
    const iosClock = $('#ios-clock');
    if (macClock) {
      macClock.textContent = now.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }) +
        ' ' +
        now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
    }
    if (iosClock) {
      iosClock.textContent = now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: false });
    }
  }

  function bindEvents() {
    // Menu triggers
    document.querySelectorAll('.mac-menu-btn[data-menu]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const menu = $(`#menu-${btn.dataset.menu}`);
        const wasOpen = menu && menu.classList.contains('open');
        closeAllMenus();
        if (menu && !wasOpen) menu.classList.add('open');
      });
    });

    // Global action buttons (menus, widgets, control center)
    document.addEventListener('click', (e) => {
      const actionEl = e.target.closest('[data-action]');
      if (actionEl) {
        const act = actionEl.dataset.action;
        if (act === 'open-app') openApp(actionEl.dataset.app);
        else if (act === 'native-link') triggerNativeApp(actionEl.dataset.app);
        else if (act === 'toggle-theme') updateSettings({ theme: settings.theme === 'dark' ? 'light' : 'dark' });
        else if (act === 'preview-iphone') updateSettings({ layoutMode: 'mobile' });
        else if (act === 'toggle-launchpad') toggleLaunchpad();
        else if (act === 'replay-boot') replayBoot();
        else if (act === 'open-about') openApp('notes');
        else if (act === 'minimize-all') openWindows.forEach(minimizeWindow);
        else if (act === 'close-all') [...openWindows].forEach((w) => closeWindow(w.id));
        closeAllMenus();
        return;
      }

      if (!e.target.closest('#mac-control-center') && !e.target.closest('#mac-cc-btn')) {
        closeAllMenus();
      }
    });

    $('#mac-theme-toggle')?.addEventListener('click', () => {
      updateSettings({ theme: settings.theme === 'dark' ? 'light' : 'dark' });
    });

    $('#cc-theme-btn')?.addEventListener('click', () => {
      updateSettings({ theme: settings.theme === 'dark' ? 'light' : 'dark' });
    });

    $('#ios-quick-theme')?.addEventListener('click', (e) => {
      e.stopPropagation();
      updateSettings({ theme: settings.theme === 'dark' ? 'light' : 'dark' });
    });

    $('#mac-mode-switch')?.addEventListener('click', () => {
      updateSettings({ layoutMode: 'mobile' });
    });

    $('#cc-layout-btn')?.addEventListener('click', () => {
      updateSettings({ layoutMode: 'mobile' });
      closeAllMenus();
    });

    $('#iphone-exit-preview')?.addEventListener('click', () => {
      updateSettings({ layoutMode: 'auto' });
    });

    $('#mac-cc-btn')?.addEventListener('click', (e) => {
      e.stopPropagation();
      const cc = $('#mac-control-center');
      if (!cc) return;
      const show = cc.hidden;
      closeAllMenus();
      cc.hidden = !show;
    });

    // Launchpad search & backdrop close
    $('#launchpad-search')?.addEventListener('input', (e) => renderLaunchpad(e.target.value));
    $('#mac-launchpad')?.addEventListener('click', (e) => {
      if (e.target.id === 'mac-launchpad') closeLaunchpad();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeLaunchpad();
        closeAllMenus();
      }
    });

    // iOS page dots + swipe
    document.querySelectorAll('#ios-page-dots .ios-dot').forEach((dot) => {
      dot.addEventListener('click', () => setIosPage(Number(dot.dataset.page)));
    });

    let touchStartX = 0;
    const home = $('#ios-homescreen');
    if (home) {
      home.addEventListener(
        'touchstart',
        (e) => {
          touchStartX = e.touches[0].clientX;
        },
        { passive: true }
      );
      home.addEventListener(
        'touchend',
        (e) => {
          const dx = e.changedTouches[0].clientX - touchStartX;
          if (dx < -45) setIosPage(iosPage + 1);
          else if (dx > 45) setIosPage(iosPage - 1);
        },
        { passive: true }
      );
    }

    $('#ios-app-back')?.addEventListener('click', handleIosBackClick);
    $('#ios-home-indicator')?.addEventListener('click', closeIosApp);

    window.addEventListener('resize', applySettingsToDom);
  }

  // ==================== BOOT SCREEN & ASSET PRELOADER ====================
  function preloadAssets() {
    const urls = Data.CURATED_WALLPAPERS.map((w) => w.src);
    if (settings.desktopWallpaper && !urls.includes(settings.desktopWallpaper)) {
      urls.push(settings.desktopWallpaper);
    }
    return Promise.all(
      urls.map(
        (src) =>
          new Promise((resolve) => {
            const img = new Image();
            img.onload = resolve;
            img.onerror = resolve;
            img.src = src;
          })
      )
    );
  }

  async function runBootSequence(fast = false) {
    const bootEl = $('#boot-screen');
    const barEl = $('#boot-progress-bar');
    const statusEl = $('#boot-status-text');
    if (!bootEl || !barEl || !statusEl) return;

    bootEl.classList.remove('boot-done');
    bootEl.style.display = 'flex';
    barEl.style.width = '12%';
    statusEl.textContent = isMobileEffective() ? 'Starting iPhone Portfolio OS…' : 'Starting macOS Portfolio OS…';

    await new Promise((r) => setTimeout(r, fast ? 180 : 320));
    barEl.style.width = '48%';
    statusEl.textContent = 'Preloading apps, wallpapers & assets…';

    await preloadAssets();
    barEl.style.width = '84%';
    statusEl.textContent = isMobileEffective() ? 'Preparing Home Screen…' : 'Preparing Desktop…';

    await new Promise((r) => setTimeout(r, fast ? 220 : 480));
    barEl.style.width = '100%';

    await new Promise((r) => setTimeout(r, fast ? 150 : 280));
    bootEl.classList.add('boot-done');
    setTimeout(() => {
      bootEl.style.display = 'none';
    }, 450);
  }

  function replayBoot() {
    runBootSequence(false);
  }

  function init() {
    applySettingsToDom();
    renderDesktopIcons();
    renderMacDock();
    renderIosHome();
    updateClocks();
    setInterval(updateClocks, 15000);
    bindEvents();
    runBootSequence(false);
  }

  const api = {
    openApp,
    triggerNativeApp,
    getSettings: () => settings,
    isMobileEffective,
    setIosAppChrome,
    updateSettings,
    resetSettings,
    setWallpaper,
    showToast,
    replayBoot
  };

  window.addEventListener('DOMContentLoaded', init);
  return api;
})();
