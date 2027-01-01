'use strict';
// test/title-limit.test.js - boundary tests for the 120-character title rule
const { test, before, after } = require('node:test');
const assert = require('node:assert');

process.env.DB_PATH = ':memory:';
process.env.SESSION_SECRET = process.env.SESSION_SECRET || 'test-secret';
const { createApp } = require('../src/server.js');

let server, base, cookie;

// Helper: POST a note with the given title using the logged-in session cookie
const postNote = (title) => fetch(base + '/notes', {
  method: 'POST',
  headers: { 'content-type': 'application/x-www-form-urlencoded', cookie },
  body: new URLSearchParams({ title, body: 'ok' }),
  redirect: 'manual',
});

before(async () => {
  server = createApp().listen(0);
  await new Promise((r) => server.once('listening', r));
  base = 'http://127.0.0.1:' + server.address().port;
  // Log in as the seeded admin user and keep only the cookie name=value pair
  const res = await fetch(base + '/login', {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ username: 'admin', password: 'admin123' }),
    redirect: 'manual',
  });
  cookie = res.headers.get('set-cookie').split(';')[0];
});
after(() => server.close());

test('a note title of 120 characters is accepted', async () => {
  // Exactly at the limit: accepted and redirected back to the notes page
  assert.strictEqual((await postNote('x'.repeat(120))).status, 302);
});

test('a note title of 121 characters is rejected', async () => {
  // One character over the limit: rejected as a client error
  assert.strictEqual((await postNote('x'.repeat(121))).status, 400);
});
