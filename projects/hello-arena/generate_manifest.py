"""Génère `projects.json` — la liste dynamique des projets de /projects.

Un site statique ne peut pas lister un dossier à lui seul : ce script scanne
`/projects`, détecte le type de chaque projet et (ré)écrit le manifeste JSON
consommé par le tableau de bord `index.html`.

Usage :
    python generate_manifest.py            # scan + écriture de projects.json
    python generate_manifest.py --check    # vérifie sans écrire (CI local)
"""

from __future__ import annotations

import argparse
import json
import sys
from datetime import datetime, timezone
from pathlib import Path

SCRIPT_DIR = Path(__file__).resolve().parent
REPO_ROOT = SCRIPT_DIR.parents[1]
PROJECTS_DIR = REPO_ROOT / "projects"
MANIFEST_PATH = SCRIPT_DIR / "projects.json"

IGNORED_DIRS = {".git", "node_modules", "venv", ".venv", "__pycache__"}
TYPE_SIGNATURES = [
    ("Web", ("index.html", "index.htm")),
    ("Node.js", ("package.json",)),
    ("Python", ("requirements.txt", "pyproject.toml", "setup.py")),
    ("Données", ("data.csv", "data.json", "dataset.csv")),
]
STACK_BY_TYPE = {
    "Web": ["HTML", "CSS", "JavaScript"],
    "Node.js": ["Node.js", "JavaScript"],
    "Python": ["Python"],
    "Données": ["Python", "Data"],
    "Script / Outil": ["Shell", "Python"],
}


def detect_type(project_dir: Path) -> str:
    """Détecte le type d'un projet via des fichiers signatures."""
    for type_name, signatures in TYPE_SIGNATURES:
        if any((project_dir / sig).exists() for sig in signatures):
            return type_name
    if any(project_dir.glob("*.py")):
        return "Python"
    if any(project_dir.glob("*.js")):
        return "Node.js"
    return "Script / Outil"


def extract_description(project_dir: Path) -> str:
    """Première ligne de texte (hors titres Markdown), sinon le titre, sinon un fallback."""
    readme = project_dir / "README.md"
    heading_fallback: str | None = None
    if readme.is_file():
        for raw in readme.read_text(encoding="utf-8").splitlines():
            line = raw.strip()
            if not line:
                continue
            if set(line) <= {"-", "="}:  # soulignement de titre ===/---
                continue
            if line.startswith("#"):
                text = line.lstrip("#").strip()
                if text and heading_fallback is None:
                    heading_fallback = text
                continue
            return line
    return heading_fallback or "Projet sans description — consultez son README.md."


def count_files(project_dir: Path) -> int:
    """Compte les fichiers en ignorant les dossiers de dépendances/caches."""
    total = 0
    for path in project_dir.rglob("*"):
        if any(part in IGNORED_DIRS for part in path.parts):
            continue
        if path.is_file():
            total += 1
    return total


def build_manifest(projects_dir: Path) -> dict:
    """Construit le manifeste pour tous les sous-dossiers de `projects_dir`."""
    projects = []
    if projects_dir.is_dir():
        for child in sorted(projects_dir.iterdir()):
            if not child.is_dir() or child.name.startswith((".", "_")):
                continue
            ptype = detect_type(child)
            projects.append(
                {
                    "name": child.name,
                    "path": f"projects/{child.name}",
                    "type": ptype,
                    "description": extract_description(child),
                    "status": "actif",
                    "stack": STACK_BY_TYPE.get(ptype, ["—"]),
                    "files": count_files(child),
                }
            )
    return {
        "generated_at": datetime.now(timezone.utc).astimezone().isoformat(timespec="seconds"),
        "generator": "projects/hello-arena/generate_manifest.py",
        "repo": REPO_ROOT.name,
        "projects": projects,
        "count": len(projects),
    }


def main() -> int:
    parser = argparse.ArgumentParser(description="Régénère le manifeste des projets.")
    parser.add_argument("--check", action="store_true", help="vérifie sans écrire")
    args = parser.parse_args()

    manifest = build_manifest(PROJECTS_DIR)
    payload = json.dumps(manifest, indent=2, ensure_ascii=False) + "\n"

    if args.check:
        print(f"[check] {manifest['count']} projet(s) détecté(s) dans {PROJECTS_DIR}")
        return 0

    MANIFEST_PATH.write_text(payload, encoding="utf-8")
    print(f"[ok] {MANIFEST_PATH} régénéré — {manifest['count']} projet(s)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
