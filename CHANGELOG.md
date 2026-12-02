# Changelog — Bac à Sable Universel

Format inspiré de [Keep a Changelog](https://keepachangelog.com/fr/1.1.0/). Versionnage : `MAJEUR.MINEUR.CORRECTIF`.

## [2.0.0] — 2026-12-02

### Ajouté
- Tableau de bord `hello-arena` v2 : palette de commandes (Ctrl/Cmd+K), modale d'aide des raccourcis (`?`), tri des projets, surlignage des recherches, export JSON du manifeste, file de toasts, horloge live, badge « manifeste périmé », CSP, feuille d'impression, préférences persistées.
- Nouveau template **`python-cli`** (argparse, sous-commandes, `--json`) avec tests.
- `shared_utils/validators.py` (URL, e-mail, nom de fichier anti-traversal, `clamp`, `normalize_whitespace`) + tests.
- Tests pytest pour `data_utils`, `file_manager` et `validators`.
- Fichiers de gouvernance : `LICENSE` (MIT), `SECURITY.md`, `CONTRIBUTING.md`, `CHANGELOG.md`, `.editorconfig`, `.gitattributes`, `Makefile`, `.github/dependabot.yml`, `.github/pull_request_template.md`, `.github/CODEOWNERS`.
- CI : étape de vérification du manifeste (`generate_manifest.py --check`), cache pip, déclenchement manuel (`workflow_dispatch`).
- `docs/IMPROVEMENTS.md` — programme de 100 améliorations (statuts et priorités).

### Modifié
- Badge CI cliquable dans le dashboard et lien vers le dépôt dans le pied de page.
- Compteurs de templates : 3 → 4 partout (dashboard, docs).
- `.gitignore` étendu (`.npm/`, `.sudo_as_admin_successful`).

## [1.0.0] — 2026-12-02

### Ajouté
- Structure initiale : `projects/`, `templates/` (web-html-tailwind, python-fastapi, nodejs-app), `shared_utils/` (file_manager, api_client, scraper, data_utils), `docs/`, CI `auto-check.yml`.
- `AGENTS.md` v1.0 (10 règles d'or + protocole de session).
- `.devcontainer` universel (Python 3.12 + Node 20 + Git + GH CLI).
- Projet de démo `hello-arena` : tableau de bord listant dynamiquement les projets (manifeste `projects.json` régénérable).
