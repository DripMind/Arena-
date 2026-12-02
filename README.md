# Bac à Sable Universel

[![Auto-Check](https://github.com/DripMind/Arena-/actions/workflows/auto-check.yml/badge.svg)](https://github.com/DripMind/Arena-/actions/workflows/auto-check.yml)
[![Open in GitHub Codespaces](https://github.com/codespaces/badge.svg)](https://codespaces.new/DripMind/Arena-)
[![Licence MIT](https://img.shields.io/badge/licence-MIT-blue.svg)](LICENSE)

Environnement de développement **universel, modulaire et autonome** conçu pour une IA en Mode Agent.
Permet de créer, tester et déployer tout type de projet : applications web, API, scripts Python/Node.js,
outils d'automatisation, jeux, traitement de données.

## Démarrage rapide

### Option A — GitHub Codespaces / Dev Container (recommandé)
Cliquez le badge **Open in GitHub Codespaces** ci-dessus, ou ouvrez le dépôt dans un Codespace
(VS Code + extension *Dev Containers* en local). Python 3.12, Node 20, Git, GitHub CLI et les
dépendances FastAPI sont préinstallés. Zéro configuration.

### Option B — Local
```bash
git clone https://github.com/DripMind/Arena- && cd Arena-
make install-dev   # pip : fastapi, uvicorn, pytest, httpx…
make test          # pytest + node --test
make check         # compileall + node --check + JSON + manifeste
```

## Pour une IA qui découvre ce dépôt

1. **Lire `AGENTS.md` en premier** — règles d'or obligatoires.
2. Lister `projects/` pour voir l'état actuel.
3. Scaffolder depuis `templates/` (`web-html-tailwind`, `python-fastapi`, `python-cli`, `nodejs-app`).
4. Réutiliser `shared_utils/` (fichiers, API, scraping, données, validation).
5. Tester avant de committer — `make check && make test`. La CI **Auto-Check** bloque toute régression.

## Démonstration

```bash
make serve   # http://localhost:8080
```
Tableau de bord interactif (palette `Ctrl+K`, tri, filtres, thème clair/sombre) listant
dynamiquement les projets de `/projects`.

## Structure

| Dossier / Fichier | Rôle |
|---|---|
| `AGENTS.md` | Règles d'or pour toute IA connectée au dépôt |
| `.devcontainer/devcontainer.json` | Environnement Docker universel (Codespaces) |
| `.github/workflows/auto-check.yml` | CI : syntaxe Python/JS + JSON + manifeste + tests |
| `docs/` | Architecture, journal, **programme des 100 améliorations** (`IMPROVEMENTS.md`) |
| `projects/` | Un sous-dossier isolé par projet (`hello-arena` inclus) |
| `templates/` | 4 templates testés (Web, FastAPI, **CLI Python**, Node.js) |
| `shared_utils/` | 5 modules stdlib testés par pytest |
| `Makefile` | `make serve` / `test` / `check` / `manifest` |
| `LICENSE` (MIT) · `SECURITY.md` · `CONTRIBUTING.md` · `CHANGELOG.md` | Gouvernance |

## Qualité & sécurité

- CI verte obligatoire : syntaxe + JSON + manifeste + tests à chaque push.
- Aucune dépendance dans `shared_utils/` (surface minimale) ; CSP stricte sur la démo.
- Divulgation responsable : voir `SECURITY.md`. Licence : MIT (`LICENSE`).

## Feuille de route

Le programme de **100 améliorations** (livrées et planifiées, avec priorités) est dans
[`docs/IMPROVEMENTS.md`](docs/IMPROVEMENTS.md). Historique des versions : [`CHANGELOG.md`](CHANGELOG.md).
