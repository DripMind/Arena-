'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const { createServer } = require('../index.js');

function withServer(fn) {
  return async () => {
    const server = createServer();
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    const { port } = server.address();
    try {
      await fn(`http://127.0.0.1:${port}`);
    } finally {
      await new Promise((resolve) => server.close(resolve));
    }
  };
}

test('GET / retourne le message de bienvenue', withServer(async (base) => {
  const res = await fetch(`${base}/`);
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.status, 'ok');
}));

test('GET /health retourne healthy', withServer(async (base) => {
  const res = await fetch(`${base}/health`);
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.deepEqual(body, { status: 'healthy' });
}));

test('Route inconnue → 404 JSON', withServer(async (base) => {
  const res = await fetch(`${base}/nope`);
  assert.equal(res.status, 404);
  const body = await res.json();
  assert.ok(body.error);
}));
