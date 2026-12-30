import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { createRateLimiter } from '../src/middleware/rateLimiter.js';

function createMockRes() {
  return {
    statusCode: null,
    body: null,
    headers: {},
    set(name, value) {
      this.headers[name] = value;
      return this;
    },
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    },
  };
}

describe('rateLimiter middleware', () => {
  it('allows requests under the limit and blocks excess requests with 429', () => {
    let clock = 1000;
    const limiter = createRateLimiter({
      windowMs: 60_000,
      maxRequests: 2,
      now: () => clock,
    });

    const req = { ip: '127.0.0.1' };
    let nextCalls = 0;
    const next = () => {
      nextCalls += 1;
    };

    const res1 = createMockRes();
    limiter(req, res1, next);
    const res2 = createMockRes();
    limiter(req, res2, next);
    assert.equal(nextCalls, 2);

    const res3 = createMockRes();
    limiter(req, res3, next);
    assert.equal(nextCalls, 2);
    assert.equal(res3.statusCode, 429);
    assert.equal(typeof res3.headers['Retry-After'], 'string');
    assert.equal(typeof res3.body.error, 'string');
    assert.equal('stack' in res3.body, false);
  });

  it('resets the request count after the time window expires', () => {
    let clock = 0;
    const limiter = createRateLimiter({
      windowMs: 10_000,
      maxRequests: 1,
      now: () => clock,
    });

    const req = { ip: '10.0.0.1' };
    let nextCalls = 0;
    const next = () => {
      nextCalls += 1;
    };

    limiter(req, createMockRes(), next);
    assert.equal(nextCalls, 1);

    const blockedRes = createMockRes();
    limiter(req, blockedRes, next);
    assert.equal(blockedRes.statusCode, 429);

    clock = 10_001;
    limiter(req, createMockRes(), next);
    assert.equal(nextCalls, 2);
  });

  it('tracks different client IPs independently', () => {
    const limiter = createRateLimiter({
      windowMs: 60_000,
      maxRequests: 1,
    });

    let nextCalls = 0;
    const next = () => {
      nextCalls += 1;
    };

    limiter({ ip: '1.1.1.1' }, createMockRes(), next);
    limiter({ ip: '2.2.2.2' }, createMockRes(), next);
    assert.equal(nextCalls, 2);

    const blocked = createMockRes();
    limiter({ ip: '1.1.1.1' }, blocked, next);
    assert.equal(blocked.statusCode, 429);
  });
});
