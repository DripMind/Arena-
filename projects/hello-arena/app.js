/**
 * hello-arena — logique interactive du tableau de bord.
 * JavaScript vanilla, sans dépendance. Le manifeste `projects.json` alimente
 * la grille ; un fallback intégré prend le relais hors-ligne (file://).
 */
(function () {
  'use strict';

  /* ── Données ─────────────────────────────────────────────── */
  const MANIFEST_URL = 'projects.json';

  const FALLBACK_MANIFEST = {
    generated_at: '2026-12-02T12:00:00+01:00',
    repo: 'bac-a-sable-universel',
    projects: [
      {
        name: 'hello-arena',
        path: 'projects/hello-arena',
        type: 'Web',
        description: 'Mini-application web interactive prouvant que le Bac à Sable Universel fonctionne.',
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

  const state = { projects: [], filter: 'tous', query: '', generatedAt: null };

  /* ── Raccourcis DOM ─────────────────────────────────────── */
  const grid = document.getElementById('project-grid');
  const emptyState = document.getElementById('empty-state');
  const searchInput = document.getElementById('search-input');
  const chipsContainer = document.getElementById('filter-chips');
  const resetButton = document.getElementById('reset-filters');
  const reloadButton = document.getElementById('reload-manifest');
  const manifestDate = document.getElementById('manifest-date');
  const statProjects = document.getElementById('stat-projects');
  const toastEl = document.getElementById('toast');

  /* ── Toast ───────────────────────────────────────────────── */
  let toastTimer = null;
  function toast(message) {
    toastEl.textContent = message;
    toastEl.classList.add('visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('visible'), 2600);
  }

  /* ── Filtrage / rendu ───────────────────────────────────── */
  function visibleProjects() {
    const q = state.query.trim().toLowerCase();
    return state.projects.filter((p) => {
      const matchesFilter = state.filter === 'tous' || p.type === state.filter;
      if (!matchesFilter) return false;
      if (!q) return true;
      const haystack = [p.name, p.path, p.type, p.description, (p.stack || []).join(' ')]
        .join(' ').toLowerCase();
      return haystack.includes(q);
    });
  }

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function cardHtml(project, index) {
    const icon = TYPE_ICONS[project.type] || FALLBACK_ICON;
    const tags = (project.stack || []).map((s) => `<span class="tag">${escapeHtml(s)}</span>`).join('');
    const delay = Math.min(index * 70, 420);
    return `
      <article class="project-card" style="--d:${delay}ms" data-name="${escapeHtml(project.name)}">
        <div class="card-top">
          <div class="card-icon" aria-hidden="true">${icon}</div>
          <div>
            <h3 class="card-name">${escapeHtml(project.name)}</h3>
            <p class="card-path">${escapeHtml(project.path)}</p>
          </div>
        </div>
        <p class="card-desc">${escapeHtml(project.description || '')}</p>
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
    emptyState.hidden = visible.length !== 0;
    grid.style.display = visible.length === 0 ? 'none' : 'grid';
    statProjects.textContent = String(state.projects.length);
    renderFilters();
    if (state.generatedAt) {
      const date = new Date(state.generatedAt);
      manifestDate.textContent = isNaN(date) ? state.generatedAt : date.toLocaleString('fr-FR');
    }
  }

  /* ── Chargement du manifeste ────────────────────────────── */
  async function loadManifest(showToast) {
    try {
      const response = await fetch(MANIFEST_URL, { cache: 'no-store' });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      state.projects = Array.isArray(data.projects) ? data.projects : [];
      state.generatedAt = data.generated_at || null;
      if (showToast) toast(`Manifeste rechargé — ${state.projects.length} projet(s) détecté(s).`);
    } catch (err) {
      state.projects = FALLBACK_MANIFEST.projects.slice();
      state.generatedAt = FALLBACK_MANIFEST.generated_at;
      if (showToast) toast('Manifeste hors-ligne : copie intégrée utilisée.');
    }
    render();
  }

  /* ── Compteurs animés (IntersectionObserver) ───────────── */
  function animateCounters() {
    const counters = document.querySelectorAll('[data-counter]');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const node = entry.target;
        const target = Number(node.dataset.target || 0);
        if (reduce) { node.textContent = String(target); observer.unobserve(node); return; }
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

  /* ── Terminal de démonstration (frappe simulée) ─────────── */
  const TERMINAL_LINES = [
    { text: '$ arena --boot bac-a-sable-universel', cls: 't-cmd' },
    { text: '✓ AGENTS.md chargé — 10 règles d’or, protocole de session actif', cls: 't-ok' },
    { text: '✓ /projects analysé — 1 projet détecté (hello-arena)', cls: 't-ok' },
    { text: '✓ templates/ — web-html-tailwind · python-fastapi · nodejs-app', cls: 't-ok' },
    { text: '✓ shared_utils/ — file_manager · api_client · scraper · data_utils', cls: 't-ok' },
    { text: '✓ CI auto-check — syntaxe Python & JS, JSON, pytest', cls: 't-ok' },
    { text: '→ Prêt. Décris-moi le projet à construire aujourd’hui.', cls: 't-arrow' }
  ];

  function runTerminal() {
    const output = document.getElementById('terminal-output');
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
      const speed = line.cls === 't-cmd' ? 34 : 9;
      const timer = setInterval(() => {
        charIndex += 1;
        span.textContent = line.text.slice(0, charIndex);
        if (charIndex >= line.text.length) {
          clearInterval(timer);
          output.appendChild(document.createTextNode('\n'));
          lineIndex += 1;
          setTimeout(typeLine, 190);
        }
      }, speed);
    }
    typeLine();
  }

  /* ── Thème clair / sombre ───────────────────────────────── */
  const themeToggle = document.getElementById('theme-toggle');
  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    themeToggle.setAttribute('aria-pressed', String(theme === 'light'));
    try { localStorage.setItem('bac-a-sable-theme', theme); } catch (_) { /* mode privé */ }
  }
  function initTheme() {
    let saved = null;
    try { saved = localStorage.getItem('bac-a-sable-theme'); } catch (_) { /* ignore */ }
    if (saved) { applyTheme(saved); return; }
    const prefersLight = window.matchMedia('(prefers-color-scheme: light)').matches;
    applyTheme(prefersLight ? 'light' : 'dark');
  }
  themeToggle.addEventListener('click', () => {
    const next = document.documentElement.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
    applyTheme(next);
    toast(next === 'light' ? 'Thème clair activé.' : 'Thème sombre activé.');
  });

  /* ── Événements ─────────────────────────────────────────── */
  let searchDebounce = null;
  searchInput.addEventListener('input', (event) => {
    clearTimeout(searchDebounce);
    searchDebounce = setTimeout(() => {
      state.query = event.target.value;
      render();
    }, 120);
  });

  chipsContainer.addEventListener('click', (event) => {
    const chip = event.target.closest('[data-filter]');
    if (!chip) return;
    state.filter = chip.dataset.filter;
    render();
  });

  resetButton.addEventListener('click', () => {
    state.query = '';
    state.filter = 'tous';
    searchInput.value = '';
    render();
    toast('Filtres réinitialisés.');
  });

  reloadButton.addEventListener('click', () => loadManifest(true));

  grid.addEventListener('click', async (event) => {
    const button = event.target.closest('[data-copy]');
    if (!button) return;
    const path = button.dataset.copy;
    try {
      await navigator.clipboard.writeText(path);
      toast(`Chemin copié : ${path}`);
    } catch (_) {
      toast(`Chemin : ${path}`);
    }
  });

  document.addEventListener('keydown', (event) => {
    const tag = (event.target.tagName || '').toLowerCase();
    const typing = tag === 'input' || tag === 'textarea' || event.target.isContentEditable;
    if (event.key === '/' && !typing) {
      event.preventDefault();
      searchInput.focus();
    } else if (event.key.toLowerCase() === 't' && !typing && !event.metaKey && !event.ctrlKey) {
      themeToggle.click();
    } else if (event.key === 'Escape' && typing) {
      searchInput.blur();
    }
  });

  /* ── Démarrage ──────────────────────────────────────────── */
  initTheme();
  loadManifest(false);
  animateCounters();
  runTerminal();
})();
