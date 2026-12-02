"""Tests — shared_utils/file_manager.py (pytest, stdlib)."""

import sys
from pathlib import Path

import pytest

sys.path.insert(0, str(Path(__file__).resolve().parent))

from file_manager import (  # noqa: E402
    copy_file,
    ensure_dir,
    file_info,
    human_size,
    list_files,
    move_file,
    read_text,
    write_text,
)


def test_ensure_dir_creates_parents(tmp_path: Path) -> None:
    target = tmp_path / "a" / "b" / "c"
    ensure_dir(target)
    assert target.is_dir()


def test_write_and_read_roundtrip(tmp_path: Path) -> None:
    target = tmp_path / "nested" / "hello.txt"
    write_text(target, "bonjour")
    assert read_text(target) == "bonjour"


def test_list_files_filters_and_sorts(tmp_path: Path) -> None:
    (tmp_path / "b.txt").write_text("b", encoding="utf-8")
    (tmp_path / "a.txt").write_text("a", encoding="utf-8")
    (tmp_path / "sub").mkdir()
    (tmp_path / "sub" / "c.py").write_text("c", encoding="utf-8")
    names = [p.name for p in list_files(tmp_path, recursive=True)]
    assert names == ["a.txt", "b.txt", "c.py"]
    only_py = list_files(tmp_path, pattern="*.py")
    assert [p.name for p in only_py] == ["c.py"]


def test_list_files_missing_dir(tmp_path: Path) -> None:
    with pytest.raises(NotADirectoryError):
        list_files(tmp_path / "nope")


def test_copy_and_move(tmp_path: Path) -> None:
    source = tmp_path / "src.txt"
    source.write_text("contenu", encoding="utf-8")
    copied = copy_file(source, tmp_path / "deep" / "dst.txt")
    assert copied.read_text(encoding="utf-8") == "contenu"
    moved = move_file(copied, tmp_path / "final" / "moved.txt")
    assert moved.exists() and not copied.exists()


def test_file_info(tmp_path: Path) -> None:
    target = tmp_path / "info.txt"
    target.write_text("12345", encoding="utf-8")
    info = file_info(target)
    assert info["size_bytes"] == 5 and info["suffix"] == ".txt" and info["is_file"]


def test_human_size() -> None:
    assert human_size(512) == "512.0 o"
    assert human_size(2048) == "2.0 Ko"
    assert human_size(5 * 1024 * 1024) == "5.0 Mo"
