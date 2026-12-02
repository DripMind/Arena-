"""Client HTTP JSON minimal — stdlib uniquement (urllib).

Toujours avec timeout explicite et retry borné. Aucune dépendance externe.
Exemple :
    from api_client import get_json
    data = get_json("https://api.example.com/status")
"""

from __future__ import annotations

import json
import sys
import time
import urllib.error
import urllib.request
from typing import Any

DEFAULT_TIMEOUT = 10  # secondes
DEFAULT_RETRIES = 2   # tentatives supplémentaires après l'essai initial
USER_AGENT = "bac-a-sable-universel/1.0 (+https://github.com)"


class APIError(RuntimeError):
    """Erreur d'appel API (HTTP non-2xx, réseau, ou JSON invalide)."""

    def __init__(self, message: str, status: int | None = None) -> None:
        super().__init__(message)
        self.status = status


def _request(
    method: str,
    url: str,
    payload: dict | None = None,
    headers: dict[str, str] | None = None,
    timeout: int = DEFAULT_TIMEOUT,
    retries: int = DEFAULT_RETRIES,
) -> Any:
    body = json.dumps(payload).encode("utf-8") if payload is not None else None
    request_headers = {
        "User-Agent": USER_AGENT,
        "Accept": "application/json",
        **({"Content-Type": "application/json"} if body else {}),
        **(headers or {}),
    }
    req = urllib.request.Request(url, data=body, headers=request_headers, method=method.upper())

    last_error: Exception | None = None
    for attempt in range(retries + 1):
        try:
            with urllib.request.urlopen(req, timeout=timeout) as resp:
                raw = resp.read().decode("utf-8")
                return json.loads(raw) if raw.strip() else {}
        except urllib.error.HTTPError as exc:
            # 4xx : inutile de réessayer ; 5xx : on peut retenter
            if 400 <= exc.code < 500:
                raise APIError(f"HTTP {exc.code} sur {url} : {exc.reason}", status=exc.code) from exc
            last_error = exc
        except (urllib.error.URLError, TimeoutError, json.JSONDecodeError) as exc:
            last_error = exc
        if attempt < retries:
            time.sleep(0.5 * (2 ** attempt))  # backoff exponentiel court

    raise APIError(f"Échec après {retries + 1} tentative(s) sur {url} : {last_error}")


def get_json(url: str, **kwargs: Any) -> Any:
    """GET JSON avec timeout et retry. Lève APIError en cas d'échec."""
    return _request("GET", url, **kwargs)


def post_json(url: str, payload: dict, **kwargs: Any) -> Any:
    """POST JSON avec timeout et retry. Lève APIError en cas d'échec."""
    return _request("POST", url, payload=payload, **kwargs)


if __name__ == "__main__":
    target = sys.argv[1] if len(sys.argv) > 1 else "https://api.github.com"
    try:
        result = get_json(target)
        print(json.dumps(result, indent=2, ensure_ascii=False)[:2000])
    except APIError as exc:
        print(f"Erreur : {exc}")
        sys.exit(1)
