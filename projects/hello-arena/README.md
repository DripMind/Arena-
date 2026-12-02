# hello-arena — Tableau de bord de démonstration

Mini-application web interactive prouvant que le Bac à Sable Universel fonctionne.
Elle liste **dynamiquement** les projets présents dans `/projects` et affiche la pile de l'environnement.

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

## Fonctionnalités du tableau de bord

- Recherche instantanée + filtres par type (Web / Python / Node.js / Données / Outils)
- Compteurs animés (IntersectionObserver), thème clair/sombre persisté (`localStorage`)
- Terminal de démonstration animé, toasts de confirmation, raccourcis clavier (`/` pour rechercher, `t` pour le thème)
- 100 % auto-contenu : aucune ressource externe, aucun réseau requis
