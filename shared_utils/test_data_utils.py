"""Tests — shared_utils/data_utils.py (pytest, stdlib)."""

import json
import sys
from pathlib import Path

import pytest

sys.path.insert(0, str(Path(__file__).resolve().parent))

from data_utils import (  # noqa: E402
    chunk,
    dedupe,
    flatten,
    load_csv,
    load_json,
    save_csv,
    save_json,
    summarize_numbers,
)


def test_json_roundtrip(tmp_path: Path) -> None:
    target = tmp_path / "data.json"
    payload = {"clé": [1, 2, 3], "drapeau": True}
    save_json(target, payload)
    assert load_json(target) == payload
    assert "clé" in target.read_text(encoding="utf-8")  # accents non échappés


def test_csv_roundtrip(tmp_path: Path) -> None:
    target = tmp_path / "rows.csv"
    rows = [{"nom": "alpha", "n": "1"}, {"nom": "bêta", "n": "2"}]
    save_csv(target, rows)
    loaded = load_csv(target)
    assert [r["nom"] for r in loaded] == ["alpha", "bêta"]
    assert loaded[0]["n"] == "1"


def test_save_csv_empty(tmp_path: Path) -> None:
    target = tmp_path / "empty.csv"
    save_csv(target, [])
    assert target.read_text(encoding="utf-8") == ""


def test_dedupe_preserves_order() -> None:
    assert dedupe(["b", "a", "b", "c", "a"]) == ["b", "a", "c"]


def test_chunk() -> None:
    assert list(chunk([1, 2, 3, 4, 5], 2)) == [[1, 2], [3, 4], [5]]
    with pytest.raises(ValueError):
        list(chunk([1], 0))


def test_flatten() -> None:
    assert flatten([[1, 2], [3], []]) == [1, 2, 3]


def test_summarize_numbers() -> None:
    stats = summarize_numbers([10, 20, 30])
    assert stats["total"] == 60.0
    assert stats["mean"] == 20.0
    assert stats["min"] == 10.0 and stats["max"] == 30.0
    with pytest.raises(ValueError):
        summarize_numbers([])
