import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { createApp } from '../src/app.js';

// GET /api/shelf feeds the header's Shelf link (shared/shelf-link-server): SHELF_URL, trailing slash trimmed; null when unset.
describe('GET /api/shelf', () => {
  it('answers the Demo Shelf URL from SHELF_URL', async () => {
    const r = await request(createApp({ env: { SHELF_URL: 'https://shelf.example:8443/demo-shelf/' } })).get('/api/shelf');
    assert.equal(r.status, 200);
    assert.equal(r.headers['cache-control'], 'no-store');
    assert.deepEqual(r.body, { shelfUrl: 'https://shelf.example:8443/demo-shelf' });
  });

  it('answers null when SHELF_URL is unset', async () => {
    const r = await request(createApp({ env: {} })).get('/api/shelf');
    assert.equal(r.status, 200);
    assert.deepEqual(r.body, { shelfUrl: null });
  });
});
