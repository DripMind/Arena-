"""Utilitaires réutilisables du Bac à Sable Universel.

Modules disponibles (tous en Python stdlib uniquement) :
    - file_manager : opérations fichiers/dossiers sécurisées
    - api_client   : client HTTP JSON (timeout + retry)
    - scraper      : extraction de liens/texte depuis du HTML
    - data_utils   : manipulation de données (JSON, CSV, listes)
"""

__version__ = "1.0.0"
__all__ = ["file_manager", "api_client", "scraper", "data_utils"]
