import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { runInNewContext } from 'node:vm';

test('the service worker precaches the app and serves it when the origin is unavailable', async () => {
  const scope = new URL('https://example.test/find-it-offline/');
  const handlers = new Map();
  const assets = new Map();
  const cache = {
    async addAll(paths) {
      for (const path of paths) {
        const body = await readFile(new URL(path === './' ? './index.html' : path, import.meta.url));
        assets.set(new URL(path, scope).href, body);
      }
    },
    async match(request) {
      return assets.get(new URL(request.url ?? request, scope).href);
    },
  };
  runInNewContext(await readFile(new URL('./sw.js', import.meta.url), 'utf8'), {
    self: { location: scope, addEventListener: (name, handler) => handlers.set(name, handler) },
    caches: { open: async () => cache },
    fetch: async () => { throw new Error('Origin unavailable'); },
    URL,
  });

  let installed;
  handlers.get('install')({ waitUntil: promise => { installed = promise; } });
  await installed;

  async function get(path, mode) {
    let response;
    handlers.get('fetch')({
      request: { url: new URL(path, scope).href, method: 'GET', mode },
      respondWith: promise => { response = promise; },
    });
    return response;
  }

  assert.match(String(await get('./?offline=1', 'navigate')), /<title>Find It Offline<\/title>/);
  for (const path of ['app.mjs', 'matcher.mjs', 'manifest.webmanifest', 'icon.svg']) {
    assert.ok(await get(path, 'same-origin'), `${path} should be available offline`);
  }
});
