# Journal d'architecture — Bac à Sable Universel

*Entrées datées (YYYY-MM-DD), les plus récentes en haut. Toute création notable ou décision structurante est consignée ici.*

## 2026-12-02 — Publication GitHub confirmée

**Auteur :** IA principale (session de livraison)

- Dépôt cible : `https://github.com/DripMind/Arena-` (public, branche `main`).
- Push initial : 32+ fichiers, commit `ab4992f` promu sur `origin/main` le 2026-12-02.
- Le connecteur GitHub d'Arena n'étant pas disponible dans le bac à sable (statut `unsupported`), la publication a été effectuée via le token fourni par le propriétaire (fine-grained PAT, permission *Contents: Read and write*) — transport HTTPS ponctuel, aucune persistance du token dans la configuration git (remote = URL nue).
- Recommandation enregistrée : révoquer les tokens temporaires après publication (voir conversation) et restreindre *Repository access* au seul dépôt `Arena-`.

---

---

## 2026-12-02 — Initialisation complète du dépôt

**Auteur :** IA principale (mission « Bac à Sable Universel »)

### Livré
- Structure : `projects/`, `templates/` (web-html-tailwind, python-fastapi, nodejs-app), `shared_utils/`, `docs/`, `.github/workflows/`.
- Configuration racine : `.gitignore` (secrets + dépendances + builds), `AGENTS.md` v1.0 (10 règles d'or + protocole de session), `README.md`.
- `.devcontainer/devcontainer.json` : Python 3.12 (image `devcontainers/python:3.12-bookworm`) + Node.js 20 (feature) + Git + GitHub CLI + extensions VS Code (Python, ESLint, Prettier, Tailwind).
- CI `.github/workflows/auto-check.yml` : compileall Python, `node --check`, validation JSON, pytest, tests Node.
- Projet de démo `projects/hello-arena` : tableau de bord web interactif (recherche, filtres, thème clair/sombre, statistiques animées) listant dynamiquement les projets via `projects.json` (regénérable par `generate_manifest.py`).
- `shared_utils` : `file_manager.py`, `api_client.py` (stdlib, timeout+retry), `scraper.py` (HTMLParser stdlib), `data_utils.py`.

### Décisions clés
Voir ADR-001 à ADR-008 dans `docs/ARCHITECTURE.md`. Points saillants :
- Utilitaires en stdlib pure pour tourner partout sans installation.
- Template Node.js sans dépendance (CommonJS + `node --test`).
- La démo est volontairement 100 % hors-ligne (aucune CDN) pour rester lisible dans une prévisualisation sandboxée.

### Vérifications effectuées
- `python -m compileall` : OK sur `projects/`, `templates/`, `shared_utils/`.
- `node --check` : OK sur tous les `.js`.
- `python -m pytest` : tests de `hello-arena` et du template FastAPI passants.
- JSON : `devcontainer.json`, `package.json`, `projects.json` validés.

### En attente / limites
- **Push GitHub** : aucun identifiant/URL fourni à ce stade ; dépôt initialisé et commité localement. Le push nécessite l'URL du dépôt cible et une authentification (token ou SSH) — voir conversation.

---
