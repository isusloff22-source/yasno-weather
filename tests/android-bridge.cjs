const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');

const www = path.resolve(__dirname, '..', '..', 'YasnoAndroid', 'app', 'src', 'main', 'assets', 'www');
const bridge = fs.readFileSync(path.join(www, 'android-bridge.js'), 'utf8');
const LANGS = ['en', 'ru', 'es', 'pt', 'de', 'fr', 'it', 'ja', 'ko', 'hi', 'id', 'ar', 'tr'];
const FORBIDDEN = /сайт|браузер|site|browser|website|sitio|sito|webseite|navegador|navigateur|サイト|ブラウザ|ウェブ|사이트|브라우저|साइट|ब्राउज़र|المتصفح|الموقع الإلكتروني/i;

function node(id) {
  const listeners = {};
  return {
    id, textContent: '', innerHTML: '', hidden: false, dataset: {}, attrs: {}, style: {},
    listeners,
    classList: { add() {}, remove() {}, toggle() {}, contains() { return false; } },
    setAttribute(k, v) { this.attrs[k] = v; },
    getAttribute(k) { return this.attrs[k]; },
    addEventListener(type, fn) { (listeners[type] || (listeners[type] = [])).push(fn); },
    appendChild() {}, insertBefore() {}, replaceChildren() {}, focus() {}, showModal() {}, close() {}
  };
}

function extractObject(src, marker) {
  const start = src.indexOf(marker);
  assert.ok(start >= 0, 'missing marker ' + marker);
  const eq = src.indexOf('=', start);
  let i = src.indexOf('{', eq);
  const begin = i;
  let depth = 0, quote = null, esc = false, line = false, block = false;
  for (; i < src.length; i++) {
    const c = src[i], n = src[i + 1];
    if (line) { if (c === '\n') line = false; continue; }
    if (block) { if (c === '*' && n === '/') { block = false; i++; } continue; }
    if (quote) {
      if (esc) { esc = false; continue; }
      if (c === '\\') { esc = true; continue; }
      if (c === quote) quote = null;
      continue;
    }
    if (c === '/' && n === '/') { line = true; i++; continue; }
    if (c === '/' && n === '*') { block = true; i++; continue; }
    if (c === '"' || c === "'" || c === '`') { quote = c; continue; }
    if (c === '{') depth++;
    else if (c === '}' && --depth === 0) return src.slice(begin, i + 1);
  }
  throw new Error('unclosed object ' + marker);
}

