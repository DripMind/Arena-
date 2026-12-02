"""Tests du template CLI — pytest, stdlib uniquement."""

import json
from pathlib import Path

import pytest

import sys
sys.path.insert(0, str(Path(__file__).resolve().parent))

from cli import main  # noqa: E402


def test_hello(capsys: pytest.CaptureFixture) -> None:
    assert main(["hello", "Arena"]) == 0
    assert "Arena" in capsys.readouterr().out


def test_wordcount(tmp_path: Path, capsys: pytest.CaptureFixture) -> None:
    target = tmp_path / "sample.txt"
    target.write_text("bonjour le bac a sable", encoding="utf-8")
    assert main(["wordcount", str(target)]) == 0
    assert "5 mot(s)" in capsys.readouterr().out


def test_wordcount_json(tmp_path: Path, capsys: pytest.CaptureFixture) -> None:
    target = tmp_path / "sample.json.txt"
    target.write_text("un deux trois", encoding="utf-8")
    assert main(["wordcount", str(target), "--json"]) == 0
    payload = json.loads(capsys.readouterr().out)
    assert payload["words"] == 3 and payload["chars"] == 13


def test_wordcount_missing_file(capsys: pytest.CaptureFixture) -> None:
    assert main(["wordcount", "/nope/missing.txt"]) == 2
    assert "introuvable" in capsys.readouterr().err
