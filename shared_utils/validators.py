"""Validation et assainissement d'entrées — stdlib uniquement.

Utile côté serveur pour ne jamais faire confiance aux données reçues.
"""

from __future__ import annotations

import re

_URL_RE = re.compile(r"^https?://[^\s/$.?#][^\s]*$", re.IGNORECASE)
_EMAIL_RE = re.compile(r"^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$")
_UNSAFE_FILENAME = re.compile(r'[<>:"/\\|?*\x00-\x1f]')
_REPEATED_DOTS = re.compile(r"\.{2,}")
_REPEATED_DASHES = re.compile(r"-{2,}")
MAX_FILENAME = 120
MAX_EMAIL = 254


def is_valid_url(value: object) -> bool:
    """True si `value` est une URL http(s) bien formée (pas de javascript:, data:…)."""
    if not isinstance(value, str):
        return False
    candidate = value.strip()
    return len(candidate) <= 2048 and bool(_URL_RE.match(candidate))


def is_valid_email(value: object) -> bool:
    """True si `value` ressemble à un e-mail (contrôle raisonnable, pas RFC 5322 complet)."""
    if not isinstance(value, str):
        return False
    candidate = value.strip()
    return len(candidate) <= MAX_EMAIL and bool(_EMAIL_RE.match(candidate))


def sanitize_filename(name: object, fallback: str = "untitled") -> str:
    """Assainit un nom de fichier : pas de `..`, de séparateurs ni de caractères de contrôle."""
    raw = str(name or "").strip()
    cleaned = _UNSAFE_FILENAME.sub("-", raw)
    cleaned = _REPEATED_DOTS.sub(".", cleaned)
    cleaned = _REPEATED_DASHES.sub("-", cleaned)
    cleaned = cleaned.strip(" .-")
    if not cleaned:
        cleaned = fallback
    return cleaned[:MAX_FILENAME]


def clamp(value: float, minimum: float, maximum: float) -> float:
    """Borne `value` dans [minimum, maximum]. Lève ValueError si l'intervalle est invalide."""
    if minimum > maximum:
        raise ValueError("minimum doit être <= maximum")
    return max(minimum, min(maximum, value))


def normalize_whitespace(text: object) -> str:
    """Réduit toute suite d'espaces/retours à un seul espace et trim."""
    return " ".join(str(text or "").split())


if __name__ == "__main__":
    print("url ok :", is_valid_url("https://example.com/x?y=1"))
    print("url ko :", is_valid_url("javascript:alert(1)"))
    print("email  :", is_valid_email("dev@example.com"))
    print("fichier:", sanitize_filename("../../etc/passwd"))
    print("clamp  :", clamp(42, 0, 10))
