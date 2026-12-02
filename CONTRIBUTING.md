# Contribuer au Bac à Sable Universel

Bienvenue. Ce dépôt est conçu pour être utilisé par des humains **et** des IA en mode agent.

## Avant toute chose

1. Lisez **`AGENTS.md`** — les règles d'or s'appliquent à tout contributeur.
2. Lisez **`docs/ARCHITECTURE.md`** pour la vision et les décisions (ADR-001…).
3. Lisez **`docs/IMPROVEMENTS.md`** pour voir le programme d'amélioration et les priorités.

## Workflow

```bash
git checkout -b feat/mon-sujet          # ou fix/..., docs/...
# … travail …
make check                              # compileall + node --check + JSON + manifeste
make test                               # pytest + node --test
git commit -m "feat(portée): message en français"
git push -u origin feat/mon-sujet
```

Ouvrez ensuite une PR (le template liste la checklist). La CI **Auto-Check** doit être verte avant le merge.

## Règles de branche (recommandées, à activer sur GitHub)

Sur `main`, demandez dans *Settings → Branches* :
- une PR avec au moins 1 revue approuvée ;
- la vérification **Auto-Check** obligatoire ;
- branches à jour avant merge (*require branches to be up to date*) ;
- interdiction de force-push et de suppression de branche.

## Ajour d'un template

1. Dossier `templates/<nom>/` + `README.md` + tests fonctionnels.
2. Mettez à jour : `README.md` racine, `docs/ARCHITECTURE.md`, `AGENTS.md` (section cartographie), et le compteur de templates du dashboard `projects/hello-arena`.

## Ajour d'un utilitaire

Voir `shared_utils/README.md` — stdlib uniquement, docstring, bloc `__main__` de démonstration, tests pytest.