async function main() {
  // Bridge translation tables must cover all 13 languages.
  const notif = vm.runInNewContext('(' + extractObject(bridge, 'var NOTIF=') + ')');
  const about = vm.runInNewContext('(' + extractObject(bridge, 'var ABOUT=') + ')', { APP_BUILD: '' });
  const widgetAdd = vm.runInNewContext('(' + extractObject(bridge, 'var WIDGET_ADD=') + ')');
  const notifKeys = ['section', 'addHome', 'widgetAdded', 'pinHint', 'pinSettings', 'shadeRow', 'shadeToast', 'on', 'off', 'pinUnsupported'];
  const aboutKeys = ['button', 'title', 'version', 'offline', 'updates', 'play', 'privacy', 'close'];
  for (const lang of LANGS) {
    assert.ok(notif[lang], 'NOTIF ' + lang);
    assert.ok(about[lang], 'ABOUT ' + lang);
    assert.ok(widgetAdd[lang]?.trim(), 'WIDGET_ADD ' + lang);
    for (const key of notifKeys) {
      assert.equal(typeof notif[lang][key], 'string', 'NOTIF ' + lang + '.' + key);
      assert.ok(notif[lang][key].trim().length > 0);
    }
    for (const key of aboutKeys) {
      assert.equal(typeof about[lang][key], 'string', 'ABOUT ' + lang + '.' + key);
      assert.ok(about[lang][key].trim().length > 0);
    }
    assert.doesNotMatch(about[lang].version, /\d+\.\d+/, 'version comes from installed package');
    assert.doesNotMatch(JSON.stringify(notif[lang]) + JSON.stringify(about[lang]), FORBIDDEN, lang);
  }
  assert.equal(Object.keys(notif).length, 13);
  assert.equal(Object.keys(about).length, 13);
  assert.equal(Object.keys(widgetAdd).length, 13);
  console.log('PASS Android bridge NOTIF and ABOUT cover 13 complete languages');

  // Sandboxed bridge with a minimal page mock.
  const nodes = {};
  for (const id of [
    'appUpdatesBtn', 'appUpdatesLabel', 'appUpdate', 'appUpdateTitle', 'appUpdateText', 'appUpdateDetails',
    'aboutPlayLink', 'appUpdateLater', 'settingsLinks', 'nativeTitle', 'addWidgetLabel',
    'addWidgetRow', 'addWidgetStatus', 'shadeRowLabel', 'shadeRow', 'shadeStatus', 'geoPermissionStatus',
    'geoPermissionMark', 'geoPermissionBtn', 'reviewLink', 'reportLink', 'feedbackEmail',
    'pinHint', 'pinHintText', 'pinSettingsBtn'
  ]) nodes[id] = node(id);

  const docListeners = {};
  const winListeners = {};
  const bodyNode = node('settings-body');
  const headNode = node('head');
  const aboutIcon = node('about-icon');
  const styles = [];
  const document = {
    hidden: false,
    head: headNode,
    body: bodyNode,
    documentElement: { classList: { contains() { return false; } } },
    getElementById(id) { return nodes[id]; },
    querySelector(sel) {
      return sel === '#settingsModal .settings-body' ? bodyNode : sel === '#appUpdatesBtn svg' ? aboutIcon : null;
    },
    querySelectorAll() { return []; },
    createElement() { return node(''); },
    addEventListener(type, fn) { (docListeners[type] || (docListeners[type] = [])).push(fn); }
  };
  bodyNode.insertBefore = el => { if (el && el.id) nodes[el.id] = el; };
  headNode.appendChild = el => styles.push(el.textContent);

  const toasts = [];
  const nativeCalls = [];
  const geoCalls = [];
  let nativeState = 'denied';
  let shadeEnabled = false;
  let openSettingsCalls = 0;
  let geoRetries = 0;
  let shadeBehavior = () => {};
  let pinResult = true;
  let pinCalls = 0;
  let packageVersion = '9.8.7';
  const snapshots = [];
  const timers = [];

  const sandbox = {
    console, setTimeout: fn => timers.push(fn), clearTimeout() {}, Date, JSON, Promise, Math,
    document,
    LANG: 'en',
    geoPermissionState: 'unknown',
    state: {},
    renderAll: () => 'rendered',
    renderAQ() {},
    applyLang() {},
    APP_VERSION: '2099.01.01.1',
    localStorage: { getItem() { return null; }, setItem() {}, removeItem() {} },
    navigator: { geolocation: { getCurrentPosition() { geoCalls.push('getCurrentPosition'); } }, onLine: false },
    settingsText: key => 'S:' + key,
    t: key => 'T:' + key,
    toast: msg => toasts.push(msg),
    requestGeo: silent => { geoRetries++; assert.equal(silent, false); return Promise.resolve(); },
    YasnoNative: {
      locationState: () => nativeState,
      shadeWidgetEnabled: () => shadeEnabled,
      requestPinWidget: () => { pinCalls++; return pinResult; },
      getAppVersion: () => packageVersion,
      openAppSettings: () => { openSettingsCalls++; },
      setShadeWidget: on => { nativeCalls.push(['setShade', on]); shadeBehavior(on); },
      saveWidgetState: json => snapshots.push(JSON.parse(json))
    },
    addEventListener(type, fn) { (winListeners[type] || (winListeners[type] = [])).push(fn); }
  };
  sandbox.window = sandbox;
  const ctx = vm.createContext(sandbox);
  vm.runInContext(bridge, ctx);

  // 1. Blocked-location capture handler answers instantly and only when denied.
  const clickCapture = docListeners.click[0];
  assert.equal(typeof clickCapture, 'function');
  function geoClick() {
    const event = {
      prevented: 0, stopped: 0,
      target: { closest(sel) { assert.equal(sel, '#geo,#geoBtn'); return {}; } },
      preventDefault() { this.prevented++; },
      stopImmediatePropagation() { this.stopped++; }
    };
    return event;
  }
  nativeState = 'denied';
  toasts.length = 0; openSettingsCalls = 0;
  let ev = geoClick();
  clickCapture(ev);
  assert.equal(ev.prevented, 1);
  assert.equal(ev.stopped, 1);
  assert.deepEqual(toasts, ['T:geoBlocked']);
  assert.equal(openSettingsCalls, 1);
  assert.equal(geoCalls.length, 0);

  nativeState = 'granted';
  toasts.length = 0; openSettingsCalls = 0;
  ev = geoClick();
  clickCapture(ev);
  assert.equal(ev.prevented, 0);
  assert.equal(ev.stopped, 0);
  assert.equal(toasts.length, 0);
  assert.equal(openSettingsCalls, 0);
  console.log('PASS blocked-location bridge capture shows toast and opens app settings only when denied');

  // 2. Settings dialog initialization injects native rows and foreground listeners.
  nativeState = 'prompt';
  assert.ok(docListeners.DOMContentLoaded?.length, 'DOMContentLoaded listener');
  for (const fn of docListeners.DOMContentLoaded) fn();
  assert.equal(nodes.shadeStatus.textContent, 'Off');
  assert.equal(nodes.shadeRow.attrs['aria-pressed'], 'false');
  assert.equal(typeof ctx.YasnoShadeSync, 'function');
  assert.equal(typeof ctx.YasnoGeoSync, 'function');
  assert.equal(nodes.appUpdateText.textContent, about.en.version + packageVersion);
  assert.doesNotMatch(nodes.appUpdate.innerHTML, /aboutPrivacyLink|privacy\.html/, 'policy remains only in Settings');
  assert.match(nodes.appUpdate.innerHTML, /aboutPlayLink/);
  assert.match(aboutIcon.innerHTML, /M12 11v6M12 7h\.01/, 'About uses information icon');
  const injectedCSS = styles.join('\n');
  assert.match(injectedCSS, /#settingsNative\{margin-top:0;padding-top:24px\}/);
  assert.match(injectedCSS, /#settingsNative h3\{[^}]*16px\/1\.4[^}]*color:var\(--acc2\)/);
  assert.doesNotMatch(injectedCSS, /text-transform:uppercase/);
  assert.match(injectedCSS, /#settingsModal #geoPermissionBtn\{font-size:14px;gap:12px\}/);
  assert.match(injectedCSS, /#settingsModal #geoPermissionStatus\{font-weight:500\}/);
  assert.match(injectedCSS, /#appUpdate\{background:#091e30;[^}]*border-color:var\(--line\)/);
  assert.match(injectedCSS, /#appUpdate #appUpdateLater\{[^}]*border-radius:12px/);

  // The row never claims an existing widget; only the system confirmation does.
  assert.doesNotMatch(bridge, /isWidgetAdded/);
  const pinClick = nodes.addWidgetRow.listeners.click[0];
  winListeners.focus[0]();
  assert.equal(nodes.addWidgetStatus.textContent, widgetAdd.en);
  toasts.length = 0;
  pinClick();
  assert.equal(pinCalls, 1);
  assert.deepEqual(toasts, []);
  assert.equal(nodes.pinHint.hidden, true);
  timers.splice(0).forEach(fn => fn());
  assert.equal(nodes.pinHint.hidden, false, 'silent launcher: explain the shortcut permission');
  assert.deepEqual(toasts, []);
  ctx.YasnoWidgetPinned();
  assert.equal(nodes.pinHint.hidden, true);
  assert.deepEqual(toasts, [notif.en.widgetAdded]);
  nodes.pinSettingsBtn.listeners.click[0]();
  assert.equal(openSettingsCalls, 1);
  pinResult = false;
  openSettingsCalls = 0;
  for (const lang of LANGS) {
    ctx.LANG = lang;
    pinClick();
    assert.equal(toasts.at(-1), notif[lang].pinUnsupported);
    assert.equal(timers.length, 0, 'unsupported pin does not open unrelated app settings');
  }
  assert.equal(pinCalls, 14);
  assert.equal(openSettingsCalls, 0);
  ctx.LANG = 'en';
  winListeners.focus[0]();
  assert.equal(nodes.addWidgetStatus.textContent, widgetAdd.en);
  console.log('PASS About/settings styling and pin requests even for already-added widgets, fallback in all 13 languages');

  // 3. Settings row geolocation permission control only intercepts when denied.
  const geoPermissionCapture = nodes.geoPermissionBtn.listeners.click[0];
  assert.equal(typeof geoPermissionCapture, 'function');
  nativeState = 'denied';
  toasts.length = 0; openSettingsCalls = 0;
  ev = geoClick();
  ev.target = null;
  geoPermissionCapture(ev);
  assert.equal(ev.prevented, 1);
  assert.equal(ev.stopped, 1);
  assert.deepEqual(toasts, ['T:geoBlocked']);
  assert.equal(openSettingsCalls, 1);
  nativeState = 'granted';
  toasts.length = 0; openSettingsCalls = 0;
  ev = geoClick();
  ev.target = null;
  geoPermissionCapture(ev);
  assert.equal(toasts.length, 0);
  assert.equal(openSettingsCalls, 0);
  console.log('PASS settings geolocation row captures only the denied state');

  // 4. Returning with granted permission triggers the pending location request immediately.
  ctx.YasnoGeoRequestRetry();
  assert.equal(ctx.geoPermissionState, 'prompt');
  ctx.YasnoGeoSync('denied');
  assert.equal(ctx.geoPermissionState, 'denied');
  assert.equal(geoRetries, 0);
  ctx.YasnoGeoSync('granted');
  assert.equal(geoRetries, 1);

  geoRetries = 0;
  ctx.YasnoGeoRequestRetry();
  docListeners.visibilitychange[0]();
  assert.equal(geoRetries, 1, 'visibilitychange triggers pending geolocation');
  assert.equal(nodes.geoPermissionStatus.textContent, 'S:granted');

  geoRetries = 0;
  ctx.YasnoGeoRequestRetry();
  winListeners.focus[0]();
  assert.equal(geoRetries, 1, 'focus triggers pending geolocation');
  console.log('PASS granted permission return triggers pending location immediately');

  // 5. Shade toggle waits for native YasnoShadeSync, never shows optimistic UI/toast.
  const shadeClick = nodes.shadeRow.listeners.click[0];
  assert.equal(typeof shadeClick, 'function');
  assert.equal(nodes.shadeRow.listeners.click.length, 1);
  nativeCalls.length = 0; toasts.length = 0;
  shadeBehavior = () => {}; // permission dialog pending: no sync yet
  shadeClick();
  assert.deepEqual(nativeCalls, [['setShade', true]]);
  assert.equal(toasts.length, 0, 'no toast before native confirmation');
  assert.equal(nodes.shadeStatus.textContent, 'Off', 'no optimistic On state');
  ctx.YasnoShadeSync(false); // permission denied / cancelled
  assert.equal(nodes.shadeStatus.textContent, 'Off');
  assert.equal(toasts.length, 0);

  ctx.YasnoShadeSync(true); // stale enabled sync after cancellation must not toast
  assert.equal(toasts.length, 0);
  assert.equal(nodes.shadeStatus.textContent, 'Off', 'effective getter rejects stale enabled sync');
  winListeners.focus[0]();
  assert.equal(nodes.shadeStatus.textContent, 'Off', 'foreground preserves effective disabled state');
  assert.equal(nodes.shadeRow.attrs['aria-pressed'], 'false');

  // Confirm enable and toast exactly once.
  shadeClick();
  assert.equal(toasts.length, 0);
  shadeEnabled = true;
  ctx.YasnoShadeSync(true);
  assert.equal(nodes.shadeStatus.textContent, 'On');
  assert.equal(nodes.shadeRow.attrs['aria-pressed'], 'true');
  assert.deepEqual(toasts, [notif.en.shadeToast]);

  // Immediate disabling through native sync.
  toasts.length = 0;
  shadeBehavior = () => { shadeEnabled = false; ctx.YasnoShadeSync(false); };
  shadeClick();
  assert.equal(nodes.shadeStatus.textContent, 'Off');
  assert.equal(nodes.shadeRow.attrs['aria-pressed'], 'false');
  assert.equal(toasts.length, 0);

  // A thrown native call leaves no pending toast and restores the real state.
  shadeBehavior = () => { throw new Error('native unavailable'); };
  shadeEnabled = false;
  nodes.shadeStatus.textContent = 'stale';
  shadeClick();
  assert.equal(nodes.shadeStatus.textContent, 'Off');
  assert.equal(toasts.length, 0);
  console.log('PASS shade toggle waits for native sync, avoids optimistic state/toast and recovers on failure');

  // Native implementations may confirm synchronously during setShadeWidget.
  shadeBehavior = on => { shadeEnabled = on; ctx.YasnoShadeSync(on); };
  shadeClick();
  assert.equal(nodes.shadeStatus.textContent, 'On');
  assert.deepEqual(toasts, [notif.en.shadeToast], 'synchronous enable confirms once');
  winListeners.focus[0]();
  ctx.YasnoShadeSync(true);
  assert.equal(toasts.length, 1);
  shadeClick();
  assert.equal(nodes.shadeStatus.textContent, 'Off');
  console.log('PASS synchronous native shade confirmation is not lost');

  // Cache age survives rendering, unit/language changes and optional AQ updates.
  const receivedAt = Date.now() - 5 * 3600000;
  ctx.state = {
    place: { lat: 12.34, lon: 56.78, name: 'City', nameEn: 'City' },
    data: { current: { temperature_2m: 0.45, apparent_temperature: -1, wind_speed_10m: 8, is_day: 1 }, timezone: 'UTC' },
    lastWeatherAt: receivedAt, unit: 'c', windUnit: 'kmh'
  };
  assert.equal(ctx.renderAll(), 'rendered');
  assert.equal(snapshots.at(-1).updatedAt, receivedAt);
  assert.equal(snapshots.at(-1).code, null, 'missing weather code must not mean clear skies');
  ctx.renderAQ();
  ctx.state.unit = 'f';
  for (const lang of LANGS) {
    ctx.LANG = lang;
    ctx.applyLang();
    const snapshot = snapshots.at(-1);
    assert.equal(snapshot.updatedAt, receivedAt);
    assert.equal(snapshot.lang, lang);
    assert.equal(snapshot.unit, 'f');
    assert.equal(nodes.appUpdateText.textContent, about[lang].version + packageVersion);
  }
  for (const code of [undefined, null, NaN, '', false]) {
    ctx.state.data.current.weather_code = code;
    ctx.renderAll();
    assert.equal(snapshots.at(-1).code, null);
  }
  ctx.state.data.current.weather_code = 0;
  ctx.renderAll();
  assert.equal(snapshots.at(-1).code, 0, 'actual clear-sky code is preserved');
  delete ctx.state.lastWeatherAt;
  ctx.renderAll();
  assert.equal(snapshots.at(-1).updatedAt, 0, 'unknown receipt time never becomes render time');
  console.log('PASS cached receipt time and nullable weather code survive all snapshot triggers');

  // About and feedback use the same installed package version, not the web release.
  packageVersion = '10.20.30';
  winListeners.focus[0]();
  assert.equal(nodes.appUpdateText.textContent, about[ctx.LANG].version + packageVersion);
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'feedback.js'), 'utf8'), ctx);
  for (const lang of LANGS) {
    ctx.LANG = lang;
    ctx.refreshFeedbackLinks();
    const body = new URL(nodes.reportLink.href).searchParams.get('body');
    assert.ok(body.includes(packageVersion), 'native feedback version in ' + lang);
    assert.ok(!body.includes(ctx.APP_VERSION), 'no web version in native feedback');
  }
  packageVersion = '11.22.33';
  nodes.reportLink.onclick();
  assert.ok(new URL(nodes.reportLink.href).searchParams.get('body').includes(packageVersion), 'click refreshes version');
  ctx.YasnoNative.getAppVersion = () => { throw new Error('unavailable'); };
  assert.doesNotThrow(() => {
    winListeners.focus[0]();
    nodes.reportLink.onclick();
  });
  assert.ok(nodes.appUpdateText.textContent.endsWith('—'), 'missing native version has no stale hardcoded fallback');
  assert.ok(new URL(nodes.reportLink.href).searchParams.get('body').includes(ctx.APP_VERSION), 'feedback gracefully falls back');
  console.log('PASS all 13 About/feedback versions come from native package and refresh dynamically');
}

main().catch(error => { console.error(error); process.exitCode = 1; });
