# Architecture du Bac à Sable Universel

*Document vivant — tenu à jour par l'IA du dépôt. Dernière mise à jour : 2026-12-02.*

## 1. Vision

Fournir un **dépôt unique, autonome et reproductible** dans lequel une IA en Mode Agent peut,
sans aucune configuration manuelle préalable :

1. comprendre les règles du jeu (`AGENTS.md`) ;
2. choisir un point de départ (`templates/`) ;
3. réutiliser des briques éprouvées (`shared_utils/`) ;
4. produire un projet isolé et testé (`projects/<nom>/`) ;
5. être protégée par une CI qui bloque les régressions (`auto-check.yml`).

## 2. Vue d'ensemble des couches

```
┌──────────────────────────────────────────────┐
│ Couche RÈGLES   : AGENTS.md · .gitignore     │
├──────────────────────────────────────────────┤
│ Couche ENV      : .devcontainer/ · CI GitHub │
├──────────────────────────────────────────────┤
│ Couche USAGE    : projects/<projet>/         │
├──────────────────────────────────────────────┤
│ Couche RESSOURCES: templates/ · shared_utils/│
├──────────────────────────────────────────────┤
│ Couche MÉMOIRE  : docs/ (archi + journal)    │
└──────────────────────────────────────────────┘
```

## 3. Décisions d'architecture

| ID | Décision | Justification | Date |
|----|----------|---------------|------|
| ADR-001 | Un sous-dossier par projet dans `/projects`, nom en `kebab-case` | Isolation des dépendances et des cycles de vie ; évite les collisions | 2026-12-02 |
| ADR-002 | Templates volontairement **minimalistes mais fonctionnels** (tests inclus) | Un template incomplet casse la promesse « démarrer vite » | 2026-12-02 |
| ADR-003 | `shared_utils` en **Python stdlib-only** | Les scripts doivent tourner sur un conteneur nu, sans `pip install` | 2026-12-02 |
| ADR-004 | CI = syntaxe + JSON + tests (pas de lint bloquant) | Feedback rapide ; on n'impose pas un style, on impose la non-régression | 2026-12-02 |
| ADR-005 | Node.js template en **CommonJS + `node --test`** | Compatible `node --check` en CI sans configuration ; zéro dépendance | 2026-12-02 |
| ADR-006 | `devcontainer.json` basé sur `devcontainers/python:3.12` + feature Node 20 | Une seule image pour tout le spectre Python/JS ; Git fourni | 2026-12-02 |
| ADR-007 | Web template via Tailwind CDN ; projet de démo 100 % auto-contenu | Le template optimise la vitesse ; la démo prouve le fonctionnement hors-ligne | 2026-12-02 |
| ADR-008 | `hello-arena` liste les projets via un **manifeste JSON regénérable** (`generate_manifest.py`) | Un site statique ne peut pas lister un dossier ; le manifeste est la source de vérité | 2026-12-02 |
| ADR-009 | La démo embarque une **CSP stricte** ; les délais d'animation passent par CSSOM (`el.style.setProperty`) | Aucun attribut `style=""` n'est toléré — politique zéro-injection | 2026-12-02 |
| ADR-010 | 4ᵉ template ajouté : `python-cli` (argparse, sous-commandes, `--json`) | Couvre le cas « script outil » non servi ni par FastAPI ni par Node | 2026-12-02 |

## 4. Flux de création d'un projet type

```
IA lit AGENTS.md ──▶ analyse /projects ──▶ question à l'utilisateur
      ──▶ cp -r templates/<template> projects/<nom>
      ──▶ renommer package/module, adapter README
      ──▶ coder + réutiliser shared_utils
      ──▶ pytest / node --test  ──▶ compileall + node --check
      ──▶ entrée docs/JOURNAL.md ──▶ commit ──▶ push (CI verte)
```

## 5. Sécurité

- `.env` strictement ignoré ; seul `.env.example` est versionné.
- Aucune dépendance dans `shared_utils/` → surface d'attaque minimale.
- Les clients HTTP appliquent un timeout systématique (voir `shared_utils/api_client.py`).
- La CI n'a que la permission `contents: read`.

## 6. Évolutivité

- **Nouveaux templates** : déposer un dossier dans `templates/` + le documenter ici. Aucune autre étape.
- **Nouveaux utilitaires** : fonction importable + `if __name__ == "__main__":` de démonstration + entrée dans `shared_utils/README.md`.
- **Multi-projets en CI** : le workflow itère déjà sur tout l'arbre ; aucun pipeline à créer par projet.

## 7. État v2.0 (2026-12-02)

- **Démo `hello-arena` v2** : palette de commandes (`Ctrl/Cmd+K`), modale d'aide (`?`), tri (nom/type/fichiers), surlignage `<mark>`, toasts en file, export JSON du manifeste, badge « manifeste périmé » (>7 jours), horloge Paris live, préférences persistées (`localStorage`), thème auto-système (si aucun choix manuel), skip-link, focus-trap, feuille d'impression, CSP stricte.
- **`shared_utils/validators.py`** : URL http(s), e-mail, nom de fichier anti-traversal, `clamp`, `normalize_whitespace` — couvert par pytest.
- **Tests** : pytest sur `projects/`, `templates/`, `shared_utils/` (54 tests verts au 2026-12-02).
- **Gouvernance** : MIT (`LICENSE`), `SECURITY.md`, `CONTRIBUTING.md`, `CODEOWNERS`, PR template, dependabot (actions+pip), `.editorconfig`, `.gitattributes`, `Makefile`.
- **CI** : + vérification du manifeste (`--check`), cache pip, `workflow_dispatch`.
- **Consulter** `docs/IMPROVEMENTS.md` pour le programme complet et `CHANGELOG.md` pour l'historique.
