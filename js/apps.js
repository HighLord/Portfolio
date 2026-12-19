window.PortfolioApps = (() => {
  const { PROFILE, CURATED_WALLPAPERS, APPS, DEFAULT_NOTES, SAFARI_BOOKMARKS } = window.PortfolioData;
  const Storage = window.PortfolioStorage;

  const BLOCKED_FRAME_HOSTS = [
    'github.com',
    'linkedin.com',
    'www.linkedin.com',
    'twitter.com',
    'x.com',
    'google.com',
    'www.google.com',
    'wa.me'
  ];

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function renderIconBadge(app, sizeClass = '') {
    return `<span class="app-icon-badge ${sizeClass}" style="background:${app.gradient}">${app.iconSvg}</span>`;
  }

  // ==================== 1. PORTFOLIO PROJECT APP ====================
  function renderProjectApp(container, app, os) {
    let activeTab = 'info';

    function render() {
      const techTags = (app.tech || [])
        .map((t) => `<span class="tag-pill">${escapeHtml(t)}</span>`)
        .join('');

      const isMobile = typeof os.isMobileEffective === 'function'
        ? os.isMobileEffective()
        : document.documentElement.getAttribute('data-effective-device') === 'mobile';

      const showInfoView = !app.isLocal || activeTab === 'info';
      const isLiveActive = Boolean(app.isLocal && activeTab === 'live');

      if (isMobile && typeof os.setIosAppChrome === 'function') {
        os.setIosAppChrome({
          backLabel: isLiveActive ? 'Overview & Stack' : 'Home',
          onBack: isLiveActive
            ? () => {
                activeTab = 'info';
                render();
              }
            : null,
          title: isLiveActive ? app.name : null,
          hideYear: isLiveActive,
          liveMode: isLiveActive
        });
      }

      container.innerHTML = `
        <div class="proj-app ${isMobile ? 'is-mobile-view' : ''} ${showInfoView ? 'showing-info' : 'showing-live'}">
          ${
            isLiveActive
              ? (!isMobile
                  ? `
            <div class="proj-compact-bar">
              <button class="proj-back-btn" type="button" data-tab="info">
                <span>‹</span> Overview &amp; Stack
              </button>
              <span class="proj-compact-title">${escapeHtml(app.name)}</span>
              <div class="proj-compact-actions">
                <button class="os-btn small" data-action="reload" title="Reload App">↻</button>
                <a class="os-btn small primary" href="${escapeHtml(app.url)}" target="_blank" rel="noopener noreferrer">Open ↗</a>
              </div>
            </div>
          `
                  : '')
              : `
            <div class="proj-toolbar">
              <div class="proj-tabs">
                <button class="proj-tab active" data-tab="info">Overview &amp; Stack</button>
              </div>
              <div class="proj-toolbar-actions">
                ${!app.isLocal ? '<button class="os-btn small" data-action="open-safari">Open in Safari</button>' : ''}
                <a class="os-btn small primary" href="${escapeHtml(app.url)}" target="_blank" rel="noopener noreferrer">Open New Tab ↗</a>
              </div>
            </div>
          `
          }
          <div class="proj-stage">
            ${
              !showInfoView && app.isLocal
                ? `<iframe class="proj-iframe" src="${escapeHtml(app.url)}" title="${escapeHtml(app.name)}" loading="eager"></iframe>`
                : `
                <div class="proj-showcase">
                  <div class="proj-showcase-head">
                    ${renderIconBadge(app, 'lg')}
                    <div>
                      <div class="proj-meta-row">
                        <span class="meta-badge">${escapeHtml(app.year || '2026')}</span>
                        <span class="meta-badge subtle">${escapeHtml(app.category || 'Project')}</span>
                      </div>
                      <h2>${escapeHtml(app.name)}</h2>
                      <p class="proj-url">${escapeHtml(app.url)}</p>
                    </div>
                  </div>
                  <p class="proj-desc">${escapeHtml(app.description)}</p>
                  <div class="proj-section">
                    <h4>Technologies &amp; Focus</h4>
                    <div class="tag-list">${techTags}</div>
                  </div>
                  <div class="proj-cta-row">
                    ${
                      app.isLocal
                        ? '<button class="os-btn primary" data-tab="live">Live App</button>'
                        : `<a class="os-btn primary" href="${escapeHtml(app.url)}" target="_blank" rel="noopener noreferrer">Launch External Project ↗</a>
                           <button class="os-btn" data-action="open-safari">Preview in Safari</button>`
                    }
                  </div>
                </div>
              `
            }
          </div>
        </div>
      `;

      container.querySelectorAll('[data-tab]').forEach((btn) => {
        btn.addEventListener('click', () => {
          activeTab = btn.dataset.tab;
          render();
        });
      });

      const reloadBtn = container.querySelector('[data-action="reload"]');
      if (reloadBtn) {
        reloadBtn.addEventListener('click', () => {
          const iframe = container.querySelector('.proj-iframe');
          if (iframe) iframe.src = iframe.src;
        });
      }

      const safariBtn = container.querySelector('[data-action="open-safari"]');
      if (safariBtn) {
        safariBtn.addEventListener('click', (e) => {
          e.preventDefault();
          const targetUrl = app.url || app.href || '';
          if (targetUrl && typeof os.openApp === 'function') {
            os.openApp('safari', { url: targetUrl });
          }
        });
      }
    }

    render();
  }

  // ==================== 2. SAFARI WEB BROWSER ====================
  function renderSafariApp(container, _app, _os, initialPayload) {
    const startUrl = (initialPayload && (initialPayload.url || initialPayload.href)) || 'about:start';
    const state = {
      tabs: [
        {
          id: 1,
          title: startUrl === 'about:start' ? 'Start Page' : formatUrlTitle(startUrl),
          history: [startUrl],
          index: 0
        }
      ],
      activeTabId: 1,
      nextTabId: 2
    };

    function formatUrlTitle(url) {
      if (url === 'about:start') return 'Start Page';
      const match = SAFARI_BOOKMARKS.find((b) => b.url === url);
      if (match) return match.name;
      try {
        return new URL(url, window.location.origin).hostname.replace(/^www\./, '') || url;
      } catch {
        return url;
      }
    }

    function isLikelyFrameBlocked(url) {
      if (!url || url.startsWith('/') || url.startsWith('about:')) return false;
      try {
        const host = new URL(url).hostname.toLowerCase();
        return BLOCKED_FRAME_HOSTS.some((blocked) => host === blocked || host.endsWith('.' + blocked));
      } catch {
        return false;
      }
    }

    function normalizeInput(raw) {
      const val = raw.trim();
      if (!val || val === 'about:start') return 'about:start';
      if (val.startsWith('/')) return val;
      if (/^https?:\/\//i.test(val)) return val;
      if (/^[a-z0-9-]+(\.[a-z]{2,})+(\/.*)?$/i.test(val)) return 'https://' + val;
      return `https://duckduckgo.com/?q=${encodeURIComponent(val)}`;
    }

    function getActiveTab() {
      return state.tabs.find((t) => t.id === state.activeTabId) || state.tabs[0];
    }

    function navigate(rawUrl) {
      const url = normalizeInput(rawUrl);
      const tab = getActiveTab();
      tab.history = tab.history.slice(0, tab.index + 1);
      tab.history.push(url);
      tab.index = tab.history.length - 1;
      tab.title = formatUrlTitle(url);
      render();
    }

    function render() {
      const tab = getActiveTab();
      const currentUrl = tab.history[tab.index];
      const canBack = tab.index > 0;
      const canFwd = tab.index < tab.history.length - 1;
      const blocked = isLikelyFrameBlocked(currentUrl);

      const tabsHtml = state.tabs
        .map(
          (t) => `
          <div class="safari-tab ${t.id === tab.id ? 'active' : ''}" data-tab-id="${t.id}">
            <span class="safari-tab-title">${escapeHtml(t.title)}</span>
            ${state.tabs.length > 1 ? `<button class="safari-tab-close" data-close-tab="${t.id}" aria-label="Close Tab">×</button>` : ''}
          </div>
        `
        )
        .join('');

      const bookmarksHtml = SAFARI_BOOKMARKS.map(
        (bm) => `
        <button class="safari-bookmark" data-url="${escapeHtml(bm.url)}">
          <span class="safari-bm-icon">${bm.icon}</span>
          <span class="safari-bm-name">${escapeHtml(bm.name)}</span>
        </button>
      `
      ).join('');

      let viewportHtml = '';
      if (currentUrl === 'about:start') {
        viewportHtml = `
          <div class="safari-start">
            <div class="safari-start-hero">
              <h2>Safari</h2>
              <p>Browse Lawrence's projects, profiles, or enter any URL above.</p>
            </div>
            <div class="safari-section">
              <h3>Favorites &amp; Portfolio</h3>
              <div class="safari-bookmarks-grid">${bookmarksHtml}</div>
            </div>
          </div>
        `;
      } else if (blocked) {
        viewportHtml = `
          <div class="safari-blocked-card">
            <div class="safari-blocked-inner">
              <div class="safari-globe">🌐</div>
              <h3>${escapeHtml(formatUrlTitle(currentUrl))}</h3>
              <p class="safari-blocked-url">${escapeHtml(currentUrl)}</p>
              <p class="safari-blocked-msg">
                This site blocks embedded frames (<code>X-Frame-Options</code> / CSP) for security. Launch it directly in your browser to view the full site.
              </p>
              <div class="safari-blocked-actions">
                <a class="os-btn primary" href="${escapeHtml(currentUrl)}" target="_blank" rel="noopener noreferrer">Open in New Tab ↗</a>
                <button class="os-btn" data-url="about:start">Back to Favorites</button>
              </div>
            </div>
          </div>
        `;
      } else {
        viewportHtml = `
          <div class="safari-frame-wrap">
            ${
              !currentUrl.startsWith('/')
                ? `<div class="safari-external-bar">
                    <span>Loaded external URL. If a site restricts framing, open it directly.</span>
                    <a href="${escapeHtml(currentUrl)}" target="_blank" rel="noopener noreferrer">Open in New Tab ↗</a>
                  </div>`
                : ''
            }
            <iframe class="safari-iframe" src="${escapeHtml(currentUrl)}" title="Safari Viewport"></iframe>
          </div>
        `;
      }

      container.innerHTML = `
        <div class="safari-app">
          <div class="safari-chrome">
            <div class="safari-controls">
              <button class="safari-nav-btn" data-nav="back" ${canBack ? '' : 'disabled'} title="Back">‹</button>
              <button class="safari-nav-btn" data-nav="fwd" ${canFwd ? '' : 'disabled'} title="Forward">›</button>
              <button class="safari-nav-btn" data-nav="home" title="Start Page">⌂</button>
            </div>
            <form class="safari-address-form">
              <span class="safari-lock">🔒</span>
              <input class="safari-address-input" type="text" value="${escapeHtml(currentUrl === 'about:start' ? '' : currentUrl)}" placeholder="Search or enter website name" />
              <button class="safari-go-btn" type="submit" title="Go">→</button>
            </form>
            <div class="safari-controls">
              <button class="safari-nav-btn" data-nav="reload" title="Reload">↻</button>
              <button class="safari-nav-btn" data-nav="newtab" title="New Tab">+</button>
            </div>
          </div>
          <div class="safari-tabs-bar">${tabsHtml}</div>
          <div class="safari-viewport">${viewportHtml}</div>
        </div>
      `;

      const form = container.querySelector('.safari-address-form');
      const input = container.querySelector('.safari-address-input');
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        navigate(input.value);
      });

      container.querySelector('[data-nav="back"]').addEventListener('click', () => {
        if (tab.index > 0) {
          tab.index -= 1;
          tab.title = formatUrlTitle(tab.history[tab.index]);
          render();
        }
      });
      container.querySelector('[data-nav="fwd"]').addEventListener('click', () => {
        if (tab.index < tab.history.length - 1) {
          tab.index += 1;
          tab.title = formatUrlTitle(tab.history[tab.index]);
          render();
        }
      });
      container.querySelector('[data-nav="home"]').addEventListener('click', () => navigate('about:start'));
      container.querySelector('[data-nav="reload"]').addEventListener('click', () => {
        const iframe = container.querySelector('.safari-iframe');
        if (iframe) iframe.src = iframe.src;
        else render();
      });
      container.querySelector('[data-nav="newtab"]').addEventListener('click', () => {
        const id = state.nextTabId++;
        state.tabs.push({ id, title: 'Start Page', history: ['about:start'], index: 0 });
        state.activeTabId = id;
        render();
      });

      container.querySelectorAll('.safari-tab').forEach((el) => {
        el.addEventListener('click', (e) => {
          if (e.target.closest('[data-close-tab]')) return;
          state.activeTabId = Number(el.dataset.tabId);
          render();
        });
      });

      container.querySelectorAll('[data-close-tab]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = Number(btn.dataset.closeTab);
          state.tabs = state.tabs.filter((t) => t.id !== id);
          if (state.activeTabId === id && state.tabs.length) {
            state.activeTabId = state.tabs[state.tabs.length - 1].id;
          }
          render();
        });
      });

      container.querySelectorAll('[data-url]').forEach((btn) => {
        btn.addEventListener('click', () => navigate(btn.dataset.url));
      });
    }

    render();
  }

  // ==================== 3. NOTES APP (SKILLS & BIO) ====================
  function renderNotesApp(container, _app, os) {
    let customNotes = Storage.loadCustomNotes();
    let selectedId = DEFAULT_NOTES[0].id;
    let searchQuery = '';
    let mobileShowDetail = false;

    function allNotes() {
      return [...DEFAULT_NOTES, ...customNotes];
    }

    function linkifyBody(text) {
      const safe = escapeHtml(text);
      return safe
        .replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" target="_blank" rel="noopener noreferrer">$1</a>')
        .replace(/([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/g, '<a href="mailto:$1">$1</a>')
        .replace(/(\+234\s?906\s?586\s?1653)/g, `<a href="tel:${PROFILE.phone}">$1</a>`)
        .replace(/\n/g, '<br>');
    }

    function render() {
      const notes = allNotes().filter((n) => {
        if (!searchQuery) return true;
        const q = searchQuery.toLowerCase();
        return n.title.toLowerCase().includes(q) || n.body.toLowerCase().includes(q);
      });
      const current = allNotes().find((n) => n.id === selectedId) || notes[0] || DEFAULT_NOTES[0];
      const isCustom = customNotes.some((n) => n.id === current.id);

      const listHtml = notes
        .map(
          (n) => `
          <button class="notes-item ${n.id === current.id ? 'active' : ''}" data-note-id="${escapeHtml(n.id)}">
            <div class="notes-item-title">${n.pinned ? '📌 ' : ''}${escapeHtml(n.title || 'Untitled Note')}</div>
            <div class="notes-item-meta">
              <span>${escapeHtml(n.updated || 'Note')}</span>
              <span>${escapeHtml((n.body || '').slice(0, 42).replace(/\n/g, ' '))}</span>
            </div>
          </button>
        `
        )
        .join('');

      container.innerHTML = `
        <div class="notes-app ${mobileShowDetail ? 'mobile-detail' : ''}">
          <aside class="notes-sidebar">
            <div class="notes-sidebar-top">
              <input class="notes-search" type="search" placeholder="Search notes…" value="${escapeHtml(searchQuery)}" />
              <button class="os-btn small primary" data-action="new-note" title="New Note">+ New</button>
            </div>
            <div class="notes-list">${listHtml || '<p class="notes-empty">No matching notes</p>'}</div>
          </aside>
          <section class="notes-editor-pane">
            <div class="notes-detail-bar">
              <button class="os-btn small notes-back-btn" data-action="back-list">‹ All Notes</button>
              <span class="notes-folder-pill">${escapeHtml(current.folder || 'Personal')}</span>
              ${isCustom ? '<button class="os-btn small danger" data-action="delete-note">Delete</button>' : ''}
            </div>
            ${
              isCustom
                ? `
                <div class="notes-editable">
                  <input class="notes-title-input" type="text" value="${escapeHtml(current.title)}" placeholder="Note title" />
                  <textarea class="notes-body-input" placeholder="Write your note…">${escapeHtml(current.body)}</textarea>
                </div>
              `
                : `
                <article class="notes-article">
                  <div class="notes-article-date">${escapeHtml(current.updated)}</div>
                  <h2>${escapeHtml(current.title)}</h2>
                  <div class="notes-article-body">${linkifyBody(current.body)}</div>
                  ${
                    current.id === 'contact-hire'
                      ? `<div class="notes-quick-links">
                          <button class="os-btn small primary" data-native="phone">📞 Call</button>
                          <button class="os-btn small primary" data-native="mail">✉️ Mail</button>
                          <button class="os-btn small" data-native="whatsapp">💬 WhatsApp</button>
                          <button class="os-btn small" data-native="linkedin">LinkedIn</button>
                          <button class="os-btn small" data-native="github">GitHub</button>
                        </div>`
                      : ''
                  }
                </article>
              `
            }
          </section>
        </div>
      `;

      const searchEl = container.querySelector('.notes-search');
      searchEl.addEventListener('input', (e) => {
        searchQuery = e.target.value;
        render();
        const nextSearch = container.querySelector('.notes-search');
        if (nextSearch) {
          nextSearch.focus();
          nextSearch.setSelectionRange(searchQuery.length, searchQuery.length);
        }
      });

      container.querySelectorAll('[data-note-id]').forEach((btn) => {
        btn.addEventListener('click', () => {
          selectedId = btn.dataset.noteId;
          mobileShowDetail = true;
          render();
        });
      });

      const backBtn = container.querySelector('[data-action="back-list"]');
      if (backBtn) {
        backBtn.addEventListener('click', () => {
          mobileShowDetail = false;
          render();
        });
      }

      container.querySelector('[data-action="new-note"]').addEventListener('click', () => {
        const newNote = {
          id: 'custom-' + Date.now(),
          title: 'New Note',
          folder: 'Visitor Notes',
          updated: 'Just now',
          body: ''
        };
        customNotes = [newNote, ...customNotes];
        Storage.saveCustomNotes(customNotes);
        selectedId = newNote.id;
        mobileShowDetail = true;
        render();
      });

      const delBtn = container.querySelector('[data-action="delete-note"]');
      if (delBtn) {
        delBtn.addEventListener('click', () => {
          customNotes = customNotes.filter((n) => n.id !== current.id);
          Storage.saveCustomNotes(customNotes);
          selectedId = DEFAULT_NOTES[0].id;
          mobileShowDetail = false;
          render();
        });
      }

      const titleInput = container.querySelector('.notes-title-input');
      const bodyInput = container.querySelector('.notes-body-input');
      if (titleInput && bodyInput) {
        const updateNote = () => {
          customNotes = customNotes.map((n) =>
            n.id === current.id ? { ...n, title: titleInput.value, body: bodyInput.value, updated: 'Edited' } : n
          );
          Storage.saveCustomNotes(customNotes);
        };
        titleInput.addEventListener('input', updateNote);
        bodyInput.addEventListener('input', updateNote);
      }

      container.querySelectorAll('[data-native]').forEach((btn) => {
        btn.addEventListener('click', () => os.triggerNativeApp(btn.dataset.native));
      });
    }

    render();
  }

  // ==================== 4. PHOTOS & WALLPAPER STUDIO ====================
  function renderPhotosApp(container, _app, os) {
    let filter = 'all';
    let selectedPhoto = null;
    let uploaded = [];

    async function loadAndRender() {
      uploaded = await Storage.getUploadedPhotos();
      render();
    }

    function allPhotos() {
      const curated = CURATED_WALLPAPERS.map((w) => ({ ...w, uploaded: false }));
      const mine = uploaded.map((u) => ({ ...u, category: 'My Uploads', uploaded: true }));
      return [...mine, ...curated];
    }

    function handleFiles(fileList) {
      const files = Array.from(fileList || []).filter((f) => f.type.startsWith('image/'));
      if (!files.length) {
        os.showToast('Please select valid image files (PNG, JPG, WebP, SVG).');
        return;
      }
      Promise.all(
        files.map(
          (file) =>
            new Promise((resolve) => {
              const reader = new FileReader();
              reader.onload = async () => {
                const item = {
                  id: 'upload-' + Date.now() + '-' + Math.random().toString(36).slice(2, 7),
                  name: file.name.replace(/\.[^.]+$/, ''),
                  src: reader.result,
                  createdAt: Date.now()
                };
                await Storage.addUploadedPhoto(item);
                resolve(item);
              };
              reader.readAsDataURL(file);
            })
        )
      ).then((added) => {
        os.showToast(`Added ${added.length} picture${added.length > 1 ? 's' : ''} to Photos!`);
        loadAndRender();
      });
    }

    function render() {
      const items = allPhotos().filter((p) => {
        if (filter === 'wallpapers') return !p.uploaded;
        if (filter === 'uploads') return p.uploaded;
        return true;
      });
      const settings = os.getSettings();

      const gridHtml = items
        .map((p) => {
          const isDesk = settings.desktopWallpaper === p.src;
          const isMob = settings.mobileWallpaper === p.src;
          return `
            <div class="photo-card" data-photo-id="${escapeHtml(p.id)}">
              <img src="${escapeHtml(p.src)}" alt="${escapeHtml(p.name)}" loading="lazy" />
              <div class="photo-card-overlay">
                <span class="photo-name">${escapeHtml(p.name)}</span>
                ${isDesk || isMob ? `<span class="photo-active-badge">${isDesk && isMob ? 'Active Both' : isDesk ? 'Mac Active' : 'iPhone Active'}</span>` : ''}
              </div>
            </div>
          `;
        })
        .join('');

      container.innerHTML = `
        <div class="photos-app">
          <div class="photos-toolbar">
            <div class="photos-filters">
              <button class="proj-tab ${filter === 'all' ? 'active' : ''}" data-filter="all">All (${allPhotos().length})</button>
              <button class="proj-tab ${filter === 'wallpapers' ? 'active' : ''}" data-filter="wallpapers">Wallpapers</button>
              <button class="proj-tab ${filter === 'uploads' ? 'active' : ''}" data-filter="uploads">My Uploads (${uploaded.length})</button>
            </div>
            <label class="os-btn small primary photos-upload-label">
              + Add Picture
              <input id="photos-file-input" type="file" accept="image/*" multiple hidden />
            </label>
          </div>

          ${
            selectedPhoto
              ? `
              <div class="photos-lightbox">
                <div class="photos-lightbox-bar">
                  <button class="os-btn small" data-action="close-photo">‹ Back to Gallery</button>
                  <strong>${escapeHtml(selectedPhoto.name)}</strong>
                  ${selectedPhoto.uploaded ? '<button class="os-btn small danger" data-action="delete-photo">Delete</button>' : '<span></span>'}
                </div>
                <div class="photos-lightbox-stage">
                  <img src="${escapeHtml(selectedPhoto.src)}" alt="${escapeHtml(selectedPhoto.name)}" />
                </div>
                <div class="photos-lightbox-actions">
                  <button class="os-btn small" data-wallpaper="desktop">Set Mac Wallpaper</button>
                  <button class="os-btn small" data-wallpaper="mobile">Set iPhone Wallpaper</button>
                  <button class="os-btn small primary" data-wallpaper="both">Use as Background (Both)</button>
                </div>
              </div>
            `
              : `
              <div class="photos-dropzone" id="photos-dropzone">
                <span>Drop your pictures here or click <strong>+ Add Picture</strong> to upload &amp; set as your wallpaper</span>
              </div>
              <div class="photos-grid">${gridHtml || '<p class="notes-empty">No pictures uploaded yet. Add one above!</p>'}</div>
            `
          }
        </div>
      `;

      const fileInput = container.querySelector('#photos-file-input');
      if (fileInput) {
        fileInput.addEventListener('change', (e) => handleFiles(e.target.files));
      }

      const dropzone = container.querySelector('#photos-dropzone');
      if (dropzone) {
        ['dragenter', 'dragover'].forEach((ev) =>
          dropzone.addEventListener(ev, (e) => {
            e.preventDefault();
            dropzone.classList.add('dragover');
          })
        );
        ['dragleave', 'drop'].forEach((ev) =>
          dropzone.addEventListener(ev, (e) => {
            e.preventDefault();
            dropzone.classList.remove('dragover');
          })
        );
        dropzone.addEventListener('drop', (e) => handleFiles(e.dataTransfer.files));
      }

      container.querySelectorAll('[data-filter]').forEach((btn) => {
        btn.addEventListener('click', () => {
          filter = btn.dataset.filter;
          selectedPhoto = null;
          render();
        });
      });

      container.querySelectorAll('[data-photo-id]').forEach((card) => {
        card.addEventListener('click', () => {
          selectedPhoto = allPhotos().find((p) => p.id === card.dataset.photoId) || null;
          render();
        });
      });

      const closeBtn = container.querySelector('[data-action="close-photo"]');
      if (closeBtn) {
        closeBtn.addEventListener('click', () => {
          selectedPhoto = null;
          render();
        });
      }

      const delBtn = container.querySelector('[data-action="delete-photo"]');
      if (delBtn && selectedPhoto) {
        delBtn.addEventListener('click', async () => {
          await Storage.deleteUploadedPhoto(selectedPhoto.id);
          selectedPhoto = null;
          os.showToast('Picture removed from library.');
          loadAndRender();
        });
      }

      container.querySelectorAll('[data-wallpaper]').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (!selectedPhoto) return;
          os.setWallpaper(selectedPhoto.src, btn.dataset.wallpaper);
          render();
        });
      });
    }

    loadAndRender();
  }

  // ==================== 5. SETTINGS APP ====================
  function renderSettingsApp(container, _app, os) {
    let section = 'appearance';

    const ACCENTS = [
      { id: 'blue', color: '#0a84ff', label: 'Blue' },
      { id: 'purple', color: '#bf5af2', label: 'Purple' },
      { id: 'pink', color: '#ff375f', label: 'Pink' },
      { id: 'orange', color: '#ff9f0a', label: 'Orange' },
      { id: 'green', color: '#30d158', label: 'Green' }
    ];

    function render() {
      const s = os.getSettings();
      const wallpapersHtml = CURATED_WALLPAPERS.map((w) => {
        const active = s.desktopWallpaper === w.src || s.mobileWallpaper === w.src;
        return `
          <button class="settings-wp-card ${active ? 'active' : ''}" data-wp="${escapeHtml(w.src)}">
            <img src="${escapeHtml(w.src)}" alt="${escapeHtml(w.name)}" />
            <span>${escapeHtml(w.name)}</span>
          </button>
        `;
      }).join('');

      let bodyHtml = '';
      if (section === 'appearance') {
        bodyHtml = `
          <h3>Appearance</h3>
          <div class="settings-card">
            <div class="settings-row">
              <div>
                <strong>Theme Mode</strong>
                <small>Switch between macOS/iOS Light and Dark appearance</small>
              </div>
              <div class="segmented-control">
                <button class="${s.theme === 'light' ? 'active' : ''}" data-theme="light">☀️ Light</button>
                <button class="${s.theme === 'dark' ? 'active' : ''}" data-theme="dark">🌙 Dark</button>
              </div>
            </div>
            <div class="settings-row">
              <div>
                <strong>Accent Color</strong>
                <small>Highlights buttons, active toggles, and selections</small>
              </div>
              <div class="accent-swatches">
                ${ACCENTS.map(
                  (a) =>
                    `<button class="accent-dot ${s.accent === a.id ? 'active' : ''}" style="background:${a.color}" data-accent="${a.id}" title="${a.label}"></button>`
                ).join('')}
              </div>
            </div>
            <div class="settings-row">
              <div>
                <strong>Reduce Motion</strong>
                <small>Minimize spring &amp; hover animations</small>
              </div>
              <label class="ios-switch">
                <input type="checkbox" id="set-reduce-motion" ${s.reduceMotion ? 'checked' : ''} />
                <span></span>
              </label>
            </div>
          </div>
        `;
      } else if (section === 'wallpaper') {
        bodyHtml = `
          <h3>Wallpaper &amp; Background</h3>
          <p class="settings-lead">Pick a curated wallpaper below or open Photos to upload your own picture.</p>
          <div class="settings-wp-grid">${wallpapersHtml}</div>
          <div class="settings-card">
            <div class="settings-row">
              <div>
                <strong>Custom Pictures</strong>
                <small>Upload images from your device and set as desktop or iPhone background</small>
              </div>
              <button class="os-btn small primary" data-action="open-photos">Open Photos App</button>
            </div>
          </div>
        `;
      } else if (section === 'display') {
        bodyHtml = `
          <h3>Display &amp; Emulation</h3>
          <div class="settings-card">
            <div class="settings-row">
              <div>
                <strong>Device Layout</strong>
                <small>Auto uses Mac on desktop screens and iPhone on mobile</small>
              </div>
              <div class="segmented-control">
                <button class="${s.layoutMode === 'auto' ? 'active' : ''}" data-layout="auto">Auto</button>
                <button class="${s.layoutMode === 'desktop' ? 'active' : ''}" data-layout="desktop">Mac</button>
                <button class="${s.layoutMode === 'mobile' ? 'active' : ''}" data-layout="mobile">iPhone</button>
              </div>
            </div>
            <div class="settings-row">
              <div>
                <strong>Mac Dock Magnification</strong>
                <small>Enlarge dock icons smoothly on hover</small>
              </div>
              <label class="ios-switch">
                <input type="checkbox" id="set-dock-mag" ${s.dockMagnify ? 'checked' : ''} />
                <span></span>
              </label>
            </div>
          </div>
        `;
      } else {
        bodyHtml = `
          <h3>About This Portfolio OS</h3>
          <div class="settings-about-card">
            <div class="about-avatar">LC</div>
            <h4>${escapeHtml(PROFILE.name)}</h4>
            <p>${escapeHtml(PROFILE.role)}</p>
            <span class="meta-badge">Portfolio OS v2.0</span>
          </div>
          <div class="settings-card">
            <div class="settings-row"><strong>Owner</strong><span>${escapeHtml(PROFILE.name)}</span></div>
            <div class="settings-row"><strong>Email</strong><span>${escapeHtml(PROFILE.email)}</span></div>
            <div class="settings-row"><strong>Phone</strong><span>${escapeHtml(PROFILE.phoneDisplay)}</span></div>
            <div class="settings-row"><strong>Source Code</strong><a href="${escapeHtml(PROFILE.portfolioRepoUrl)}" target="_blank" rel="noopener noreferrer">GitHub Repo ↗</a></div>
          </div>
          <div class="settings-actions-row">
            <button class="os-btn small" data-action="replay-boot">↻ Replay Boot Screen</button>
            <button class="os-btn small danger" data-action="reset-settings">Reset Defaults</button>
          </div>
        `;
      }

      container.innerHTML = `
        <div class="settings-app">
          <aside class="settings-sidebar">
            <button class="settings-nav-item ${section === 'appearance' ? 'active' : ''}" data-sec="appearance">🎨 Appearance</button>
            <button class="settings-nav-item ${section === 'wallpaper' ? 'active' : ''}" data-sec="wallpaper">🖼️ Wallpaper</button>
            <button class="settings-nav-item ${section === 'display' ? 'active' : ''}" data-sec="display">🖥️ Display</button>
            <button class="settings-nav-item ${section === 'about' ? 'active' : ''}" data-sec="about">ℹ️ About</button>
          </aside>
          <div class="settings-content">${bodyHtml}</div>
        </div>
      `;

      container.querySelectorAll('[data-sec]').forEach((btn) => {
        btn.addEventListener('click', () => {
          section = btn.dataset.sec;
          render();
        });
      });

      container.querySelectorAll('[data-theme]').forEach((btn) => {
        btn.addEventListener('click', () => {
          os.updateSettings({ theme: btn.dataset.theme });
          render();
        });
      });

      container.querySelectorAll('[data-accent]').forEach((btn) => {
        btn.addEventListener('click', () => {
          os.updateSettings({ accent: btn.dataset.accent });
          render();
        });
      });

      const reduceMotionEl = container.querySelector('#set-reduce-motion');
      if (reduceMotionEl) {
        reduceMotionEl.addEventListener('change', (e) => {
          os.updateSettings({ reduceMotion: e.target.checked });
        });
      }

      container.querySelectorAll('[data-wp]').forEach((btn) => {
        btn.addEventListener('click', () => {
          os.setWallpaper(btn.dataset.wp, 'both');
          render();
        });
      });

      const openPhotosBtn = container.querySelector('[data-action="open-photos"]');
      if (openPhotosBtn) {
        openPhotosBtn.addEventListener('click', () => os.openApp('photos'));
      }

      container.querySelectorAll('[data-layout]').forEach((btn) => {
        btn.addEventListener('click', () => {
          os.updateSettings({ layoutMode: btn.dataset.layout });
          render();
        });
      });

      const dockMagEl = container.querySelector('#set-dock-mag');
      if (dockMagEl) {
        dockMagEl.addEventListener('change', (e) => {
          os.updateSettings({ dockMagnify: e.target.checked });
        });
      }

      const replayBtn = container.querySelector('[data-action="replay-boot"]');
      if (replayBtn) {
        replayBtn.addEventListener('click', () => os.replayBoot());
      }

      const resetBtn = container.querySelector('[data-action="reset-settings"]');
      if (resetBtn) {
        resetBtn.addEventListener('click', () => {
          os.resetSettings();
          render();
        });
      }
    }

    render();
  }

  function renderAppBody(container, app, os, payload) {
    if (app.kind === 'project') {
      renderProjectApp(container, app, os);
    } else if (app.id === 'safari') {
      renderSafariApp(container, app, os, payload);
    } else if (app.id === 'notes') {
      renderNotesApp(container, app, os);
    } else if (app.id === 'photos') {
      renderPhotosApp(container, app, os);
    } else if (app.id === 'settings') {
      renderSettingsApp(container, app, os);
    }
  }

  return {
    renderAppBody,
    renderIconBadge
  };
})();
