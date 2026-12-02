# Template — Web HTML/JS/Tailwind

Point de départ pour une page/expérience web statique rapide.

## Utiliser ce template

```bash
cp -r templates/web-html-tailwind projects/mon-projet
cd projects/mon-projet
python3 -m http.server 8080   # ou : npm start
# Ouvrir http://localhost:8080
```

## Contenu

- `index.html` — page unique, Tailwind via CDN, compteur de démo.
- `app.js` — JavaScript vanilla (sans build).
- `package.json` — scripts `start` (serveur statique) et `check` (`node --check`).

## Aller plus loin

- Remplacer le CDN Tailwind par une compilation locale pour la production.
- Ajouter `favicon.svg`, `robots.txt`, et un `README.md` de projet (obligatoire).

## Vérifier avant commit

```bash
node --check app.js
```
