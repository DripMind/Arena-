# ═══════════════════════════════════════════════════════════════
#  AGENTS.md — Règles d'or du Bac à Sable Universel
#  À LIRE IMPÉRATIVEMENT AVANT TOUTE ACTION DANS CE DÉPÔT
# ═══════════════════════════════════════════════════════════════

> Toute IA (ou tout humain) connectée à ce dépôt **DOIT** lire ce fichier en premier,
> à chaque session, avant de créer, modifier ou supprimer quoi que ce soit.

---

## 1. Mission du dépôt

Ce dépôt est un **environnement de développement universel, modulaire et autonome**.
Il permet à une IA en mode Agent (type Arena) de **créer, tester et déployer**
n'importe quel type de projet : applications web, API, scripts Python/Node.js,
outils d'automatisation, jeux, traitement de données.

---

## 2. Règles d'or (NON NÉGOCIABLES)

| # | Règle |
|---|-------|
| **R1** | **Toujours** créer un nouveau projet dans `/projects/<nom-du-projet>` — jamais de fichiers en vrac à la racine. Nom en `kebab-case`. |
| **R2** | **Ne jamais** supprimer, déplacer ou restructurer `/templates` et `/shared_utils`. On peut les enrichir, jamais les détruire. |
| **R3** | **Toujours** créer dans chaque nouveau projet : un `README.md` **ET** un fichier de dépendances (`requirements.txt` pour Python, `package.json` pour Node.js, les deux si les deux mondes sont utilisés). |
| **R4** | **Toujours** écrire des tests unitaires basiques (pytest / node --test) et **vérifier que le code compile / passe les tests AVANT toute validation** (commit). En cas d'échec : corriger d'abord, committer ensuite. |
| **R5** | **Ne jamais** committer de secrets : `.env`, tokens, mots de passe, clés privées. Utiliser `.env.example` (sans valeurs) pour documenter les variables requises. |
| **R6** | **Toujours** documenter : toute nouvelle création ou décision d'architecture significative ajoute une entrée datée dans `docs/JOURNAL.md`. |
| **R7** | **Réutiliser avant de réinventer** : vérifier `/shared_utils` et `/templates` avant d'écrire un utilitaire ou un scaffold depuis zéro. |
| **R8** | **Commits atomiques et clairs** : un commit = un changement cohérent. Message en français, impératif : `feat(hello-arena): ajoute le filtre de projets`. |
| **R9** | **Ne jamais** pousser sur `main` un état qui échoue au workflow CI `auto-check.yml` (syntaxe Python + JavaScript, JSON valides, tests verts). |
| **R10** | **Demander avant de supposer** : si le besoin est ambigu (nom, stack, portée), poser des questions à l'utilisateur AVANT de scaffolder. |

---

## 3. Workflow de session standard (protocole obligatoire)

1. **LIRE** ce fichier `AGENTS.md` en entier.
2. **ANALYSER** l'état actuel : lister `/projects` (les projets existants), `/templates`, `/shared_utils`.
3. **DEMANDER** à l'utilisateur quel projet créer/modifier aujourd'hui, et les contraintes (stack, ports, déploiement attendu).
4. **SCAFFOLDER** depuis un template de `/templates` (ou écrire de zéro uniquement si aucun ne convient — et alors, proposer d'en créer un nouveau template).
5. **CODER** en réutilisant `/shared_utils` autant que possible.
6. **TESTER** : compiler (`python -m compileall`, `node --check`), lancer les tests (`pytest`, `node --test`), vérifier manuellement.
7. **DOCUMENTER** : `README.md` du projet + entrée dans `docs/JOURNAL.md`.
8. **VALIDER** : commit propre. Ne pas pousser si la CI échoue.

---

## 4. Standards de qualité

### Python
- Version cible : **Python 3.12**. Code compatible stdlib quand c'est possible.
- Style : PEP 8, fonctions courtes, docstrings sur les fonctions publiques.
- Tests : `pytest`, fichiers `test_*.py` placés à côté du code ou dans `tests/`.
- Dépendances épinglées par nom (et version quand c'est critique) dans `requirements.txt`.

### JavaScript / Node.js
- Version cible : **Node.js 20 LTS**. `package.json` avec scripts explicites : `start`, `test`, `dev`.
- Style : CommonJS par défaut dans les templates (compatible avec le contrôle CI `node --check`).
- Tests : runner natif `node --test` (aucune dépendance requise).

### Web (HTML/CSS/JS)
- Mobile-first, accessible (attributs `alt`, `aria-*`, contrastes suffisants).
- Aucune ressource externe obligatoire : une page doit rester utilisable hors-ligne si possible.
- Pas de framework lourd sans justification écrite dans `docs/JOURNAL.md`.

### Sécurité
- Toute entrée utilisateur est validée côté serveur et échappée côté affichage.
- Les appels réseau ont toujours un **timeout** et une gestion d'erreur explicite.
- Les secrets passent par variables d'environnement, jamais en dur dans le code.

---

## 5. Cartographie du dépôt

```
/
├── AGENTS.md                 ← ce fichier (source de vérité des règles)
├── README.md                 ← vue d'ensemble pour les humains
├── .gitignore
├── .devcontainer/
│   └── devcontainer.json     ← environnement universel (Codespaces / local Docker)
├── .github/
│   └── workflows/
│       └── auto-check.yml    ← CI : syntaxe Python/JS + JSON + tests
├── docs/
│   ├── ARCHITECTURE.md       ← vision & décisions d'architecture
│   └── JOURNAL.md            ← journal daté des créations/décisions
├── projects/                 ← 1 sous-dossier par projet (ex. : hello-arena)
├── shared_utils/             ← 5 utilitaires stdlib testés (fichiers, API, scraping, données, validation)
└── templates/
    ├── web-html-tailwind/    ← template web statique (HTML/JS/Tailwind)
    ├── python-fastapi/       ← template API FastAPI / script Python
    ├── python-cli/           ← template CLI argparse (sous-commandes, --json)
    └── nodejs-app/           ← template serveur Node.js (zéro dépendance)
```

---

## 6. Conventions de nommage

- Projets : `kebab-case` — ex. `mon-super-outil`, `dashboard-ventes`.
- Fichiers Python : `snake_case.py` ; classes : `PascalCase` ; fonctions : `snake_case`.
- Fichiers JS : `kebab-case.js` ou `camelCase.js`, cohérent au sein d'un projet.
- Branches : `feat/<projet>-<sujet>`, `fix/<projet>-<sujet>`.

---

## 7. Protocole CI (auto-check.yml)

À chaque push / pull request, le workflow exécute :
1. `python -m compileall` sur `projects/`, `templates/`, `shared_utils/`.
2. `node --check` sur tous les fichiers `.js` (hors `node_modules/`).
3. Validation de tous les fichiers `.json`.
4. `pytest` sur le dépôt (installant les dépendances FastAPI pour le template). Un dépôt sans tests collectés passe.

**Un échec CI = un blocage. Corriger avant de continuer.**

---

## 8. En cas de doute

- Ambiguïté fonctionnelle → **demander** à l'utilisateur (R10).
- Ambiguïté technique → choisir la solution la plus simple et la documenter dans `docs/JOURNAL.md`.
- Envie de supprimer quelque chose hors du projet courant → **ne pas le faire** sans accord explicite.

---

*Version 2.0 — 2026-12-02 — Maintenu par l'IA du Bac à Sable Universel. Toute évolution de ces règles passe par une mise à jour de ce fichier ET une entrée dans `docs/JOURNAL.md`. Feuille de route des améliorations : `docs/IMPROVEMENTS.md`.*
