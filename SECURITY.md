# Politique de sécurité

## Signaler une vulnérabilité

Merci de **ne pas** ouvrir de ticket public pour une faille de sécurité.

Utilisez la fonctionnalité [Private vulnerability reporting](https://github.com/DripMind/Arena-/security/advisories/new)
ouvrable depuis l'onglet **Security** du dépôt, ou contactez le mainteneur
directement via GitHub (@DripMind).

Veuillez inclure : description, étapes de reproduction, impact estimé, et —
if vous en avez — une suggestion de correctif.

## Périmètre

- Le workflow CI `.github/workflows/auto-check.yml`
- Les utilitaires de `shared_utils/` (clients HTTP, parsing, validation)
- Les templates (`templates/*`) — pensez à leurs consommateurs

## Règles pour les contributeurs (humains ou IA)

- Aucun secret (`.env`, token, clé) ne doit être commité — le `.gitignore` les bloque, vérifiez quand même.
- Toute entrée utilisateur est validée côté serveur et échappée côté affichage.
- Les appels réseau ont toujours un timeout et une gestion d'erreur (voir `shared_utils/api_client.py`).
- Les noms de fichiers fournis par l'utilisateur passent par `validators.sanitize_filename`.
- Les vues HTML échappent toute donnée dynamique (voir `escapeHtml` dans `projects/hello-arena/app.js`).

## Dépendances

`dependabot` ouvre des PR hebdomadaires pour GitHub Actions et pip. Relisez et mergez-les après une CI verte.
