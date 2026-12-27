const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const crypto = require('node:crypto');
const assert = require('node:assert/strict');

const webRoot = process.cwd();
const androidRoot = path.resolve(webRoot, '..', 'YasnoAndroid');
const androidMain = path.join(androidRoot, 'app', 'src', 'main');
const www = path.join(androidMain, 'assets', 'www');
const drawables = path.join(androidMain, 'res', 'drawable');
const kotlin = path.join(androidMain, 'java', 'com', 'github', 'isusloff22_source', 'yasno_weather');
const html = fs.readFileSync(path.join(webRoot, 'index.html'), 'utf8').replace(/\r\n/g, '\n');
const LANGS = ['en', 'ru', 'es', 'pt', 'de', 'fr', 'it', 'ja', 'ko', 'hi', 'id', 'ar', 'tr'];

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
const evalLiteral = text => vm.runInNewContext('(' + text + ')');
const evalObject = marker => evalLiteral(extractObject(html, marker));

function extractFunction(name) {
  const start = html.search(new RegExp('(?:async )?function ' + name + '\\('));
  assert.ok(start >= 0, 'missing function ' + name);
  const end = html.indexOf('\n}', start);
  assert.ok(end > start, 'unclosed function ' + name);
  return html.slice(start, end + 2);
}


function assetFiles(root, prefix = '', includeHidden = false) {
  return fs.readdirSync(root, {withFileTypes:true}).flatMap(entry => {
    if (!includeHidden && (entry.name.startsWith('.') || entry.name === 'tests')) return [];
    const name = prefix + entry.name;
    return entry.isDirectory() ? assetFiles(path.join(root, entry.name), name + '/', includeHidden) : [name];
  });
}

function assertNoForbidden(text, label, re) {
  re.lastIndex = 0;
  assert.doesNotMatch(String(text), re, label);
}

