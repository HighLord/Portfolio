document.addEventListener('DOMContentLoaded', () => {
  const STORAGE_KEY = 'lawrence_portfolio_diary_entries_v1';
  const BACKUP_VERSION = 1;

  // DOM elements
  const welSec = document.getElementById('welcome-section');
  const viewCreate = document.getElementById('view-create');
  const pastLogsSec = document.getElementById('past-logs');
  const newLogSec = document.getElementById('new-log');
  const backupSec = document.getElementById('backup-section');

  const homeBtn = document.getElementById('home-btn');
  const btnRecentEntry = document.getElementById('btn-recent-entry');
  const btnNewEntry = document.getElementById('btn-new-entry');
  const btnBackupMenu = document.getElementById('btn-backup-menu');
  const quickStats = document.getElementById('quick-stats');

  const pastLogForm = document.getElementById('past-log-form');
  const pastDateInput = document.getElementById('pastDate');
  const savedDatesRow = document.getElementById('saved-dates-row');
  const savedDatesList = document.getElementById('saved-dates-list');
  const pastEntryDisplay = document.getElementById('past-entry-display');
  const pastEntryDateLabel = document.getElementById('past-entry-date-label');
  const pastEntryUpdated = document.getElementById('past-entry-updated');
  const pastEntryContent = document.getElementById('past-entry-content');
  const btnEditPast = document.getElementById('btn-edit-past');
  const btnDeletePast = document.getElementById('btn-delete-past');
  const btnBackFromPast = document.getElementById('btn-back-from-past');

  const newLogForm = document.getElementById('new-log-form');
  const newDateInput = document.getElementById('newDate');
  const noteTextarea = document.getElementById('note');
  const autosaveStatus = document.getElementById('autosave-status');
  const btnClearNote = document.getElementById('btn-clear-note');
  const btnBackFromNew = document.getElementById('btn-back-from-new');

  const btnDownloadJson = document.getElementById('btn-download-json');
  const btnUploadJson = document.getElementById('btn-upload-json');
  const jsonFileInput = document.getElementById('json-file-input');
  const backupSummary = document.getElementById('backup-summary');
  const btnBackFromBackup = document.getElementById('btn-back-from-backup');

  const backupPet = document.getElementById('backup-pet');
  const backupPetDismiss = document.getElementById('backup-pet-dismiss');

  const deleteConfirmModal = document.getElementById('delete-confirm-modal');
  const deleteModalMsg = document.getElementById('delete-modal-msg');
  const btnConfirmDelete = document.getElementById('btn-confirm-delete');
  const btnCancelDelete = document.getElementById('btn-cancel-delete');

  let autoSaveTimer = null;
  let petHideTimer = null;
  let activeViewedDate = '';

  // ISO YYYY-MM-DD in local time
  function getTodayISO() {
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  }

  function isValidDateKey(key) {
    return typeof key === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(key);
  }

  function loadEntries() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
      return parsed;
    } catch {
      return {};
    }
  }

  function saveEntries(entries) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
      return true;
    } catch {
      showToast('Storage full! Download a JSON backup.', 'error');
      return false;
    }
  }

  function getSortedDates(entries = loadEntries()) {
    return Object.keys(entries)
      .filter((k) => isValidDateKey(k) && entries[k] && typeof entries[k].text === 'string' && entries[k].text.trim().length > 0)
      .sort((a, b) => b.localeCompare(a));
  }

  function formatTimestamp(isoString) {
    if (!isoString) return '';
    try {
      const d = new Date(isoString);
      if (Number.isNaN(d.getTime())) return '';
      return d.toLocaleString(undefined, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return '';
    }
  }

  function showToast(message, type) {
    const toast = document.createElement('div');
    toast.innerText = message;
    toast.classList.add('toast');

    if (type === 'success') {
      toast.classList.add('toast--success');
    } else if (type === 'error') {
      toast.classList.add('toast--error');
    }

    document.body.appendChild(toast);

    const toasts = document.querySelectorAll('.toast');
    const toastHeight = toast.offsetHeight + 4;
    const numToasts = toasts.length;
    for (let i = 0; i < numToasts; i++) {
      toasts[i].style.top = `${i * toastHeight}px`;
    }

    setTimeout(() => {
      toast.classList.add('toast--active');
    }, 50);

    setTimeout(() => {
      toast.classList.add('toast--exit');
      setTimeout(() => {
        toast.remove();
        const remaining = document.querySelectorAll('.toast');
        for (let i = 0; i < remaining.length; i++) {
          remaining[i].style.top = `${i * toastHeight}px`;
        }
      }, 600);
    }, 3500);
  }

  // Subtle top-right animal reminder after writing
  function showBackupPet() {
    if (!backupPet) return;
    backupPet.classList.add('is-visible');
    clearTimeout(petHideTimer);
    petHideTimer = setTimeout(() => {
      hideBackupPet();
    }, 18000);
  }

  function hideBackupPet() {
    if (!backupPet) return;
    backupPet.classList.remove('is-visible');
    clearTimeout(petHideTimer);
  }

  function updateStats() {
    const dates = getSortedDates();
    const count = dates.length;
    if (quickStats) {
      quickStats.textContent = count === 0
        ? 'No saved entries yet — stored locally on this device.'
        : `${count} saved ${count === 1 ? 'entry' : 'entries'} (latest: ${dates[0]})`;
    }
    if (backupSummary) {
      backupSummary.textContent = count === 0
        ? 'Currently 0 entries in local storage.'
        : `Currently ${count} ${count === 1 ? 'entry' : 'entries'} stored locally.`;
    }
  }

  function showHome() {
    welSec.style.display = 'block';
    viewCreate.style.display = 'block';
    pastLogsSec.style.display = 'none';
    newLogSec.style.display = 'none';
    backupSec.style.display = 'none';
    updateStats();
  }

  function showWriteNew(targetDate = getTodayISO()) {
    welSec.style.display = 'none';
    viewCreate.style.display = 'none';
    pastLogsSec.style.display = 'none';
    backupSec.style.display = 'none';
    newLogSec.style.display = 'block';

    const dateKey = isValidDateKey(targetDate) ? targetDate : getTodayISO();
    newDateInput.value = dateKey;
    loadDraftForDate(dateKey);
    noteTextarea.focus();
  }

  function loadDraftForDate(dateKey) {
    const entries = loadEntries();
    const existing = entries[dateKey];
    noteTextarea.value = existing && typeof existing.text === 'string' ? existing.text : '';
    if (existing && existing.updatedAt) {
      autosaveStatus.textContent = `Saved (${formatTimestamp(existing.updatedAt)})`;
      autosaveStatus.classList.add('autosave-status--saved');
    } else {
      autosaveStatus.textContent = 'Auto-save on';
      autosaveStatus.classList.remove('autosave-status--saved');
    }
  }

  function persistCurrentNote({ showSavedToast = false, triggerPet = true } = {}) {
    const dateKey = isValidDateKey(newDateInput.value) ? newDateInput.value : getTodayISO();
    const text = noteTextarea.value;
    const entries = loadEntries();

    if (!text.trim()) {
      if (entries[dateKey]) {
        delete entries[dateKey];
        saveEntries(entries);
      }
      autosaveStatus.textContent = 'Empty (not saved)';
      autosaveStatus.classList.remove('autosave-status--saved');
      updateStats();
      if (showSavedToast) {
        showToast('Entry is empty — nothing to save.', 'error');
      }
      return false;
    }

    const now = new Date().toISOString();
    const prev = entries[dateKey];
    entries[dateKey] = {
      date: dateKey,
      text,
      createdAt: (prev && prev.createdAt) || now,
      updatedAt: now
    };

    if (saveEntries(entries)) {
      autosaveStatus.textContent = `Auto-saved ${new Date().toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}`;
      autosaveStatus.classList.add('autosave-status--saved');
      updateStats();
      if (showSavedToast) {
        showToast('Diary entry saved!', 'success');
      }
      if (triggerPet) {
        showBackupPet();
      }
      return true;
    }
    return false;
  }

  function scheduleAutoSave() {
    autosaveStatus.textContent = 'Typing...';
    autosaveStatus.classList.remove('autosave-status--saved');
    clearTimeout(autoSaveTimer);
    autoSaveTimer = setTimeout(() => {
      persistCurrentNote({ showSavedToast: false, triggerPet: true });
    }, 650);
  }

  function renderSavedDateChips() {
    const dates = getSortedDates();
    if (dates.length === 0) {
      savedDatesRow.style.display = 'none';
      savedDatesList.innerHTML = '';
      return;
    }
    savedDatesRow.style.display = 'block';
    savedDatesList.innerHTML = '';
    dates.forEach((d) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'date-chip' + (d === activeViewedDate ? ' active' : '');
      btn.textContent = d;
      btn.addEventListener('click', () => {
        pastDateInput.value = d;
        displayEntryForDate(d, true);
      });
      savedDatesList.appendChild(btn);
    });
  }

  function displayEntryForDate(dateKey, notifyIfMissing = true) {
    const entries = loadEntries();
    const entry = entries[dateKey];

activeViewedDate = dateKey;
    renderSavedDateChips();

    if (!entry || !entry.text || !entry.text.trim()) {
      pastEntryDisplay.style.display = 'none';
      if (notifyIfMissing) {
        showToast(`No diary entry found for ${dateKey}.`, 'error');
      }
      return false;
    }

    pastEntryDateLabel.textContent = dateKey;
    pastEntryUpdated.textContent = entry.updatedAt ? `Updated ${formatTimestamp(entry.updatedAt)}` : '';
    pastEntryContent.textContent = entry.text;
    pastEntryDisplay.style.display = 'block';
    return true;
  }

  function showViewLogs() {
    welSec.style.display = 'none';
    viewCreate.style.display = 'none';
    newLogSec.style.display = 'none';
    backupSec.style.display = 'none';
    pastLogsSec.style.display = 'block';

    const dates = getSortedDates();
    const defaultDate = dates[0] || getTodayISO();
    pastDateInput.value = defaultDate;
    if (dates.length > 0) {
      displayEntryForDate(defaultDate, false);
    } else {
      activeViewedDate = '';
      renderSavedDateChips();
      pastEntryDisplay.style.display = 'none';
    }
  }

  function showBackupSection() {
    welSec.style.display = 'none';
    viewCreate.style.display = 'none';
    pastLogsSec.style.display = 'none';
    newLogSec.style.display = 'none';
    backupSec.style.display = 'block';
    updateStats();
  }

  // Download JSON backup (works on mobile & desktop browsers)
  function downloadJsonBackup() {
    const entries = loadEntries();
    const dates = getSortedDates(entries);
    const payload = {
      app: 'Lawrence Portfolio Diary',
      version: BACKUP_VERSION,
      exportedAt: new Date().toISOString(),
      entryCount: dates.length,
      entries
    };

    const jsonStr = JSON.stringify(payload, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `my-diary-backup-${getTodayISO()}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);

    hideBackupPet();
    showToast(`Downloaded backup (${dates.length} ${dates.length === 1 ? 'entry' : 'entries'})!`, 'success');
  }

  // Parse & merge uploaded JSON backup
  function parseAndImportBackup(rawText) {
    let parsed;
    try {
      parsed = JSON.parse(rawText);
    } catch {
      showToast('Invalid JSON file. Please pick a valid diary backup.', 'error');
      return;
    }

    if (!parsed || typeof parsed !== 'object') {
      showToast('Backup file has an unrecognized structure.', 'error');
      return;
    }

    // Support { entries: { "YYYY-MM-DD": ... } }, direct { "YYYY-MM-DD": ... }, or array of { date, text }
    let sourceEntries = null;
    if (parsed.entries && typeof parsed.entries === 'object' && !Array.isArray(parsed.entries)) {
      sourceEntries = parsed.entries;
    } else if (Array.isArray(parsed.entries)) {
      sourceEntries = {};
      parsed.entries.forEach((item) => {
        if (item && isValidDateKey(item.date) && typeof item.text === 'string') {
          sourceEntries[item.date] = item;
        }
      });
    } else if (Array.isArray(parsed)) {
      sourceEntries = {};
      parsed.forEach((item) => {
        if (item && isValidDateKey(item.date) && typeof item.text === 'string') {
          sourceEntries[item.date] = item;
        }
      });
    } else {
      sourceEntries = parsed;
    }

    const existing = loadEntries();
    let importedCount = 0;
    const now = new Date().toISOString();

    Object.keys(sourceEntries).forEach((key) => {
      if (!isValidDateKey(key)) return;
      const val = sourceEntries[key];
      let text = '';
      let createdAt = now;
      let updatedAt = now;

      if (typeof val === 'string') {
        text = val;
      } else if (val && typeof val === 'object' && typeof val.text === 'string') {
        text = val.text;
        if (typeof val.createdAt === 'string') createdAt = val.createdAt;
        if (typeof val.updatedAt === 'string') updatedAt = val.updatedAt;
      }

      if (!text.trim()) return;

      existing[key] = {
        date: key,
        text,
        createdAt,
        updatedAt
      };
      importedCount += 1;
    });

    if (importedCount === 0) {
      showToast('No valid diary entries found in that JSON file.', 'error');
      return;
    }

    if (saveEntries(existing)) {
      updateStats();
      if (newLogSec.style.display !== 'none') {
        loadDraftForDate(newDateInput.value);
      }
      if (pastLogsSec.style.display !== 'none') {
        showViewLogs();
      }
      showToast(`Restored ${importedCount} diary ${importedCount === 1 ? 'entry' : 'entries'}!`, 'success');
    }
  }

  // Event bindings
  homeBtn.addEventListener('click', () => {
    if (newLogSec.style.display !== 'none') {
      clearTimeout(autoSaveTimer);
      persistCurrentNote({ showSavedToast: false, triggerPet: false });
    }
    showHome();
  });
  homeBtn.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      homeBtn.click();
    }
  });

  btnRecentEntry.addEventListener('click', showViewLogs);
  btnNewEntry.addEventListener('click', () => showWriteNew(getTodayISO()));
  btnBackupMenu.addEventListener('click', showBackupSection);

  // Editor auto-save & manual save
  noteTextarea.addEventListener('input', scheduleAutoSave);
  newDateInput.addEventListener('change', () => {
    loadDraftForDate(newDateInput.value);
  });
  newLogForm.addEventListener('submit', (e) => {
    e.preventDefault();
    clearTimeout(autoSaveTimer);
    persistCurrentNote({ showSavedToast: true, triggerPet: true });
  });
  btnClearNote.addEventListener('click', () => {
    noteTextarea.value = '';
    clearTimeout(autoSaveTimer);
    persistCurrentNote({ showSavedToast: false, triggerPet: false });
    noteTextarea.focus();
  });
  btnBackFromNew.addEventListener('click', () => {
    clearTimeout(autoSaveTimer);
    persistCurrentNote({ showSavedToast: false, triggerPet: false });
    showHome();
  });

  // Past logs view & actions
  pastLogForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const target = pastDateInput.value;
    if (!target) {
      showToast('Please select a date first.', 'error');
      return;
    }
    displayEntryForDate(target, true);
  });
  btnEditPast.addEventListener('click', () => {
    if (activeViewedDate) {
      showWriteNew(activeViewedDate);
    }
  });
  function openDeleteModal(dateKey) {
    if (!dateKey || !deleteConfirmModal) return;
    deleteModalMsg.textContent = `Delete your diary entry for ${dateKey}? This cannot be undone.`;
    deleteConfirmModal.style.display = 'flex';
    btnCancelDelete.focus();
  }

  function closeDeleteModal() {
    if (!deleteConfirmModal) return;
    deleteConfirmModal.style.display = 'none';
  }

  function confirmDeleteActiveEntry() {
    if (!activeViewedDate) {
      closeDeleteModal();
      return;
    }
    const targetDate = activeViewedDate;
    const entries = loadEntries();
    if (entries[targetDate]) {
      delete entries[targetDate];
      saveEntries(entries);
      closeDeleteModal();
      showToast(`Deleted entry for ${targetDate}.`, 'success');
      showViewLogs();
      updateStats();
    } else {
      closeDeleteModal();
    }
  }

  btnDeletePast.addEventListener('click', () => {
    if (!activeViewedDate) return;
    openDeleteModal(activeViewedDate);
  });
  btnConfirmDelete.addEventListener('click', confirmDeleteActiveEntry);
  btnCancelDelete.addEventListener('click', closeDeleteModal);
  deleteConfirmModal.addEventListener('click', (e) => {
    if (e.target === deleteConfirmModal) closeDeleteModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && deleteConfirmModal.style.display !== 'none') {
      closeDeleteModal();
    }
  });
  btnBackFromPast.addEventListener('click', showHome);

  // Backup & Restore handlers
  btnDownloadJson.addEventListener('click', downloadJsonBackup);
  btnUploadJson.addEventListener('click', () => {
    jsonFileInput.value = '';
    jsonFileInput.click();
  });
  jsonFileInput.addEventListener('change', (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      parseAndImportBackup(String(reader.result || ''));
    };
    reader.onerror = () => {
      showToast('Could not read the selected file.', 'error');
    };
    reader.readAsText(file);
  });
  btnBackFromBackup.addEventListener('click', showHome);

  // Subtle top-right animal backup prompt
  backupPet.addEventListener('click', (e) => {
    if (e.target === backupPetDismiss || backupPetDismiss.contains(e.target)) {
      e.stopPropagation();
      hideBackupPet();
      return;
    }
    downloadJsonBackup();
  });
  backupPet.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      downloadJsonBackup();
    }
  });

  // Initial render
  newDateInput.value = getTodayISO();
  showHome();
});
