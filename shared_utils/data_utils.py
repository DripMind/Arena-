"""Manipulation de données — stdlib uniquement (json, csv)."""

from __future__ import annotations

import csv
import json
from pathlib import Path
from typing import Any, Iterable, Iterator, Sequence


def load_json(path: str | Path) -> Any:
    """Charge un fichier JSON."""
    return json.loads(Path(path).read_text(encoding="utf-8"))


def save_json(path: str | Path, data: Any, indent: int = 2) -> Path:
    """Sauvegarde des données en JSON (UTF-8, accents préservés)."""
    p = Path(path)
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text(json.dumps(data, indent=indent, ensure_ascii=False), encoding="utf-8")
    return p


def load_csv(path: str | Path) -> list[dict[str, str]]:
    """Charge un CSV en liste de dicts (première ligne = en-têtes)."""
    with Path(path).open(newline="", encoding="utf-8") as handle:
        return list(csv.DictReader(handle))


def save_csv(path: str | Path, rows: Sequence[dict[str, Any]]) -> Path:
    """Sauvegarde des dicts en CSV. Les clés du premier dict = en-têtes."""
    p = Path(path)
    p.parent.mkdir(parents=True, exist_ok=True)
    if not rows:
        p.write_text("", encoding="utf-8")
        return p
    with p.open("w", newline="", encoding="utf-8") as handle:
        writer = csv.DictWriter(handle, fieldnames=list(rows[0].keys()))
        writer.writeheader()
        writer.writerows(rows)
    return p


def dedupe(items: Iterable[Any]) -> list[Any]:
    """Déduplique en préservant l'ordre (éléments hashables)."""
    return list(dict.fromkeys(items))


def chunk(items: Sequence[Any], size: int) -> Iterator[Sequence[Any]]:
    """Découpe une séquence en blocs de `size` éléments."""
    if size <= 0:
        raise ValueError("size doit être > 0")
    for index in range(0, len(items), size):
        yield items[index:index + size]


def flatten(nested: Iterable[Iterable[Any]]) -> list[Any]:
    """Aplati un niveau d'imbrication."""
    return [item for sub in nested for item in sub]


def summarize_numbers(values: Sequence[int | float]) -> dict[str, float]:
    """Statistiques de base : min/max/moyenne/total. Lève ValueError si vide."""
    if not values:
        raise ValueError("La séquence est vide")
    return {
        "count": float(len(values)),
        "min": float(min(values)),
        "max": float(max(values)),
        "total": float(sum(values)),
        "mean": float(sum(values)) / len(values),
    }


if __name__ == "__main__":
    print(json.dumps(summarize_numbers([12, 7, 42, 7, 5]), indent=2))
