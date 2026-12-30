import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';

const PORT = 3456;
const BASE = `http://127.0.0.1:${PORT}`;
let serverProc;

async function waitForServer(url, timeoutMs = 5000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(`${url}/api/health`);
      if (res.ok) return;
    } catch {
      // retry until listening
    }
    await new Promise((r) => setTimeout(r, 80));
  }
  throw new Error('Test server failed to start in time');
}

describe("V'Books API & Production Server", () => {
  before(async () => {
    serverProc = spawn('node', ['backend/server.js'], {
      env: { ...process.env, PORT: String(PORT), HOST: '127.0.0.1' },
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    await waitForServer(BASE);
  });

  after(async () => {
    if (serverProc && !serverProc.killed) {
      serverProc.kill();
      await once(serverProc, 'exit');
    }
  });

  it('serves /api/health', async () => {
    const res = await fetch(`${BASE}/api/health`);
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.status, 'ok');
    assert.equal(data.service, 'vbooks-api');
  });

  it('serves creator profile details accurately', async () => {
    const res = await fetch(`${BASE}/api/profile`);
    assert.equal(res.status, 200);
    const profile = await res.json();
    assert.equal(profile.name, 'Velmurugan V');
    assert.equal(profile.handle, 'Velmuruganvaradharaj1122');
    assert.equal(profile.stats.repos, 62);
    assert.equal(profile.stats.followers, 7);
    assert.equal(profile.stats.contributions, 179);
  });

  it('serves catalog books with filtering and 404 on unknown ID', async () => {
    const allRes = await fetch(`${BASE}/api/books`);
    assert.equal(allRes.status, 200);
    const all = await allRes.json();
    assert.equal(all.count, 10);
    assert.ok(all.items.every((book) => book.image.endsWith('.webp')));

    const mangaRes = await fetch(`${BASE}/api/books?category=Manga`);
    const manga = await mangaRes.json();
    assert.ok(manga.count > 0);
    assert.ok(manga.items.every((book) => book.category === 'Manga'));

    const missing = await fetch(`${BASE}/api/books/non-existent-id`);
    assert.equal(missing.status, 404);
  });

  it('serves reviews and blogs with 404 on unknown article ID', async () => {
    const reviews = await (await fetch(`${BASE}/api/reviews`)).json();
    assert.equal(reviews.count, 5);

    const blogs = await (await fetch(`${BASE}/api/blogs`)).json();
    assert.equal(blogs.count, 5);

    const missing = await fetch(`${BASE}/api/blogs/missing-post`);
    assert.equal(missing.status, 404);
  });

  it('sets security headers including CSP and hides X-Powered-By', async () => {
    const res = await fetch(`${BASE}/`);
    assert.equal(res.status, 200);
    assert.equal(res.headers.get('x-powered-by'), null);
    assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
    assert.equal(res.headers.get('x-frame-options'), 'DENY');
    assert.equal(res.headers.get('referrer-policy'), 'strict-origin-when-cross-origin');
    const csp = res.headers.get('content-security-policy') || '';
    assert.match(csp, /default-src 'self'/);
    assert.match(csp, /script-src 'self'/);
    assert.match(csp, /frame-ancestors 'none'/);
  });

  it('blocks source maps, raw source paths, node_modules, and dotfiles', async () => {
    for (const path of ['/src/main.js', '/assets/bundle.js.map', '/node_modules/express/package.json', '/.env']) {
      const res = await fetch(`${BASE}${path}`);
      assert.equal(res.status, 404, `Expected 404 for ${path}`);
    }
  });

  it('serves SPA fallback, favicon, and robots.txt', async () => {
    for (const route of ['/', '/categories', '/arrivals', '/reviews', '/blogs', '/guide', '/settings', '/unknown-route']) {
      const res = await fetch(`${BASE}${route}`);
      assert.equal(res.status, 200, `Expected 200 for ${route}`);
      const html = await res.text();
      assert.ok(html.includes('id="app"'));
    }

    const fav = await fetch(`${BASE}/favicon.svg`);
    assert.equal(fav.status, 200);

    const robots = await fetch(`${BASE}/robots.txt`);
    assert.equal(robots.status, 200);
    assert.match(await robots.text(), /User-agent:/);
  });

  it('validates and rate-limits /api/newsletter and /api/auth/login', async () => {
    const badNews = await fetch(`${BASE}/api/newsletter`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'not-an-email' }),
    });
    assert.equal(badNews.status, 400);

    const okNews = await fetch(`${BASE}/api/newsletter`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'test-suite@example.com' }),
    });
    assert.equal(okNews.status, 201);

    const dupNews = await fetch(`${BASE}/api/newsletter`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'test-suite@example.com' }),
    });
    assert.equal(dupNews.status, 200);

    let gotRateLimited = false;
    for (let i = 0; i < 10; i += 1) {
      const r = await fetch(`${BASE}/api/newsletter`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: `u${i}@example.com` }),
      });
      if (r.status === 429) {
        gotRateLimited = true;
        break;
      }
    }
    assert.equal(gotRateLimited, true, 'Expected 429 rate limit on /api/newsletter');

    const badAuth = await fetch(`${BASE}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'reader@example.com', password: 'ab' }),
    });
    assert.equal(badAuth.status, 400);

    const okAuth = await fetch(`${BASE}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'reader@example.com', password: 'secret' }),
    });
    assert.equal(okAuth.status, 200);

    let authLimited = false;
    for (let i = 0; i < 10; i += 1) {
      const r = await fetch(`${BASE}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'reader@example.com', password: 'secret' }),
      });
      if (r.status === 429) {
        authLimited = true;
        break;
      }
    }
    assert.equal(authLimited, true, 'Expected 429 rate limit on /api/auth/login');
  });
});
