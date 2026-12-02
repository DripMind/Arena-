# hello-arena — Tableau de bord de démonstration

Tableau de bord interactif (dashboard) — preuve vivante que le Bac à Sable Universel fonctionne.
Liste **dynamiquement** les projets présents dans `/projects` et affiche la pile de l'environnement.

## Lancer

```bash
cd projects/hello-arena
python3 -m http.server 8080
# Ouvrir http://localhost:8080
```

(Fonctionne aussi en double-cliquant `index.html` : le manifeste intégré prend le relais si `fetch` échoue.)

## Régénérer la liste des projets

```bash
python generate_manifest.py          # réécrit projects.json
python generate_manifest.py --check  # vérifie sans écrire
```

## Tests

```bash
pytest -q test_manifest.py
```

## Fonctionnalités du tableau de bord (v2.0)

- **Palette de commandes** `Ctrl/Cmd+K` — 10 actions (recharger, exporter, thème, navigation…)
- **Tri** des projets (nom A→Z, type, nombre de fichiers) + **surlignage** des correspondances (`<mark>`)
- Recherche instantanée + filtres par type (Web / Python / Node.js / Données / Outils)
- **Export** du manifeste en JSON téléchargeable ; **badge « manifeste périmé »** au-delà de 7 jours
- Thème clair/sombre **persisté et synchronisé avec le système**, file de toasts, horloge Paris live
- **CSP stricte**, skip-link d'accessibilité, focus-trap + `Échap` dans les modales, feuille d'impression
- Préférences utilisateur (thème, filtre, recherche, tri) persistées dans `localStorage`
- Compteurs animés, terminal simulé, raccourcis `/`, `t`, `?`, `Échap`, `Ctrl+K`
- 100 % auto-contenu : aucune ressource externe, aucun réseau requis