async function main() {
  const forbidden = /сайт|браузер|\bsite\b|\bbrowser\b|\bwebsite\b|\bweb site\b|\bsitio\b|\bsito\b|webseite|\bnavegador\b|\bnavigateur\b|サイト|ブラウザ|ウェブ|사이트|브라우저|साइट|ब्राउज़र|المتصفح|الموقع الإلكتروني/i;
  const geoForbidden = new RegExp(forbidden.source + '|\\bmenu\\b|\\bmenú\\b|\\bmenü\\b|メニュー|메뉴|मेनू|القائمة', 'i');

  /* ---------------- Visibility unit selector ---------------- */
  const unitPanel = html.slice(html.indexOf('id="unitsPanel"'), html.indexOf('</details>', html.indexOf('id="unitsPanel"')));
  const unitOrder = [...unitPanel.matchAll(/class="upills" id="([^"]+)"/g)].map(m => m[1]);
  assert.deepEqual(unitOrder, ['windUnit', 'precipUnit', 'pressureUnit', 'visibilityUnit', 'aqiScale']);
  const visRowStart = html.indexOf('id="visibilityUnit"');
  const visRow = html.slice(html.indexOf('<div class="units-row">', visRowStart - 200), html.indexOf('</div></div>', visRowStart) + 12);
  assert.match(visRow, /data-i18n="vis"/);
  assert.match(visRow, /data-v="km"[^>]*data-i18n="km"/);
  assert.match(visRow, /data-v="mi"[^>]*data-i18n="mi"/);

  const saveInit = html.match(/let savedVisibilityUnit='km';\ntry\{ if\(localStorage\.getItem\('yasno-visibility-unit'\)==='mi'\) savedVisibilityUnit='mi'; \}catch\(e\)\{\}/);
  assert.ok(saveInit, 'savedVisibilityUnit initializer');
  for (const [stored, expected] of [['mi', 'mi'], ['km', 'km'], ['other', 'km'], [null, 'km']]) {
    const c = vm.createContext({ localStorage: { getItem: k => k === 'yasno-visibility-unit' ? stored : null } });
    assert.equal(vm.runInContext(saveInit[0] + '; savedVisibilityUnit', c), expected);
  }
  assert.match(html, /visibilityUnit:savedVisibilityUnit/);
  const unitSettings = evalLiteral(extractObject(html, 'const unitSettings='));
  assert.deepEqual([...unitSettings.visibilityUnit], ['yasno-visibility-unit', 'km', 'mi']);
  assert.match(html, /\['visibilityUnit','visibilityUnit'\]/);

  const applyUnitsSrc = extractFunction('applyUnits');
  const store = {};
  let refreshCalls = 0;
  const rendered = [];
  const applyCtx = vm.createContext({
    unitSettings,
    state: { visibilityUnit: 'mi', data: { weather: 1 }, place: { name: 'Test' } },
    localStorage: { setItem: (k, v) => { store[k] = v; } },
    refreshUnitsUI: () => { refreshCalls++; },
    renderAll: (data, place) => { rendered.push([data, place]); }
  });
  vm.runInContext(applyUnitsSrc, applyCtx);
  applyCtx.applyUnits('visibilityUnit');
  assert.equal(store['yasno-visibility-unit'], 'mi');
  assert.equal(refreshCalls, 1);
  assert.equal(rendered.length, 1);
  assert.equal(rendered[0][0], applyCtx.state.data);
  assert.equal(rendered[0][1], applyCtx.state.place);
  console.log('PASS visibility selector is placed after Pressure and before Air quality with km/mi, storage and immediate apply');

  /* ---------------- Visibility card conversion ---------------- */
  const els = {};
  const el = sel => els[sel] || (els[sel] = { textContent: '', style: {}, dataset: {}, attrs: {}, classList: { toggle() {} }, setAttribute(k, v) { this.attrs[k] = v; } });
  const tStub = {
    mi: 'mi', km: 'km', gust: 'gusts', gustMax: 'Max gust in 24 h', hpa: 'hPa', mmhg: 'mmHg',
    toNoon: 'up to noon', wm2: 'W/m²', prob: 'chance up to', cm: 'cm', visL1: 'excellent',
    visL2: 'good', visL3: 'moderate', visL4: 'poor'
  };
  const detailData = {
    current: {
      wind_speed_10m: 10, wind_direction_10m: 90, wind_gusts_10m: 15, relative_humidity_2m: 50,
      pressure_msl: 1010, visibility: 3218.688, cloud_cover: 20
    },
    daily: { uv_index_max: [2], precipitation_sum: [0], precipitation_probability_max: [0], snowfall_sum: [0] },
    hourly: {
      epoch: Array.from({ length: 24 }, (_, i) => i * 3600000),
      dew_point_2m: Array(24).fill(1), wet_bulb_temperature_2m: Array(24).fill(1),
      pressure_msl: Array(24).fill(1010), uv_index: Array(24).fill(1),
      shortwave_radiation: Array(24).fill(100), visibility: Array(24).fill(3218.688)
    }
  };
  const detailCtx = vm.createContext({
    $: sel => el(sel),
    state: { visibilityUnit: 'km', pressureUnit: 'mmhg', place: null },
    t: k => tStub[k] || k,
    setUnitText: () => {},
    animNum: (target, value, format) => { target.textContent = format(value); },
    windUnitLabel: () => 'km/h', windNum: v => String(v), windDirName: () => 'N',
    fmt: v => String(Math.round(v)), fmt1: v => String(Math.round(v * 10) / 10),
    localNumber: (v, d) => Number(v).toFixed(d),
    hourIndex: () => 0, temperatureText: v => String(v) + '°C',
    maxGust24h: () => null, pressNum: v => String(v), pressUnitLabel: () => 'mmHg',
    pressDiffNum: v => String(v), uvInfo: () => 'Low', renderAQ: () => {},
    precipUnitLabel: () => 'mm', precipNum: v => String(v),
  });
  vm.runInContext(extractFunction('renderDetails'), detailCtx);
  detailCtx.renderDetails(detailData);
  assert.equal(el('#visVal').textContent, '3.2 km');
  assert.equal(el('#visLbl').textContent, 'moderate');
  detailCtx.state.visibilityUnit = 'mi';
  detailCtx.renderDetails(detailData);
  assert.equal(el('#visVal').textContent, '2.0 mi');
  assert.equal(el('#visLbl').textContent, 'moderate');
  console.log('PASS Visibility card recalculates km/mi immediately while keeping condition label');

  /* ---------------- Internationalisation ---------------- */
  const STR_EN = evalObject('const STR_EN=');
  const I18N = evalObject('const I18N =');
  const EXT_COPY = evalObject('const EXT_COPY=');
  assert.deepEqual(Object.keys(I18N), LANGS.filter(l => l !== 'en'));
  assert.deepEqual(Object.keys(EXT_COPY), LANGS);
  for (const lang of LANGS) {
    const dict = lang === 'en' ? STR_EN : I18N[lang];
    assert.ok(dict, 'missing dictionary ' + lang);
    assert.deepEqual(Object.keys(dict).sort(), Object.keys(STR_EN).sort(), 'keys differ for ' + lang);
    for (const key of ['vis', 'mi', 'geoDeniedDesc', 'km', 'm']) {
      assert.equal(typeof dict[key], 'string', lang + '.' + key);
      assert.ok(dict[key].trim().length > 0, lang + '.' + key + ' empty');
    }
    assert.equal(EXT_COPY[lang].length, 22, lang + ' EXT_COPY length');
    assert.ok(EXT_COPY[lang].every(v => typeof v === 'string' && v.trim().length > 0), lang + ' EXT_COPY empty');
    assertNoForbidden(JSON.stringify(dict) + JSON.stringify(EXT_COPY[lang]), 'forbidden wording in ' + lang, forbidden);
  }
  const GEO_DISABLED_TEXT = evalObject('const GEO_DISABLED_TEXT=');
  assert.deepEqual(Object.keys(GEO_DISABLED_TEXT), LANGS);
  for (const lang of LANGS) {
    const dict = lang === 'en' ? STR_EN : I18N[lang];
    for (const [label, value] of [['geoBlocked', GEO_DISABLED_TEXT[lang]], ['geoDeniedDesc', dict.geoDeniedDesc]]) {
      assert.equal(typeof value, 'string', lang + ' ' + label);
      assert.ok(value.trim().length > 0 && value.trim().length <= 90, lang + ' ' + label + ' must be short/universal');
      assertNoForbidden(value, 'geo denied wording in ' + lang + ' ' + label, geoForbidden);
    }
  }
  const settingsCtx = vm.createContext({ LANG: 'ru' });
  vm.runInContext(fs.readFileSync(path.join(webRoot, 'settings-copy.js'), 'utf8'), settingsCtx);
  const SETTINGS_COPY = vm.runInContext('SETTINGS_COPY', settingsCtx);
  assert.deepEqual(Object.keys(SETTINGS_COPY), LANGS);
  const settingsKeys = [
    'settings', 'temperature', 'interface', 'language', 'automation', 'interval', 'intervalHint',
    'permission', 'granted', 'prompt', 'denied', 'unknown', 'mini', 'miniHint', 'full', 'links',
    'privacyInterval', 'release', 'intervals', 'geoBrowser', 'geoApp', 'languageButton', 'clearDay',
    'partlyCloudyDay', 'clearNight', 'partlyCloudyNight', 'geoManualIntro', 'timeFormat', 'time24', 'time12'
  ];
  for (const lang of LANGS) {
    for (const key of settingsKeys) {
      const value = SETTINGS_COPY[lang][key];
      assert.ok(value !== undefined, 'settings ' + lang + '.' + key + ' missing');
      if (key === 'intervals') assert.ok(Array.isArray(value) && value.length === 8 && value.every(Boolean));
      else assert.ok(typeof value === 'string' && value.trim().length > 0, 'settings ' + lang + '.' + key);
    }
    assert.ok(SETTINGS_COPY[lang].geoApp.length <= 90, lang + ' geoApp short');
    assertNoForbidden(SETTINGS_COPY[lang].geoApp, 'settings geoApp wording ' + lang, geoForbidden);
    assertNoForbidden(SETTINGS_COPY[lang].geoManualIntro, 'settings geoManualIntro wording ' + lang, geoForbidden);
    assertNoForbidden(SETTINGS_COPY[lang].geoBrowser, 'settings geoBrowser wording ' + lang, geoForbidden);
  }
  assert.deepEqual(
    Object.keys(evalObject('const APP_VERSION_LABELS=')),
    LANGS
  );
  assert.deepEqual(
    Object.keys(evalObject('const APP_UPDATE_LABELS=')),
    LANGS
  );
  assert.equal(Object.keys(evalObject('const UPDATE_DISPLAY_NOTES=')).length, 13);
  assert.equal(Object.keys(evalObject('const openReleaseNotes=')).length, 13);
  for (const key of ['APP_VERSION_LABELS', 'APP_UPDATE_LABELS', 'UPDATE_DISPLAY_NOTES', 'openReleaseNotes']) {
    assertNoForbidden(JSON.stringify(evalObject('const ' + (key === 'openReleaseNotes' ? 'openReleaseNotes=' : key + '='))), 'release wording ' + key, forbidden);
  }
  console.log('PASS 13 languages complete: visibility keys, short universal geo copy, settings and release labels');

  /* ---------------- Geolocation denied request flow ---------------- */
  const geoToasts = [];
  let geoRetryCalls = 0, openSettingsCalls = 0, geoPositionCalls = 0;
  const geoCtx = vm.createContext({
    nativeGeoStatus: () => 'denied',
    window: { YasnoGeoRequestRetry: () => { geoRetryCalls++; } },
    toast: msg => geoToasts.push(msg),
    t: key => 'T:' + key,
    openNativeAppSettings: () => { openSettingsCalls++; },
    navigator: { geolocation: { getCurrentPosition() { geoPositionCalls++; } } },
    state: { ctrl: null },
    localStorage: { setItem() {} }
  });
  vm.runInContext(extractFunction('requestGeo'), geoCtx);
  await geoCtx.requestGeo(false);
  assert.deepEqual(geoToasts, ['T:geoBlocked']);
  assert.equal(geoRetryCalls, 1);
  assert.equal(openSettingsCalls, 1);
  assert.equal(geoPositionCalls, 0);
  const settingsJs = fs.readFileSync(path.join(webRoot, 'settings.js'), 'utf8');
  assert.match(settingsJs, /if\(geoPermissionState==='denied'\)/);
  assert.match(settingsJs, /toast\(t\('geoBlocked'\)\)/);
  assert.match(settingsJs, /window\.YasnoGeoRequestRetry\(\)/);
  assert.match(settingsJs, /if\(window\.YASNO_ANDROID===true\)\{\s*if\(typeof openNativeAppSettings==='function'\)openNativeAppSettings\(\);/);
  const bridgeSrc = fs.readFileSync(path.join(www, 'android-bridge.js'), 'utf8');
  assert.match(bridgeSrc, /if\(nativeGeoState\(\)!=='denied'\)return;/);
  assert.match(bridgeSrc, /if\(key==='granted'&&geoRetryPending\)triggerGeoRetry\(\);/);
  console.log('PASS denied geolocation shows toast, opens app settings immediately and queues immediate retry');

  /* ---------------- Widget resources and layout ---------------- */
  const ICONS = [
    'sun', 'moon', 'ptcl', 'ptcl_night', 'cloud', 'over', 'fog', 'fog2', 'drz', 'rain', 'hrain',
    'frz', 'ssn', 'snow', 'hsnow', 'grn', 'showers', 'hshow', 'sshow', 'storm', 'hstorm'
  ].map(n => 'ic_w_' + n);
  for (const name of ICONS) {
    const file = path.join(drawables, name + '.xml');
    assert.ok(fs.existsSync(file), 'missing drawable ' + name);
    const xml = fs.readFileSync(file, 'utf8');
    assert.match(xml, /<vector\b/, name + ' vector');
    assert.match(xml, /android:width="72dp"/, name + ' width');
    assert.match(xml, /android:height="72dp"/, name + ' height');
    assert.match(xml, /android:viewportWidth="64"/, name + ' viewportWidth');
    assert.match(xml, /android:viewportHeight="64"/, name + ' viewportHeight');
    assert.match(xml, /<path\b/, name + ' path');
  }
  const ptclNight = fs.readFileSync(path.join(drawables, 'ic_w_ptcl_night.xml'), 'utf8');
  assert.match(ptclNight, /android:translateX="0"/);
  assert.match(ptclNight, /android:translateY="-1"/);
  assert.match(ptclNight, /M41 12a20 20 0 1 0 11 27/);
  assert.match(ptclNight, /M24 50a9 9 0 0 1 1\.2-17\.9/);
  const keepXml = fs.readFileSync(path.join(androidMain, 'res', 'raw', 'keep.xml'), 'utf8');
  for (const name of ICONS) assert.ok(keepXml.includes('@drawable/' + name), 'keep.xml missing ' + name);
  const obsolete = fs.readdirSync(drawables).filter(f =>
    /^w_/.test(f) || /^widget_bg_(clear|cloud|rain|snow|storm)\.xml$/.test(f) || f === 'widget_btn_refresh.xml'
  );
  assert.deepEqual(obsolete, []);
  for (const name of ['widget_bg_morning', 'widget_bg_day', 'widget_bg_evening', 'widget_bg_night',
    'widget_tint_ptcl', 'widget_tint_cloud', 'widget_tint_fog', 'widget_tint_rain', 'widget_tint_hrain',
    'widget_tint_storm', 'widget_tint_snow', 'widget_fx_sun', 'widget_fx_stars', 'widget_fx_rain',
    'widget_fx_snow', 'widget_fx_frost', 'widget_fx_storm', 'widget_card_clip', 'widget_glass', 'widget_btn_primary']) {
    assert.ok(fs.existsSync(path.join(drawables, name + '.xml')), 'missing ' + name);
  }
  const glass = fs.readFileSync(path.join(drawables, 'widget_glass.xml'), 'utf8');
  assert.match(glass, /android:radius="24dp"/);
  assert.match(glass, /<stroke\b[^>]*android:width="1dp"/);
  const primary = fs.readFileSync(path.join(drawables, 'widget_btn_primary.xml'), 'utf8');
  assert.match(primary, /android:radius="14dp"/);
  assert.match(primary, /android:startColor="#FFD166"/i);
  assert.match(primary, /android:endColor="#FFB703"/i);

  const layout = fs.readFileSync(path.join(androidMain, 'res', 'layout', 'yasno_widget.xml'), 'utf8');
  assert.doesNotMatch(layout, /android:clickable="true"/);
  assert.doesNotMatch(layout, /android:onClick=/);
  assert.doesNotMatch(layout, /widgetRefresh|widget_btn_refresh/);
  const layoutIconBlock = layout.slice(layout.indexOf('android:id="@+id/widgetIcon"'), layout.indexOf('/>', layout.indexOf('android:id="@+id/widgetIcon"')));
  assert.match(layoutIconBlock, /android:layout_height="0dp"/);
  assert.match(layoutIconBlock, /android:layout_weight="1"/);
  assert.match(layoutIconBlock, /android:scaleType="fitCenter"/);
  const openBlock = layout.slice(layout.indexOf('android:id="@+id/widgetOpen"'), layout.indexOf('/>', layout.indexOf('android:id="@+id/widgetOpen"')));
  assert.match(openBlock, /android:layout_height="40dp"/);
  assert.match(openBlock, /android:paddingStart="4dp"/);
  assert.match(openBlock, /android:paddingEnd="4dp"/);
  assert.match(openBlock, /android:includeFontPadding="false"/);
  assert.match(openBlock, /android:maxLines="2"/);
  assert.doesNotMatch(openBlock, /android:ellipsize=/);
  assert.match(openBlock, /@drawable\/widget_btn_primary/);
  assert.match(layout, /android:id="@\+id\/widgetBg"[\s\S]*android:id="@\+id\/widgetTint"[\s\S]*android:id="@\+id\/widgetFxStars"[\s\S]*android:id="@\+id\/widgetFxSun"[\s\S]*android:id="@\+id\/widgetFxStorm"[\s\S]*android:id="@\+id\/widgetFxRain"[\s\S]*android:id="@\+id\/widgetFxSnow"[\s\S]*android:id="@\+id\/widgetFxFrost"/);
  assert.match(layout, /android:id="@\+id\/widgetGlass"[\s\S]*@drawable\/widget_glass/);
  const provider = fs.readFileSync(path.join(kotlin, 'YasnoWidgetProvider.kt'), 'utf8');
  assert.equal((provider.match(/setOnClickPendingIntent/g) || []).length, 2);
  assert.match(provider, /setOnClickPendingIntent\(R\.id\.widgetRoot, pending\)/);
  assert.match(provider, /setOnClickPendingIntent\(R\.id\.widgetOpen,\s+if \(WidgetStateStore\.hasPlace\(context\)\) YasnoActionReceiver\.refreshPendingIntent\(context\) else pending\)/);
  assert.match(provider, /setOnClickPendingIntent\(R\.id\.widgetRoot, pending\)/);
  assert.doesNotMatch(provider, /widgetRefresh|widget_btn_refresh/);
  assert.match(provider, /WidgetStateStore\.cityHour\(context\)/);
  assert.match(provider, /R\.drawable\.widget_bg_morning/);
  assert.match(provider, /R\.drawable\.widget_bg_day/);
  assert.match(provider, /R\.drawable\.widget_bg_evening/);
  assert.match(provider, /R\.drawable\.widget_bg_night/);
  const stateStore = fs.readFileSync(path.join(kotlin, 'WidgetStateStore.kt'), 'utf8');
  assert.match(stateStore, /private fun cityZone\(context: Context\): TimeZone/);
  assert.match(stateStore, /raw\.equals\("auto", ignoreCase = true\)/);
  assert.match(stateStore, /zone\.id == raw/);
  assert.match(stateStore, /Calendar\.getInstance\(cityZone\(context\)\)/);
  assert.match(stateStore, /val tz = cityZone\(context\)/);
  assert.doesNotMatch(stateStore, /TimeZone\.getTimeZone\(it\)/);
  const viewBlock = (xml, id) => {
    const start = xml.indexOf('android:id="@+id/' + id + '"');
    assert.ok(start >= 0, 'missing widget view ' + id);
    return xml.slice(start, xml.indexOf('/>', start));
  };
  assert.match(viewBlock(layout, 'widgetTemp'), /android:textSize="44sp"/);
  assert.match(viewBlock(layout, 'widgetCondition'), /android:maxLines="2"/);
  assert.doesNotMatch(viewBlock(layout, 'widgetCondition'), /android:ellipsize=/);
  assert.match(viewBlock(layout, 'widgetUpdated'), /android:textSize="12sp"/);
  assert.match(viewBlock(layout, 'widgetUpdated'), /android:textColor="#D7E4EE"/i);
  const compact = fs.readFileSync(path.join(androidMain, 'res', 'layout', 'yasno_widget_compact.xml'), 'utf8');
  assert.doesNotMatch(compact, /android:clickable="true"|android:onClick=|widgetRefresh|widget_btn_refresh/);
  assert.match(viewBlock(compact, 'widgetIcon'), /android:layout_width="32dp"/);
  assert.match(viewBlock(compact, 'widgetIcon'), /android:layout_height="match_parent"/);
  assert.match(viewBlock(compact, 'widgetIcon'), /android:scaleType="centerInside"/);
  assert.match(compact, /android:layout_height="0dp"[\s\S]*android:layout_weight="1"/);
  assert.match(viewBlock(compact, 'widgetTemp'), /android:textSize="28sp"/);
  assert.match(viewBlock(compact, 'widgetOpen'), /android:layout_height="24dp"/);
  assert.match(viewBlock(compact, 'widgetUpdated'), /android:textSize="12sp"/);
  assert.match(viewBlock(compact, 'widgetUpdated'), /android:textColor="#D7E4EE"/i);
  const policy = fs.readFileSync(path.join(kotlin, 'WeatherPolicy.kt'), 'utf8');
  assert.match(policy, /fun fullWidgetHeight\(fontScale: Float = 1f\): Int =\s*Math\.ceil\(290\.0 \* fontScale\.coerceAtLeast\(1f\)\)\.toInt\(\)/);
  assert.match(policy, /fun mediumWidgetHeight\(fontScale: Float = 1f\): Int =\s*Math\.ceil\(150\.0 \* fontScale\.coerceAtLeast\(1f\)\)\.toInt\(\)/);
  assert.match(policy, /fun widgetLayout\(height: Int, fontScale: Float = 1f\): WidgetLayout/);
  const medium = fs.readFileSync(path.join(androidMain, 'res', 'layout', 'yasno_widget_medium.xml'), 'utf8');
  assert.doesNotMatch(medium, /android:clickable="true"|android:onClick=|widgetRefresh|widget_btn_refresh/);
  assert.match(viewBlock(medium, 'widgetIcon'), /android:layout_height="match_parent"/);
  assert.match(viewBlock(medium, 'widgetTemp'), /android:textSize="44sp"/);
  assert.match(viewBlock(medium, 'widgetOpen'), /android:layout_height="32dp"/);
  assert.match(provider, /context\.resources\.configuration\.fontScale/);
  assert.match(provider, /StaticLayout\.Builder\.obtain/);
  assert.match(provider, /layout\.lineCount <= maxLines && layout\.height <= maxHeightPx/);
  assert.match(provider, /fitText\(context, open,/);
  assert.match(provider, /fitLabel\(context, condition, 15f/);
  assert.match(provider, /WeatherPolicy\.widgetLayout/);
  assert.match(provider, /COMPACT -> R\.layout\.yasno_widget_compact\s*WeatherPolicy\.WidgetLayout\.MEDIUM -> R\.layout\.yasno_widget_medium\s*WeatherPolicy\.WidgetLayout\.FULL -> R\.layout\.yasno_widget\s/);
  const info = fs.readFileSync(path.join(androidMain, 'res', 'xml', 'yasno_widget_info.xml'), 'utf8');
  assert.match(info, /android:minWidth="190dp"/);
  assert.match(info, /android:minHeight="110dp"/);
  assert.match(info, /android:targetCellWidth="3"/);
  assert.match(info, /android:targetCellHeight="2"/);
  assert.match(info, /android:minResizeWidth="140dp"/);
  assert.match(info, /android:minResizeHeight="100dp"/);
  assert.match(info, /android:initialLayout="@layout\/yasno_widget_medium"/);
  assert.match(info, /android:previewLayout="@layout\/yasno_widget_preview"/);
  assert.match(info, /android:previewImage="@drawable\/widget_preview"/);
  assert.ok(fs.existsSync(path.join(androidMain, 'res', 'layout', 'yasno_widget_preview.xml')));
  const preview = fs.readFileSync(path.join(androidMain, 'res', 'drawable-nodpi', 'widget_preview.png'));
  assert.equal(preview.subarray(1,4).toString(), 'PNG');
  assert.equal(preview.readUInt32BE(16), 480);
  assert.equal(preview.readUInt32BE(20), 400);
  console.log('PASS 72dp vector assets; 3x2-cell default with medium card, full 44sp/40dp and shrink-safe compact 32dp/28sp/24dp geometry; complete two-line fitted labels, 12sp contrast, font-scaled 150/290 dp switches, 140x100 minimum, real preview, accessible root/open targets and timezone fallback');

  /* ---------------- Weather code mappings mirror the web app ---------------- */
  const WC = evalObject('const WC =');
  const KIND = evalObject('const KIND =');
  const codesKt = fs.readFileSync(path.join(kotlin, 'WeatherCodes.kt'), 'utf8');
  function parseWhenBranch(block, isIcon) {
    const map = {};
    let fallback = null;
    for (const line of block.split('\n')) {
      const m = line.match(/^\s*([\d,\s]+|else)\s*->\s*(.+?)\s*$/);
      if (!m) continue;
      const rhs = m[2].replace(/\/\/.*$/, '').trim();
      const strings = [...rhs.matchAll(/"([^"]+)"/g)].map(x => x[1]);
      if (m[1] === 'else') { fallback = isIcon ? { day: strings[0], night: strings[0] } : strings[0]; continue; }
      const codes = m[1].split(',').map(s => Number(s.trim()));
      for (const code of codes) {
        if (isIcon) {
          if (rhs.includes('if (isDay)')) map[code] = { day: strings[0], night: strings[1] };
          else map[code] = { day: strings[0], night: strings[0] };
        } else map[code] = strings[0];
      }
    }
    return { map, fallback };
  }
  const iconBlock = codesKt.slice(codesKt.indexOf('fun iconFor'), codesKt.indexOf('/** WMO weather code -> localised'));
  const kindBlock = codesKt.slice(codesKt.indexOf('fun kindFor'), codesKt.indexOf('\n}', codesKt.indexOf('fun kindFor')) + 2);
  const iconsKt = parseWhenBranch(iconBlock, true);
  const kindsKt = parseWhenBranch(kindBlock, false);
  for (let code = 0; code <= 99; code++) {
    const kind = WC[code] || 'over';
    const expectedKind = kindsKt.map[code] ?? kindsKt.fallback;
    assert.equal(expectedKind, kind, 'kindFor mismatch for WMO ' + code);
    for (const isDay of [true, false]) {
      const expectedIconName = WC[code]
        ? (isDay ? KIND[kind].icon : (kind === 'clear' ? 'moon' : kind === 'ptcl' ? 'ptclNight' : KIND[kind].icon))
        : KIND.over.icon;
      const expected = 'ic_w_' + expectedIconName.replace('ptclNight', 'ptcl_night');
      const actual = (iconsKt.map[code] || iconsKt.fallback)[isDay ? 'day' : 'night'];
      assert.equal(actual, expected, 'iconFor mismatch for WMO ' + code + ' isDay=' + isDay);
    }
  }
  console.log('PASS Android WeatherCodes match web WC/KIND/ICON for all day/night WMO codes');

  /* ---------------- Android WeatherTexts 13 languages ---------------- */
  const textsKt = fs.readFileSync(path.join(kotlin, 'WeatherTexts.kt'), 'utf8');
  const mappedLangs = [...textsKt.matchAll(/^\s+"([a-z]{2})" to [A-Z]{2},?$/gm)].map(m => m[1]);
  assert.deepEqual(mappedLangs, LANGS);
  const blocks = [...textsKt.matchAll(/private val [A-Z]{2} = T\(\n([\s\S]*?)\n    \)/g)];
  assert.equal(blocks.length, 13);
  for (const block of blocks) {
    const values = block[1].split('\n').map(l => l.trim()).filter(Boolean).map(l => l.replace(/,$/, '').match(/^"([\s\S]*)"$/));
    assert.ok(values.every(Boolean), 'WeatherTexts unparsable line');
    assert.equal(values.length, 34, 'WeatherTexts field count');
    assert.ok(values.every(m => m[1].trim().length > 0), 'WeatherTexts empty string');
    assertNoForbidden(values.map(m => m[1]).join('\n'), 'WeatherTexts forbidden wording', forbidden);
  }
  console.log('PASS widget texts complete for 13 languages');

  /* ---------------- Release metadata, digests and web sync ---------------- */
  const APP_VERSION = html.match(/const APP_VERSION='([^']+)'/)[1];
  const release = JSON.parse(fs.readFileSync(path.join(webRoot, 'release.json'), 'utf8'));
  assert.equal(APP_VERSION, release.version);
  assert.match(APP_VERSION, /^\d{4}\.\d{2}\.\d{2}\.\d+$/);
  assert.equal(JSON.parse(fs.readFileSync(path.join(webRoot, 'release.json'), 'utf8')).version, APP_VERSION);
  const updates = fs.readFileSync(path.join(webRoot, 'UPDATES.md'), 'utf8');
  assert.ok(updates.includes('## ' + APP_VERSION + ' '));
  const sw = fs.readFileSync(path.join(webRoot, 'sw.js'), 'utf8');
  assert.ok(sw.startsWith('// ' + APP_VERSION + '. Regenerate SHA-256'));
  assert.match(sw, /const CACHE='yasno-v\d+';/);
  const digests = evalLiteral(extractObject(sw, 'const DIGESTS='));
  assert.ok(Object.keys(digests).length > 19, 'local fonts must join the verified offline shell');
  assert.ok(digests['fonts.css'], 'local font stylesheet must be cached');
  for (const file of assetFiles(path.join(webRoot, 'assets'))) assert.ok(digests['assets/' + file], 'uncached local font/license: ' + file);
  for (const [file, expected] of Object.entries(digests)) {
    const full = path.join(webRoot, file);
    assert.ok(fs.existsSync(full), 'digest file missing ' + file);
    const bytes = /\.(png|woff2)$/.test(file)
      ? fs.readFileSync(full)
      : Buffer.from(fs.readFileSync(full, 'utf8').replace(/\r\n/g, '\n'), 'utf8');
    const actual = crypto.createHash('sha256').update(bytes).digest('base64');
    assert.equal(actual, expected, 'digest mismatch ' + file);
  }
  const gradle = fs.readFileSync(path.join(androidRoot, 'app', 'build.gradle.kts'), 'utf8');
  const androidVersionCode = Number(gradle.match(/versionCode\s*=\s*(\d+)/)[1]);
  const androidVersionName = gradle.match(/versionName\s*=\s*"([^"]+)"/)[1];
  assert.ok(Number.isInteger(androidVersionCode) && androidVersionCode > 0);
  assert.match(androidVersionName, /^1\.0\.0\.\d+$/);
  assert.equal(release.androidVersionCode, androidVersionCode, 'published Android code must match Gradle');
  assert.equal(release.androidVersionName, androidVersionName, 'published Android name must match Gradle');
  assert.match(bridgeSrc, /getAppVersion\(/, 'About must read the installed native version');
  // The damaged source bridge was valid JS but had every HTML template cut out.
  // Compile AND require the actual UI markup and canonical Play destination.
  new vm.Script(bridgeSrc);
  for (const id of ['nativeTitle', 'addWidgetRow', 'addWidgetLabel', 'addWidgetStatus', 'shadeRow', 'shadeStatus',
    'appUpdateTitle', 'appUpdateText', 'appUpdateDetails', 'aboutPlayLink', 'appUpdateLater']) {
    assert.ok(bridgeSrc.includes('id="' + id + '"'), 'bridge UI markup missing ' + id);
  }
  assert.ok(bridgeSrc.includes('https://play.google.com/store/apps/details?id=com.github.isusloff22_source.yasno_weather'));
  assert.doesNotMatch(bridgeSrc, /(?:href|PLAY_URL)\s*=\s*['"]https?:\/\/(?:www\.)?google\.com['"]/);

  const wwwFiles = new Set(assetFiles(www, '', true));
  const webOnly = new Set(['.gitignore', 'ANDROID-15-RELEASE.md', 'review.css', 'review.js', 'sw.js', 'UPDATES.md']);
  const sharedWebFiles = assetFiles(webRoot).filter(name => (!name.includes('/') || name.startsWith('assets/')) && !webOnly.has(name));
  for (const name of sharedWebFiles) assert.doesNotMatch(name, /(?:\.orig|\.rej|~)$/, 'patch backup in production web assets: ' + name);
  let shared = 0;
  for (const name of sharedWebFiles) {
    const full = path.join(webRoot, name);
    if (!fs.statSync(full).isFile() || webOnly.has(name)) continue;
    assert.ok(wwwFiles.has(name), 'Android asset missing ' + name);
    if (/\.(png|woff2)$/.test(name)) {
      assert.ok(fs.readFileSync(path.join(www, name)).equals(fs.readFileSync(full)), 'binary web/Android drift: ' + name);
      shared++;continue;
    }
    let androidText = fs.readFileSync(path.join(www, name), 'utf8').replace(/\r\n/g, '\n');
    const webText = fs.readFileSync(full, 'utf8').replace(/\r\n/g, '\n');
    if (name === 'index.html') {
      androidText = androidText
        .replace(/^<script>window\.YASNO_ANDROID=true;<\/script>\n/m, '')
        .replace(/^<script src="android-bridge\.js"><\/script>\n/m, '');
    }
    assert.equal(androidText, webText, 'web/Android asset drift: ' + name);
    shared++;
  }
  assert.ok(wwwFiles.has('android-bridge.js'));
  const androidHtml = fs.readFileSync(path.join(www, 'index.html'), 'utf8');
  assert.ok(androidHtml.includes('<script>window.YASNO_ANDROID=true;</script>'));
  assert.ok(androidHtml.includes('<script src="android-bridge.js"></script>'));
  assert.ok(!html.includes('window.YASNO_ANDROID=true'));
  assert.ok(!html.includes('src="android-bridge.js"'));
  assert.ok(shared >= 18, 'expected shared web assets');
  for (const name of wwwFiles) {
    const full = path.join(www, name);
    if (!fs.statSync(full).isFile() || name === 'android-bridge.js') continue;
    assert.ok(!webOnly.has(name) || name === 'release.json', 'unexpected Android-only asset ' + name);
    assert.ok(sharedWebFiles.includes(name) || name === 'release.json', 'extra Android asset without a production web source: ' + name);
    assert.doesNotMatch(name, /(?:\.orig|\.rej|~)$/, 'patch backup in Android assets: ' + name);
  }
  for (const file of fs.readdirSync(www)) {
    if (!/\.(js|html|css|json|txt)$/.test(file)) continue;
    assertNoForbidden(fs.readFileSync(path.join(www, file), 'utf8'), 'visible Android asset wording: ' + file, forbidden);
  }
  console.log('PASS Gradle-derived release metadata, complete bridge, ' + Object.keys(digests).length + ' verified assets, recursive Android/web parity and wording audit');
}

main().catch(error => { console.error(error); process.exitCode = 1; });
