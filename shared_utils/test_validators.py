"""Tests — shared_utils/validators.py (pytest, stdlib)."""

import sys
from pathlib import Path

import pytest

sys.path.insert(0, str(Path(__file__).resolve().parent))

from validators import (  # noqa: E402
    clamp,
    is_valid_email,
    is_valid_url,
    normalize_whitespace,
    sanitize_filename,
)


@pytest.mark.parametrize("value,expected", [
    ("https://example.com", True),
    ("http://sub.example.co.uk/path?q=1#frag", True),
    ("javascript:alert(1)", False),
    ("data:text/html;base64,PHNjcmlwdD4=", False),
    ("ftp://example.com", False),
    ("not a url", False),
    ("", False),
    (None, False),
    (42, False),
])
def test_is_valid_url(value, expected) -> None:
    assert is_valid_url(value) is expected


@pytest.mark.parametrize("value,expected", [
    ("dev@example.com", True),
    ("a.b+tag@sub.domain.fr", True),
    ("missing-at.example.com", False),
    ("double@@example.com", False),
    ("a@b", False),
    ("", False),
    (None, False),
])
def test_is_valid_email(value, expected) -> None:
    assert is_valid_email(value) is expected


@pytest.mark.parametrize("raw,expected", [
    ("../../etc/passwd", "etc-passwd"),
    ("rapport final v2.pdf", "rapport final v2.pdf"),
    ("con:trol*chars?.txt", "con-trol-chars-.txt"),
    ("", "untitled"),
    ("   ", "untitled"),
    ("...", "untitled"),
    ("résumé été 2026.docx", "résumé été 2026.docx"),
])
def test_sanitize_filename(raw, expected) -> None:
    assert sanitize_filename(raw) == expected


def test_sanitize_filename_truncates() -> None:
    assert len(sanitize_filename("a" * 500)) <= 120


def test_clamp() -> None:
    assert clamp(42, 0, 10) == 10
    assert clamp(-3, 0, 10) == 0
    assert clamp(5, 0, 10) == 5
    with pytest.raises(ValueError):
        clamp(1, 10, 0)


def test_normalize_whitespace() -> None:
    assert normalize_whitespace("  bonjour\n\tle   monde  ") == "bonjour le monde"
    assert normalize_whitespace(None) == ""
