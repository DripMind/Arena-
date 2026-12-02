# Template — Node.js (zéro dépendance)

Point de départ pour un **serveur Node.js 20** sans installation de paquet : `http` natif + `node --test`.

## Utiliser ce template

```bash
cp -r templates/nodejs-app projects/mon-serveur
cd projects/mon-serveur
npm start        # http://localhost:3000 (PORT=xxxx pour changer)
npm run dev      # rechargement automatique (node --watch)
npm test         # node --test
```

## Contenu

- `index.js` — serveur HTTP, endpoints `GET /` et `GET /health`, export `createServer()` pour les tests.
- `test/server.test.js` — 3 tests (port éphémère, `node:test`).
- `package.json` — scripts `start`, `dev`, `test` ; `engines.node >= 20`.

## Aller plus loin

- Besoin d'un framework ? `npm install express` puis adaptez.
- Ajoutez vos routes dans `createServer()` ; la logique reste testable sans ouvrir de port fixe.

## Vérifier avant commit

```bash
node --check index.js && npm test
```
