// Pollen: species classes, worst-species level, missing regions, 13 languages, load order.
const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const root=__dirname+'/../';
const ctx={LANG:'ru',console};vm.createContext(ctx);
vm.runInContext(fs.readFileSync(root+'pollen.js','utf8')+';globalThis.api={POLLEN_FIELDS,POLLEN_LIMITS,POLLEN_KEYS,POLLEN_COPY,pollenLevel,pollenSummary}',ctx);
const {POLLEN_FIELDS,POLLEN_KEYS,POLLEN_COPY,pollenLevel,pollenSummary}=ctx.api;
const cases={birch_pollen:[[0,0],[.9,0],[1,1],[10.4,1],[11,2],[69,2],[70,3],[299,3],[300,4]],alder_pollen:[[250,4]],grass_pollen:[[19,1],[20,2],[50,3],[150,4]],mugwort_pollen:[[5,1],[6,2],[15,3],[50,4]],ragweed_pollen:[[5,1],[6,2],[11,3],[40,4]],olive_pollen:[[50,1],[51,2],[200,2],[201,3],[5000,3]]};
for(const [field,rows] of Object.entries(cases))for(const [v,l] of rows)assert.equal(pollenLevel(field,v),l,field+' '+v);
for(const v of [null,undefined,NaN,-1])assert.equal(pollenLevel('birch_pollen',v),null);
const none=Object.fromEntries(POLLEN_FIELDS.map(f=>[f,null]));
assert.equal(pollenSummary(none),null,'no data: no card');assert.equal(pollenSummary(null),null);assert.equal(pollenSummary({us_aqi:20}),null,'cache of an older version');
assert.equal(pollenSummary({...none,birch_pollen:0}).level,0,'off season is a level, not missing data');
const s=pollenSummary({...none,birch_pollen:148.3,grass_pollen:2.4,alder_pollen:.1});
assert.equal(s.level,3);assert.deepEqual([...s.top],['birch_pollen']);assert.ok(s.position>50&&s.position<75);
assert.deepEqual([...pollenSummary({ragweed_pollen:12,grass_pollen:60}).top],['grass_pollen','ragweed_pollen']);
for(const f of POLLEN_FIELDS)for(let v=0;v<3000;v+=.7){const r=pollenSummary({[f]:v});assert.ok(r.position>=0&&r.position<=100);if(r.level)assert.ok(r.position>=(r.level-1)*25-1e-9&&r.position<=r.level*25+1e-9,f+v);}
console.log('PASS pollen classes, worst species, scale position, missing and off-season data');
assert.equal(Object.keys(POLLEN_COPY).length,13);
for(const [lang,row] of Object.entries(POLLEN_COPY)){assert.equal(row.length,POLLEN_KEYS.length,lang);assert.ok(row.every(x=>x.trim()),lang);assert.ok(row[4].includes('{x}'),lang);assert.equal(new Set(row.slice(10)).size,6,lang);}
const html=fs.readFileSync(root+'index.html','utf8').replace(/\r\n/g,'\n');
assert.match(html,/id="pollenCard"[^>]* hidden>/);
assert.ok(html.indexOf('<script src="pollen.js">')<html.indexOf('const APP_VERSION='),'fields exist before the first request');
assert.match(html,/const keys=airFields\.split\(','\)/,'the retry rule looks at air quality only');
assert.match(fs.readFileSync(root+'sw.js','utf8'),/"pollen\.js":/);
// City switch: nothing repaints the blurred clouds for seconds, and particles start in flight.
assert.doesNotMatch(html,/transition:background 1\.8s/);assert.match(html,/#stars\{[^}]*display:none\}/);
assert.equal((html.match(/--pl:\$\{\(-Math\.random\(\)\*dur\)/g)||[]).length,2);
console.log('PASS 13 pollen translations, hidden-by-default card, load order, retry rule, offline asset, scene start');
