"""Gestion de fichiers et dossiers — stdlib uniquement.

Fonctions importables, ou démonstration via `python file_manager.py <dossier>`.
"""

from __future__ import annotations

import shutil
import sys
from pathlib import Path
from typing import Iterable


def ensure_dir(path: str | Path) -> Path:
    """Crée le dossier (et ses parents) s'il n'existe pas. Retourne le Path."""
    p = Path(path)
    p.mkdir(parents=True, exist_ok=True)
    return p


def list_files(path: str | Path, pattern: str = "*", recursive: bool = True) -> list[Path]:
    """Liste les fichiers (uniquement les fichiers) d'un dossier."""
    p = Path(path)
    if not p.is_dir():
        raise NotADirectoryError(f"Dossier introuvable : {p}")
    iterator: Iterable[Path] = p.rglob(pattern) if recursive else p.glob(pattern)
    return sorted(f for f in iterator if f.is_file())


def read_text(path: str | Path, encoding: str = "utf-8") -> str:
    """Lit un fichier texte. Lève FileNotFoundError si absent."""
    return Path(path).read_text(encoding=encoding)


def write_text(path: str | Path, content: str, encoding: str = "utf-8") -> Path:
    """Écrit un fichier texte en créant les dossiers parents si besoin."""
    p = Path(path)
    ensure_dir(p.parent)
    p.write_text(content, encoding=encoding)
    return p


def copy_file(src: str | Path, dst: str | Path) -> Path:
    """Copie un fichier (droits préservés). Crée le dossier cible si besoin."""
    src_p, dst_p = Path(src), Path(dst)
    if not src_p.is_file():
        raise FileNotFoundError(f"Fichier source introuvable : {src_p}")
    ensure_dir(dst_p.parent)
    shutil.copy2(src_p, dst_p)
    return dst_p


def move_file(src: str | Path, dst: str | Path) -> Path:
    """Déplace un fichier. Crée le dossier cible si besoin."""
    src_p, dst_p = Path(src), Path(dst)
    if not src_p.is_file():
        raise FileNotFoundError(f"Fichier source introuvable : {src_p}")
    ensure_dir(dst_p.parent)
    shutil.move(str(src_p), str(dst_p))
    return dst_p


def file_info(path: str | Path) -> dict:
    """Retourne un dict de métadonnées (taille, extension, dates)."""
    p = Path(path)
    if not p.exists():
        raise FileNotFoundError(f"Introuvable : {p}")
    stat = p.stat()
    return {
        "path": str(p),
        "name": p.name,
        "suffix": p.suffix,
        "size_bytes": stat.st_size,
        "is_file": p.is_file(),
        "is_dir": p.is_dir(),
        "modified_ts": stat.st_mtime,
    }


def human_size(size_bytes: float) -> str:
    """Convertit une taille en octets vers un format lisible (ex. '1.5 Mo')."""
    value = float(size_bytes)
    for unit in ("o", "Ko", "Mo", "Go", "To"):
        if value < 1024 or unit == "To":
            return f"{value:.1f} {unit}"
        value /= 1024
    return f"{value:.1f} To"


if __name__ == "__main__":
    target = Path(sys.argv[1] if len(sys.argv) > 1 else ".")
    files = list_files(target, recursive=True)
    print(f"{len(files)} fichier(s) sous {target.resolve()}")
    for f in files[:20]:
        print(f"  {human_size(f.stat().st_size):>10}  {f}")
    if len(files) > 20:
        print(f"  … et {len(files) - 20} autres")
