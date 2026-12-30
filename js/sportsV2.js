/* ==========================================================================
   Sports Predictions V4 - Reactive Console & Live Event Engine
   ========================================================================== */

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initSportsApp);
} else {
    initSportsApp();
}

function initSportsApp() {
    // --- DOM References ---
    const selStrictness = document.getElementById('mySelect');
    const selSlipSize = document.getElementById('mySelect2');
    const selDay = document.getElementById('mySelect3');
    const selSport = document.getElementById('mySelect4');
    const selOdds = document.getElementById('mySelect5');
    const selMarket = document.getElementById('mySelect6');
    const selMethod = document.getElementById('mySelect7');
    const selSort = document.getElementById('sortOrder');

    const scanBtn = document.getElementById('button');
    const clearBtn = document.getElementById('clear');
    const presetQuickBtn = document.getElementById('presetQuickBtn');
    const savedDrawerBtn = document.getElementById('savedDrawerBtn');
    const savedBadge = document.getElementById('savedBadge');
    const soundToggleBtn = document.getElementById('soundToggleBtn');
    const soundIconOn = document.getElementById('soundIconOn');
    const soundIconOff = document.getElementById('soundIconOff');

    const assistantBanner = document.getElementById('assistantBanner');
    const assistantMsg = document.getElementById('assistantMsg');
    const eventStream = document.getElementById('eventStream');
    const clearTickerBtn = document.getElementById('clearTickerBtn');

    const searchText = document.getElementById('searchText');
    const searchBtn = document.getElementById('search');
    const prevBtn = document.getElementById('prev');
    const nextBtn = document.getElementById('next');
    const countEl = document.getElementById('count');

    const statusFilters = document.getElementById('statusFilters');
    const cntAll = document.getElementById('cntAll');
    const cntLive = document.getElementById('cntLive');
    const cntWin = document.getElementById('cntWin');
    const cntLose = document.getElementById('cntLose');
    const cntUp = document.getElementById('cntUp');

    const slipSummaryBar = document.getElementById('slipSummaryBar');
    const resultEl = document.getElementById('result');
    const toastContainer = document.getElementById('toastContainer');


    // --- Constants & Endpoints ---
    const FEED_BASE = 'https://api.webapps.com.ng/v2/sports';
    const BOOKING_URL = 'https://webappsng.vercel.app/api/sportbooking';
    const PASTE_URL = 'https://github.webapps.com.ng/paste.php';
    const PASTE_PIN = '3728';
    const FEED_HEADERS = { 'x-fsign': 'SW9D1eZo' };

    const MIN_CONCURRENT_SCANS = 12;
    const MAX_CONCURRENT_SCANS = 18;
    const MATCH_CACHE_TTL_MS = 10 * 60 * 1000;
    const matchDataCache = new Map();
    const SCAN_MULTIPLIER = 3;
    const PICK_GOAL_MULTIPLIER = 1.5;
    const REBOOK_DELAY_MS = 3000;
    const MATCH_FETCH_ATTEMPTS = 5;
    const FEED_FETCH_ATTEMPTS = 5;
    const FEED_RETRY_DELAY_MS = 2000;
    const FEED_UTC_OFFSET_HOURS = 1;
    const STORE_ATTEMPTS = 5;
    const STORE_RETRY_DELAY_MS = 1500;
    const MIN_HOURS_AFTER_KICKOFF = 3;
    const MATCH_RETRY_DELAY_MS = 2000;
    const MATCHDATA_TIMEOUT_MS = 8000;
    const LIVE_POLL_INTERVAL_MS = 20000;

    // --- Prediction Model v3 Constants ---
    const MODEL_VERSION = 3;
    const MAX_MATCHES_PER_TEAM = 20;
    const RECENCY_TIER_SIZE = 5;
    const RECENCY_TIER_WEIGHTS = [1.0, 0.72, 0.44, 0.18];
    const AGE_LIMITS_MONTHS = [3, 6, 12];
    const AGE_WEIGHTS = [1.0, 0.75, 0.5, 0.25];
    const FORM_PRIOR_MATCHES = 3;
    const MIN_MATCHES_REQUIRED = 6;
    const MIN_VENUE_MATCHES_FOR_HFA = 3;
    const HFA_PRIOR_MATCHES = 20;
    const COMMON_OPPONENT_MAX_WEIGHT = 0.65;
    const COMMON_OPPONENT_PRIOR = 6;
    const HEAD2HEAD_MAX_WEIGHT = 1.0;
    const HEAD2HEAD_PRIOR = 2;
    const MARGIN_CAP_BY_SPORT = { football: 3, icehockey: 3 };
    const SHARED_OPPONENTS_FOR_FULL_TRUST = 4;
    const MIN_LINK_TRUST = 0.5;
    const LEVEL_MARGIN_PER_TIER = 0.4;
    const SAME_LEAGUE_LINK_COUNT = 3;
    const VENUE_PRIOR_MATCHES = 4;
    const VENUE_FORM_WEIGHT = 0.4;
    const ATTACK_DEFENSE_WEIGHT = 0.35;
    const STREAK_WEIGHT = 0.12;
    const DIXON_COLES_RHO_BY_SPORT = { football: -0.08, icehockey: -0.05 };
    const MIN_MATCH_DATE_SECONDS = new Date('2023-01-01').getTime() / 1000;
    const REST_DAYS_FULL = 4;
    const REST_DAYS_MAX_PENALTY = 2;
    const REST_MAX_PENALTY_SHARE_BY_SPORT = { football: 0.05, icehockey: 0.05, handball: 0.05 };
    const REST_MAX_PENALTY_SHARE_DEFAULT = 0.01;
    const CONFLICT_MIN_COMMON_COUNT = 1.5;
    const CONFLICT_MIN_H2H_COUNT = 0.6;
    const CONFLICT_MARGIN_SHARE = 0.15;
    const CONFLICT_BOOST_PER_SIGNAL = 0.06;
    const CONFLICT_BOOST_MAX = 0.12;
    const DRAW_PRIOR_MATCHES = 6;
    const DRAW_POISSON_SHARE = 0.5;
    const DRAW_MIN = 0.05;
    const DRAW_MAX = 0.5;
    const MIN_EXPECTED_GOALS_SHARE = 0.1;
    const MIN_MARGIN_SPREAD = 0.5;
    const DEFAULT_METHOD = 'mix';
    const FORM_BLEND_WEIGHT = 0.28;
    const DOWNGRADE_WINNER_TO_DOUBLE_CHANCE = true;
    const NO_PICK = { result: null, market: 'none' };
    const POISSON_SPORTS = ['football', 'icehockey', 'handball'];
    const POISSON_TAIL_SIGMAS = 6;
    const PICK_THRESHOLDS = {
        winner: { 1: 0.50, 2: 0.56, 3: 0.64 },
        double_chance: { 1: 0.70, 2: 0.75, 3: 0.82 },
        draw: { 1: 0.27, 2: 0.30, 3: 0.32 }
    };


    // --- Reactive State & Audio/Event Helpers ---
    const state = {
        slip: null,
        filter: 'all',
        searchQuery: '',
        liveScores: {},
        soundEnabled: true,
        isScanning: false,
        savedSlips: {},
        savedListOpen: false
    };

    let audioCtx = null;
    function playChime(type) {
        if (!state.soundEnabled) return;
        try {
            const Ctx = window.AudioContext || window.webkitAudioContext;
            if (!Ctx) return;
            if (!audioCtx) audioCtx = new Ctx();
            if (audioCtx.state === 'suspended') audioCtx.resume();
            const now = audioCtx.currentTime;
            const notes = type === 'goal' ? [587.33, 880] : type === 'win' ? [523.25, 659.25, 783.99] : type === 'bad' ? [329.63, 261.63] : [440, 554.37];
            notes.forEach((freq, idx) => {
                const osc = audioCtx.createOscillator();
                const gain = audioCtx.createGain();
                osc.type = 'sine';
                osc.frequency.setValueAtTime(freq, now + idx * 0.09);
                gain.gain.setValueAtTime(0.06, now + idx * 0.09);
                gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.09 + 0.25);
                osc.connect(gain);
                gain.connect(audioCtx.destination);
                osc.start(now + idx * 0.09);
                osc.stop(now + idx * 0.09 + 0.26);
            });
        } catch (_) {}
    }

    function setAnalyst(text, tone = 'info') {
        if (assistantMsg) assistantMsg.textContent = text;
        if (assistantBanner) {
            assistantBanner.classList.remove('speaking', 'alert-warn', 'alert-danger');
            if (tone === 'speaking') assistantBanner.classList.add('speaking');
            else if (tone === 'warn') assistantBanner.classList.add('alert-warn');
            else if (tone === 'danger') assistantBanner.classList.add('alert-danger');
        }
    }

    function setLivePill() {}

    function logEvent(text, level = 'info') {
        if (!eventStream) return;
        const placeholder = eventStream.querySelector('.event-item.muted');
        if (placeholder) placeholder.remove();
        const row = document.createElement('div');
        row.className = 'event-item' + (level !== 'info' ? ' ' + level : '');
        const msgSpan = document.createElement('span');
        msgSpan.textContent = text;
        const timeSpan = document.createElement('span');
        timeSpan.className = 'event-time';
        timeSpan.textContent = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
        row.appendChild(msgSpan);
        row.appendChild(timeSpan);
        eventStream.prepend(row);
        while (eventStream.children.length > 60) eventStream.removeChild(eventStream.lastChild);
    }

    function showToast(title, body, level = 'info') {
        if (!toastContainer) return;
        const card = document.createElement('div');
        card.className = 'toast-card' + (level === 'goal' ? ' goal' : '');
        const tEl = document.createElement('div');
        tEl.className = 'toast-title';
        tEl.textContent = title;
        const bEl = document.createElement('div');
        bEl.textContent = body;
        card.appendChild(tEl);
        card.appendChild(bEl);
        toastContainer.appendChild(card);
        setTimeout(() => { card.style.opacity = '0'; setTimeout(() => card.remove(), 250); }, 4200);
    }

    function showConfirmModal({
        title = 'Confirm Action',
        message = 'Are you sure you want to continue?',
        confirmText = 'Confirm',
        cancelText = 'Cancel',
        tone = 'danger'
    } = {}) {
        return new Promise((resolve) => {
            const prevFocused = document.activeElement;
            const overlay = document.createElement('div');
            overlay.className = 'confirm-modal';
            overlay.setAttribute('role', 'dialog');
            overlay.setAttribute('aria-modal', 'true');

            const card = document.createElement('div');
            card.className = 'confirm-modal__card';

            const header = document.createElement('div');
            header.className = 'confirm-modal__header';

            const icon = document.createElement('div');
            icon.className = 'confirm-modal__icon' + (tone === 'info' ? ' info' : '');
            icon.setAttribute('aria-hidden', 'true');
            icon.textContent = tone === 'danger' ? '!' : 'i';

            const heading = document.createElement('h3');
            heading.className = 'confirm-modal__title';
            heading.textContent = title;
            const titleId = 'confirmModalTitle_' + Date.now();
            heading.id = titleId;
            overlay.setAttribute('aria-labelledby', titleId);

            header.appendChild(icon);
            header.appendChild(heading);

            const msgEl = document.createElement('p');
            msgEl.className = 'confirm-modal__msg';
            msgEl.textContent = message;

            const actions = document.createElement('div');
            actions.className = 'confirm-modal__actions';

            const cancelBtn = document.createElement('button');
            cancelBtn.type = 'button';
            cancelBtn.className = 'confirm-modal__btn';
            cancelBtn.textContent = cancelText;

            const confirmBtn = document.createElement('button');
            confirmBtn.type = 'button';
            confirmBtn.className = 'confirm-modal__btn ' + (tone === 'danger' ? 'danger' : 'primary');
            confirmBtn.textContent = confirmText;

            actions.appendChild(cancelBtn);
            actions.appendChild(confirmBtn);

            card.appendChild(header);
            card.appendChild(msgEl);
            card.appendChild(actions);
            overlay.appendChild(card);

            let settled = false;
            const close = (result) => {
                if (settled) return;
                settled = true;
                document.removeEventListener('keydown', onKeyDown);
                overlay.remove();
                if (prevFocused && typeof prevFocused.focus === 'function') prevFocused.focus();
                resolve(result);
            };

            const onKeyDown = (e) => {
                if (e.key === 'Escape') {
                    e.preventDefault();
                    close(false);
                }
            };

            overlay.addEventListener('click', (e) => {
                if (e.target === overlay) close(false);
            });
            cancelBtn.addEventListener('click', () => close(false));
            confirmBtn.addEventListener('click', () => close(true));
            document.addEventListener('keydown', onKeyDown);

            document.body.appendChild(overlay);
            confirmBtn.focus();
        });
    }


    // --- Custom Styled Select Dropdown Enhancer ---
    const enhancedSelects = new Map();
    function closeAllCustomSelects(exceptWrap = null) {
        enhancedSelects.forEach((entry, selectEl) => {
            if (entry.wrap !== exceptWrap && entry.wrap.classList.contains('open')) {
                entry.wrap.classList.remove('open', 'drop-up');
                entry.trigger.setAttribute('aria-expanded', 'false');
            }
        });
    }
    document.addEventListener('click', (e) => {
        if (!e.target.closest('.custom-select')) closeAllCustomSelects();
    });
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closeAllCustomSelects();
    });

    function enhanceSelect(selectEl) {
        if (!selectEl) return null;
        if (enhancedSelects.has(selectEl)) {
            enhancedSelects.get(selectEl).sync();
            return enhancedSelects.get(selectEl);
        }

        const wrap = document.createElement('div');
        wrap.className = 'custom-select';
        selectEl.parentNode.insertBefore(wrap, selectEl);
        wrap.appendChild(selectEl);
        selectEl.style.display = 'none';
        selectEl.tabIndex = -1;
        selectEl.setAttribute('aria-hidden', 'true');

        const trigger = document.createElement('button');
        trigger.type = 'button';
        trigger.className = 'custom-select__trigger';
        trigger.setAttribute('aria-haspopup', 'listbox');
        trigger.setAttribute('aria-expanded', 'false');
        if (selectEl.id) trigger.dataset.for = selectEl.id;

        const labelSpan = document.createElement('span');
        labelSpan.className = 'custom-select__label';

        const SVG_NS = 'http://www.w3.org' + '/2000/svg';
        const chevronSvg = document.createElementNS(SVG_NS, 'svg');
        chevronSvg.setAttribute('class', 'custom-select__chevron');
        chevronSvg.setAttribute('viewBox', '0 0 24 24');
        chevronSvg.setAttribute('fill', 'none');
        chevronSvg.setAttribute('stroke', 'currentColor');
        chevronSvg.setAttribute('stroke-width', '2.3');
        chevronSvg.setAttribute('stroke-linecap', 'round');
        chevronSvg.setAttribute('stroke-linejoin', 'round');
        chevronSvg.setAttribute('aria-hidden', 'true');
        const chevronPath = document.createElementNS(SVG_NS, 'polyline');
        chevronPath.setAttribute('points', '6 9 12 15 18 9');
        chevronSvg.appendChild(chevronPath);

        trigger.appendChild(labelSpan);
        trigger.appendChild(chevronSvg);

        const menu = document.createElement('div');
        menu.className = 'custom-select__menu';
        menu.setAttribute('role', 'listbox');

        wrap.appendChild(trigger);
        wrap.appendChild(menu);

        const sync = () => {
            const opts = Array.from(selectEl.options);
            const selectedOpt = opts[selectEl.selectedIndex] || opts[0];
            labelSpan.textContent = selectedOpt ? selectedOpt.textContent : '';
            menu.innerHTML = '';
            opts.forEach((opt, idx) => {
                const itemBtn = document.createElement('button');
                itemBtn.type = 'button';
                itemBtn.className = 'custom-select__option' + (idx === selectEl.selectedIndex ? ' selected' : '');
                itemBtn.setAttribute('role', 'option');
                itemBtn.setAttribute('aria-selected', String(idx === selectEl.selectedIndex));
                itemBtn.dataset.value = opt.value;

                const txt = document.createElement('span');
                txt.textContent = opt.textContent;

                const chkSvg = document.createElementNS(SVG_NS, 'svg');
                chkSvg.setAttribute('class', 'custom-select__check');
                chkSvg.setAttribute('viewBox', '0 0 24 24');
                chkSvg.setAttribute('fill', 'none');
                chkSvg.setAttribute('stroke', 'currentColor');
                chkSvg.setAttribute('stroke-width', '2.6');
                chkSvg.setAttribute('stroke-linecap', 'round');
                chkSvg.setAttribute('stroke-linejoin', 'round');
                chkSvg.setAttribute('aria-hidden', 'true');
                const chkPoly = document.createElementNS(SVG_NS, 'polyline');
                chkPoly.setAttribute('points', '20 6 9 17 4 12');
                chkSvg.appendChild(chkPoly);

                itemBtn.appendChild(txt);
                itemBtn.appendChild(chkSvg);

                itemBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    const changed = selectEl.value !== opt.value;
                    selectEl.value = opt.value;
                    sync();
                    closeAllCustomSelects();
                    trigger.focus();
                    if (changed) selectEl.dispatchEvent(new Event('change', { bubbles: true }));
                });
                menu.appendChild(itemBtn);
            });
        };

        trigger.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            const willOpen = !wrap.classList.contains('open');
            closeAllCustomSelects(wrap);
            if (willOpen) {
                sync();
                wrap.classList.add('open');
                trigger.setAttribute('aria-expanded', 'true');
                const rect = menu.getBoundingClientRect();
                if (rect.bottom > window.innerHeight - 12 && trigger.getBoundingClientRect().top > rect.height + 16) {
                    wrap.classList.add('drop-up');
                } else {
                    wrap.classList.remove('drop-up');
                }
                const activeItem = menu.querySelector('.custom-select__option.selected');
                if (activeItem) activeItem.scrollIntoView({ block: 'nearest' });
            } else {
                wrap.classList.remove('open', 'drop-up');
                trigger.setAttribute('aria-expanded', 'false');
            }
        });

        trigger.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
                e.preventDefault();
                const len = selectEl.options.length;
                if (len === 0) return;
                const dir = e.key === 'ArrowDown' ? 1 : -1;
                const nextIdx = (selectEl.selectedIndex + dir + len) % len;
                selectEl.selectedIndex = nextIdx;
                sync();
                selectEl.dispatchEvent(new Event('change', { bubbles: true }));
            }
        });

        const observer = new MutationObserver(() => sync());
        observer.observe(selectEl, { childList: true, subtree: true, attributes: true, attributeFilter: ['value'] });
        selectEl.addEventListener('change', sync);

        const parentLabel = selectEl.closest('label');
        if (parentLabel) {
            parentLabel.addEventListener('click', (e) => {
                if (e.target === parentLabel || e.target.classList.contains('field-label')) {
                    e.preventDefault();
                    trigger.click();
                }
            });
        }

        const entry = { wrap, trigger, menu, sync };
        enhancedSelects.set(selectEl, entry);
        sync();
        return entry;
    }

    function syncAllCustomSelects() {
        enhancedSelects.forEach((entry) => entry.sync());
    }

    // --- Populate Controls & Bind Topbar/Filter Events ---
    for (let tenths = 11; tenths <= 41; tenths++) {
        const odd = (tenths / 10).toFixed(1);
        const option = document.createElement('option');
        option.value = odd;
        option.text = 'Less than ' + odd + ' Odds';
        selOdds.appendChild(option);
    }

    function updateMarketOptions(selectElement) {
        selMarket.innerHTML = '';
        if (selectElement.value === 'football' || selectElement.value === 'icehockey' || selectElement.value === 'handball') {
            [
                ['winner', 'Winner'],
                ['double_chance', 'Double Chance'],
                ['draw', 'Draws']
            ].forEach(([val, label]) => {
                const opt = document.createElement('option');
                opt.value = val;
                opt.text = label;
                selMarket.appendChild(opt);
            });
        } else {
            const opt = document.createElement('option');
            opt.value = 'winner';
            opt.text = 'Winner';
            selMarket.appendChild(opt);
        }
    }
    selSport.addEventListener('change', function () { updateMarketOptions(this); });
    updateMarketOptions(selSport);
    document.querySelectorAll('select').forEach((s) => enhanceSelect(s));

    if (soundToggleBtn) {
        soundToggleBtn.addEventListener('click', () => {
            state.soundEnabled = !state.soundEnabled;
            soundToggleBtn.setAttribute('aria-pressed', String(state.soundEnabled));
            if (soundIconOn) soundIconOn.style.display = state.soundEnabled ? '' : 'none';
            if (soundIconOff) soundIconOff.style.display = state.soundEnabled ? 'none' : '';
            if (state.soundEnabled) playChime('info');
        });
    }

    if (presetQuickBtn) {
        presetQuickBtn.addEventListener('click', () => {
            flashBtnSpinner(presetQuickBtn);
            selSport.value = 'football';
            updateMarketOptions(selSport);
            selMarket.value = 'winner';
            selStrictness.value = '3';
            selSlipSize.value = '5';
            selOdds.value = '2.2';
            selMethod.value = 'mix';
            selSort.value = 'confidence';
            syncAllCustomSelects();
            setAnalyst('Applied Safe Preset: Football, Strict (64%+), 5 games, <2.2 odds, sorted by Edge %.', 'speaking');
            logEvent('Applied Safe Preset configuration', 'info');
        });
    }

    if (clearTickerBtn) {
        clearTickerBtn.addEventListener('click', () => {
            flashBtnSpinner(clearTickerBtn);
            if (eventStream) eventStream.innerHTML = '<span class="event-item muted">Event log cleared. Waiting for live events...</span>';
        });
    }

    if (statusFilters) {
        statusFilters.addEventListener('click', (e) => {
            const btn = e.target.closest('.pill-filter');
            if (!btn) return;
            state.filter = btn.dataset.filter || 'all';
            statusFilters.querySelectorAll('.pill-filter').forEach((b) => b.classList.toggle('active', b === btn));
            applyCardFilters();
        });
    }

    selSort.addEventListener('change', () => {
        if (state.slip && Array.isArray(state.slip.rawArray)) {
            renderActiveSlip(state.slip.rawArray, false);
        }
    });


    // --- Prediction Engine v3 (Dixon-Coles Poisson + Attack/Defense + Form + Streak) ---
    function mean(values) {
        return values.length === 0 ? 0 : values.reduce((s, v) => s + v, 0) / values.length;
    }

    function standardDeviation(values) {
        if (values.length === 0) return 0;
        const avg = mean(values);
        return Math.sqrt(mean(values.map((v) => (v - avg) ** 2)));
    }

    function recencyWeight(index) {
        const tier = Math.floor(index / RECENCY_TIER_SIZE);
        return RECENCY_TIER_WEIGHTS[Math.min(tier, RECENCY_TIER_WEIGHTS.length - 1)];
    }

    function ageWeight(dateSeconds) {
        const monthsAgo = (months) => {
            const day = new Date(Date.now());
            const dayOfMonth = day.getDate();
            day.setDate(1);
            day.setMonth(day.getMonth() - months);
            const lastDay = new Date(day.getFullYear(), day.getMonth() + 1, 0).getDate();
            day.setDate(Math.min(dayOfMonth, lastDay));
            return day.getTime() / 1000;
        };
        const tier = AGE_LIMITS_MONTHS.findIndex((m) => dateSeconds >= monthsAgo(m));
        return AGE_WEIGHTS[tier === -1 ? AGE_WEIGHTS.length - 1 : tier];
    }

    function matchWeight(match, index) {
        return recencyWeight(index) * ageWeight(match.date) * (match.competitionWeight ?? 1);
    }

    function weightedMean(values, weights, priorMean, priorWeight) {
        let weightSum = priorWeight;
        let total = priorMean * priorWeight;
        values.forEach((value, index) => {
            weightSum += weights[index];
            total += value * weights[index];
        });
        return weightSum > 0 ? total / weightSum : priorMean;
    }

    function normalCdf(z) {
        const t = 1 / (1 + 0.2316419 * Math.abs(z));
        const density = 0.3989423 * Math.exp(-z * z / 2);
        const tail = density * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
        return z > 0 ? 1 - tail : tail;
    }

    function poissonPmf(lambda, maxGoals) {
        const pmf = [Math.exp(-lambda)];
        for (let goals = 1; goals <= maxGoals; goals++) {
            pmf.push(pmf[goals - 1] * lambda / goals);
        }
        return pmf;
    }

    function capMargin(goalsFor, goalsAgainst, cap) {
        if (goalsFor - goalsAgainst > cap) return { goalsFor: goalsAgainst + cap, goalsAgainst };
        if (goalsAgainst - goalsFor > cap) return { goalsFor, goalsAgainst: goalsFor + cap };
        return { goalsFor, goalsAgainst };
    }

    function buildMetaLookup(meta) {
        const lookup = new Map();
        if (!meta || !meta.overall) return lookup;
        const lists = [meta.overall.home, meta.overall.away, meta.overall.h2h, meta.homeOnly, meta.awayOnly];
        lists.forEach((list) => (list || []).forEach((m) => {
            lookup.set(`${m.date}|${m.home}|${m.away}`, { weight: m.weight, tier: m.tier, code: m.code, type: m.type });
        }));
        return lookup;
    }

    function collectMatches(niceJson, sport) {
        const metaLookup = buildMetaLookup(niceJson.meta);
        const marginCap = MARGIN_CAP_BY_SPORT[sport] ?? Infinity;
        const { team1name, team2name } = niceJson.names;
        const { hometeams, awayteams, homescores, awayscores, gameDate } = niceJson;
        const team1 = [];
        const team2 = [];
        const headToHead = [];
        const seenHeadToHead = new Set();

        for (let index = 0; index < hometeams.length; index++) {
            const homeTeam = hometeams[index];
            const awayTeam = awayteams[index];
            const homeScore = Number(homescores[index]);
            const awayScore = Number(awayscores[index]);
            const date = Number(gameDate[index]);
            if (!Number.isFinite(homeScore) || !Number.isFinite(awayScore) || !Number.isFinite(date)) continue;

            const cappedHome = capMargin(homeScore, awayScore, marginCap);
            const info = metaLookup.get(`${date}|${homeTeam}|${awayTeam}`);
            const comp = {
                competitionWeight: info && Number.isFinite(info.weight) ? info.weight : 1,
                code: info ? info.code : null,
                type: info ? info.type : null,
                levelPenalty: sport === 'football' && info && info.tier ? LEVEL_MARGIN_PER_TIER * (info.tier - 1) : 0
            };
            const fromHome = { goalsFor: cappedHome.goalsFor, goalsAgainst: cappedHome.goalsAgainst, venue: 'home', date, ...comp };
            const fromAway = { goalsFor: cappedHome.goalsAgainst, goalsAgainst: cappedHome.goalsFor, venue: 'away', date, ...comp };

            const isHeadToHead = (homeTeam === team1name && awayTeam === team2name)
                || (homeTeam === team2name && awayTeam === team1name);
            if (isHeadToHead) {
                const dedupeKey = `${date}|${homeTeam}|${homeScore}|${awayScore}`;
                if (seenHeadToHead.has(dedupeKey)) continue;
                seenHeadToHead.add(dedupeKey);
                fromHome.levelPenalty = 0;
                fromAway.levelPenalty = 0;
                headToHead.push(homeTeam === team1name ? { ...fromHome, opponent: team2name } : { ...fromAway, opponent: team2name });
                team1.push(homeTeam === team1name ? { ...fromHome, opponent: team2name } : { ...fromAway, opponent: team2name });
                team2.push(homeTeam === team2name ? { ...fromHome, opponent: team1name } : { ...fromAway, opponent: team1name });
                continue;
            }

            if (homeTeam === team1name) team1.push({ ...fromHome, opponent: awayTeam });
            else if (awayTeam === team1name) team1.push({ ...fromAway, opponent: homeTeam });

            if (homeTeam === team2name) team2.push({ ...fromHome, opponent: awayTeam });
            else if (awayTeam === team2name) team2.push({ ...fromAway, opponent: homeTeam });
        }

        const newestFirst = (a, b) => b.date - a.date;
        const team1Sorted = team1.sort(newestFirst).slice(0, MAX_MATCHES_PER_TEAM);
        const team2Sorted = team2.sort(newestFirst).slice(0, MAX_MATCHES_PER_TEAM);

        const venueFromMeta = (rows, teamName, otherName, venue) => {
            const isHome = venue === 'home';
            const seen = new Set();
            const list = [];
            (rows || []).forEach((m) => {
                if ((isHome ? m.home : m.away) !== teamName) return;
                const date = Number(m.date), homeGoals = Number(m.homeGoals), awayGoals = Number(m.awayGoals);
                if (!Number.isFinite(date) || !Number.isFinite(homeGoals) || !Number.isFinite(awayGoals)) return;
                if (date < MIN_MATCH_DATE_SECONDS) return;
                const dedupeKey = `${date}|${m.home}|${m.away}`;
                if (seen.has(dedupeKey)) return;
                seen.add(dedupeKey);
                const capped = capMargin(homeGoals, awayGoals, marginCap);
                const opponent = isHome ? m.away : m.home;
                list.push({
                    goalsFor: isHome ? capped.goalsFor : capped.goalsAgainst,
                    goalsAgainst: isHome ? capped.goalsAgainst : capped.goalsFor,
                    venue, date, opponent,
                    competitionWeight: Number.isFinite(m.weight) ? m.weight : 1,
                    code: m.code ?? null,
                    type: m.type ?? null,
                    levelPenalty: sport === 'football' && m.tier && opponent !== otherName ? LEVEL_MARGIN_PER_TIER * (m.tier - 1) : 0
                });
            });
            return list.sort(newestFirst).slice(0, MAX_MATCHES_PER_TEAM);
        };

        const meta = niceJson.meta;
        let team1Home = venueFromMeta(meta && meta.homeOnly, team1name, team2name, 'home');
        let team2Away = venueFromMeta(meta && meta.awayOnly, team2name, team1name, 'away');
        if (team1Home.length === 0) team1Home = team1Sorted.filter((m) => m.venue === 'home');
        if (team2Away.length === 0) team2Away = team2Sorted.filter((m) => m.venue === 'away');

        return {
            team1: team1Sorted,
            team2: team2Sorted,
            headToHead: headToHead.sort(newestFirst),
            team1Home,
            team2Away
        };
    }


    const goalDiff = (match) => match.goalsFor - match.goalsAgainst;

    function teamResultForm(matches) {
        const values = matches.map((match) => Math.sign(goalDiff(match)));
        const weights = matches.map((match, index) => matchWeight(match, index));
        return weightedMean(values, weights, 0, FORM_PRIOR_MATCHES);
    }

    // Recent momentum streak over last 5 games (-1 to +1)
    function teamMomentumStreak(matches) {
        const recent = matches.slice(0, 5);
        if (recent.length === 0) return 0;
        let num = 0;
        let den = 0;
        recent.forEach((m, idx) => {
            const w = 1 / (idx + 1);
            num += Math.sign(goalDiff(m)) * w;
            den += w;
        });
        return den > 0 ? num / den : 0;
    }

    function resultFormScale(matches) {
        const margins = matches.map((match) => Math.abs(goalDiff(match))).filter((m) => m > 0);
        return margins.length === 0 ? 1 : mean(margins);
    }

    function estimateHomeAdvantage(teamLists) {
        let weightedSum = 0;
        let totalPairs = 0;
        teamLists.forEach((matches) => {
            const home = matches.filter((m) => m.venue === 'home').map(goalDiff);
            const away = matches.filter((m) => m.venue === 'away').map(goalDiff);
            if (home.length < MIN_VENUE_MATCHES_FOR_HFA || away.length < MIN_VENUE_MATCHES_FOR_HFA) return;
            const pairs = Math.min(home.length, away.length);
            weightedSum += ((mean(home) - mean(away)) / 2) * pairs;
            totalPairs += pairs;
        });
        if (totalPairs === 0) return 0;
        return (weightedSum / totalPairs) * (totalPairs / (totalPairs + HFA_PRIOR_MATCHES));
    }

    function neutralGoalDiff(match, homeAdvantage) {
        return goalDiff(match) - (match.levelPenalty ?? 0) - (match.venue === 'home' ? homeAdvantage : -homeAdvantage);
    }

    function teamStrength(matches, homeAdvantage) {
        const values = matches.map((match) => neutralGoalDiff(match, homeAdvantage));
        const weights = matches.map((match, index) => matchWeight(match, index));
        return weightedMean(values, weights, 0, FORM_PRIOR_MATCHES);
    }

    // Separate Attack & Defense rates adjusted for venue and division tier
    function teamAttackDefense(matches, homeAdvantage, baselinePerTeam) {
        const halfHfa = homeAdvantage / 2;
        const atkVals = matches.map((m) => Math.max(0, m.goalsFor - (m.levelPenalty ?? 0) / 2 - (m.venue === 'home' ? halfHfa : -halfHfa)));
        const defVals = matches.map((m) => Math.max(0, m.goalsAgainst + (m.levelPenalty ?? 0) / 2 + (m.venue === 'home' ? halfHfa : -halfHfa)));
        const weights = matches.map((m, idx) => matchWeight(m, idx));
        return {
            attack: weightedMean(atkVals, weights, baselinePerTeam, FORM_PRIOR_MATCHES),
            defense: weightedMean(defVals, weights, baselinePerTeam, FORM_PRIOR_MATCHES)
        };
    }

    function venueStrength(matches, prior) {
        const values = matches.map((match) => goalDiff(match) - (match.levelPenalty ?? 0));
        const weights = matches.map((match, index) => matchWeight(match, index));
        return weightedMean(values, weights, prior, VENUE_PRIOR_MATCHES);
    }

    function restDaysBefore(matches, kickoff) {
        if (!Number.isFinite(kickoff)) return null;
        const previous = matches.find((match) => match.date < kickoff);
        return previous ? (kickoff - previous.date) / 86400 : null;
    }

    function restPenalty(restDays, expectedTotal, sport) {
        if (restDays === null) return 0;
        const share = REST_MAX_PENALTY_SHARE_BY_SPORT[sport] ?? REST_MAX_PENALTY_SHARE_DEFAULT;
        const shortfall = Math.min(1, Math.max(0, (REST_DAYS_FULL - restDays) / (REST_DAYS_FULL - REST_DAYS_MAX_PENALTY)));
        return share * expectedTotal * shortfall;
    }

    function teamTempo(matches, fallbackTotal) {
        const totals = matches.map((match) => match.goalsFor + match.goalsAgainst);
        const weights = matches.map((match, index) => matchWeight(match, index));
        return weightedMean(totals, weights, fallbackTotal, FORM_PRIOR_MATCHES);
    }

    function commonOpponentMargin(team1, team2, homeAdvantage) {
        const averageByOpponent = (matches) => {
            const grouped = new Map();
            matches.forEach((match, index) => {
                const entry = grouped.get(match.opponent) || { total: 0, weight: 0 };
                const weight = matchWeight(match, index);
                entry.total += neutralGoalDiff(match, homeAdvantage) * weight;
                entry.weight += weight;
                grouped.set(match.opponent, entry);
            });
            return grouped;
        };
        const team1ByOpponent = averageByOpponent(team1);
        const team2ByOpponent = averageByOpponent(team2);
        const differences = [];
        const weights = [];
        team1ByOpponent.forEach((entry1, opponent) => {
            const entry2 = team2ByOpponent.get(opponent);
            if (!entry2) return;
            differences.push(entry1.total / entry1.weight - entry2.total / entry2.weight);
            weights.push(Math.min(1, entry1.weight, entry2.weight));
        });
        const effectiveCount = weights.reduce((sum, weight) => sum + weight, 0);
        return { margin: weightedMean(differences, weights, 0, 0), count: effectiveCount };
    }

    function headToHeadMargin(headToHead, homeAdvantage) {
        const values = headToHead.map((match) => neutralGoalDiff(match, homeAdvantage));
        const weights = headToHead.map((match, index) => matchWeight(match, index));
        const effectiveCount = headToHead.reduce((sum, match) => sum + ageWeight(match.date), 0);
        return { margin: weightedMean(values, weights, 0, 0), count: effectiveCount };
    }

    function teamDrawRate(matches, pooledRate) {
        const values = matches.map((match) => (match.goalsFor === match.goalsAgainst ? 1 : 0));
        const weights = matches.map((match, index) => matchWeight(match, index));
        return weightedMean(values, weights, pooledRate, DRAW_PRIOR_MATCHES);
    }

    function blendDrawRates(poisson, team1, team2) {
        const isDraw = (match) => (match.goalsFor === match.goalsAgainst ? 1 : 0);
        const pooledRate = mean([...team1, ...team2].map(isDraw));
        const matchupRate = (teamDrawRate(team1, pooledRate) + teamDrawRate(team2, pooledRate)) / 2;
        const blended = DRAW_POISSON_SHARE * poisson.draw + (1 - DRAW_POISSON_SHARE) * matchupRate;
        const draw = Math.min(DRAW_MAX, Math.max(DRAW_MIN, blended));
        const decisive = poisson.home + poisson.away;
        const scale = decisive > 0 ? (1 - draw) / decisive : 0;
        return { home: poisson.home * scale, draw, away: poisson.away * scale };
    }

    // Dixon-Coles low-score correlation adjustment on bivariate Poisson grid
    function poissonProbabilities(lambdaHome, lambdaAway, rho = 0) {
        const maxLambda = Math.max(lambdaHome, lambdaAway);
        const maxGoals = Math.ceil(maxLambda + POISSON_TAIL_SIGMAS * Math.sqrt(maxLambda)) + 3;
        const homePmf = poissonPmf(lambdaHome, maxGoals);
        const awayPmf = poissonPmf(lambdaAway, maxGoals);
        let home = 0, draw = 0, away = 0;
        for (let homeGoals = 0; homeGoals <= maxGoals; homeGoals++) {
            for (let awayGoals = 0; awayGoals <= maxGoals; awayGoals++) {
                let tau = 1;
                if (rho !== 0) {
                    if (homeGoals === 0 && awayGoals === 0) tau = 1 - lambdaHome * lambdaAway * rho;
                    else if (homeGoals === 0 && awayGoals === 1) tau = 1 + lambdaHome * rho;
                    else if (homeGoals === 1 && awayGoals === 0) tau = 1 + lambdaAway * rho;
                    else if (homeGoals === 1 && awayGoals === 1) tau = 1 - rho;
                }
                const probability = Math.max(0, homePmf[homeGoals] * awayPmf[awayGoals] * tau);
                if (homeGoals > awayGoals) home += probability;
                else if (homeGoals === awayGoals) draw += probability;
                else away += probability;
            }
        }
        const total = home + draw + away;
        return total > 0 ? { home: home / total, draw: draw / total, away: away / total } : { home: 0.34, draw: 0.32, away: 0.34 };
    }

    function marginProbabilities(expectedMargin, spread) {
        const home = normalCdf(expectedMargin / spread);
        return { home, draw: 0, away: 1 - home };
    }


    function predict(niceJson, sport, method = DEFAULT_METHOD, kickoff = null) {
        const { team1, team2, headToHead, team1Home, team2Away } = collectMatches(niceJson, sport);
        const enoughData = team1.length >= MIN_MATCHES_REQUIRED && team2.length >= MIN_MATCHES_REQUIRED;
        if (!enoughData) {
            return { enoughData, matches1: team1.length, matches2: team2.length };
        }

        const homeAdvantage = estimateHomeAdvantage([team1, team2]);
        const formMargin = teamStrength(team1, homeAdvantage) - teamStrength(team2, homeAdvantage);
        const common = commonOpponentMargin(team1, team2, homeAdvantage);
        const h2h = headToHeadMargin(headToHead, homeAdvantage);

        const commonWeight = COMMON_OPPONENT_MAX_WEIGHT * common.count / (common.count + COMMON_OPPONENT_PRIOR);
        const h2hWeight = HEAD2HEAD_MAX_WEIGHT * h2h.count / (h2h.count + HEAD2HEAD_PRIOR);
        const neutralMargin = (formMargin + commonWeight * common.margin + h2hWeight * h2h.margin)
            / (1 + commonWeight + h2hWeight);

        const allMatches = [...team1, ...team2];
        const formScale = resultFormScale(allMatches);
        const resultFormMargin = (teamResultForm(team1) - teamResultForm(team2)) * formScale;
        const streakMargin = (teamMomentumStreak(team1) - teamMomentumStreak(team2)) * formScale * STREAK_WEIGHT;

        let blendedMargin;
        if (method === 'goals') blendedMargin = neutralMargin;
        else if (method === 'form') blendedMargin = resultFormMargin + streakMargin;
        else blendedMargin = (1 - FORM_BLEND_WEIGHT) * neutralMargin + FORM_BLEND_WEIGHT * resultFormMargin + streakMargin;

        const latestLeagueCode = (matches) => (matches.find((m) => m.type === 'league' && m.code) || {}).code || null;
        const code1 = latestLeagueCode(team1);
        const sameLeague = code1 !== null && code1 === latestLeagueCode(team2);
        const connectionCount = sameLeague ? Math.max(common.count, SAME_LEAGUE_LINK_COUNT) : common.count;
        const linkTrust = MIN_LINK_TRUST + (1 - MIN_LINK_TRUST) * Math.min(1, connectionCount / SHARED_OPPONENTS_FOR_FULL_TRUST);
        const currentMargin = blendedMargin * linkTrust + homeAdvantage;

        const homeVenueStrength = venueStrength(team1Home, teamStrength(team1, homeAdvantage) + homeAdvantage);
        const awayVenueStrength = venueStrength(team2Away, teamStrength(team2, homeAdvantage) - homeAdvantage);
        const venueMargin = homeVenueStrength - awayVenueStrength - homeAdvantage;
        let expectedMargin = (1 - VENUE_FORM_WEIGHT) * currentMargin + VENUE_FORM_WEIGHT * venueMargin * linkTrust;

        const allTotals = allMatches.map((m) => m.goalsFor + m.goalsAgainst);
        const pooledTotal = mean(allTotals);
        const baselinePerTeam = Math.max(0.25, pooledTotal / 2);
        const ad1 = teamAttackDefense(team1, homeAdvantage, baselinePerTeam);
        const ad2 = teamAttackDefense(team2, homeAdvantage, baselinePerTeam);
        const adHome = (ad1.attack * ad2.defense) / baselinePerTeam + homeAdvantage / 2;
        const adAway = Math.max(0.05, (ad2.attack * ad1.defense) / baselinePerTeam - homeAdvantage / 2);
        const adMargin = (adHome - adAway) * linkTrust;
        expectedMargin = (1 - ATTACK_DEFENSE_WEIGHT) * expectedMargin + ATTACK_DEFENSE_WEIGHT * adMargin;

        const expectedTotal = (teamTempo(team1, pooledTotal) + teamTempo(team2, pooledTotal)) / 2;
        const restHome = restDaysBefore(team1, kickoff);
        const restAway = restDaysBefore(team2, kickoff);
        expectedMargin += restPenalty(restAway, expectedTotal, sport) - restPenalty(restHome, expectedTotal, sport);

        const minimumGoals = expectedTotal * MIN_EXPECTED_GOALS_SHARE;
        const expectedHomeGoals = Math.max(minimumGoals, (expectedTotal + expectedMargin) / 2);
        const expectedAwayGoals = Math.max(minimumGoals, (expectedTotal - expectedMargin) / 2);

        let probabilities;
        if (POISSON_SPORTS.includes(sport)) {
            const rho = DIXON_COLES_RHO_BY_SPORT[sport] ?? 0;
            probabilities = blendDrawRates(poissonProbabilities(expectedHomeGoals, expectedAwayGoals, rho), team1, team2);
        } else {
            const spread = Math.max(MIN_MARGIN_SPREAD, standardDeviation(allMatches.map(goalDiff)));
            probabilities = marginProbabilities(expectedHomeGoals - expectedAwayGoals, spread);
        }

        return {
            enoughData,
            matches1: team1.length,
            matches2: team2.length,
            expectedHomeGoals,
            expectedAwayGoals,
            probabilities,
            goalsMargin: neutralMargin,
            formMargin: resultFormMargin,
            commonMargin: common.margin,
            linkTrust,
            venueMargin,
            streakMargin,
            restDays: { home: restHome, away: restAway },
            commonCount: common.count,
            h2hCount: h2h.count,
            expectedTotal,
            headToHeadMargin: h2h.margin
        };
    }

    function conflictBoosts(calculated) {
        const boosts = { home: 0, away: 0 };
        const minMargin = CONFLICT_MARGIN_SHARE * (calculated.expectedTotal || 0);
        const signals = [
            { margin: calculated.commonMargin, count: calculated.commonCount, minCount: CONFLICT_MIN_COMMON_COUNT },
            { margin: calculated.headToHeadMargin, count: calculated.h2hCount, minCount: CONFLICT_MIN_H2H_COUNT }
        ];
        signals.forEach(({ margin, count, minCount }) => {
            if (!(count >= minCount) || !Number.isFinite(margin) || Math.abs(margin) <= minMargin) return;
            if (margin > 0) boosts.away += CONFLICT_BOOST_PER_SIGNAL;
            else boosts.home += CONFLICT_BOOST_PER_SIGNAL;
        });
        boosts.home = Math.min(boosts.home, CONFLICT_BOOST_MAX);
        boosts.away = Math.min(boosts.away, CONFLICT_BOOST_MAX);
        return boosts;
    }

    function pickResult(market, strictness, probabilities, boosts = { home: 0, away: 0 }) {
        const threshold = PICK_THRESHOLDS[market]?.[strictness];
        if (threshold === undefined) return NO_PICK;
        const { home, draw, away } = probabilities;

        if (market === 'winner') {
            if (home >= threshold + boosts.home && home > away) return { result: true, market: 'win' };
            if (away >= threshold + boosts.away && away > home) return { result: false, market: 'win' };
            if (DOWNGRADE_WINNER_TO_DOUBLE_CHANCE && draw > 0) {
                const doubleThreshold = PICK_THRESHOLDS.double_chance[strictness];
                const homeOrDraw = home + draw;
                const drawOrAway = draw + away;
                if (homeOrDraw >= doubleThreshold + boosts.home && homeOrDraw > drawOrAway) return { result: true, market: 'double' };
                if (drawOrAway >= doubleThreshold + boosts.away && drawOrAway > homeOrDraw) return { result: false, market: 'double' };
            }
            return NO_PICK;
        }
        if (market === 'double_chance') {
            const homeOrDraw = home + draw;
            const drawOrAway = draw + away;
            if (homeOrDraw >= threshold + boosts.home && homeOrDraw > drawOrAway) return { result: true, market: 'double' };
            if (drawOrAway >= threshold + boosts.away && drawOrAway > homeOrDraw) return { result: false, market: 'double' };
            return NO_PICK;
        }
        if (market === 'draw') return draw >= threshold ? { result: true, market: 'draw' } : NO_PICK;
        return NO_PICK;
    }

    function pickProbability(probabilities, pick) {
        const { home, draw, away } = probabilities;
        if (pick.market === 'double') return pick.result ? home + draw : draw + away;
        if (pick.market === 'draw') return draw;
        return pick.result ? home : away;
    }

    function outcomes(calculatedJson, matchJson) {
        const { team1name, team2name } = matchJson.names;
        const percent = (p) => Math.round(p * 100);
        const rounded = (v) => Math.round(v * 100) / 100;
        const pick = calculatedJson.enoughData
            ? pickResult(selMarket.value, Number(selStrictness.value), calculatedJson.probabilities, conflictBoosts(calculatedJson))
            : NO_PICK;
        const probabilities = calculatedJson.probabilities || { home: 0, draw: 0, away: 0 };
        const log = {
            model: MODEL_VERSION,
            team1: team1name,
            team2: team2name,
            score1: percent(probabilities.home),
            score2: percent(probabilities.away),
            sum1: rounded(calculatedJson.expectedHomeGoals || 0),
            sum2: rounded(calculatedJson.expectedAwayGoals || 0),
            master: rounded(calculatedJson.commonMargin || 0),
            head2head: rounded(calculatedJson.headToHeadMargin || 0),
            formGoals: rounded(calculatedJson.goalsMargin || 0),
            formResults: rounded(calculatedJson.formMargin || 0),
            venueEdge: rounded(calculatedJson.venueMargin || 0),
            streakEdge: rounded(calculatedJson.streakMargin || 0),
            draw: percent(probabilities.draw),
            trust: rounded(calculatedJson.linkTrust ?? 1),
            games1: calculatedJson.matches1,
            games2: calculatedJson.matches2,
            result: pick.result,
            market: pick.market
        };
        calculatedJson.result = pick.result;
        return log;
    }


    // --- Saved Slips API & Store ---
    const delay = (ms) => new Promise((r) => setTimeout(r, ms));
    let storeLock = Promise.resolve();

    async function fetchSavedRaw(strict = false) {
        return new Promise((resolve, reject) => {
            $.ajax({
                url: `${PASTE_URL}?saved`,
                method: 'GET',
                dataType: 'json',
                timeout: 8000,
                success: function (response) {
                    try {
                        if (response.Status === '200' && response.data && response.data.trim() !== '') {
                            resolve(JSON.parse(response.data));
                        } else if (strict && response.Status !== '200') {
                            reject(new Error('Saved results could not be read, Status ' + response.Status));
                        } else {
                            resolve({});
                        }
                    } catch (err) { reject(err); }
                },
                error: function (err) { reject(err); }
            });
        });
    }

    async function saveSavedRaw(payload) {
        return new Promise((resolve, reject) => {
            $.ajax({
                url: PASTE_URL,
                method: 'POST',
                data: { save: JSON.stringify(payload), pin: PASTE_PIN },
                dataType: 'json',
                timeout: 8000,
                success: function (response) { resolve(response); },
                error: function (err) { reject(err); }
            });
        });
    }

    async function changeStore(change) {
        const previous = storeLock;
        let release;
        storeLock = new Promise((r) => { release = r; });
        await previous;
        try {
            let lastError = null;
            for (let attempt = 1; attempt <= STORE_ATTEMPTS; attempt++) {
                try {
                    const stored = await fetchSavedRaw(true);
                    const outcome = change(stored);
                    if (outcome.done !== undefined) return outcome.done;
                    await saveSavedRaw(stored);
                    const check = await fetchSavedRaw(true);
                    if (outcome.verify(check)) return true;
                    lastError = new Error('Change not verified after save');
                } catch (err) { lastError = err; }
                if (attempt < STORE_ATTEMPTS) await delay(STORE_RETRY_DELAY_MS);
            }
            return false;
        } finally { release(); }
    }

    async function manageGame(action, datas = null, lastValue = null) {
        let filteredData = null;
        if (datas) {
            const oddsObject = datas.find((item) => item && item.odds);
            const odds = Object.keys(oddsObject?.odds || {}).map(Number);
            const result = datas.filter((item) => item && item.game && odds.includes(item.game.num));
            const lastKey = datas.find((item) => typeof item === 'string');
            result.push({ odds: oddsObject?.odds });
            result.push(lastKey);
            filteredData = result;
        }
        if (action === 'save') {
            if (!filteredData) return false;
            const code = filteredData[filteredData.length - 1];
            const times = filteredData.filter((i) => i.game && i.game.time).map((i) => parseInt(i.game.time, 10));
            if (times.length === 0) return false;
            const largestTime = Math.max(...times);
            const adjustedTime = new Date((largestTime + 3600) * 1000);
            const sameCode = (sub) => Array.isArray(sub) && sub[sub.length - 1] === code;
            const ok = await changeStore((stored) => {
                if (typeof code === 'string' && code !== '' && Object.values(stored).some(sameCode)) return { done: true };
                let isoString = adjustedTime.toISOString();
                for (let bump = 1; stored[isoString] !== undefined; bump++) {
                    isoString = new Date(adjustedTime.getTime() + bump).toISOString();
                }
                stored[isoString] = filteredData;
                return { verify: (check) => Array.isArray(check[isoString]) && check[isoString].length === filteredData.length };
            });
            if (ok) refreshSavedCount(true);
            return ok;
        } else if (action === 'get') {
            const storedData = await fetchSavedRaw(false);
            state.savedSlips = storedData || {};
            updateSavedBadge();
            return state.savedSlips;
        } else if (action === 'update') {
            if (!filteredData || typeof lastValue !== 'string' || lastValue === '') return false;
            const hasCode = (sub) => Array.isArray(sub) && String(sub[sub.length - 1] || '') === lastValue;
            const ok = await changeStore((stored) => {
                const keys = Object.keys(stored).filter((k) => hasCode(stored[k]));
                if (keys.length === 0) return { done: false };
                keys.forEach((k) => { stored[k] = filteredData; });
                return { verify: (check) => keys.some((k) => Array.isArray(check[k]) && check[k][check[k].length - 1] === filteredData[filteredData.length - 1]) };
            });
            if (ok) refreshSavedCount(true);
            return ok;
        } else if (action === 'delete') {
            const codes = Array.isArray(lastValue) ? lastValue.filter((c) => typeof c === 'string' && c !== '') : (typeof lastValue === 'string' && lastValue !== '' ? [lastValue] : []);
            if (codes.length === 0) return false;
            const codeSet = new Set(codes);
            const hasCode = (sub) => Array.isArray(sub) && codeSet.has(String(sub[sub.length - 1] || ''));
            const ok = await changeStore((stored) => {
                const keys = Object.keys(stored).filter((k) => hasCode(stored[k]));
                if (keys.length === 0) return { done: true };
                keys.forEach((k) => delete stored[k]);
                return { verify: (check) => !Object.values(check).some(hasCode) };
            });
            if (ok) refreshSavedCount(true);
            return ok;
        }
    }

    function updateSavedBadge() {
        if (!savedBadge) return;
        const n = Object.keys(state.savedSlips || {}).length;
        savedBadge.textContent = String(n);
    }

    async function refreshSavedCount(force = false) {
        try {
            if (force || Object.keys(state.savedSlips).length === 0) {
                await manageGame('get');
            } else {
                updateSavedBadge();
            }
        } catch (_) {}
    }


    // --- Reactive Slip Renderer & Live Polling Engine ---
    let liveScoreRun = 0;

    function evaluatePickState(liveScores, item) {
        if (!liveScores || liveScores.currenttime < Number(item.game.time) || (liveScores.home == null && liveScores.away == null)) {
            return { status: 'upcoming', correct: null, scoreText: 'Not yet started' };
        }
        const rawText = item.log.result
            ? `${liveScores.home}:${liveScores.away}`
            : `${liveScores.away}:${liveScores.home}`;
        const winOrDraw = /win\s+or\s+draw/i.test(item.game.statement);
        const justDraw = /(?<!win\s+or\s+)draw/i.test(item.game.statement);
        const homeSideWins = (liveScores.home > liveScores.away && item.log.result) || (liveScores.home < liveScores.away && !item.log.result);
        const drawn = liveScores.home == liveScores.away;
        const correct = winOrDraw ? (homeSideWins || drawn) : justDraw ? drawn : homeSideWins;
        const status = liveScores.live ? 'live' : (correct ? 'winning' : 'losing');
        return { status, correct, scoreText: rawText, live: liveScores.live, note: liveScores.statusNote || '' };
    }

    function updateFilterCountsAndSummary() {
        const cards = Array.from(resultEl.querySelectorAll('.match-card'));
        let all = cards.length, live = 0, winning = 0, losing = 0, upcoming = 0;
        cards.forEach((card) => {
            const st = card.dataset.state || 'upcoming';
            const isLive = card.dataset.live === '1';
            if (isLive) live++;
            if (st === 'winning') winning++;
            else if (st === 'losing') losing++;
            else upcoming++;
        });
        if (cntAll) cntAll.textContent = String(all);
        if (cntLive) cntLive.textContent = String(live);
        if (cntWin) cntWin.textContent = String(winning);
        if (cntLose) cntLose.textContent = String(losing);
        if (cntUp) cntUp.textContent = String(upcoming);

        const livePill = document.getElementById('summaryLiveScore');
        if (livePill && all > 0) {
            livePill.textContent = `${winning} Winning · ${losing} Behind · ${upcoming} Upcoming` + (live > 0 ? ` (${live} Live)` : '');
        }
        if (live > 0) setLivePill(true, `${live} Live`);
        else if (all > 0) setLivePill(false, `${winning}/${all} Winning`);
    }

    function applyCardFilters() {
        const cards = Array.from(resultEl.querySelectorAll('.match-card'));
        const q = (state.searchQuery || '').toLowerCase();
        cards.forEach((card) => {
            const st = card.dataset.state || 'upcoming';
            const isLive = card.dataset.live === '1';
            let matchFilter = true;
            if (state.filter === 'live') matchFilter = isLive;
            else if (state.filter === 'winning') matchFilter = st === 'winning';
            else if (state.filter === 'losing') matchFilter = st === 'losing';
            else if (state.filter === 'upcoming') matchFilter = st === 'upcoming';
            const matchQuery = !q || (card.textContent || '').toLowerCase().includes(q);
            card.style.display = matchFilter && matchQuery ? '' : 'none';
        });
    }

    function renderLiveScore(card, scoreEl, liveScores, item, prevSnapshot) {
        const evalState = evaluatePickState(liveScores, item);
        const prev = prevSnapshot || {};
        const prevTotal = (prev.home ?? 0) + (prev.away ?? 0);
        const currTotal = (liveScores.home ?? 0) + (liveScores.away ?? 0);

        if (evalState.status === 'upcoming') {
            scoreEl.className = 'score-badge';
            scoreEl.textContent = 'Not yet started';
            card.className = 'match-card';
            card.dataset.state = 'upcoming';
            card.dataset.live = '0';
            return evalState;
        }

        const stateClass = evalState.correct ? 'win' : 'lose';
        scoreEl.className = 'score-badge ' + stateClass;
        scoreEl.innerHTML = '';
        if (evalState.live) {
            const sp = document.createElement('span');
            sp.className = 'spinner-inline';
            scoreEl.appendChild(sp);
        }
        const txt = document.createElement('span');
        const statusWord = evalState.live ? (evalState.correct ? 'Winning' : 'Behind') : (evalState.correct ? 'Won' : 'Lost');
        txt.textContent = `${evalState.scoreText} · ${statusWord}` + (evalState.note ? ` (${evalState.note})` : '');
        scoreEl.appendChild(txt);

        card.className = 'match-card ' + (evalState.correct ? 'state-winning' : 'state-losing') + (evalState.live ? ' state-live' : '');
        card.dataset.state = evalState.correct ? 'winning' : 'losing';
        card.dataset.live = evalState.live ? '1' : '0';

        const feedLine = card.querySelector('.card-live-feed');
        if (feedLine) {
            const details = [];
            if (evalState.live) details.push('Live now');
            else details.push('Full time');
            if (evalState.note) details.push(evalState.note);
            details.push(evalState.correct ? 'Pick on track' : (evalState.live ? 'Pick currently behind' : 'Pick lost'));
            feedLine.textContent = details.join(' · ');
            feedLine.classList.add('active');
            feedLine.classList.toggle('lose', !evalState.correct);
        }

        if (prev.home !== undefined && prev.home !== null && currTotal > prevTotal) {
            card.classList.remove('goal-flash');
            void card.offsetWidth;
            card.classList.add('goal-flash');
            const msg = `GOAL! ${item.log.team1} ${liveScores.home}-${liveScores.away} ${item.log.team2} (${item.game.statement})`;
            logEvent(msg, evalState.correct ? 'goal' : 'warn');
            showToast(evalState.correct ? 'Goal — Pick On Track' : 'Goal Alert', msg, evalState.correct ? 'goal' : 'warn');
            playChime('goal');
        } else if (prev.correct !== null && prev.correct !== undefined && prev.correct !== evalState.correct) {
            const msg = evalState.correct
                ? `Pick flipped to WINNING: ${item.game.statement} (${evalState.scoreText})`
                : `Pick fell BEHIND: ${item.game.statement} (${evalState.scoreText})`;
            logEvent(msg, evalState.correct ? 'goal' : 'bad');
            playChime(evalState.correct ? 'win' : 'bad');
        }
        return evalState;
    }


    function buildWhyText(item) {
        const log = item.log || {};
        const t1 = log.team1 || 'Home';
        const t2 = log.team2 || 'Away';
        const fav = log.result === false ? t2 : t1;
        const lines = [];

        if (log.draw !== undefined && log.draw > 0) {
            lines.push(`Chances: ${t1} ${log.score1 ?? 0}% · Draw ${log.draw}% · ${t2} ${log.score2 ?? 0}%`);
        } else {
            lines.push(`Win chance: ${t1} ${log.score1 ?? 0}% vs ${t2} ${log.score2 ?? 0}%`);
        }

        if (log.sum1 != null && log.sum2 != null) {
            lines.push(`Expected score: ${t1} ${Number(log.sum1).toFixed(1)} – ${Number(log.sum2).toFixed(1)} ${t2}`);
        }

        const reasons = [];
        const describeEdge = (val, label) => {
            if (!Number.isFinite(val) || Math.abs(val) < 0.15) return;
            const leader = val > 0 ? t1 : t2;
            const strength = Math.abs(val) >= 1.2 ? 'strongly favors' : 'favors';
            reasons.push(`${label} ${strength} ${leader}`);
        };
        describeEdge(log.formResults, 'Recent match results');
        describeEdge(log.formGoals, 'Scoring & defense');
        describeEdge(log.master, 'Results vs shared opponents');
        describeEdge(log.head2head, 'Head-to-head history');
        describeEdge(log.venueEdge, 'Home/away record');
        describeEdge(log.streakEdge, 'Current winning streak');

        if (reasons.length > 0) {
            lines.push('');
            lines.push('Why ' + fav + ':');
            reasons.forEach((r) => lines.push('• ' + r));
        }
        if (log.games1 || log.games2) {
            const conf = Math.round((log.trust ?? 1) * 100);
            lines.push('');
            lines.push(`Based on ${log.games1 || 0} recent ${t1} games & ${log.games2 || 0} ${t2} games (${conf}% data reliability).`);
        }
        return lines.join('\n');
    }

    function buildRebookPayloadFromSlip(gamesList) {
        const payload = {};
        const inferredSport = selSport ? selSport.value : 'football';
        gamesList.forEach((item, idx) => {
            const g = item.game || {};
            const l = item.log || {};
            const homeT = l.team1 || (g.statement ? g.statement.split(/\s+to\s+/i)[0] : 'Home');
            const awayT = l.team2 || (g.statement ? g.statement.split(/\s+(?:win|draw|or)\s+/i).pop() : 'Away');
            const st = String(g.statement || '');
            let outcome = l.result ? 'Home' : 'Away';
            if (/\bdraw\b/i.test(st) && !/win\s+or\s+draw/i.test(st)) {
                outcome = 'Draw';
            } else if (/win\s+or\s+draw/i.test(st) || l.market === 'double') {
                outcome = l.result ? 'Home or Draw' : 'Draw or Away';
            }
            const formattedTime = g.time
                ? new Date(Number(g.time) * 1000).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true })
                : '';
            payload['NO' + idx] = {
                key: g.key,
                home: homeT,
                away: awayT,
                time: formattedTime,
                outcome,
                gameNo: g.num || (idx + 1)
            };
        });
        return { data: payload, game: inferredSport, setOdd: '100' };
    }

    async function rebookSlipWithoutGame(array, removeGameNum) {
        const odds = array.find((item) => item && item.odds)?.odds || {};
        const oldKey = array[array.length - 1];
        const remaining = array.filter((item) => item && item.game && item.log && odds[item.game.num] && item.game.num !== removeGameNum);
        if (remaining.length === 0) {
            showToast('Cannot Remove', 'At least 1 game must remain on the slip to rebook.', 'warn');
            return;
        }
        const reqBody = buildRebookPayloadFromSlip(remaining);
        const resp = await new Promise((resolve, reject) => {
            $.ajax({
                url: BOOKING_URL,
                xhrFields: { withCredentials: false },
                crossOrigin: true,
                data: JSON.stringify(reqBody),
                type: 'POST',
                contentType: 'application/json',
                timeout: 18000,
                success: (r) => resolve(r),
                error: (err) => reject(err)
            });
        });
        if (!resp || (resp.message !== 'Success' && resp.innerMsg !== 'Invalid') || !resp.data || !resp.data.shareCode) {
            throw new Error((resp && (resp.innerMsg || resp.message)) || 'SportyBet did not return a new booking code.');
        }
        const newShareCode = resp.data.shareCode;
        const newGamesBooked = resp.gamesBooked || {};
        const debugKeys = Array.isArray(resp.debug) ? resp.debug : [];
        const keptItems = debugKeys.length > 0
            ? remaining.filter((it) => debugKeys.includes(it.game.key) && newGamesBooked[it.game.num])
            : remaining.filter((it) => newGamesBooked[it.game.num]);
        if (keptItems.length === 0) {
            throw new Error('Remaining selections are no longer bookable on SportyBet.');
        }
        const newOddsObj = {};
        keptItems.forEach((it) => { newOddsObj[it.game.num] = newGamesBooked[it.game.num]; });
        const newSnapshot = [...keptItems, { odds: newOddsObj }, newShareCode];
        await renderActiveSlip(newSnapshot, false);
        if (typeof onSlipBookedSporty === 'function') {
            onSlipBookedSporty(newShareCode, newSnapshot, Number(resp.totalOdds || 0));
        }
        if (typeof oldKey === 'string' && oldKey !== '') {
            const updated = await manageGame('update', newSnapshot, oldKey).catch(() => false);
            if (!updated) await manageGame('save', newSnapshot).catch(() => false);
        }
        playChime('win');
        logEvent(`Rebooked slip as ${newShareCode} (${keptItems.length} games, ${resp.totalOdds || ''}x odds)`, 'goal');
        setAnalyst(`Removed game and rebooked ${keptItems.length} picks (New Code: ${newShareCode}, Total Odds: ${resp.totalOdds || ''}).`, 'speaking');
        showToast('Rebooked Slip', `New SportyBet code: ${newShareCode} (${keptItems.length} games)`, 'goal');
    }

    async function renderActiveSlip(array, logLoad = true) {
        state.slip = { rawArray: array };
        state.savedListOpen = false;
        const odds = array.find((item) => item && item.odds)?.odds || {};
        const oddsLength = Object.keys(odds).length;
        const key = array[array.length - 1];
        let calcOdds = 1;
        const hold = [];
        const firstChecks = [];

        const validGames = array.filter((item) => item && item.game && item.log && odds[item.game.num]);
        const sortOrder = selSort.value;
        if (sortOrder === 'time') {
            validGames.sort((a, b) => Number(a.game.time) - Number(b.game.time));
        } else if (sortOrder === 'odds') {
            validGames.sort((a, b) => (odds[a.game.num] || Infinity) - (odds[b.game.num] || Infinity));
        } else if (sortOrder === 'confidence') {
            const conf = (it) => {
                const l = it.log || {};
                if (l.market === 'double') return l.result ? (l.score1 + l.draw) : (l.draw + l.score2);
                if (l.market === 'draw') return l.draw;
                return l.result ? l.score1 : l.score2;
            };
            validGames.sort((a, b) => conf(b) - conf(a));
        }

        validGames.forEach((item) => {
            calcOdds *= Number(odds[item.game.num]) || 1;
        });

        if (slipSummaryBar) {
            slipSummaryBar.style.display = '';
            slipSummaryBar.innerHTML = '';
            const metrics = document.createElement('div');
            metrics.className = 'summary-metrics';

            const addMetric = (label, val, cls = '', id = '') => {
                const b = document.createElement('div');
                b.className = 'metric-block';
                const l = document.createElement('span');
                l.className = 'metric-label';
                l.textContent = label;
                const v = document.createElement('span');
                v.className = 'metric-val' + (cls ? ' ' + cls : '');
                if (id) v.id = id;
                v.textContent = val;
                b.appendChild(l);
                b.appendChild(v);
                metrics.appendChild(b);
            };
            addMetric('Booking Code', key || 'N/A', 'accent');
            addMetric('Selections', `${validGames.length} / ${oddsLength}`);
            addMetric('Total Odds', calcOdds.toFixed(2), 'accent');
            addMetric('Live Tracker', 'Checking...', '', 'summaryLiveScore');
            slipSummaryBar.appendChild(metrics);

            const actions = document.createElement('div');
            actions.className = 'summary-actions';

            const backBtn = document.createElement('button');
            backBtn.type = 'button';
            backBtn.className = 'slip-btn';
            backBtn.textContent = '← All Saved Slips';
            backBtn.addEventListener('click', withBtnSpinner(backBtn, '', openSavedSlipsView));
            actions.appendChild(backBtn);

            if (typeof key === 'string' && key !== '') {
                const copyBtn = document.createElement('button');
                copyBtn.type = 'button';
                copyBtn.className = 'slip-btn';
                copyBtn.textContent = 'Copy Code';
                copyBtn.addEventListener('click', () => {
                    flashBtnSpinner(copyBtn);
                    navigator.clipboard?.writeText(key);
                    showToast('Copied Code', `Sportybet code ${key} copied to clipboard.`);
                });
                actions.appendChild(copyBtn);

                const playLink = document.createElement('a');
                playLink.className = 'slip-btn play';
                playLink.href = `https://www.sportybet.com?shareCode=${encodeURIComponent(key)}&c=ng`;
                playLink.target = '_blank';
                playLink.rel = 'noopener noreferrer';
                playLink.textContent = 'Play on Sportybet';
                actions.appendChild(playLink);

                const delBtn = document.createElement('button');
                delBtn.type = 'button';
                delBtn.id = 'delete-saved';
                delBtn.className = 'slip-btn danger';
                delBtn.style.display = 'none';
                delBtn.textContent = 'Delete Slip';
                actions.appendChild(delBtn);
            }
            slipSummaryBar.appendChild(actions);
        }

        resultEl.innerHTML = '';
        const grid = document.createElement('div');
        grid.className = 'matches-grid';
        resultEl.appendChild(grid);

        validGames.forEach((item, index) => {
            const gameOdds = odds[item.game.num];
            const card = document.createElement('article');
            card.className = 'match-card';
            card.id = String(item.game.num);
            card.dataset.state = 'upcoming';
            card.dataset.live = '0';

            const top = document.createElement('div');
            top.className = 'card-top';
            const numSpan = document.createElement('span');
            numSpan.className = 'card-num';
            numSpan.textContent = `#${index + 1}`;
            const leagueSpan = document.createElement('span');
            leagueSpan.className = 'card-league';
            leagueSpan.textContent = item.game.league || '';
            const oddChip = document.createElement('span');
            oddChip.className = 'odd-chip';
            oddChip.textContent = `@ ${gameOdds}`;
            top.appendChild(numSpan);
            top.appendChild(leagueSpan);
            top.appendChild(oddChip);
            card.appendChild(top);

            const pickDiv = document.createElement('div');
            pickDiv.className = 'card-pick';
            pickDiv.textContent = item.game.statement;
            card.appendChild(pickDiv);

            const metaRow = document.createElement('div');
            metaRow.className = 'card-meta-row';
            const timeSpan = document.createElement('span');
            timeSpan.textContent = formatTime(item.game.time);
            const xgSpan = document.createElement('span');
            xgSpan.textContent = (item.log.sum1 != null && item.log.sum2 != null) ? `Est. Score ${Number(item.log.sum1).toFixed(1)} - ${Number(item.log.sum2).toFixed(1)}` : '';
            metaRow.appendChild(timeSpan);
            metaRow.appendChild(xgSpan);
            card.appendChild(metaRow);

            const probWrap = document.createElement('div');
            probWrap.className = 'prob-bar-wrap';
            const track = document.createElement('div');
            track.className = 'prob-track';
            const fill = document.createElement('div');
            fill.className = 'prob-fill';
            const edgePct = item.log.market === 'double'
                ? (item.log.result ? (item.log.score1 + item.log.draw) : (item.log.draw + item.log.score2))
                : item.log.market === 'draw' ? item.log.draw : (item.log.result ? item.log.score1 : item.log.score2);
            fill.style.width = `${Math.min(100, Math.max(0, edgePct || 0))}%`;
            track.appendChild(fill);
            const probLbl = document.createElement('span');
            probLbl.className = 'prob-label';
            probLbl.textContent = `${edgePct || 0}% win chance`;
            probWrap.appendChild(track);
            probWrap.appendChild(probLbl);
            card.appendChild(probWrap);

            const footer = document.createElement('div');
            footer.className = 'card-footer';
            const scoreBadge = document.createElement('span');
            scoreBadge.className = 'score-badge';
            scoreBadge.id = `score-${item.game.key}`;
            scoreBadge.textContent = 'Checking...';
            footer.appendChild(scoreBadge);

            const cardActions = document.createElement('div');
            cardActions.className = 'card-actions';

            const whyBtn = document.createElement('button');
            whyBtn.type = 'button';
            whyBtn.className = 'card-btn';
            whyBtn.textContent = 'Why';
            const whyDrawer = document.createElement('div');
            whyDrawer.className = 'why-drawer';
            whyDrawer.textContent = buildWhyText(item);
            whyBtn.addEventListener('click', () => { whyDrawer.classList.toggle('open'); });

            const h2hLink = document.createElement('a');
            h2hLink.className = 'card-btn';
            h2hLink.href = `https://www.livescore.in/match/${item.game.key}/#/h2h/overall`;
            h2hLink.target = '_blank';
            h2hLink.rel = 'noopener noreferrer';
            h2hLink.textContent = 'H2H';

            cardActions.appendChild(whyBtn);
            cardActions.appendChild(h2hLink);

            if (validGames.length > 1) {
                const rmGameBtn = document.createElement('button');
                rmGameBtn.type = 'button';
                rmGameBtn.className = 'card-btn danger';
                rmGameBtn.title = 'Remove this game and rebook remaining picks';
                rmGameBtn.textContent = 'Remove';
                rmGameBtn.addEventListener('click', withBtnSpinner(rmGameBtn, 'Rebooking...', async () => {
                    try {
                        await rebookSlipWithoutGame(array, item.game.num);
                    } catch (err) {
                        console.error(err);
                        showToast('Rebook Failed', err && err.message ? err.message : 'Could not rebook remaining games.', 'warn');
                        logEvent(`Rebook failed after removing ${item.game.statement}: ${err && err.message ? err.message : 'error'}`, 'bad');
                    }
                }));
                cardActions.appendChild(rmGameBtn);
            }
            footer.appendChild(cardActions);
            const liveFeedEl = document.createElement('div');
            liveFeedEl.className = 'card-live-feed';
            card.appendChild(liveFeedEl);
            card.appendChild(footer);
            card.appendChild(whyDrawer);
            grid.appendChild(card);

            firstChecks.push((async () => {
                const liveScores = await checkLiveScores(item.game.key);
                const evalState = renderLiveScore(card, scoreBadge, liveScores, item, state.liveScores[item.game.key]);
                state.liveScores[item.game.key] = { home: liveScores.home, away: liveScores.away, correct: evalState.correct };
                if (evalState.status === 'upcoming' || liveScores.live) hold.push(item);
                updateFilterCountsAndSummary();
            })());
        });

        updateFilterCountsAndSummary();
        applyCardFilters();
        if (logLoad) {
            logEvent(`Loaded slip ${key || ''} (${validGames.length} games, ${calcOdds.toFixed(2)}x odds)`, 'info');
            setAnalyst(`Tracking ${validGames.length} selections on slip ${key || ''} (${calcOdds.toFixed(2)}x total odds).`, 'speaking');
        }

        const deleteButton = document.getElementById('delete-saved');
        function updateDeleteButton() {
            if (!deleteButton) return;
            const startedBefore = Date.now() / 1000 - MIN_HOURS_AFTER_KICKOFF * 3600;
            const allPlayed = validGames.length > 0 && hold.length === 0 && validGames.every((item) => Number(item.game.time) <= startedBefore);
            deleteButton.style.display = allPlayed ? 'inline-flex' : 'none';
        }
        if (deleteButton) {
            deleteButton.onclick = async () => {
                const confirmed = await showConfirmModal({
                    title: 'Delete Saved Slip?',
                    message: `Delete saved slip (${key})? All ${validGames.length} games have finished.`,
                    confirmText: 'Delete Slip',
                    cancelText: 'Keep Slip',
                    tone: 'danger'
                });
                if (!confirmed) return;
                deleteButton.disabled = true;
                deleteButton.textContent = 'Deleting...';
                let removed = false;
                try { removed = await manageGame('delete', null, key); } catch (err) { console.error(err); }
                if (removed) {
                    liveScoreRun++;
                    if (slipSummaryBar) slipSummaryBar.style.display = 'none';
                    resultEl.innerHTML = '<div class="alert-banner success">Saved slip deleted.';
                    logEvent(`Deleted finished slip ${key}`, 'info');
                } else {
                    deleteButton.disabled = false;
                    deleteButton.textContent = 'Delete Slip';
                    showToast('Delete Failed', 'Could not delete this slip right now.');
                }
            };
        }

        async function updateLiveScores() {
            const uniqueHold = [...new Set(hold)].filter((item) => item.game && item.log && odds[item.game.num]);
            const nextHold = [];
            await Promise.all(uniqueHold.map(async (item) => {
                const liveScores = await checkLiveScores(item.game.key);
                const card = document.getElementById(String(item.game.num));
                const scoreBadge = document.getElementById(`score-${item.game.key}`);
                if (card && scoreBadge) {
                    const evalState = renderLiveScore(card, scoreBadge, liveScores, item, state.liveScores[item.game.key]);
                    state.liveScores[item.game.key] = { home: liveScores.home, away: liveScores.away, correct: evalState.correct };
                    if (evalState.status === 'upcoming' || liveScores.live) nextHold.push(item);
                }
            }));
            updateFilterCountsAndSummary();
            applyCardFilters();
            return nextHold;
        }

        const runId = ++liveScoreRun;
        Promise.allSettled(firstChecks).then(() => { if (runId === liveScoreRun) updateDeleteButton(); });
        (async () => {
            await Promise.allSettled([...firstChecks, delay(LIVE_POLL_INTERVAL_MS)]);
            while (runId === liveScoreRun && hold.length > 0 && hold.some((it) => document.getElementById(`score-${it.game.key}`))) {
                const [nextHold] = await Promise.all([updateLiveScores(), delay(LIVE_POLL_INTERVAL_MS)]);
                if (runId !== liveScoreRun) return;
                hold = nextHold;
                updateDeleteButton();
            }
        })().catch((err) => console.error(err));
    }


    // --- Saved Slips Drawer & Scanner Engine ---
    function withBtnSpinner(btn, busyText, fn) {
        return async (...args) => {
            if (!btn || btn.dataset.busy === '1') return;
            btn.dataset.busy = '1';
            const prevHtml = btn.innerHTML;
            const prevDisabled = btn.disabled;
            btn.disabled = true;
            btn.innerHTML = `<span class="spinner-inline"></span>${busyText ? ' ' + busyText : ''}`;
            try {
                return await fn(...args);
            } finally {
                btn.dataset.busy = '0';
                btn.disabled = prevDisabled;
                if (btn.isConnected) btn.innerHTML = prevHtml;
            }
        };
    }

    function flashBtnSpinner(btn) {
        if (!btn || btn.dataset.busy === '1') return;
        btn.dataset.busy = '1';
        const prevHtml = btn.innerHTML;
        btn.innerHTML = '<span class="spinner-inline"></span>';
        setTimeout(() => {
            btn.dataset.busy = '0';
            if (btn.isConnected) btn.innerHTML = prevHtml;
        }, 260);
    }

    async function evaluateSavedSlipDot(games) {
        if (!Array.isArray(games) || games.length === 0) return 'gray';
        let anyWon = false;
        let anyLost = false;
        let anyLive = false;
        await Promise.all(games.map(async (item) => {
            try {
                const liveScores = await checkLiveScores(item.game.key);
                const ev = evaluatePickState(liveScores, item);
                if (ev.status === 'live') anyLive = true;
                else if (ev.status === 'winning') anyWon = true;
                else if (ev.status === 'losing') anyLost = true;
            } catch (_) {}
        }));
        if (anyLost) return 'red';
        if (anyLive) return 'yellow';
        if (anyWon) return 'green';
        return 'gray';
    }
    async function openSavedSlipsView() {
        state.savedListOpen = true;
        if (slipSummaryBar) slipSummaryBar.style.display = 'none';
        resultEl.innerHTML = '<div id="status"><span class="spinner-inline"></span> Loading saved slips...</div>';
        try {
            const allData = await manageGame('get');
            let entries = Object.entries(allData || {}).reverse();
            resultEl.innerHTML = '';
            if (entries.length === 0) {
                resultEl.innerHTML = '<div class="empty-hero"><span class="empty-badge">SAVED SLIPS</span><h2>No saved slips found</h2><p>Run a scan to generate and auto-save a new booking slip.</p></div>';
                return;
            }
            const selectedCodes = new Set();
            const dotStateByCode = new Map();
            const wrap = document.createElement('div');
            wrap.className = 'saved-picker';

            const toolbar = document.createElement('div');
            toolbar.className = 'saved-toolbar';
            const filterInput = document.createElement('input');
            filterInput.type = 'text';
            filterInput.className = 'saved-search';
            filterInput.placeholder = 'Filter saved slips by code or team name...';
            toolbar.appendChild(filterInput);

            const selectAllLabel = document.createElement('label');
            selectAllLabel.className = 'toggle-row';
            selectAllLabel.style.padding = '7px 10px';
            const selectAllSpan = document.createElement('span');
            const selectAllStrong = document.createElement('strong');
            selectAllStrong.textContent = 'Select All';
            selectAllSpan.appendChild(selectAllStrong);
            const selectAllInput = document.createElement('input');
            selectAllInput.type = 'checkbox';
            selectAllInput.id = 'savedSelectAllToggle';
            const selectAllSwitch = document.createElement('span');
            selectAllSwitch.className = 'toggle-switch';
            selectAllSwitch.setAttribute('aria-hidden', 'true');
            selectAllLabel.appendChild(selectAllSpan);
            selectAllLabel.appendChild(selectAllInput);
            selectAllLabel.appendChild(selectAllSwitch);
            toolbar.appendChild(selectAllLabel);

            const bulkDelBtn = document.createElement('button');
            bulkDelBtn.type = 'button';
            bulkDelBtn.className = 'slip-btn danger';
            bulkDelBtn.style.display = 'none';
            bulkDelBtn.textContent = 'Delete Selected (0)';
            toolbar.appendChild(bulkDelBtn);
            wrap.appendChild(toolbar);

            const list = document.createElement('div');
            list.className = 'saved-list';
            wrap.appendChild(list);
            resultEl.appendChild(wrap);

            const syncBulkUi = () => {
                const n = selectedCodes.size;
                bulkDelBtn.style.display = n > 0 ? 'inline-flex' : 'none';
                bulkDelBtn.textContent = `Delete Selected (${n})`;
                const visibleCodes = Array.from(list.querySelectorAll('.saved-card')).map((el) => el.dataset.code).filter(Boolean);
                if (selectAllInput) {
                    selectAllInput.checked = visibleCodes.length > 0 && visibleCodes.every((c) => selectedCodes.has(c));
                }
            };

            const deleteCodes = async (codesToDelete) => {
                const clean = codesToDelete.filter(Boolean);
                if (clean.length === 0) return;
                const ok = await manageGame('delete', null, clean);
                if (ok) {
                    const rmSet = new Set(clean);
                    entries = entries.filter(([, sub]) => !(Array.isArray(sub) && rmSet.has(String(sub[sub.length - 1] || ''))));
                    clean.forEach((c) => selectedCodes.delete(c));
                    if (entries.length === 0) {
                        resultEl.innerHTML = '<div class="empty-hero"><span class="empty-badge">SAVED SLIPS</span><h2>No saved slips found</h2><p>Run a scan to generate and auto-save a new booking slip.</p></div>';
                        return;
                    }
                    renderCards(filterInput.value);
                    showToast('Deleted', `Removed ${clean.length} saved slip(s).`);
                } else {
                    showToast('Delete Failed', 'Could not delete saved slip(s) right now.');
                }
            };

            bulkDelBtn.addEventListener('click', withBtnSpinner(bulkDelBtn, 'Deleting...', async () => {
                const count = selectedCodes.size;
                if (count === 0) return;
                const confirmed = await showConfirmModal({
                    title: `Delete ${count} Saved Slip${count > 1 ? 's' : ''}?`,
                    message: `Remove ${count} selected saved slip${count > 1 ? 's' : ''} permanently? This cannot be undone.`,
                    confirmText: `Delete ${count} Slip${count > 1 ? 's' : ''}`,
                    cancelText: 'Cancel',
                    tone: 'danger'
                });
                if (!confirmed) return;
                await deleteCodes(Array.from(selectedCodes));
            }));

            const renderCards = (query = '') => {
                list.innerHTML = '';
                const q = query.trim().toLowerCase();
                entries.forEach(([expiryKey, subArray]) => {
                    if (!Array.isArray(subArray) || subArray.length === 0) return;
                    const code = String(subArray[subArray.length - 1] || '');
                    const games = subArray.filter((it) => it && it.game && it.log);
                    const teamsText = games.map((g) => `${g.log.team1} ${g.log.team2}`).join(' ');
                    if (q && !code.toLowerCase().includes(q) && !teamsText.toLowerCase().includes(q)) return;

                    const oddsObj = subArray.find((it) => it && it.odds)?.odds || {};
                    const totalOdds = games.reduce((acc, g) => acc * (Number(oddsObj[g.game.num]) || 1), 1);

                    const card = document.createElement('div');
                    card.className = 'saved-card' + (selectedCodes.has(code) ? ' selected' : '');
                    card.dataset.code = code;
                    card.setAttribute('role', 'button');
                    card.tabIndex = 0;

                    const topRow = document.createElement('div');
                    topRow.className = 'saved-card-top';

                    const leftGroup = document.createElement('div');
                    leftGroup.className = 'saved-card-left';

                    const dot = document.createElement('span');
                    dot.className = 'status-dot ' + (dotStateByCode.get(code) || 'gray');

                    const cDiv = document.createElement('div');
                    cDiv.className = 'saved-code';
                    cDiv.textContent = code || 'Unknown Code';

                    leftGroup.appendChild(dot);
                    leftGroup.appendChild(cDiv);

                    const rightGroup = document.createElement('div');
                    rightGroup.className = 'saved-card-left';

                    const selToggle = document.createElement('label');
                    selToggle.className = 'saved-select-toggle';
                    selToggle.title = 'Select slip';
                    const selChk = document.createElement('input');
                    selChk.type = 'checkbox';
                    selChk.checked = selectedCodes.has(code);
                    const selPill = document.createElement('span');
                    selPill.className = 'saved-select-pill';
                    selToggle.appendChild(selChk);
                    selToggle.appendChild(selPill);
                    selToggle.addEventListener('click', (e) => e.stopPropagation());
                    selChk.addEventListener('change', () => {
                        if (selChk.checked) selectedCodes.add(code);
                        else selectedCodes.delete(code);
                        card.classList.toggle('selected', selChk.checked);
                        syncBulkUi();
                    });

                    const delBtn = document.createElement('button');
                    delBtn.type = 'button';
                    delBtn.className = 'saved-del-btn';
                    delBtn.textContent = 'Delete';
                    delBtn.addEventListener('click', (e) => {
                        e.stopPropagation();
                        withBtnSpinner(delBtn, '', async () => {
                            const confirmed = await showConfirmModal({
                                title: 'Delete Saved Slip?',
                                message: `Remove saved slip (${code}) permanently?`,
                                confirmText: 'Delete',
                                cancelText: 'Cancel',
                                tone: 'danger'
                            });
                            if (!confirmed) return;
                            await deleteCodes([code]);
                        })();
                    });

                    rightGroup.appendChild(selToggle);
                    rightGroup.appendChild(delBtn);

                    topRow.appendChild(leftGroup);
                    topRow.appendChild(rightGroup);

                    const s1 = document.createElement('div');
                    s1.className = 'saved-sub';
                    s1.textContent = `${games.length} games · ${totalOdds.toFixed(2)}x odds · Expires ${formatTime(expiryKey)}`;
                    const s2 = document.createElement('div');
                    s2.className = 'saved-sub';
                    s2.textContent = games.slice(0, 3).map((g) => g.game.statement).join(' • ');

                    card.appendChild(topRow);
                    card.appendChild(s1);
                    card.appendChild(s2);
                    card.addEventListener('click', () => { renderActiveSlip(subArray, true); });
                    card.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); renderActiveSlip(subArray, true); } });
                    list.appendChild(card);

                    if (!dotStateByCode.has(code)) {
                        evaluateSavedSlipDot(games).then((tone) => {
                            dotStateByCode.set(code, tone);
                            if (dot.isConnected) dot.className = 'status-dot ' + tone;
                        });
                    }
                });
                syncBulkUi();
            };

            if (selectAllInput) {
                selectAllInput.addEventListener('change', () => {
                    const visibleCodes = Array.from(list.querySelectorAll('.saved-card')).map((el) => el.dataset.code).filter(Boolean);
                    if (selectAllInput.checked) visibleCodes.forEach((c) => selectedCodes.add(c));
                    else visibleCodes.forEach((c) => selectedCodes.delete(c));
                    renderCards(filterInput.value);
                });
            }

            renderCards();
            filterInput.addEventListener('input', () => renderCards(filterInput.value));
            setAnalyst(`Loaded ${entries.length} saved slip(s).`, 'info');
        } catch (err) {
            console.error(err);
            resultEl.innerHTML = '<div class="alert-banner error">Could not load saved slips. Check your connection and try again.</div>';
        }
    }

    if (savedDrawerBtn) {
        savedDrawerBtn.addEventListener('click', withBtnSpinner(savedDrawerBtn, '', openSavedSlipsView));
    }

    // --- Feed Fetchers & Scanner Loop ---
    let isIdle = true;
    let stopRequested = false;
    let runDay = null;
    let totalGames = 0;
    let scanFinished = 0;
    let bookedCount = 0;
    let statusNote = '';
    let dataKing = {};
    let visited = [];
    let saveGame = [];
    let pickConfidence = {};
    let scannedGames = 0;
    let wantedGames = 0;
    let amountOfBooking = 0;
    let times = 0;
    let trimmed = false;
    let scanActive = false;
    let retryingGames = 0;
    let progressShown = false;

    const randomWindowSize = () => MIN_CONCURRENT_SCANS + Math.floor(Math.random() * (MAX_CONCURRENT_SCANS - MIN_CONCURRENT_SCANS + 1));

    function renderScanProgress() {
        if (!progressShown) {
            resultEl.innerHTML = '<div id="status"><div class="progress-track"><div id="progress-bar"></div></div><p id="report"></p></div>';
            progressShown = true;
        }
        const bar = document.getElementById('progress-bar');
        const report = document.getElementById('report');
        if (!bar || !report) return;
        const budget = Math.max(1, Math.min(Number(amountOfBooking), totalGames || Number(amountOfBooking)));
        const pickGoal = Math.max(1, Math.ceil(wantedGames * PICK_GOAL_MULTIPLIER));
        const frac = Math.min(1, Math.max(scanFinished / budget, Object.keys(dataKing).length / pickGoal));
        bar.style.width = `${Math.round(frac * 100)}%`;
        report.textContent = `Available: ${totalGames || '...'} · Scanned: ${scanFinished} · Picks Found: ${Object.keys(dataKing).length} · Booked: ${bookedCount}` + (statusNote ? ` · ${statusNote}` : '');
    }

    function resetScannerState() {
        Object.keys(dataKing).forEach((k) => delete dataKing[k]);
        visited = [];
        saveGame = [];
        scanBtn.textContent = 'Scan & Book';
        clearBtn.textContent = 'Clear';
        isIdle = true;
        state.isScanning = false;
        progressShown = false;
        bookedCount = 0;
        times = 0;
        setLivePill(false, 'Standby');
    }

    clearBtn.addEventListener('click', () => {
        if (isIdle) {
            liveScoreRun++;
            state.slip = null;
            if (slipSummaryBar) slipSummaryBar.style.display = 'none';
            resultEl.innerHTML = '<div class="empty-hero"><span class="empty-badge">POISSON + FORM + H2H MODEL</span><h2>No active slip loaded</h2><p>Run a new scan on the left to evaluate upcoming fixtures, or open <strong>Saved</strong> to track live scores on previously booked slips.</p></div>';
            updateFilterCountsAndSummary();
            setAnalyst('Console cleared. Ready for a new scan.', 'info');
        } else {
            stopRequested = true;
            clearBtn.textContent = 'Stopping...';
            setAnalyst('Stopping scan after current batch finishes...', 'warn');
        }
    });


    async function fetchFeedText(url, label) {
        let lastError = null;
        for (let attempt = 1; attempt <= FEED_FETCH_ATTEMPTS; attempt++) {
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 15000);
            try {
                const response = await fetch(url, { method: 'GET', headers: FEED_HEADERS, signal: controller.signal });
                if (!response.ok) throw new Error(`HTTP ${response.status}`);
                const text = await response.text();
                statusNote = '';
                return text;
            } catch (err) {
                lastError = err;
                if (stopRequested || attempt === FEED_FETCH_ATTEMPTS) break;
                statusNote = `Retrying ${label} (${attempt + 1}/${FEED_FETCH_ATTEMPTS})...`;
                renderScanProgress();
                await delay(FEED_RETRY_DELAY_MS);
            } finally {
                clearTimeout(timeoutId);
            }
        }
        statusNote = '';
        throw lastError;
    }

    async function fetchMatchMeta(key) {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), MATCHDATA_TIMEOUT_MS);
        try {
            const response = await fetch(`${FEED_BASE}/matchdata.php?id=${encodeURIComponent(key)}`, { signal: controller.signal });
            if (!response.ok) return null;
            const data = await response.json();
            return data && data.ok ? data : null;
        } catch (_) {
            return null;
        } finally {
            clearTimeout(timeoutId);
        }
    }

    async function sortGame(key) {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 15000);
        const url = `${FEED_BASE}/loadteam.php?50&x&feed&df_hh_4_${key}`;
        const metaPromise = fetchMatchMeta(key);
        try {
            const response = await fetch(url, { method: 'GET', headers: FEED_HEADERS, signal: controller.signal });
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            const matches = await response.text();
            const lines = matches.replace(/¬/g, '÷').split('÷');

            const wordCount = [];
            let counts = 0;
            lines.forEach((line) => {
                if (line.includes('Last matches:') && counts < 3) {
                    counts += 1;
                    wordCount.push(line.replace('Last matches: ', ''));
                }
            });

            const hometeams = [], awayteams = [], homescores = [], awayscores = [], gameDate = [];
            const dateLimit = new Date('2023-01-01').getTime() / 1000;
            let count = 0;
            for (let i = 0; i < lines.length; i++) {
                const line = lines[i];
                if (line.includes('Last matches')) {
                    count += 1;
                } else if (line.match(/(\d+):(\d+)/) && count <= 2) {
                    const [, homeScore, awayScore] = line.match(/(\d+):(\d+)/);
                    const awayTeam = lines[i - 4] || '';
                    const homeTeam = lines[i - 12] || '';
                    const dTime = lines[i - 34] || '';
                    const dTime2 = lines[i + 16] || '';
                    const time100 = dTime.length === 10 ? dTime : (dTime2.length === 10 ? dTime2 : null);
                    if (time100 > dateLimit && !/\b\w*\.png\w*\b/.test(homeTeam) && !/\b\w*\.png\w*\b/.test(awayTeam)) {
                        hometeams.push(homeTeam);
                        awayteams.push(awayTeam);
                        homescores.push(homeScore);
                        awayscores.push(awayScore);
                        gameDate.push(time100);
                    }
                }
            }

            const meta = await metaPromise;
            return {
                names: { team1name: wordCount[0] || null, team2name: wordCount[1] || null },
                hometeams, awayteams, homescores, awayscores, gameDate,
                meta
            };
        } finally {
            clearTimeout(timeoutId);
        }
    }

    async function fetchGameWithRetry(key) {
        const cached = matchDataCache.get(key);
        if (cached && (Date.now() - cached.ts) < MATCH_CACHE_TTL_MS) {
            return cached.data;
        }
        let counted = false;
        const leave = () => {
            if (counted) retryingGames--;
            counted = false;
            if (scanActive) statusNote = retryingGames > 0 ? `Retrying ${retryingGames} game(s)...` : '';
        };
        for (let attempt = 1; attempt <= MATCH_FETCH_ATTEMPTS; attempt++) {
            try {
                const gameData = await sortGame(key);
                leave();
                if (gameData) matchDataCache.set(key, { data: gameData, ts: Date.now() });
                return gameData;
            } catch (err) {
                if (stopRequested || !scanActive || attempt === MATCH_FETCH_ATTEMPTS) break;
                if (!counted) { counted = true; retryingGames++; }
                leave();
                renderScanProgress();
                await delay(MATCH_RETRY_DELAY_MS);
            }
        }
        leave();
        return null;
    }

    function getGames(game, date, keepRun) {
        return new Promise((resolve, reject) => {
            const dateMapping = { today: 0, tomorrow: 1, 'next-tomorrow': 2 };
            const gameMapping = {
                football: 1, tennis: 2, basketball: 3, icehockey: 4, americanfootball: 5,
                baseball: 6, handball: 7, volleyball: 12, darts: 14, boxing: 16,
                badminton: 21, tabletennis: 25, mma: 28
            };
            if ((typeof date === 'number' || Object.prototype.hasOwnProperty.call(dateMapping, date)) && Object.prototype.hasOwnProperty.call(gameMapping, game)) {
                const dateIndex = typeof date === 'number' ? date : dateMapping[date];
                const gameIndex = gameMapping[game];
                const url = `${FEED_BASE}/livescore.php?50&x&feed&f_${gameIndex}_${dateIndex}_${FEED_UTC_OFFSET_HOURS}_en_4`;
                fetchFeedText(url, 'game list').then((matches) => {
                    const lines = matches.replace(/÷/g, '<br>').split('<br>');
                    const leagues = {};
                    const currentTime = Math.floor(Date.now() / 1000);
                    let codes1, league;
                    lines.forEach((line) => {
                        const codes1Match = line.match(/(\w+)¬AD(?!\w)/);
                        if (codes1Match) {
                            codes1 = codes1Match[1];
                        } else if (line.match(/^(.*?¬ZEE.*)$/)) {
                            league = line.replace(/¬ZEE/g, '');
                        } else {
                            const timeMatch = line.match(/(\w+)¬ADE(?!\w)/);
                            if (timeMatch) {
                                const codes2 = timeMatch[1];
                                if (currentTime < Number(codes2)) {
                                    if (!leagues[codes1]) leagues[codes1] = {};
                                    leagues[codes1][codes2] = league;
                                }
                            }
                        }
                    });
                    const filtered = {};
                    for (const k in leagues) {
                        if (Object.keys(leagues[k]).length > 0) filtered[k] = leagues[k];
                    }
                    const shuffled = {};
                    Object.keys(filtered).sort(() => Math.random() - 0.5).forEach((k) => { shuffled[k] = filtered[k]; });
                    const json = JSON.stringify(shuffled);
                    if (json !== '{}') {
                        resolve(json);
                    } else {
                        if (keepRun) { resolve('NO GAMES AVAILABLE FOR SPECIFIED DATE'); return; }
                        resetScannerState();
                        resultEl.innerHTML = '<div class="alert-banner error">No upcoming games available for the selected sport and day.</div>';
                        setAnalyst('No upcoming fixtures left on that day. Try Tomorrow or another sport.', 'warn');
                        resolve('NO GAMES AVAILABLE FOR SPECIFIED DATE');
                    }
                }).catch((err) => {
                    resetScannerState();
                    resultEl.innerHTML = `<div class="alert-banner error">Feed error: ${err.message}</div>`;
                    setAnalyst('Could not reach the match feed. Try again in a moment.', 'danger');
                    reject(err);
                });
            } else {
                reject(new Error('Invalid game or date'));
            }
        });
    }


    // --- Main Scan & Booking Orchestrator ---
    scanBtn.addEventListener('click', (e) => {
        e.preventDefault();
        if (!isIdle) return;
        totalGames = 0;
        isIdle = false;
        state.isScanning = true;
        stopRequested = false;
        clearBtn.textContent = 'Stop';
        scanBtn.innerHTML = '<span class="spinner-inline"></span> Scanning...';
        setLivePill(true, 'Scanning');
        setAnalyst(`Scanning ${selSport.options[selSport.selectedIndex].text} fixtures (${selDay.options[selDay.selectedIndex].text})...`, 'speaking');
        logEvent(`Started scan: ${selSport.value} · ${selDay.value} · strictness ${selStrictness.value}`, 'info');
        analyse(false, 0);
    });

    function analyse(selEle, timer) {
        if (selEle === false) {
            wantedGames = Number(selSlipSize.value);
            amountOfBooking = Math.ceil(wantedGames * SCAN_MULTIPLIER);
            scannedGames = 0;
            scanFinished = 0;
            retryingGames = 0;
            trimmed = false;
            pickConfidence = {};
        } else {
            amountOfBooking = selEle;
        }

        const gameTime = selDay.value;
        const gameType = selSport.value;
        const feedDay = (seconds) => Math.floor((seconds + FEED_UTC_OFFSET_HOURS * 3600) / 86400);
        const dayOffsets = { today: 0, tomorrow: 1, 'next-tomorrow': 2 };
        const knownDay = Object.prototype.hasOwnProperty.call(dayOffsets, gameTime);
        if (knownDay && (selEle === false || runDay === null)) {
            runDay = feedDay(Date.now() / 1000) + dayOffsets[gameTime];
        }

        times = timer;
        let book = false;
        const bypass = false;
        let amountOfBooking2;
        renderScanProgress();

        function failRun(message, tone = 'danger') {
            book = true;
            resetScannerState();
            resultEl.innerHTML = `<div class="alert-banner error">${message}</div>`;
            statusNote = '';
            setAnalyst(message, tone);
            logEvent(message, 'bad');
        }

        function bookNow() {
            times += 1;
            renderScanProgress();
            setTimeout(() => {
                let bookingAttempts = 0;
                let bookingSucceeded = false;

                function scheduleRebook() {
                    if (stopRequested) return false;
                    bookingAttempts++;
                    statusNote = `Rebooking attempt ${bookingAttempts}...`;
                    renderScanProgress();
                    setTimeout(sendBooking, REBOOK_DELAY_MS);
                    return true;
                }

                function sendBooking() {
                    if (stopRequested && bookingAttempts > 0) {
                        failRun('Booking stopped by user.', 'warn');
                        return;
                    }
                    $.ajax({
                        url: BOOKING_URL,
                        xhrFields: { withCredentials: false },
                        crossOrigin: true,
                        data: JSON.stringify({ data: dataKing, game: gameType, setOdd: selOdds.value }),
                        type: 'POST',
                        contentType: 'application/json',
                        timeout: 18000,
                        success: async function (responses) {
                            statusNote = '';
                            try {
                                const message = responses.message;
                                const innerMsg = responses.innerMsg;
                                if (message === 'Success' || innerMsg === 'Invalid' || (innerMsg === 'selections can not be null or empty' && amountOfBooking2 !== amountOfBooking)) {
                                    const total = responses.count;
                                    const gamesBooked = responses.gamesBooked;
                                    const debug = responses.debug || [];
                                    bookedCount = total;

                                    Object.keys(dataKing).forEach((key) => {
                                        if (!debug.includes(dataKing[key].key)) delete dataKing[key];
                                    });

                                    if (!trimmed && total > wantedGames) {
                                        trimmed = true;
                                        bookedCount = 0;
                                        Object.keys(dataKing)
                                            .sort((a, b) => (pickConfidence[dataKing[b].key] || 0) - (pickConfidence[dataKing[a].key] || 0))
                                            .slice(wantedGames)
                                            .forEach((gk) => delete dataKing[gk]);
                                        statusNote = `Keeping top ${wantedGames} highest-edge picks...`;
                                        bookNow();
                                        return;
                                    }

                                    if (total < wantedGames && !book && !bypass && !stopRequested && scannedGames < totalGames) {
                                        trimmed = false;
                                        const additionalScans = Math.ceil((wantedGames - total) * SCAN_MULTIPLIER);
                                        analyse(scannedGames + additionalScans, scannedGames);
                                        return;
                                    } else if (responses.count === 0 && !bypass) {
                                        failRun('No qualifying games could be booked on Sportybet. Try lowering strictness or raising the odds cap.', 'warn');
                                        return;
                                    }

                                    renderScanProgress();
                                    const shareCode = responses.data && responses.data.shareCode !== undefined ? responses.data.shareCode : null;
                                    saveGame.push({ odds: gamesBooked });
                                    saveGame.push(shareCode);
                                    bookingSucceeded = true;

                                    const snapshot = [...saveGame];
                                    await renderActiveSlip(snapshot, false);
                                    if (typeof onSlipBookedSporty === 'function') {
                                        onSlipBookedSporty(shareCode, snapshot, Number(responses.totalOdds || 0));
                                    }
                                    playChime('win');
                                    logEvent(`Booked slip ${shareCode || ''} (${total} games, ${responses.totalOdds || ''}x odds)`, 'goal');
                                    setAnalyst(`Booked ${total} games on Sportybet (Code: ${shareCode || 'N/A'}, Total Odds: ${responses.totalOdds || ''}). Live tracker active.`, 'speaking');

                                    manageGame('save', snapshot).then((saved) => {
                                        if (saved === false) {
                                            showToast('Save Warning', 'Slip booked, but cloud backup failed.', 'warn');
                                        }
                                    }).catch((err) => {
                                        console.error(err);
                                        showToast('Save Warning', 'Slip booked, but cloud backup failed.', 'warn');
                                    });

                                    setTimeout(() => {
                                        saveGame = [];
                                        Object.keys(dataKing).forEach((k) => delete dataKing[k]);
                                        visited = [];
                                    }, 5000);

                                    scanBtn.textContent = 'Scan & Book';
                                    clearBtn.textContent = 'Clear';
                                    isIdle = true;
                                    state.isScanning = false;
                                    progressShown = false;
                                    bookedCount = 0;
                                    times = 0;
                                } else {
                                    if (scheduleRebook()) return;
                                    failRun('Unable to get booking code from Sportybet.');
                                }
                            } catch (err) {
                                console.error(err);
                                if (bookingSucceeded) failRun('Booking code was created but could not be displayed.');
                                else if (!scheduleRebook()) failRun('Unable to get booking code.');
                            }
                        },
                        error: function () {
                            if (scheduleRebook()) return;
                            failRun('Booking request failed. Check network and try again.');
                        }
                    });
                }
                sendBooking();
            }, 1);
        }

        async function runScanPipeline() {
            const rawResponse = await getGames(gameType, knownDay ? runDay - feedDay(Date.now() / 1000) : gameTime, selEle !== false);
            if (typeof rawResponse === 'string' && rawResponse.startsWith('NO GAMES')) {
                if (selEle !== false && Object.keys(dataKing).length > 0) {
                    statusNote = 'No more fixtures on selected day — booking picks already found...';
                    book = true;
                    times = amountOfBooking;
                    bookNow();
                }
                return;
            }
            const response = Object.entries(JSON.parse(rawResponse));
            totalGames = response.length;

            if (amountOfBooking > response.length) {
                amountOfBooking2 = amountOfBooking;
                amountOfBooking = response.length;
            }

            const launched = [];
            let commitIndex = 0;
            let nextToLaunch = 0;
            let inFlight = 0;
            let windowSize = randomWindowSize();
            let finished = false;
            const pickGoal = Math.ceil(wantedGames * PICK_GOAL_MULTIPLIER);

            function hasMoreToLaunch() {
                while (nextToLaunch < response.length && visited.includes(response[nextToLaunch][0])) nextToLaunch++;
                return nextToLaunch < response.length;
            }

            function finish(note = '') {
                if (finished) return;
                finished = true;
                scanActive = false;
                if (launched.length === commitIndex && !hasMoreToLaunch()) book = true;
                statusNote = note || (book && Object.keys(dataKing).length < wantedGames ? 'All fixtures scanned — booking picks found...' : 'Booking selections...');
                bookNow();
            }

            function launchNext() {
                const [key, value] = response[nextToLaunch++];
                const entry = { key, time: Object.keys(value)[0], league: Object.values(value)[0], done: false, niceJson: null };
                launched.push(entry);
                inFlight++;
                scanGame(entry);
            }

            async function scanGame(entry) {
                try {
                    if (Number(entry.time) > Date.now() / 1000) entry.niceJson = await fetchGameWithRetry(entry.key);
                } catch (err) {
                    console.error(`Skipped game ${entry.key}:`, err);
                }
                entry.done = true;
                inFlight--;
                if (finished) return;
                scanFinished++;
                windowSize = randomWindowSize();
                advance();
            }

            function commitGame(entry) {
                const { key, time, league, niceJson } = entry;
                if (niceJson === null || Number(time) <= Date.now() / 1000) return;
                const calculatedJson = predict(niceJson, gameType, selMethod ? selMethod.value : DEFAULT_METHOD, Number(time));
                const predictedOutcome = outcomes(calculatedJson, niceJson);
                if (predictedOutcome.result === null) return;

                const homeT = niceJson.names.team1name;
                const awayT = niceJson.names.team2name;
                let outcome = null;
                let statement = null;
                switch (gameType) {
                    case 'football':
                    case 'icehockey':
                    case 'handball':
                        if (selMarket.value === 'draw') {
                            outcome = 'Draw';
                            statement = `${homeT} to draw ${awayT}`;
                        } else if (selMarket.value === 'winner') {
                            if (predictedOutcome.market === 'double') {
                                outcome = predictedOutcome.result ? 'Home or Draw' : 'Draw or Away';
                                statement = outcome === 'Home or Draw' ? `${homeT} to win or draw ${awayT}` : `${awayT} to win or draw ${homeT}`;
                            } else {
                                outcome = predictedOutcome.result ? 'Home' : 'Away';
                                statement = outcome === 'Home' ? `${homeT} to win ${awayT}` : `${awayT} to win ${homeT}`;
                            }
                        } else if (selMarket.value === 'double_chance') {
                            outcome = predictedOutcome.result ? 'Home or Draw' : 'Draw or Away';
                            statement = outcome === 'Home or Draw' ? `${homeT} to win or draw ${awayT}` : `${awayT} to win or draw ${homeT}`;
                        }
                        break;
                    default:
                        outcome = predictedOutcome.result ? 'Home' : 'Away';
                        statement = outcome === 'Home' ? `${homeT} to win ${awayT}` : `${awayT} to win ${homeT}`;
                        break;
                }
                const formattedTime = new Date(Number(time) * 1000).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
                dataKing['NO' + times] = {
                    key,
                    home: homeT,
                    away: awayT,
                    time: formattedTime,
                    outcome,
                    gameNo: times + 1
                };
                const prob = pickProbability(calculatedJson.probabilities, predictedOutcome);
                pickConfidence[key] = prob;
                saveGame.push({
                    game: { num: times + 1, key, time, league, statement },
                    log: predictedOutcome
                });
                logEvent(`Pick #${Object.keys(dataKing).length}: ${statement} (${Math.round(prob * 100)}%)`, 'goal');
            }

            function advance() {
                if (finished) return;
                try {
                    while (commitIndex < launched.length && launched[commitIndex].done) {
                        const entry = launched[commitIndex++];
                        try { commitGame(entry); } catch (err) { console.error(`Skipped game ${entry.key}:`, err); }
                        visited.push(entry.key);
                        times += 1;
                        scannedGames += 1;
                        if (Object.keys(dataKing).length >= pickGoal) { finish(); return; }
                    }
                    if (times >= amountOfBooking) { finish(); return; }
                    if (stopRequested) {
                        if (launched.length === commitIndex) finish();
                        return;
                    }
                    while (inFlight < windowSize && times + (launched.length - commitIndex) < amountOfBooking && hasMoreToLaunch()) {
                        launchNext();
                    }
                    renderScanProgress();
                    if (launched.length === commitIndex && !hasMoreToLaunch()) finish();
                } catch (err) {
                    console.error(err);
                    finished = true;
                    scanActive = false;
                    failRun('The scan stopped unexpectedly. Please try again.');
                }
            }

            scanActive = true;
            advance();
        }

        runScanPipeline().catch((err) => console.error(err));
    }

    // --- Initial Boot ---
    refreshSavedCount(true);
    logEvent('App ready — prediction engine loaded.', 'info');

    // --- Search, Highlight & Keyboard Navigation ---
    let currentMatchIdx = 0;
    const forbiddenWords = ['b', 'br', 'span', 'r', ' '];

    function clearHighlights() {
        resultEl.querySelectorAll('.highlight').forEach((span) => {
            const textNode = document.createTextNode(span.textContent);
            span.parentNode.replaceChild(textNode, span);
        });
        if (countEl) countEl.textContent = '';
    }

    function highlightTextNodes(root, regex) {
        const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
        const nodes = [];
        let n;
        while ((n = walker.nextNode())) {
            if (!n.parentElement || n.parentElement.closest('script, style, button')) continue;
            if (regex.test(n.nodeValue)) nodes.push(n);
            regex.lastIndex = 0;
        }
        const created = [];
        nodes.forEach((textNode) => {
            const val = textNode.nodeValue;
            let lastIndex = 0;
            let match;
            regex.lastIndex = 0;
            const frag = document.createDocumentFragment();
            while ((match = regex.exec(val)) !== null) {
                if (match[0].length === 0) break;
                if (match.index > lastIndex) {
                    frag.appendChild(document.createTextNode(val.slice(lastIndex, match.index)));
                }
                const mark = document.createElement('span');
                mark.className = 'highlight';
                mark.textContent = match[0];
                frag.appendChild(mark);
                created.push(mark);
                lastIndex = match.index + match[0].length;
            }
            if (lastIndex < val.length) {
                frag.appendChild(document.createTextNode(val.slice(lastIndex)));
            }
            textNode.parentNode.replaceChild(frag, textNode);
        });
        return created;
    }

    function jumpToHighlight(idx) {
        const marks = Array.from(resultEl.querySelectorAll('.highlight'));
        if (!marks.length) {
            if (countEl) countEl.textContent = '';
            return;
        }
        currentMatchIdx = ((idx % marks.length) + marks.length) % marks.length;
        marks.forEach((m, i) => { m.style.outline = i === currentMatchIdx ? '2px solid #fff' : 'none'; });
        if (countEl) countEl.textContent = `${currentMatchIdx + 1}/${marks.length}`;
        marks[currentMatchIdx].scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    function searchAndScroll() {
        clearHighlights();
        const q = (searchText.value || '').trim();
        state.searchQuery = q;
        applyCardFilters();
        if (!q || forbiddenWords.includes(q.toLowerCase())) return;
        const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const marks = highlightTextNodes(resultEl, new RegExp(escaped, 'gi'));
        if (marks.length) jumpToHighlight(0);
    }

    let searchTimer = null;
    searchText.addEventListener('input', () => {
        clearTimeout(searchTimer);
        searchTimer = setTimeout(searchAndScroll, 80);
    });
    searchBtn.addEventListener('click', searchAndScroll);
    nextBtn.addEventListener('click', () => jumpToHighlight(currentMatchIdx + 1));
    prevBtn.addEventListener('click', () => jumpToHighlight(currentMatchIdx - 1));

    document.addEventListener('keydown', (event) => {
        if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
            event.preventDefault();
            searchText.focus();
            searchText.select();
            return;
        }
        if (document.activeElement === searchText && searchText.value.trim() !== '') {
            if (event.key === 'ArrowDown') { event.preventDefault(); jumpToHighlight(currentMatchIdx + 1); }
            else if (event.key === 'ArrowUp') { event.preventDefault(); jumpToHighlight(currentMatchIdx - 1); }
        }
    });

    // --- Time Formatting & Live Feed Parsing ---
    function formatTime(timestamp) {
        let isoString = false;
        if (!/^\d{10}$/.test(String(timestamp))) {
            isoString = true;
            const tempDate = new Date(timestamp);
            tempDate.setDate(tempDate.getDate() + 1);
            timestamp = Math.floor(tempDate.getTime() / 1000);
        }
        const currentTimestamp = Math.floor(Date.now() / 1000);
        const currentDateTime = new Date(currentTimestamp * 1000);
        const nextDateTime = new Date(Number(timestamp) * 1000);
        const currentDate = currentDateTime.toISOString().split('T')[0];
        const nextDate = nextDateTime.toISOString().split('T')[0];
        const timeOptions = { hour: '2-digit', minute: '2-digit' };
        if (currentDate === nextDate) {
            return `Today : ${nextDateTime.toLocaleTimeString(undefined, timeOptions)}`;
        }
        const dayOptions = isoString
            ? { weekday: 'short', month: 'short', day: 'numeric' }
            : { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' };
        return `${nextDateTime.toLocaleDateString(undefined, dayOptions)}: ${nextDateTime.toLocaleTimeString(undefined, timeOptions)}`;
    }

    function parseLiveLine(words) {
        const values = {
            currenttime: null,
            starttime: null,
            home: null,
            away: null,
            live: false,
            statusNote: ''
        };
        for (let i = 0; i < words.length; i++) {
            const tag = words[i];
            const val = words[i + 1];
            if (tag === 'DD') values.currenttime = Number(val);
            else if (tag === 'DC') values.starttime = Number(val);
            else if (tag === 'DG') values.home = val !== '' && val !== undefined ? Number(val) : null;
            else if (tag === 'DH') values.away = val !== '' && val !== undefined ? Number(val) : null;
            else if (tag === 'DI' && val !== '-1' && val !== undefined) values.live = true;
            else if (tag === 'DM' && val) values.statusNote = val;
        }
        return values;
    }


    // ==========================================================================
    // SportyBet Nigeria Account, Balance Recommender & Auto/Manual Betting
    // ==========================================================================
    const SPORTY_STORAGE_KEY = 'sportybet_v4_prefs';
    const sportyState = {
        sessionId: '',
        phone: '',
        password: '',
        nickname: '',
        connected: false,
        balanceNgn: null,
        coinsNgn: 0,
        autoBet: false,
        betType: 'accumulator',
        stakeNgn: 100,
        preset: 'custom',
        remember: true,
        pendingAutoBet: false,
        lastBookedCode: '',
        lastBookedOdds: 0,
        lastSelectionsCount: 0
    };

    const elSportyToggleBtn = document.getElementById('sportyPanelToggleBtn');
    const elSportyBody = document.getElementById('sportySettingsBody');
    const elBalDisplay = document.getElementById('sportyBalDisplay');
    const elRefreshBalBtn = document.getElementById('refreshBalBtn');
    const elPatternAdvice = document.getElementById('sportyPatternAdvice');
    const elAuthFields = document.getElementById('sbAuthFields');
    const elAuthActionRow = document.getElementById('sbAuthActionRow');
    const elPhoneInput = document.getElementById('sbPhoneInput');
    const elPassInput = document.getElementById('sbPassInput');
    const elRememberCheck = document.getElementById('sbRememberCheck');
    const elLoginBtn = document.getElementById('sbLoginBtn');
    const elLogoutBtn = document.getElementById('sbLogoutBtn');
    const elAutoToggle = document.getElementById('sbAutoToggle');
    const elModeHint = document.getElementById('sbModeHint');
    const elBetType = document.getElementById('sbBetType');
    const elStakeInput = document.getElementById('sbStakeInput');
    const elRolloverPreset = document.getElementById('sbRolloverPreset');
    const elRolloverStatus = document.getElementById('sbRolloverStatus');
    const elQuickRunBtn = document.getElementById('sbQuickRunBtn');
    const elManualApproveBar = document.getElementById('manualApproveBar');

    const ROLLOVER_PRESETS = {
        rollover_2g: { label: '2-Game Safe Rollover', count: '2', strictness: '3', maxOdds: '1.5', market: 'double_chance', betType: 'accumulator', hint: 'Targets 2 high-safety picks (~1.8–2.5x total odds) for steady step-by-step compounding.' },
        rollover_3odds: { label: '~3.00 Odds Rollover', count: '3', strictness: '3', maxOdds: '1.5', market: 'winner', betType: 'accumulator', hint: 'Selects 3 strict picks aiming around ~3.00 total accumulator odds.' },
        daily_builder: { label: '5-Game Daily Builder', count: '5', strictness: '3', maxOdds: '1.5', market: 'winner', betType: 'accumulator', hint: '5 high-confidence picks under 1.50 odds each.' },
        singles_value: { label: 'High-Confidence Singles', count: '3', strictness: '3', maxOdds: '2.2', market: 'winner', betType: 'single', hint: 'Places 3 separate single bets so 2/3 wins still protects bankroll.' }
    };

    function formatNgn(val) {
        if (!Number.isFinite(val)) return '₦0.00';
        return '₦' + val.toLocaleString('en-NG', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    }

    function getSportyApiBase() {
        const host = window.location.hostname;
        if (host === 'lordlawrence.netlify.app' || host.endsWith('.netlify.app')) {
            return 'https://github.' + 'webapps.com.ng/api/sporty';
        }
        if (window.location.protocol === 'http:' || window.location.protocol === 'https:') {
            return window.location.origin + '/api/sporty';
        }
        return 'http://localhost:3030/api/sporty';
    }

    async function sportyBridgeCall(route, payload = null) {
        const url = getSportyApiBase() + route;
        const headers = { 'Content-Type': 'application/json' };
        if (sportyState.sessionId) headers['X-Sporty-Session'] = sportyState.sessionId;
        const opts = payload !== null
            ? { method: 'POST', headers, body: JSON.stringify(payload) }
            : { method: 'GET', headers };
        const res = await fetch(url, opts);
        return await res.json();
    }

    function saveSportyPrefs() {
        try {
            const toSave = {
                sessionId: sportyState.sessionId,
                phone: sportyState.remember ? sportyState.phone : '',
                password: sportyState.remember ? btoa(unescape(encodeURIComponent(sportyState.password || ''))) : '',
                nickname: sportyState.nickname,
                autoBet: sportyState.autoBet,
                betType: sportyState.betType,
                stakeNgn: sportyState.stakeNgn,
                preset: sportyState.preset,
                remember: sportyState.remember
            };
            localStorage.setItem(SPORTY_STORAGE_KEY, JSON.stringify(toSave));
        } catch (_) {}
    }

    function loadSportyPrefs() {
        try {
            const raw = localStorage.getItem(SPORTY_STORAGE_KEY);
            if (!raw) return;
            const d = JSON.parse(raw);
            sportyState.sessionId = d.sessionId || '';
            sportyState.phone = d.phone || '';
            sportyState.password = d.password ? decodeURIComponent(escape(atob(d.password))) : '';
            sportyState.nickname = d.nickname || '';
            sportyState.autoBet = Boolean(d.autoBet);
            sportyState.betType = d.betType === 'single' ? 'single' : 'accumulator';
            sportyState.stakeNgn = Math.max(10, Number(d.stakeNgn || 100));
            sportyState.preset = d.preset || 'custom';
            sportyState.remember = d.remember !== false;
        } catch (_) {}
    }


    function recommendBetPattern(balanceNgn) {
        if (!Number.isFinite(balanceNgn) || balanceNgn <= 0) {
            return 'Deposit at least ₦100 on SportyBet to start a 2-game safe rollover or flat singles.';
        }
        if (balanceNgn < 200) {
            const stake = Math.max(10, Math.floor(balanceNgn * 0.5));
            return `Recommended: 2-Game Safe Rollover at ₦${stake} stake (~50% bankroll) to build your balance safely.`;
        }
        if (balanceNgn < 1000) {
            const unit = Math.max(50, Math.floor((balanceNgn * 0.25) / 10) * 10);
            return `Recommended: 2-Game Safe Rollover at ₦${unit} per step (25% unit) or ~3.00 Odds Rollover at ₦${Math.max(50, Math.floor((balanceNgn * 0.2) / 10) * 10)}.`;
        }
        if (balanceNgn < 5000) {
            const accStake = Math.floor((balanceNgn * 0.15) / 50) * 50;
            const singleStake = Math.floor((balanceNgn * 0.1) / 50) * 50;
            return `Recommended: ~3.00 Odds Accumulator at ₦${accStake} (15% unit) or 3 High-Confidence Singles at ₦${singleStake} each.`;
        }
        const accStake = Math.floor((balanceNgn * 0.1) / 100) * 100;
        const singleStake = Math.floor((balanceNgn * 0.08) / 100) * 100;
        return `Recommended: Split bankroll — ₦${accStake} on a 3–5 game Accumulator + ₦${singleStake} per Single on top strict picks.`;
    }

    function updateSportyWalletUI() {
        if (sportyState.connected && Number.isFinite(sportyState.balanceNgn)) {
            const balStr = formatNgn(sportyState.balanceNgn);
            if (elBalDisplay) elBalDisplay.textContent = balStr + (sportyState.nickname ? ` (${sportyState.nickname})` : '');
            if (elRefreshBalBtn) elRefreshBalBtn.style.display = '';
            if (elAuthFields) elAuthFields.style.display = 'none';
            if (elLoginBtn) elLoginBtn.style.display = 'none';
            if (elLogoutBtn) elLogoutBtn.style.display = '';
            if (elAuthActionRow) elAuthActionRow.classList.add('single-action');
            if (elPatternAdvice) elPatternAdvice.textContent = recommendBetPattern(sportyState.balanceNgn);
        } else {
            if (elBalDisplay) elBalDisplay.textContent = 'Not connected';
            if (elRefreshBalBtn) elRefreshBalBtn.style.display = 'none';
            if (elAuthFields) elAuthFields.style.display = '';
            if (elLoginBtn) elLoginBtn.style.display = '';
            if (elLogoutBtn) elLogoutBtn.style.display = 'none';
            if (elAuthActionRow) elAuthActionRow.classList.add('single-action');
            if (elPatternAdvice) elPatternAdvice.textContent = 'Sign in to SportyBet to view your live balance and recommended staking pattern.';
        }
        if (elModeHint) {
            elModeHint.textContent = sportyState.autoBet
                ? 'Auto-Bet ON: places bet immediately after prediction'
                : 'Manual: review & approve before placing';
        }
        if (elQuickRunBtn) {
            elQuickRunBtn.textContent = sportyState.autoBet
                ? 'Predict & Auto-Bet Now'
                : 'Predict & Review Slip';
        }
        updateRolloverHint();
    }

    function updateRolloverHint() {
        if (!elRolloverStatus) return;
        const preset = ROLLOVER_PRESETS[sportyState.preset];
        const stake = Math.max(10, Number(sportyState.stakeNgn || 100));
        const count = Number(preset ? preset.count : selSlipSize.value) || 2;
        const betType = sportyState.betType;
        const totalCost = betType === 'single' ? stake * count : stake;
        const bal = sportyState.balanceNgn;
        const lines = [];
        if (preset) lines.push(preset.hint);
        lines.push(`Total cost: ${formatNgn(totalCost)} (${betType === 'single' ? `${count} singles × ${formatNgn(stake)}` : `${count}-fold accumulator`}).`);
        if (sportyState.connected && Number.isFinite(bal)) {
            if (bal >= totalCost) {
                lines.push(`Balance sufficient (${formatNgn(bal)} available).`);
            } else {
                lines.push(`Insufficient balance (${formatNgn(bal)} available — lower stake or deposit ${formatNgn(totalCost - bal)}).`);
            }
        }
        elRolloverStatus.textContent = lines.join(' ');
        elRolloverStatus.classList.add('active');
    }


    async function connectSportyAccount(silent = false) {
        const phone = (elPhoneInput ? elPhoneInput.value : sportyState.phone).trim();
        const password = elPassInput ? elPassInput.value : sportyState.password;
        if (!phone || !password) {
            if (!silent) showToast('Missing Details', 'Enter your SportyBet phone number and password.');
            return false;
        }
        if (elLoginBtn && !silent) {
            elLoginBtn.disabled = true;
            elLoginBtn.innerHTML = '<span class="spinner-inline"></span> Signing in...';
        }
        try {
            const res = await sportyBridgeCall('/login', { username: phone, password });
            if (!res.ok) {
                sportyState.connected = false;
                updateSportyWalletUI();
                if (!silent) showToast('SportyBet Login Failed', res.message || 'Check your credentials.');
                return false;
            }
            sportyState.sessionId = res.sessionId;
            sportyState.phone = phone;
            sportyState.password = password;
            sportyState.nickname = res.nickname || phone;
            sportyState.connected = true;
            saveSportyPrefs();
            await refreshSportyBalance(true);
            if (!silent) {
                showToast('SportyBet Connected', `Signed in as ${sportyState.nickname} · Balance ${formatNgn(sportyState.balanceNgn)}`);
                logEvent(`SportyBet connected (${sportyState.nickname}) · Balance ${formatNgn(sportyState.balanceNgn)}`, 'goal');
            }
            return true;
        } catch (err) {
            sportyState.connected = false;
            updateSportyWalletUI();
            if (!silent) {
                showToast('Bridge Offline', 'Start sporty-server.js (node sporty-server.js) to connect SportyBet.');
            }
            return false;
        } finally {
            if (elLoginBtn && !silent) {
                elLoginBtn.disabled = false;
                elLoginBtn.textContent = 'Connect Account';
            }
        }
    }

    async function refreshSportyBalance(allowRelogin = true) {
        if (!sportyState.sessionId && sportyState.phone && sportyState.password && allowRelogin) {
            return await connectSportyAccount(true);
        }
        if (!sportyState.sessionId) {
            sportyState.connected = false;
            updateSportyWalletUI();
            return false;
        }
        try {
            const res = await sportyBridgeCall('/balance');
            if (!res.ok) {
                if (res.expired && allowRelogin && sportyState.phone && sportyState.password) {
                    return await connectSportyAccount(true);
                }
                sportyState.connected = false;
                updateSportyWalletUI();
                return false;
            }
            sportyState.connected = true;
            sportyState.balanceNgn = Number(res.balanceNgn || 0);
            sportyState.coinsNgn = Number(res.coinsNgn || 0);
            if (res.nickname) sportyState.nickname = res.nickname;
            updateSportyWalletUI();
            return true;
        } catch (_) {
            updateSportyWalletUI();
            return false;
        }
    }

    async function executeSportyBet({ shareCode, betType, stakeNgn, selectionsCount = 1 }) {
        if (!sportyState.connected) {
            const ok = await connectSportyAccount(true);
            if (!ok) {
                showToast('Not Signed In', 'Connect your SportyBet account first to place bets.');
                if (elSportyBody) elSportyBody.style.display = '';
                return false;
            }
        }
        await refreshSportyBalance(true);
        const totalCost = betType === 'single' ? stakeNgn * Math.max(1, selectionsCount) : stakeNgn;
        if (Number.isFinite(sportyState.balanceNgn) && sportyState.balanceNgn < totalCost) {
            const msg = `Insufficient SportyBet balance (${formatNgn(sportyState.balanceNgn)} available, ${formatNgn(totalCost)} needed).`;
            showToast('Insufficient Balance', msg);
            logEvent(msg, 'bad');
            setAnalyst(msg, 'alert-warn');
            return false;
        }

        logEvent(`Placing ${betType === 'single' ? 'Multiple Singles' : 'Accumulator'} on SportyBet (${formatNgn(totalCost)})...`, 'info');
        try {
            const res = await sportyBridgeCall('/bet', { shareCode, betType, stakeNgn });
            if (!res.ok) {
                showToast('Bet Failed', res.message || 'SportyBet did not accept the bet.');
                logEvent(`Bet failed: ${res.message || 'Unknown error'}`, 'bad');
                return false;
            }
            if (Number.isFinite(res.balanceNgn)) {
                sportyState.balanceNgn = res.balanceNgn;
                updateSportyWalletUI();
            } else {
                await refreshSportyBalance(false);
            }
            const ref = res.shortId ? `· Ticket #${res.shortId}` : '';
            const okMsg = `Bet placed on SportyBet (${formatNgn(res.totalPaidNgn || totalCost)}${ref}). New balance: ${formatNgn(sportyState.balanceNgn)}.`;
            playChime('win');
            showToast('Bet Placed!', okMsg);
            logEvent(okMsg, 'goal');
            setAnalyst(okMsg, 'speaking');
            if (elManualApproveBar) elManualApproveBar.style.display = 'none';
            return true;
        } catch (err) {
            showToast('Bet Error', 'Could not reach SportyBet bridge server.');
            return false;
        }
    }

    function renderManualApprovalBar(shareCode, selectionsCount, totalOdds) {
        if (!elManualApproveBar) return;
        if (!shareCode || selectionsCount <= 0) {
            elManualApproveBar.style.display = 'none';
            return;
        }
        elManualApproveBar.style.display = '';
        elManualApproveBar.innerHTML = '';

        const info = document.createElement('div');
        const balNote = sportyState.connected && Number.isFinite(sportyState.balanceNgn)
            ? `· Wallet: ${formatNgn(sportyState.balanceNgn)}`
            : ' · Connect SportyBet on the left to place directly';
        info.innerHTML = `<strong>Ready to Bet (${shareCode})</strong><div style="font-size:12px;color:var(--ink-muted);">${selectionsCount} picks · ${totalOdds ? totalOdds.toFixed(2) + 'x odds' : 'Booked'}${balNote}</div>`;

        const controls = document.createElement('div');
        controls.className = 'approve-controls';

        const typeSel = document.createElement('select');
        typeSel.innerHTML = '<option value="accumulator">Accumulator<option value="single">Multiple Singles';
        typeSel.value = sportyState.betType;

        const stakeInp = document.createElement('input');
        stakeInp.type = 'number';
        stakeInp.className = 'text-input';
        stakeInp.min = '10';
        stakeInp.step = '50';
        stakeInp.value = String(sportyState.stakeNgn);
        stakeInp.title = 'Stake in Naira (₦)';

        const approveBtn = document.createElement('button');
        approveBtn.type = 'button';
        approveBtn.className = 'slip-btn play';
        approveBtn.textContent = 'Approve & Place Bet';

        const updateBtnLabel = () => {
            const st = Math.max(10, Number(stakeInp.value || 100));
            const cost = typeSel.value === 'single' ? st * selectionsCount : st;
            approveBtn.textContent = `Approve & Bet ${formatNgn(cost)}`;
        };
        updateBtnLabel();
        typeSel.addEventListener('change', () => { sportyState.betType = typeSel.value; saveSportyPrefs(); updateBtnLabel(); });
        stakeInp.addEventListener('input', () => { sportyState.stakeNgn = Math.max(10, Number(stakeInp.value || 100)); saveSportyPrefs(); updateBtnLabel(); });

        approveBtn.addEventListener('click', async () => {
            approveBtn.disabled = true;
            approveBtn.textContent = 'Placing...';
            await executeSportyBet({
                shareCode,
                betType: typeSel.value,
                stakeNgn: Math.max(10, Number(stakeInp.value || 100)),
                selectionsCount
            });
            approveBtn.disabled = false;
            updateBtnLabel();
        });

        controls.appendChild(typeSel);
        enhanceSelect(typeSel);
        controls.appendChild(stakeInp);
        controls.appendChild(approveBtn);
        elManualApproveBar.appendChild(info);
        elManualApproveBar.appendChild(controls);
    }

    function onSlipBookedSporty(shareCode, snapshot, totalOdds) {
        const oddsObj = snapshot.find((x) => x && x.odds)?.odds || {};
        const count = Object.keys(oddsObj).length;
        sportyState.lastBookedCode = shareCode || '';
        sportyState.lastBookedOdds = totalOdds || 0;
        sportyState.lastSelectionsCount = count;
        const shouldAuto = sportyState.autoBet || sportyState.pendingAutoBet;
        sportyState.pendingAutoBet = false;

        if (shouldAuto && shareCode) {
            executeSportyBet({
                shareCode,
                betType: sportyState.betType,
                stakeNgn: sportyState.stakeNgn,
                selectionsCount: count
            });
        } else if (shareCode) {
            renderManualApprovalBar(shareCode, count, totalOdds);
        }
    }


    function applyRolloverPreset(presetKey) {
        sportyState.preset = presetKey;
        const pCfg = ROLLOVER_PRESETS[presetKey];
        if (pCfg) {
            if (selSlipSize) selSlipSize.value = pCfg.count;
            if (selStrictness) selStrictness.value = pCfg.strictness;
            if (selOdds) selOdds.value = pCfg.maxOdds;
            if (selMarket && [...selMarket.options].some((o) => o.value === pCfg.market)) {
                selMarket.value = pCfg.market;
            }
            sportyState.betType = pCfg.betType;
            if (elBetType) elBetType.value = pCfg.betType;
            syncAllCustomSelects();
        }
        saveSportyPrefs();
        updateSportyWalletUI();
    }

    // Bind SportyBet Options & Controls
    loadSportyPrefs();
    if (elPhoneInput) elPhoneInput.value = sportyState.phone;
    if (elPassInput) elPassInput.value = sportyState.password;
    if (elRememberCheck) elRememberCheck.checked = sportyState.remember;
    if (elAutoToggle) elAutoToggle.checked = sportyState.autoBet;
    if (elBetType) elBetType.value = sportyState.betType;
    if (elStakeInput) elStakeInput.value = String(sportyState.stakeNgn);
    if (elRolloverPreset) elRolloverPreset.value = sportyState.preset;
    syncAllCustomSelects();
    updateSportyWalletUI();

    const toggleSportyDrawer = () => {
        if (!elSportyBody) return;
        const opening = elSportyBody.style.display === 'none';
        elSportyBody.style.display = opening ? '' : 'none';
        if (elSportyToggleBtn) elSportyToggleBtn.textContent = opening ? 'Hide' : 'Configure';
    };
    if (elSportyToggleBtn) elSportyToggleBtn.addEventListener('click', toggleSportyDrawer);

    if (elLoginBtn) elLoginBtn.addEventListener('click', () => connectSportyAccount(false));
    if (elRefreshBalBtn) elRefreshBalBtn.addEventListener('click', withBtnSpinner(elRefreshBalBtn, '', () => refreshSportyBalance(true)));
    if (elLogoutBtn) {
        elLogoutBtn.addEventListener('click', withBtnSpinner(elLogoutBtn, 'Signing out...', async () => {
            await sportyBridgeCall('/logout', {}).catch(() => null);
            sportyState.sessionId = '';
            sportyState.connected = false;
            sportyState.balanceNgn = null;
            saveSportyPrefs();
            updateSportyWalletUI();
            showToast('Signed Out', 'Disconnected SportyBet session.');
        }));
    }
    if (elRememberCheck) {
        elRememberCheck.addEventListener('change', () => {
            sportyState.remember = elRememberCheck.checked;
            saveSportyPrefs();
        });
    }
    if (elAutoToggle) {
        elAutoToggle.addEventListener('change', () => {
            sportyState.autoBet = elAutoToggle.checked;
            saveSportyPrefs();
            updateSportyWalletUI();
        });
    }
    if (elBetType) {
        elBetType.addEventListener('change', () => {
            sportyState.betType = elBetType.value;
            saveSportyPrefs();
            updateSportyWalletUI();
        });
    }
    if (elStakeInput) {
        elStakeInput.addEventListener('input', () => {
            sportyState.stakeNgn = Math.max(10, Number(elStakeInput.value || 100));
            saveSportyPrefs();
            updateSportyWalletUI();
        });
    }
    if (elRolloverPreset) {
        elRolloverPreset.addEventListener('change', () => applyRolloverPreset(elRolloverPreset.value));
    }
    if (selSlipSize) selSlipSize.addEventListener('change', updateRolloverHint);

    if (elQuickRunBtn) {
        elQuickRunBtn.addEventListener('click', withBtnSpinner(elQuickRunBtn, 'Starting...', async () => {
            if (!isIdle) return;
            if (sportyState.preset !== 'custom') applyRolloverPreset(sportyState.preset);
            const stake = Math.max(10, Number(sportyState.stakeNgn || 100));
            const count = Number(selSlipSize.value) || 2;
            const totalCost = sportyState.betType === 'single' ? stake * count : stake;

            if (sportyState.autoBet) {
                if (!sportyState.connected) {
                    const ok = await connectSportyAccount(true);
                    if (!ok) {
                        showToast('Login Required', 'Connect your SportyBet account before running Auto-Bet.');
                        if (elSportyBody) elSportyBody.style.display = '';
                        return;
                    }
                }
                await refreshSportyBalance(true);
                if (Number.isFinite(sportyState.balanceNgn) && sportyState.balanceNgn < totalCost) {
                    showToast('Insufficient Balance', `Need ${formatNgn(totalCost)} but wallet has ${formatNgn(sportyState.balanceNgn)}.`);
                    return;
                }
                sportyState.pendingAutoBet = true;
            }
            scanBtn.click();
        }));
    }

    document.querySelectorAll('.panel-collapse-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
            const targetId = btn.getAttribute('data-target');
            const bodyEl = targetId ? document.getElementById(targetId) : null;
            const cardEl = btn.closest('.panel-card');
            if (!bodyEl) return;
            const collapsed = bodyEl.classList.toggle('collapsed');
            if (cardEl) cardEl.classList.toggle('collapsed', collapsed);
            btn.setAttribute('aria-expanded', String(!collapsed));
            btn.textContent = collapsed ? 'Show' : 'Hide';
        });
    });

    if (sportyState.sessionId || (sportyState.phone && sportyState.password)) {
        refreshSportyBalance(true);
    }

    async function checkLiveScores(key) {
        const url = `${FEED_BASE}/livefeed.php?50&x&feed&dc_4_${key}`;
        let retries = 1;
        while (retries >= 0) {
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 15000);
            try {
                const response = await fetch(url, { method: 'GET', headers: FEED_HEADERS, signal: controller.signal });
                if (response.ok) {
                    const raw = await response.text();
                    const lines = raw.replace(/¬/g, '÷').split('÷');
                    return parseLiveLine(lines);
                }
            } catch (error) {
                console.error(error);
            } finally {
                clearTimeout(timeoutId);
            }
            retries--;
            if (retries >= 0) await new Promise((r) => setTimeout(r, 2500));
        }
        return { currenttime: null, starttime: null, home: null, away: null, live: false, statusNote: '' };
    }
}
