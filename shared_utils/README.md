# shared_utils — Utilitaires réutilisables

Scripts **Python stdlib-only** : ils fonctionnent sur un conteneur nu, sans `pip install`.
Chaque module est importable **et** exécutable en démonstration (`python <module>.py`).

| Module | Rôle | Exemple rapide |
|---|---|---|
| `file_manager.py` | Lister, lire, écrire, copier, déplacer des fichiers ; tailles lisibles | `python file_manager.py .` |
| `api_client.py` | `get_json` / `post_json` avec timeout + retry + backoff | `python api_client.py https://api.github.com` |
| `scraper.py` | `fetch_html`, `extract_links`, `extract_text` (urllib + HTMLParser) | `python scraper.py https://example.com` |
| `data_utils.py` | JSON/CSV, déduplication, découpage, statistiques | `python data_utils.py` |
| `validators.py` | URL http(s), e-mail, nom de fichier anti-traversal, `clamp`, `normalize_whitespace` | `python validators.py` |

## Tests

Chaque module a sa suite pytest (`test_*.py`). Depuis la racine :

```bash
pytest shared_utils -q
```

## Import depuis un projet

```python
import sys
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parents[2]  # selon profondeur du projet
sys.path.insert(0, str(REPO_ROOT / "shared_utils"))

from data_utils import load_json, summarize_numbers  # noqa: E402
```

## Règles

- Ajouter une dépendance externe ici est **interdit** — sinon créer un projet dédié dans `projects/`.
- Toute nouvelle fonction = docstring + un usage dans le bloc `__main__`.
- Mettre à jour ce tableau à chaque ajout.
