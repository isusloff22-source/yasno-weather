const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const html = fs.readFileSync('index.html', 'utf8');
const sw = fs.readFileSync('sw.js', 'utf8');
function extract(name) {
  const start = html.indexOf('async function ' + name + '(');
  assert.ok(start >= 0, name);
  const end = html.indexOf('\n}', start) + 2;
  return html.slice(start, end);
}
async function main() {
  for (const match of html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)) {
    new vm.Script(match[1]);
  }
  new vm.Script(sw);
  new vm.Script(fs.readFileSync('moon-times.js', 'utf8'));
  const manifest = JSON.parse(fs.readFileSync('manifest.json', 'utf8'));
  for (const icon of manifest.icons) assert.ok(fs.existsSync(icon.src));
  console.log('PASS JavaScript syntax and manifest assets');

  const loads = [];
  let release;
  const ctx = vm.createContext({
    q: {value: 'City A', focus() {}}, locationIntent: 0,
    state: {ctrl: null}, hideErr() {}, hidePickBar() {}, cancelCitySearch() {}, AbortController,
    goBtn: {}, t: x => x,
    geocode: async () => ({items: [{name: 'City A', lat: 1, lon: 1}]}),
    canon: p => p.name,
    enrichPlaceNames: () => new Promise(resolve => { release = resolve; }),
    loadWeather: (...args) => loads.push(args), toast() {}
  });
  vm.runInContext(extract('submitSearch'), ctx);
  const pending = ctx.submitSearch();
  await new Promise(resolve => setImmediate(resolve));
  ctx.locationIntent++;
  release();
  await pending;
  assert.equal(loads.length, 0, 'stale enrichment must not load weather');
  console.log('PASS stale search cannot override newer location');

  for (const invalidPayload of [false, true]) {
    let restores = 0, warnings = 0, blocking = 0;
    const weather = vm.createContext({
      locationIntent: 1, state: {}, validPlace: () => true, AbortController,
      fetchRetry: async () => {
        if (!invalidPayload) throw new Error('Service unavailable');
        return {json: async () => ({error: true})};
      },
      validWeather: () => false,
      restoreWeatherCache: () => { restores++; return true; },
      showErr: () => warnings++, t: x => x,
      showWeatherErrorScreen: () => blocking++,
      scheduleWeatherRefresh() {}, prepareForecast: data => !(data && (data.error || typeof data.json === 'function')),
      hasInternetConnection: () => { throw new Error('Should use cache first'); }
    });
    vm.runInContext(extract('loadWeather'), weather);
    await weather.loadWeather({lat: 1, lon: 1}, 1);
    assert.equal(restores, 1);
    assert.equal(warnings, 1);
    assert.equal(blocking, 0);
  }
  console.log('PASS network and invalid-payload errors preserve matching cache');

  // Current service worker: shell assets are pre-cached with SHA-256 verification
  // and served cache-first; missing shell entries are fetched once and cached.
  const fetchEvents = {}, cachePuts = [];
  const cachedResponse = {status: 200, ok: true, body: 'cached'};
  const cache = {
    match: async () => cachedResponse,
    put: async (key, value) => cachePuts.push(key)
  };
  const worker = vm.createContext({
    URL, TextEncoder, crypto: globalThis.crypto, btoa,
    self: {registration: {scope: 'https://example.test/yasno/'}, addEventListener(name, fn) { fetchEvents[name] = fn; }},
    fetch: async () => { throw new Error('cache hit should not fetch'); },
    caches: {open: async () => cache}
  });
  vm.runInContext(sw, worker);
  let handled;
  fetchEvents.fetch({
    request: {method: 'GET', url: 'https://example.test/yasno/index.html'},
    respondWith(promise) { handled = promise; }
  });
  assert.equal(await handled, cachedResponse);
  let untouched = true;
  fetchEvents.fetch({request: {method: 'POST', url: 'https://example.test/yasno/index.html'}, respondWith() { untouched = false; }});
  fetchEvents.fetch({request: {method: 'GET', url: 'https://example.test/other/index.html'}, respondWith() { untouched = false; }});
  assert.equal(untouched, true, 'non-GET or out-of-scope requests stay untouched');
  assert.equal(cachePuts.length, 0);
  // A mismatched digest must reject instead of installing a mixed release.
  const rejectCtx = vm.createContext({
    URL, TextEncoder, crypto: globalThis.crypto, btoa,
    self: {registration: {scope: 'https://example.test/yasno/'}, addEventListener() {}},
    fetch: async () => ({
      ok: true,
      clone() { return this; },
      text: async () => '<!doctype html><html>different</html>',
      arrayBuffer: async () => new ArrayBuffer(0)
    }),
    caches: {open: async () => cache}
  });
  vm.runInContext(sw, rejectCtx);
  await assert.rejects(rejectCtx.getAsset('index.html'), /Mixed release|invalid|digest|decode/i);
  console.log('PASS service worker serves verified cached shell, ignores other requests and rejects mismatched digests');
}
main().catch(error => { console.error(error); process.exitCode = 1; });
