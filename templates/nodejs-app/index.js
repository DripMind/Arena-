/**
 * Template Node.js — serveur HTTP zéro dépendance (stdlib uniquement).
 * Endpoints : GET / (JSON) et GET /health. Port configurable via PORT.
 */
'use strict';

const http = require('node:http');

const PORT = Number(process.env.PORT || 3000);

function createServer() {
  return http.createServer((req, res) => {
    const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);

    if (req.method === 'GET' && url.pathname === '/') {
      return sendJson(res, 200, {
        message: 'Bonjour depuis le Bac à Sable Universel',
        status: 'ok',
      });
    }
    if (req.method === 'GET' && url.pathname === '/health') {
      return sendJson(res, 200, { status: 'healthy' });
    }
    return sendJson(res, 404, { error: 'Route non trouvée' });
  });
}

function sendJson(res, statusCode, body) {
  const payload = JSON.stringify(body);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(payload),
  });
  res.end(payload);
}

if (require.main === module) {
  const server = createServer();
  server.listen(PORT, '0.0.0.0', () => {
    console.log(`Serveur Node.js à l'écoute sur http://0.0.0.0:${PORT}`);
  });
}

module.exports = { createServer };
