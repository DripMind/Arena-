#!/usr/bin/env python3
"""Template CLI Python — argparse, sous-commandes, sortie JSON optionnelle.

Exemples :
    python cli.py hello Monde
    python cli.py wordcount README.md
    python cli.py wordcount README.md --json
    python cli.py --version
"""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

__version__ = "1.0.0"


def cmd_hello(args: argparse.Namespace) -> int:
    print(f"Bonjour, {args.name} !")
    return 0


def cmd_wordcount(args: argparse.Namespace) -> int:
    text = Path(args.file).read_text(encoding="utf-8")
    payload = {"file": args.file, "words": len(text.split()), "chars": len(text)}
    if args.json:
        print(json.dumps(payload, ensure_ascii=False))
    else:
        print(f"{payload['words']} mot(s) · {payload['chars']} caractère(s) — {args.file}")
    return 0


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(prog="cli", description="Template CLI du Bac à Sable Universel")
    parser.add_argument("--version", action="version", version=f"%(prog)s {__version__}")
    sub = parser.add_subparsers(dest="command", required=True)

    hello = sub.add_parser("hello", help="dit bonjour")
    hello.add_argument("name", help="nom à saluer")
    hello.set_defaults(func=cmd_hello)

    wc = sub.add_parser("wordcount", help="compte mots et caractères d'un fichier")
    wc.add_argument("file", help="chemin du fichier texte")
    wc.add_argument("--json", action="store_true", help="sortie JSON")
    wc.set_defaults(func=cmd_wordcount)
    return parser


def main(argv: list[str] | None = None) -> int:
    args = build_parser().parse_args(argv)
    try:
        return int(args.func(args))
    except FileNotFoundError:
        print(f"Erreur : fichier introuvable — {getattr(args, 'file', '?')}", file=sys.stderr)
        return 2
    except UnicodeDecodeError:
        print("Erreur : le fichier n'est pas un texte UTF-8 valide.", file=sys.stderr)
        return 2


if __name__ == "__main__":
    sys.exit(main())
