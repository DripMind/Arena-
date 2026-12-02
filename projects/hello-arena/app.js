/**
 * hello-arena v2.0 — logique interactive du tableau de bord.
 * JavaScript vanilla, zéro dépendance. Le manifeste `projects.json` alimente
 * la grille ; un fallback intégré prend le relais hors-ligne (file://).
 */
(function () {
  'use strict';

  /* ── Constantes ─────────────────────────────────────────── */
  const MANIFEST_URL = 'projects.json';
  const REPO_URL = 'https://github.com/DripMind/Arena-';
  const PREFS_KEY = 'bac-a-sable-prefs-v2';
  const THEME_KEY = 'bac-a-sable-theme';
  const STALE_AFTER_MS = 7 * 24 * 60 * 60 * 1000;

  const FALLBACK_MANIFEST = {
    generated_at: '2026-12-02T12:00:00+01:00',
    repo: 'bac-a-sable-universel',
    projects: [
      {
        name: 'hello-arena',
        path: 'projects/hello-arena',
        type: 'Web',
        description: 'Tableau de bord interactif (dashboard) — preuve vivante que le Bac à Sable Universel fonctionne.',
        status: 'actif',
        stack: ['HTML', 'CSS', 'JavaScript'],
        files: 7
      }
    ],
    count: 1
  };

  const TYPE_ICONS = {
    'Web': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8M12 17v4"/></svg>',
    'Python': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M10 3h4a3 3 0 0 1 3 3v4H8V6a3 3 0 0 1 2-3z"/><path d="M14 21h-4a3 3 0 0 1-3-3v-4h9v4a3 3 0 0 1-2 3z"/></svg>',
    'Node.js': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2 3.5 7v10L12 22l8.5-5V7L12 2z"/><path d="M12 22V12M3.5 7 12 12l8.5-5"/></svg>',
    'Données': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5"/><path d="M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/></svg>',
    'Script / Outil': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 17l6-5-6-5M12 19h8"/></svg>'
  };
  const FALLBACK_ICON = TYPE_ICONS['Script / Outil'];

  const state = {
    projects: [],
    filter: 'tous',
    query: '',
    sort: 'name-asc',
    generatedAt: null,
    paletteIndex: 0,
    lastFocus: null
  };

  /* ── Raccourcis DOM ─────────────────────────────────────── */
  const $ = (id) => document.getElementById(id);
  const grid = $('project-grid');
  const emptyState = $('empty-state');
  const searchInput = $('search-input');
  const sortSelect = $('sort-select');
  const chipsContainer = $('filter-chips');
  const resetButton = $('reset-filters');
  const reloadButton = $('reload-manifest');
  const exportButton = $('export-manifest');
  const manifestDate = $('manifest-date');
  const manifestStale = $('manifest-stale');
  const statProjects = $('stat-projects');
  const toastStack = $('toast-stack');
  const clockEl = $('live-clock');

  /* ── Utilitaires ─────────────────────────────────────────── */
  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function escapeRegExp(value) {
    return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  function highlight(text, query) {
    const safe = escapeHtml(text);
    const q = (query || '').trim();
    if (!q) return safe;
    return safe.replace(new RegExp('(' + escapeRegExp(escapeHtml(q)) + ')', 'gi'), '<mark class="hl">$1</mark>');
  }

  function storageGet(key) {
    try { return window.localStorage.getItem(key); } catch (_) { return null; }
  }
  function storageSet(key, value) {
    try { window.localStorage.setItem(key, value); } catch (_) { /* mode privé */ }
  }

  /* ── Toasts (file, max 3) ───────────────────────────────── */
  const MAX_TOASTS = 3;
  function toast(message) {
    while (toastStack.children.length >= MAX_TOASTS) {
      toastStack.removeChild(toastStack.firstChild);
    }
    const item = document.createElement('button');
    item.type = 'button';
    item.className = 'toast';
    item.textContent = message;
    item.addEventListener('click', () => item.remove());
    toastStack.appendChild(item);
    setTimeout(() => { if (item.parentNode) item.remove(); }, 3400);
  }

  /* ── Préférences utilisateur ─────────────────────────────── */
  function savePrefs() {
    storageSet(PREFS_KEY, JSON.stringify({ filter: state.filter, query: state.query, sort: state.sort }));
  }
  function loadPrefs() {
    try {
      const raw = storageGet(PREFS_KEY);
      if (!raw) return;
      const prefs = JSON.parse(raw);
      if (prefs.filter) state.filter = prefs.filter;
      if (prefs.query) { state.query = prefs.query; searchInput.value = prefs.query; }
      if (prefs.sort) { state.sort = prefs.sort; sortSelect.value = prefs.sort; }
    } catch (_) { /* préférences corrompues : on ignore */ }
  }

  /* ── Filtrage / tri / rendu ─────────────────────────────── */
  function visibleProjects() {
    const q = state.query.trim().toLowerCase();
    let list = state.projects.filter((p) => {
      if (state.filter !== 'tous' && p.type !== state.filter) return false;
      if (!q) return true;
      const haystack = [p.name, p.path, p.type, p.description, (p.stack || []).join(' ')].join(' ').toLowerCase();
      return haystack.includes(q);
    });
    switch (state.sort) {
      case 'files-desc':
        list = list.slice().sort((a, b) => (Number(b.files) || 0) - (Number(a.files) || 0));
        break;
      case 'type':
        list = list.slice().sort((a, b) => String(a.type).localeCompare(String(b.type), 'fr') || a.name.localeCompare(b.name, 'fr'));
        break;
      default:
        list = list.slice().sort((a, b) => a.name.localeCompare(b.name, 'fr'));
    }
    return list;
  }

  function cardHtml(project, index) {
    const q = state.query;
    const icon = TYPE_ICONS[project.type] || FALLBACK_ICON;
    const tags = (project.stack || []).map((s) => `<span class="tag">${highlight(s, q)}</span>`).join('');
    const delay = Math.min(index * 70, 420);
    return `
      <article class="project-card" data-delay="${delay}" data-name="${escapeHtml(project.name)}">
        <div class="card-top">
          <div class="card-icon" aria-hidden="true">${icon}</div>
          <div>
            <h3 class="card-name">${highlight(project.name, q)}</h3>
            <p class="card-path">${highlight(project.path, q)}</p>
          </div>
        </div>
        <p class="card-desc">${highlight(project.description || '', q)}</p>
        <div class="card-stack">${tags}</div>
        <div class="card-foot">
          <span class="status">${escapeHtml(project.status || 'actif')}</span>
          <span class="card-files">${Number(project.files) || 0} fichier(s)</span>
          <button class="copy-btn" type="button" data-copy="${escapeHtml(project.path)}" aria-label="Copier le chemin ${escapeHtml(project.path)}">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/></svg>
            chemin
          </button>
        </div>
      </article>`;
  }

  function renderFilters() {
    const types = ['tous', ...new Set(state.projects.map((p) => p.type))];
    chipsContainer.innerHTML = types.map((type) => {
      const count = type === 'tous' ? state.projects.length : state.projects.filter((p) => p.type === type).length;
      const pressed = state.filter === type ? 'true' : 'false';
      const label = type === 'tous' ? `Tous (${count})` : `${type} (${count})`;
      return `<button class="chip" type="button" data-filter="${escapeHtml(type)}" aria-pressed="${pressed}">${escapeHtml(label)}</button>`;
    }).join('');
  }

  function render() {
    const visible = visibleProjects();
    grid.innerHTML = visible.map(cardHtml).join('');
    // Affichage/masquage via classe (le CSP interdit les styles inline)
    grid.classList.toggle('is-empty', visible.length === 0);
    emptyState.hidden = visible.length !== 0;
    statProjects.textContent = String(state.projects.length);
    renderFilters();
    if (state.generatedAt) {
      const date = new Date(state.generatedAt);
      manifestDate.textContent = isNaN(date) ? state.generatedAt : date.toLocaleString('fr-FR');
      manifestStale.hidden = isNaN(date) ? true : (Date.now() - date.getTime()) < STALE_AFTER_MS;
    }
  }

  /* ── Chargement du manifeste ────────────────────────────── */
  async function loadManifest(showToast) {
    if (window.location.protocol === 'file:') {
      // fetch() est interdit sous file:// — on sert directement la copie intégrée
      state.projects = FALLBACK_MANIFEST.projects.slice();
      state.generatedAt = FALLBACK_MANIFEST.generated_at;
      if (showToast) toast('Mode local : copie intégrée du manifeste utilisée.');
      render();
      return;
    }
    try {
      const response = await fetch(MANIFEST_URL, { cache: 'no-store' });
      if (!response.ok) throw new Error('HTTP ' + response.status);
      const data = await response.json();
      state.projects = Array.isArray(data.projects) ? data.projects : [];
      state.generatedAt = data.generated_at || null;
      if (showToast) toast('Manifeste rechargé — ' + state.projects.length + ' projet(s) détecté(s).');
    } catch (err) {
      state.projects = FALLBACK_MANIFEST.projects.slice();
      state.generatedAt = FALLBACK_MANIFEST.generated_at;
      if (showToast) toast('Manifeste hors-ligne : copie intégrée utilisée.');
    }
    render();
  }

  function exportManifest() {
    const payload = JSON.stringify({
      exported_at: new Date().toISOString(),
      source: MANIFEST_URL,
      count: state.projects.length,
      projects: state.projects
    }, null, 2);
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'projects.json';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    toast('Manifeste exporté (' + state.projects.length + ' projet(s)).');
  }

  /* ── Compteurs animés ───────────────────────────────────── */
  function animateCounters() {
    const counters = document.querySelectorAll('[data-counter]');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) { counters.forEach((c) => { c.textContent = String(c.dataset.target || 0); }); return; }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const node = entry.target;
        const target = Number(node.dataset.target || 0);
        const duration = 1100;
        const start = performance.now();
        function tick(now) {
          const progress = Math.min((now - start) / duration, 1);
          const eased = 1 - Math.pow(2, -9 * progress);
          node.textContent = String(Math.round(target * (progress === 1 ? 1 : eased)));
          if (progress < 1) requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
        observer.unobserve(node);
      });
    }, { threshold: 0.6 });
    counters.forEach((c) => observer.observe(c));
  }

  /* ── Horloge live (heure de Paris) ──────────────────────── */
  function startClock() {
    if (!clockEl) return;
    const format = new Intl.DateTimeFormat('fr-FR', {
      hour: '2-digit', minute: '2-digit', second: '2-digit', timeZone: 'Europe/Paris'
    });
    const renderClock = () => { clockEl.textContent = format.format(new Date()) + ' · Paris'; };
    renderClock();
    setInterval(renderClock, 1000);
  }

  /* ── Terminal de démonstration ───────────────────────────── */
  const TERMINAL_LINES = [
    { text: '$ arena --boot bac-a-sable-universel', cls: 't-cmd' },
    { text: '✓ AGENTS.md chargé — 10 règles d’or, protocole de session actif', cls: 't-ok' },
    { text: '✓ /projects analysé — 1 projet détecté (hello-arena)', cls: 't-ok' },
    { text: '✓ templates/ — web · fastapi · cli · nodejs-app', cls: 't-ok' },
    { text: '✓ shared_utils/ — 5 modules testés par pytest', cls: 't-ok' },
    { text: '✓ CI auto-check — syntaxe Python & JS, JSON, manifeste', cls: 't-ok' },
    { text: '→ Prêt. Décris-moi le projet à construire aujourd’hui.', cls: 't-arrow' }
  ];

  function runTerminal() {
    const output = $('terminal-output');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) {
      output.innerHTML = TERMINAL_LINES.map((l) => `<span class="${l.cls}">${escapeHtml(l.text)}</span>`).join('\n');
      return;
    }
    let lineIndex = 0;
    function typeLine() {
      if (lineIndex >= TERMINAL_LINES.length) {
        output.innerHTML += '<span class="caret" aria-hidden="true"></span>';
        return;
      }
      const line = TERMINAL_LINES[lineIndex];
      const span = document.createElement('span');
      span.className = line.cls;
      output.appendChild(span);
      let charIndex = 0;
      const speed = line.cls === 't-cmd' ? 30 : 8;
      const timer = setInterval(() => {
        charIndex += 1;
        span.textContent = line.text.slice(0, charIndex);
        if (charIndex >= line.text.length) {
          clearInterval(timer);
          output.appendChild(document.createTextNode('\n'));
          lineIndex += 1;
          setTimeout(typeLine, 160);
        }
      }, speed);
    }
    typeLine();
  }

  /* ── Modales génériques (focus trap + restauration) ─────── */
  function openModal(backdrop) {
    state.lastFocus = document.activeElement;
    backdrop.hidden = false;
    const focusable = backdrop.querySelector('input, button, [href], select');
    if (focusable) focusable.focus();
    document.addEventListener('keydown', modalKeydown, true);
  }
  function closeModal(backdrop) {
    backdrop.hidden = true;
    document.removeEventListener('keydown', modalKeydown, true);
    if (state.lastFocus && state.lastFocus.focus) state.lastFocus.focus();
  }
  function modalKeydown(event) {
    if (event.key !== 'Tab') return;
    const open = document.querySelector('.modal-backdrop:not([hidden])');
    if (!open) return;
    const focusables = Array.from(open.querySelectorAll('input, button, [href], select')).filter((el) => el.offsetParent !== null);
    if (focusables.length === 0) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  }

  const shortcutsModal = $('shortcuts-modal');
  const palette = $('command-palette');
  function toggleShortcuts(force) {
    const shouldOpen = typeof force === 'boolean' ? force : shortcutsModal.hidden;
    if (shouldOpen) openModal(shortcutsModal); else closeModal(shortcutsModal);
  }

  /* ── Palette de commandes ───────────────────────────────── */
  const paletteFilter = $('palette-filter');
  const paletteList = $('palette-list');
  let paletteActions = [];

  function buildPaletteActions() {
    paletteActions = [
      { label: 'Rechercher un projet', hint: '/', run: () => { toggleShortcuts(false); palette.hidden = true; searchInput.focus(); } },
      { label: 'Basculer le thème sombre / clair', hint: 't', run: () => $('theme-toggle').click() },
      { label: 'Recharger le manifeste', hint: '↻', run: () => loadManifest(true) },
      { label: 'Exporter le manifeste (JSON)', hint: '⬇', run: exportManifest },
      { label: 'Réinitialiser les filtres', hint: '⌫', run: () => resetButton.click() },
      { label: 'Aller aux Projets', hint: '#projets', run: () => location.hash = '#projets' },
      { label: 'Aller à l’Environnement', hint: '#environnement', run: () => location.hash = '#environnement' },
      { label: 'Aller au Protocole', hint: '#protocole', run: () => location.hash = '#protocole' },
      { label: 'Copier l’URL du dépôt GitHub', hint: '⧉', run: async () => { try { await navigator.clipboard.writeText(REPO_URL); toast('URL du dépôt copiée.'); } catch (_) { toast(REPO_URL); } } },
      { label: 'Ouvrir les raccourcis clavier', hint: '?', run: () => { closeModal(palette); toggleShortcuts(true); } }
    ];
  }

  function paletteMatches() {
    const q = (paletteFilter.value || '').trim().toLowerCase();
    return q ? paletteActions.filter((a) => a.label.toLowerCase().includes(q)) : paletteActions;
  }

  function renderPalette() {
    const matches = paletteMatches();
    state.paletteIndex = Math.min(state.paletteIndex, Math.max(matches.length - 1, 0));
    paletteList.innerHTML = matches.length === 0
      ? '<li class="palette-empty">Aucune commande — essaie « manifeste », « thème », « exporter »…</li>'
      : matches.map((action, index) => `
          <li class="palette-item${index === state.paletteIndex ? ' selected' : ''}" role="option" aria-selected="${index === state.paletteIndex}" data-index="${index}" tabindex="-1">
            <span>${escapeHtml(action.label)}</span><small>${escapeHtml(action.hint)}</small>
          </li>`).join('');
  }

  function runPaletteAction(action) {
    closeModal(palette);
    if (action) action.run();
  }

  function togglePalette(force) {
    const shouldOpen = typeof force === 'boolean' ? force : palette.hidden;
    if (shouldOpen) {
      paletteFilter.value = '';
      state.paletteIndex = 0;
      buildPaletteActions();
      renderPalette();
      openModal(palette);
      paletteFilter.focus();
    } else {
      closeModal(palette);
    }
  }

  paletteFilter.addEventListener('input', () => { state.paletteIndex = 0; renderPalette(); });
  paletteFilter.addEventListener('keydown', (event) => {
    const matches = paletteMatches();
    if (event.key === 'ArrowDown') { event.preventDefault(); state.paletteIndex = Math.min(state.paletteIndex + 1, matches.length - 1); renderPalette(); }
    else if (event.key === 'ArrowUp') { event.preventDefault(); state.paletteIndex = Math.max(state.paletteIndex - 1, 0); renderPalette(); }
    else if (event.key === 'Enter') { event.preventDefault(); runPaletteAction(matches[state.paletteIndex]); }
  });
  paletteList.addEventListener('click', (event) => {
    const item = event.target.closest('.palette-item');
    if (!item) return;
    runPaletteAction(paletteMatches()[Number(item.dataset.index)]);
  });

  /* ── Thème ──────────────────────────────────────────────── */
  const themeToggle = $('theme-toggle');
  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    themeToggle.setAttribute('aria-pressed', String(theme === 'light'));
    storageSet(THEME_KEY, theme);
  }
  function currentTheme() { return document.documentElement.getAttribute('data-theme'); }
  function initTheme() {
    const saved = storageGet(THEME_KEY);
    if (saved) { applyTheme(saved); return; }
    applyTheme(window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark');
    // Suit le système tant que l'utilisateur n'a pas choisi manuellement
    window.matchMedia('(prefers-color-scheme: light)').addEventListener('change', (event) => {
      if (!storageGet(THEME_KEY)) applyTheme(event.matches ? 'light' : 'dark');
    });
  }
  themeToggle.addEventListener('click', () => {
    const next = currentTheme() === 'light' ? 'dark' : 'light';
    storageSet(THEME_KEY, next); // mémorise le choix explicite (stoppe l'auto)
    applyTheme(next);
    toast(next === 'light' ? 'Thème clair activé.' : 'Thème sombre activé.');
  });

  /* ── Événements globaux ─────────────────────────────────── */
  let searchDebounce = null;
  searchInput.addEventListener('input', (event) => {
    clearTimeout(searchDebounce);
    searchDebounce = setTimeout(() => {
      state.query = event.target.value;
      savePrefs();
      render();
    }, 120);
  });

  sortSelect.addEventListener('change', () => {
    state.sort = sortSelect.value;
    savePrefs();
    render();
    toast('Tri appliqué : ' + sortSelect.options[sortSelect.selectedIndex].text + '.');
  });

  chipsContainer.addEventListener('click', (event) => {
    const chip = event.target.closest('[data-filter]');
    if (!chip) return;
    state.filter = chip.dataset.filter;
    savePrefs();
    render();
  });

  resetButton.addEventListener('click', () => {
    state.query = '';
    state.filter = 'tous';
    searchInput.value = '';
    savePrefs();
    render();
    toast('Filtres réinitialisés.');
  });

  reloadButton.addEventListener('click', () => loadManifest(true));
  exportButton.addEventListener('click', exportManifest);

  grid.addEventListener('click', async (event) => {
    const button = event.target.closest('[data-copy]');
    if (!button) return;
    const path = button.dataset.copy;
    try { await navigator.clipboard.writeText(path); toast('Chemin copié : ' + path); }
    catch (_) { toast('Chemin : ' + path); }
  });

  // Fermeture des modales au clic sur le fond
  document.querySelectorAll('.modal-backdrop').forEach((backdrop) => {
    backdrop.addEventListener('mousedown', (event) => {
      if (event.target === backdrop) closeModal(backdrop);
    });
  });
  document.querySelectorAll('[data-close-modal]').forEach((button) => {
    button.addEventListener('click', () => closeModal(shortcutsModal));
  });
  $('open-shortcuts').addEventListener('click', () => toggleShortcuts());
  $('open-palette').addEventListener('click', () => togglePalette(true));

  document.addEventListener('keydown', (event) => {
    const tag = (event.target.tagName || '').toLowerCase();
    const typing = tag === 'input' || tag === 'textarea' || tag === 'select' || event.target.isContentEditable;
    const mod = event.ctrlKey || event.metaKey;

    if (mod && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      togglePalette();
      return;
    }
    if (event.key === 'Escape') {
      if (!palette.hidden) { closeModal(palette); }
      else if (!shortcutsModal.hidden) { closeModal(shortcutsModal); }
      else if (typing) { searchInput.blur(); }
      else if (searchInput.value) { searchInput.value = ''; state.query = ''; savePrefs(); render(); }
      return;
    }
    if (event.key === '?' && !typing) { event.preventDefault(); toggleShortcuts(); return; }
    if (event.key === '/' && !typing) { event.preventDefault(); searchInput.focus(); return; }
    if (event.key.toLowerCase() === 't' && !typing && !mod) { themeToggle.click(); }
  });

  /* ── Démarrage ──────────────────────────────────────────── */
  initTheme();
  loadPrefs();
  loadManifest(false);
  animateCounters();
  runTerminal();
  startClock();
})();
