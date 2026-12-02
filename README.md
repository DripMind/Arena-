# Bac à Sable Universel

Environnement de développement **universel, modulaire et autonome** conçu pour une IA en Mode Agent.
Permet de créer, tester et déployer tout type de projet : applications web, API, scripts Python/Node.js,
outils d'automatisation, jeux, traitement de données.

## Démarrage rapide

### Option A — GitHub Codespaces / Dev Container
Ouvrir le dépôt dans un Codespace (ou VS Code + extension *Dev Containers*).
L'image préinstalle **Python 3.12**, **Node.js 20**, **Git** et les dépendances FastAPI. Rien à configurer.

### Option B — Local
```bash
git clone <url-du-depot> && cd bac-a-sable
python3 -m venv venv && source venv/bin/activate
pip install fastapi "uvicorn[standard]" requests pytest httpx
```

## Pour une IA qui découvre ce dépôt

1. **Lire `AGENTS.md` en premier** — règles d'or obligatoires.
2. Lister `projects/` pour voir l'état actuel.
3. Scaffolder depuis `templates/` (`web-html-tailwind`, `python-fastapi`, `nodejs-app`).
4. Réutiliser `shared_utils/` (fichiers, API, scraping, données).
5. Tester avant de committer. La CI (`.github/workflows/auto-check.yml`) bloque les erreurs de syntaxe.

## Démonstration

```bash
cd projects/hello-arena
python3 -m http.server 8080
# Ouvrir http://localhost:8080
```
Tableau de bord interactif listant dynamiquement les projets du dossier `/projects`.

## Structure

| Dossier / Fichier | Rôle |
|---|---|
| `AGENTS.md` | Règles d'or pour toute IA connectée au dépôt |
| `.devcontainer/devcontainer.json` | Environnement Docker universel (Codespaces) |
| `.github/workflows/auto-check.yml` | CI : syntaxe Python/JS + JSON + tests |
| `docs/` | Architecture & journal des décisions |
| `projects/` | Un sous-dossier isolé par projet |
| `templates/` | 3 templates prêts à l'emploi (Web, Python, Node.js) |
| `shared_utils/` | Utilitaires réutilisables (fichiers, API, scraping, données) |

## Licence

Usage libre pour les projets hébergés dans ce bac à sable.
