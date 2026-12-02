# Template — Python CLI

Point de départ pour un **outil en ligne de commande** propre : argparse, sous-commandes,
sortie humaine ou `--json`, codes de sortie cohérents, tests inclus.

## Utiliser ce template

```bash
cp -r templates/python-cli projects/mon-cli
cd projects/mon-cli
python3 -m venv venv && source venv/bin/activate
pip install -r requirements.txt
python cli.py hello Monde
python cli.py wordcount README.md --json
```

## Étendre

1. Ajoutez une sous-commande : `sub.add_parser("ma-commande", ...)` + `set_defaults(func=...)`.
2. Une fonction `cmd_<nom>(args) -> int` par sous-commande (code retour = exit code).
3. Ajoutez un test dans `test_cli.py` pour chaque sous-commande.

## Vérifier avant commit

```bash
python -m compileall -q . && pytest -q
```
