"""Tests unitaires du générateur de manifeste (pytest, stdlib uniquement)."""

import json
import sys
from pathlib import Path

import pytest

sys.path.insert(0, str(Path(__file__).resolve().parent))

import generate_manifest as gm  # noqa: E402


@pytest.fixture()
def fake_projects(tmp_path: Path) -> Path:
    web = tmp_path / "mon-site"
    web.mkdir()
    (web / "index.html").write_text("<h1>hello</h1>", encoding="utf-8")
    (web / "README.md").write_text("# Mon Site\n\nUne démo web.\n", encoding="utf-8")

    api = tmp_path / "mon-api"
    api.mkdir()
    (api / "requirements.txt").write_text("fastapi\n", encoding="utf-8")

    toolkit = tmp_path / "outil-cli"
    toolkit.mkdir()
    (toolkit / "outil.sh").write_text("#!/bin/sh\necho ok\n", encoding="utf-8")

    ignored = tmp_path / ".hidden"
    ignored.mkdir()
    return tmp_path


def test_detect_type(fake_projects: Path) -> None:
    assert gm.detect_type(fake_projects / "mon-site") == "Web"
    assert gm.detect_type(fake_projects / "mon-api") == "Python"
    assert gm.detect_type(fake_projects / "outil-cli") == "Script / Outil"


def test_extract_description_reads_readme(fake_projects: Path) -> None:
    # Les titres Markdown sont ignorés au profit de la première ligne de prose
    assert gm.extract_description(fake_projects / "mon-site") == "Une démo web."


def test_extract_description_heading_only(tmp_path: Path) -> None:
    project = tmp_path / "titre-seul"
    project.mkdir()
    (project / "README.md").write_text("# Projet Sans Prose\n", encoding="utf-8")
    assert gm.extract_description(project) == "Projet Sans Prose"


def test_extract_description_fallback(fake_projects: Path) -> None:
    assert "README" in gm.extract_description(fake_projects / "mon-api")


def test_build_manifest_lists_visible_projects(fake_projects: Path) -> None:
    manifest = gm.build_manifest(fake_projects)
    names = [p["name"] for p in manifest["projects"]]
    assert names == ["mon-api", "mon-site", "outil-cli"]  # tri alphabétique
    assert manifest["count"] == 3
    assert all(p["files"] >= 1 for p in manifest["projects"])
    assert json.dumps(manifest)  # sérialisable en JSON


def test_build_manifest_empty_dir(tmp_path: Path) -> None:
    manifest = gm.build_manifest(tmp_path / "does-not-exist")
    assert manifest["count"] == 0
    assert manifest["projects"] == []
