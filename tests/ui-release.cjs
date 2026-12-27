// Release 1.0.0.29 UI regressions: mini refresh removal, pull-to-refresh in mini mode, zero colour, unified styles.
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const html = fs.readFileSync('index.html', 'utf8').replace(/\r\n/g, '\n');
const settingsJs = fs.readFileSync('settings.js', 'utf8');
const settingsCss = fs.readFileSync('settings.css', 'utf8');
const dayCss = fs.readFileSync('day-details.css', 'utf8');
const css = html.slice(html.indexOf('<style>'), html.indexOf('</style>'));

function sliceFrom(src, start, endMarker) {
  const i = src.indexOf(start);
  assert.ok(i >= 0, 'missing ' + start);
  const j = src.indexOf(endMarker, i);
  assert.ok(j > i, 'unterminated ' + start);
  return src.slice(i, j + endMarker.length);
}

// 1. The mini refresh button is gone everywhere, and the shared refresh code no longer needs it.
for (const [name, src] of [['index.html', html], ['settings.js', settingsJs], ['settings.css', settingsCss]]) {
  assert.ok(!/miniRefresh/.test(src), name + ' still references miniRefresh');
}
assert.match(settingsJs, /<div class="mini-actions"><button id="miniFull" type="button" data-settings="full"><\/button><\/div>/);
assert.match(settingsCss, /\.mini-actions\{display:flex;justify-content:center;width:100%\}/);
console.log('PASS mini refresh button and all its references removed, "Open full" centred');

// 2. Pull-to-refresh reloads the weather in mini mode (the page itself never scrolls there).
function pullHarness({miniMode = true, openDialog = false, online = true} = {}) {
  const listeners = {};
  const calls = {load: [], toast: []};
  const ctx = vm.createContext({
    window: {scrollY: 0, addEventListener: (type, fn) => { (listeners[type] ||= []).push(fn); }},
    document: {
      documentElement: {classList: {contains: c => c === 'mini-mode' && miniMode}},
      querySelector: () => (openDialog ? {} : null),
    },
    navigator: {onLine: online},
    $: () => null,
    state: {place: {name: 'Москва'}},
    changingLocation: () => false,
    toast: msg => calls.toast.push(msg),
    t: key => key,
    loadWeather: place => calls.load.push(place),
    setTimeout: () => 0,
  });
  vm.runInContext(sliceFrom(html, '(function pullToRefresh(){', '})();'), ctx);
  const fire = (type, y) => (listeners[type] || []).forEach(fn => fn({touches: [{clientY: y}]}));
  return {fire, calls};
}
{
  const {fire, calls} = pullHarness();
  fire('touchstart', 100); fire('touchmove', 150); fire('touchmove', 200);
  assert.equal(calls.load.length, 1, 'pull down in mini mode reloads the weather once');
  assert.deepEqual(calls.toast, ['refreshing']);
  fire('touchend', 200); fire('touchstart', 100); fire('touchmove', 300);
  assert.equal(calls.load.length, 1, 'a second pull inside the 3 s guard does not reload twice');
}
{
  const {fire, calls} = pullHarness({openDialog: true});
  fire('touchstart', 100); fire('touchmove', 300);
  assert.equal(calls.load.length, 0, 'no refresh while a dialog is open');
}
{
  const {fire, calls} = pullHarness({online: false});
  fire('touchstart', 100); fire('touchmove', 300);
  assert.equal(calls.load.length, 0); assert.deepEqual(calls.toast, ['offlineTitle']);
}
// Nothing in the mini screen styles blocks the gesture.
for (const src of [css, settingsCss]) {
  for (const rule of src.match(/[^{}]*mini[^{}]*\{[^}]*\}/g) || []) {
    assert.ok(!/touch-action:\s*none|overscroll-behavior/.test(rule), 'mini style blocks pull-to-refresh: ' + rule);
  }
}
console.log('PASS pull-to-refresh reloads weather in mini mode, skips open dialogs and offline');

// 3. Zero colour: the whole Celsius degree people see decides ice blue, in the main view and mini mode.
{
  const ctx = vm.createContext({});
  vm.runInContext(sliceFrom(html, 'function freezingShown(tv){', '}'), ctx);
  const cold = v => ctx.freezingShown(v);
  for (const v of [-12, -0.5, -0.4, 0, 0.3, 0.45, 0.49]) assert.equal(cold(v), true, v + ' shows 0 or below');
  for (const v of [0.5, 0.6, 1, 25, NaN, undefined]) assert.equal(cold(v), false, v + ' is not ice blue');
  const tempColor = sliceFrom(html, 'function tempColor(tv){', '\n}');
  assert.ok(!/tv<=0/.test(tempColor), 'tempColor no longer uses the raw value');
  assert.match(tempColor, /const cold=freezingShown\(tv\);/);
  assert.match(settingsJs, /classList\.toggle\('cold',freezingShown\(c\.temperature_2m\)\)/);
  assert.ok(!/temperature_2m<=0/.test(settingsJs));
}
console.log('PASS zero colour uses the shown whole °C degree (main and mini)');

// 4. Unified visuals.
assert.match(css, /html\.senior-mode #miniScreen #miniTemperature\{font-size:clamp\(76px,/);
assert.match(css, /html\.senior-mode #miniScreen #miniCity\{font-size:28px\}/);
assert.match(css, /html\.senior-mode #miniScreen #miniIcon svg\{width:115px;height:115px\}/);
assert.match(dayCss, /\.senior-mode \.day-hour-icon svg\{width:48px;height:48px\}/);
assert.match(dayCss, /\.day-details-body h3\{[^}]*color:var\(--acc2\)/);
assert.match(dayCss, /\.senior-mode \.day-details-body h3\{font-size:22px\}/);
for (const sel of ['.privf-close', '.weather-legend-close']) {
  const rule = css.match(new RegExp(sel.replace('.', '\\.') + '\\{[^}]*\\}'))[0];
  assert.match(rule, /width:44px;height:44px;border-radius:12px/); assert.match(rule, /background:#ffffff12/);
}
for (const id of ['languageClose', 'settingsHelpClose']) {
  assert.match(settingsCss, new RegExp('#' + id + '\\{min-width:44px;min-height:44px;border-radius:12px;background:#ffffff12'));
}
for (const sel of ['.geo-box h2', '.offline-box h2', '.priv-box h2', '.privf-head h2', '.weather-legend-head h2']) {
  const rule = css.match(new RegExp(sel.replace(/\./g, '\\.') + '\\{font:[^;]*'))[0];
  assert.ok(rule.includes('var(--body)'), sel + ' uses Golos Text');
}
assert.match(css, /#goBtn\{[^}]*border-radius:14px/);
assert.match(css, /#goBtn\{[^}]*background:linear-gradient\(180deg,#ffd166,#ffb703\)/);
assert.match(settingsCss, /#miniFull\{[^}]*border-radius:14px;background:linear-gradient\(180deg,#ffd166,#ffb703\)/);
assert.ok(!/#fba919/i.test(css), 'splash uses brand yellow');
assert.match(settingsCss, /#settingsModal \.feedback-actions\{[^}]*padding:0/);
assert.match(settingsCss, /#settingsModal #geoPermissionBtn\{font-size:14px/);
assert.match(settingsCss, /#app \.headerControls #refreshPageBtn svg\{width:19px;height:19px\}/);
assert.match(settingsCss, /#app \.headerControls \.icoLbl\{font:inherit\}/);
console.log('PASS unified rows, close buttons, dialog titles, header buttons, day headings, senior mini and yellow buttons');
