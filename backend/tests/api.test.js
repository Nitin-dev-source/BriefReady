import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import app from '../src/app.js';

describe('Express API Behaviour', () => {
  let server;
  let baseUrl;

  before(async () => {
    await new Promise((resolve) => {
      server = app.listen(0, '127.0.0.1', () => {
        const addr = server.address();
        baseUrl = `http://127.0.0.1:${addr.port}`;
        resolve();
      });
    });
  });

  after(async () => {
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
  });

  it('GET /api/health returns 200 with Stage 3 label', async () => {
    const res = await fetch(`${baseUrl}/api/health`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.status, 'ok');
    assert.equal(body.service, 'briefready-backend');
    assert.equal(body.stage, 'Stage 3 - AI Integration');
    assert.equal(typeof body.timestamp, 'string');
  });

  it('POST /api/briefs/analyze rejects short input with 400 and no stack trace', async () => {
    const res = await fetch(`${baseUrl}/api/briefs/analyze`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ requestText: 'too short' }),
    });
    assert.equal(res.status, 400);
    const body = await res.json();
    assert.equal(typeof body.error, 'string');
    assert.equal('stack' in body, false);
    assert.ok(Array.isArray(body.details));
  });

  it('POST /api/briefs/analyze rejects non-string input with 400', async () => {
    const res = await fetch(`${baseUrl}/api/briefs/analyze`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ requestText: 99999 }),
    });
    assert.equal(res.status, 400);
    const body = await res.json();
    assert.equal('stack' in body, false);
  });

  it('unknown routes return 404 JSON without stack traces', async () => {
    const res = await fetch(`${baseUrl}/api/does-not-exist`);
    assert.equal(res.status, 404);
    const body = await res.json();
    assert.equal(body.error, 'Not Found');
    assert.equal('stack' in body, false);
  });
});
