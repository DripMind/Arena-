"""Scraping léger — stdlib uniquement (urllib + html.parser).

Pour du scraping lourd (JS, anti-bot), préférer Playwright dans un projet dédié.
Ce module couvre 80 % des besoins : récupérer une page et en extraire liens/texte.
"""

from __future__ import annotations

import sys
import urllib.request
from html.parser import HTMLParser
from urllib.parse import urljoin

USER_AGENT = "bac-a-sable-universel/1.0 (+scraping; respect robots.txt)"
DEFAULT_TIMEOUT = 10


def fetch_html(url: str, timeout: int = DEFAULT_TIMEOUT) -> str:
    """Télécharge une page HTML. Lève RuntimeError en cas d'échec."""
    req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            charset = resp.headers.get_content_charset() or "utf-8"
            return resp.read().decode(charset, errors="replace")
    except Exception as exc:  # noqa: BLE001 — message volontairement simple pour la CLI
        raise RuntimeError(f"Impossible de récupérer {url} : {exc}") from exc


class _LinkTextParser(HTMLParser):
    def __init__(self, base_url: str = "") -> None:
        super().__init__(convert_charrefs=True)
        self.base_url = base_url
        self.links: list[str] = []
        self._text_chunks: list[str] = []
        self._skip_depth = 0  # dans <script>/<style>

    def handle_starttag(self, tag, attrs):
        if tag in ("script", "style", "noscript"):
            self._skip_depth += 1
        if tag == "a":
            href = dict(attrs).get("href")
            if href:
                self.links.append(urljoin(self.base_url, href) if self.base_url else href)

    def handle_endtag(self, tag):
        if tag in ("script", "style", "noscript") and self._skip_depth > 0:
            self._skip_depth -= 1

    def handle_data(self, data):
        if self._skip_depth == 0:
            text = data.strip()
            if text:
                self._text_chunks.append(text)

    @property
    def text(self) -> str:
        return " ".join(self._text_chunks)


def parse_html(html: str, base_url: str = "") -> _LinkTextParser:
    """Parse du HTML et retourne l'objet parser (voir .links et .text)."""
    parser = _LinkTextParser(base_url)
    parser.feed(html)
    parser.close()
    return parser


def extract_links(url: str) -> list[str]:
    """Raccourci : télécharge la page et retourne ses liens absolus."""
    return parse_html(fetch_html(url), base_url=url).links


def extract_text(url: str) -> str:
    """Raccourci : télécharge la page et retourne son texte visible."""
    return parse_html(fetch_html(url), base_url=url).text


if __name__ == "__main__":
    target = sys.argv[1] if len(sys.argv) > 1 else "https://example.com"
    page = fetch_html(target)
    parsed = parse_html(page, base_url=target)
    print(f"Page : {len(page)} octets — {len(parsed.links)} lien(s)")
    for link in parsed.links[:15]:
        print(f"  {link}")
