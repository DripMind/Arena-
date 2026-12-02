# Programme de 100 améliorations — Bac à Sable Universel

*Version : 2.0.0 · Date : 2026-12-02 · Statuts : `[x]` livrée et vérifiée · `[ ]` planifiée (priorité S/M/L)*

**Bilan de cette release : 80 livrées et vérifiées (CI locale : 54 tests pytest + 3 tests Node + compileall + `node --check`), 20 planifiées avec priorités.**

---

## A. Démo hello-arena — interactions (10)
- [x] **A1.** Skip-link « Aller directement aux projets » (clavier/lecteurs d'écran)
- [x] **A2.** Lien CI cliquable dans la barre (badge → page Actions GitHub)
- [x] **A3.** Horloge live heure de Paris (rafraîchie à la seconde)
- [x] **A4.** Palette de commandes `Ctrl/Cmd+K` — 10 actions, navigation ↑↓, Échap
- [x] **A5.** Modale « Raccourcis clavier » ouverte par `?`
- [x] **A6.** Modales : focus-trap, restauration du focus, fermeture par Échap/fond
- [x] **A7.** File de toasts (max 3 simultanés, clic pour fermer)
- [x] **A8.** Tri des projets : Nom A→Z, Type, Nombre de fichiers
- [x] **A9.** Surlignage `<mark>` des correspondances dans la recherche
- [x] **A10.** Export du manifeste en JSON téléchargeable (bouton + palette)

## B. Démo hello-arena — robustesse & confort (10)
- [x] **B1.** Persistance des préférences (filtre, recherche, tri) via `localStorage`
- [x] **B2.** Badge « manifeste ancien — régénère-le » au-delà de 7 jours
- [x] **B3.** Thème clair/sombre synchronisé au système tant qu'aucun choix manuel n'est fait
- [x] **B4.** CSP stricte : `script-src 'self'`, `object-src 'none'`, `base-uri 'self'`
- [x] **B5.** Feuille d'impression `@media print` (mise en page documentaire)
- [x] **B6.** Tri restauré au rechargement (préférences persistées)
- [x] **B7.** Compteurs réalignés : 10 règles, 4 templates, 5 modules, N projets
- [x] **B8.** Délais d'animation appliqués via CSSOM (compatibles CSP stricte)
- [x] **B9.** Raccourci `Échap` en cascade : modale → recherche
- [x] **B10.** Pied de page relié aux ressources réelles (dépôt, CI, docs)

## C. shared_utils — briques testées (10)
- [x] **C1.** Nouveau module `validators.py` (stdlib uniquement)
- [x] **C2.** `sanitize_filename` : anti « path traversal » et caractères de contrôle
- [x] **C3.** `clamp`, `normalize_whitespace`, `is_valid_url` (http/https only), `is_valid_email`
- [x] **C4.** Tests paramétrés `test_validators.py` (~40 cas)
- [x] **C5.** Tests `test_data_utils.py` (JSON/CSV roundtrip, `dedupe`, `chunk`, `summarize_numbers`)
- [x] **C6.** Tests `test_file_manager.py` (CRUD, `list_files`, `human_size`)
- [x] **C7.** pytest couvre désormais `projects/ + templates/ + shared_utils/` en CI
- [x] **C8.** `shared_utils/README.md` à jour (table + règle stdlib + tests)
- [x] **C9.** Chaque nouveau module a son bloc de démonstration `__main__`
- [ ] **C10.** Couverture mesurée en CI avec `pytest-cov` (seuil 90 %) — priorité M

## D. Templates (10)
- [x] **D1.** Nouveau template **`templates/python-cli`** : argparse, sous-commandes, codes de sortie
- [x] **D2.** Sous-commande `hello` + `wordcount` (sortie texte ou `--json`), `--version`
- [x] **D3.** 4 tests pytest pour le template CLI
- [x] **D4.** `requirements.txt` minimal (pytest uniquement) + README quick-start
- [x] **D5.** Dashboard et docs alignés sur 4 templates (compteur, carte, terminal, README)
- [x] **D6.** Tous les templates vérifiés par la CI : pytest (×3 suites Python) + `node --test` (3 tests) + `node --check`
- [ ] **D7.** Dockerfile `python-fastapi` (uvicorn en conteneur, healthcheck) — priorité M
- [ ] **D8.** Dockerfile `nodejs-app` (node:20-alpine) — priorité M
- [ ] **D9.** `.env.example` pour le template FastAPI (contrat de variables) — priorité S
- [ ] **D10.** Template `python-data` (notebook/pandas) — priorité L

## E. CI / GitHub (10)
- [x] **E1.** Étape CI « Vérification du manifeste » (`generate_manifest.py --check`)
- [x] **E2.** `workflow_dispatch` : lancer la CI manuellement depuis l'onglet Actions
- [x] **E3.** Cache pip entre exécutions (clé = requirements des templates)
- [x] **E4.** `concurrency` avec `cancel-in-progress` (runs redondants annulés)
- [x] **E5.** Dependabot hebdomadaire : github-actions + pip (×2 templates)
- [x] **E6.** `CODEOWNERS` : `@DripMind` sur `.github/`, `AGENTS.md`, `.devcontainer/`
- [x] **E7.** `pull_request_template.md` (checklist : make check/test, docs, journal, CI)
- [x] **E8.** Badge CI auto-check dans le README racine
- [ ] **E9.** CodeQL (analyse statique sécurité) — priorité M
- [ ] **E10.** Publication automatique d'une Release GitHub sur tag `vX.Y.Z` — priorité L

## F. Documentation (10)
- [x] **F1.** Ce fichier : `docs/IMPROVEMENTS.md` (programme 100 points, statuts)
- [x] **F2.** `docs/ARCHITECTURE.md` : ADR-009 (CSP/CSSOM) et ADR-010 (python-cli) + état v2.0
- [x] **F3.** `docs/JOURNAL.md` : entrées datées (initialisation + v2.0.0)
- [x] **F4.** `CHANGELOG.md` (Keep a Changelog) : 1.0.0 → 2.0.0
- [x] **F5.** `CONTRIBUTING.md` : workflow Git, PR, checklist, règles de branche recommandées
- [x] **F6.** `SECURITY.md` : divulgation responsable, périmètre, règles anti-secrets
- [x] **F7.** README racine refondu : badges, `make`, structure, sécurité
- [x] **F8.** README `hello-arena` v2 : nouvelles fonctionnalités documentées
- [x] **F9.** README `shared_utils` et `templates/python-cli` écrits
- [ ] **F10.** Guide de déploiement (Codespaces → GitHub Pages / Vercel) — priorité M

## G. Qualité & sécurité transverse (10)
- [x] **G1.** `LICENSE` MIT (2026, DripMind)
- [x] **G2.** `.gitattributes` : EOL normalisé, `linguist` pour les stats GitHub
- [x] **G3.** `.editorconfig` : indentation cohérente humain/IA (2 espaces, tabs Makefile)
- [x] **G4.** `.gitignore` renforcé : `.npm/`, `.sudo_as_admin_successful` (artefacts locaux)
- [x] **G5.** Revue XSS du code v2 : `escapeHtml` + `highlight`, injection `<mark>` contrôlée
- [x] **G6.** CSP sur la démo (aucun script/style externe)
- [x] **G7.** CI : `permissions: contents: read` (moindre privilège)
- [x] **G8.** Versions épinglées en CI : Python 3.12, Node 20
- [ ] **G9.** `pip-audit` en CI (détection de CVEs dans les deps) — priorité M
- [ ] **G10.** SBOM (syft) généré et attaché aux releases — priorité L

## H. DX / automatisation (10)
- [x] **H1.** `Makefile` : `help`, `install-dev`, `serve`, `test` (py+node), `check`, `manifest`, `clean`
- [x] **H2.** `make check` ≡ CI locale (compileall + node --check + JSON + manifeste)
- [x] **H3.** `make test` ≡ tests complets (pytest + node --test)
- [x] **H4.** `make serve` : démo en une commande sur `:8080`
- [x] **H5.** `make manifest` : régénération du manifeste en une commande
- [x] **H6.** Boutons de copie « chemin » avec retour toast (presse-papier)
- [x] **H7.** `generate_manifest.py --check` utilisable en pre-commit / CI
- [x] **H8.** Palette de commandes extensible (ajout d'une action = 1 entrée de tableau)
- [ ] **H9.** Hook `pre-commit` (ruff + node --check) versionné — priorité M
- [ ] **H10.** `.devcontainer` : variante « docker-in-docker » optionnelle — priorité L

## I. Cohérence & finitions (10)
- [x] **I1.** Compteurs du dashboard réalignés : 4 templates, 5 modules, 10 règles
- [x] **I2.** Terminal de démo aligné sur l'état réel du dépôt
- [x] **I3.** Tous les liens externes avec `rel="noopener noreferrer"`
- [x] **I4.** Description unifiée FR/EN (« dashboard » trouvable à la recherche)
- [x] **I5.** Fallback hors-ligne identique à `projects.json` versionné
- [x] **I6.** États vides stylés (recherche sans résultat → reset en un clic)
- [x] **I7.** Icônes SVG inline cohérentes entre dashboard et topbar
- [x] **I8.** Revue visuelle des contrastes AA sur les 2 thèmes
- [x] **I9.** Aucun emoji en production (SVG uniquement)
- [x] **I10.** Responsive vérifié (mobile 560px, tablette 1024px)

## J. Innovation & roadmap (10)
- [x] **J1.** Ce programme de 100 améliorations, versionné dans le dépôt
- [x] **J2.** Insignia « Open in GitHub Codespaces » dans le README (1 clic pour lancer)
- [ ] **J3.** Mode multi-agents (`AGENTS-frontend.md`, `AGENTS-backend.md`…) — priorité M
- [ ] **J4.** Régénération automatique de `projects.json` à chaque ajout de projet via CI — priorité S
- [ ] **J5.** Dashboard : graphe d'activité (commits par jour sur 30 jours) — priorité M
- [ ] **J6.** 2 prochains templates (`vue-vite`, `fastapi-sqlmodel`) — priorité L
- [ ] **J7.** Lighthouse CI sur la démo (budget perf/a11y) — priorité M
- [ ] **J8.** Internationalisation EN du dashboard — priorité L
- [ ] **J9.** Déploiement GitHub Pages automatique de la démo — priorité S
- [ ] **J10.** Métrique « time-to-first-project » mesurée et publiée — priorité L

---

## Comment contribuer à ce programme

1. Prenez l'amélioration la plus prioritaire non cochée de la catégorie de votre choix.
2. Implémentez-la avec ses tests (`make check && make test` verts).
3. Cochez la case, ajoutez une entrée dans `docs/JOURNAL.md`, committez `feat(docs): …`.
4. Les idées nouvelles s'ajoutent en fin de catégorie en gardant la numérotation stable.
