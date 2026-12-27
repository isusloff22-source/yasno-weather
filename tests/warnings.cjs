// Forecast warnings: thresholds, grouping, freezing logic, units and 13 languages.
const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const H=3600000,NOW=Date.UTC(2026,11,26,9,20),T0=Date.UTC(2026,11,25,0);
const ctx=vm.createContext({LANG:'ru',Intl,Date,Number,state:{unit:'c'},hourIndex:(h,ms=NOW)=>h.epoch.findIndex(t=>t<=ms&&ms<t+H),
 fmt:v=>String(Math.round(v)),deg:()=>'°',windNum:v=>String(Math.round(v/3.6)),windUnitLabel:()=>'м/с',precipText:v=>v+' мм',
 formatClockTime:(d,tz)=>new Intl.DateTimeFormat('ru',{timeZone:tz,hour:'2-digit',minute:'2-digit'}).format(d)});
vm.runInContext(fs.readFileSync(__dirname+'/../warnings.js','utf8')+';globalThis.api={findWarnings,WARNING_COPY,WARNING_KEYS,warningDetail,warningPeriod}',ctx);
const {api}=ctx,NOWI=33; // hour 09:00 of the second day
function hours(change=()=>({})){
 const h={epoch:[],temperature_2m:[],precipitation:[],snowfall:[],weather_code:[],wind_gusts_10m:[]};
 for(let i=0;i<120;i++){const v={temperature_2m:8,precipitation:0,snowfall:0,weather_code:1,wind_gusts_10m:20,...change(i-NOWI)};h.epoch.push(T0+i*H);for(const k in v)h[k].push(v[k]);}
 return h;
}
const run=change=>JSON.parse(JSON.stringify(api.findWarnings(hours(change),NOW)));
const one=(change,type,level,start,hoursLong)=>{const r=run(change);assert.equal(r.length,1,JSON.stringify(r));assert.equal(r[0].type,type);assert.equal(r[0].level,level);
 if(start!=null)assert.equal((r[0].start-T0)/H-NOWI,start);if(hoursLong!=null)assert.equal((r[0].end-r[0].start)/H,hoursLong);return r[0];};
assert.deepEqual(run(),[]);
assert.deepEqual(run(i=>({wind_gusts_10m:14.9*3.6})),[]);
one(i=>i>=6&&i<12?{wind_gusts_10m:18*3.6}:{},'wind',1,6,6);
one(i=>i===6?{wind_gusts_10m:25.1*3.6}:{},'wind',2,6,1);
assert.deepEqual(run(i=>i>=24||i<0?{wind_gusts_10m:30*3.6}:{}),[],'past hours and hours after 24 h are ignored');
one(i=>[3,6].includes(i)?{wind_gusts_10m:16*3.6}:{},'wind',1,3,4);
assert.equal(one(i=>i===3?{wind_gusts_10m:16*3.6}:i===12?{wind_gusts_10m:20*3.6}:{},'wind',1,12,1).value,20);
one(i=>i===2?{precipitation:10}:{},'rain',1,2,1);
one(i=>i===2?{precipitation:30}:{},'rain',2,2,1);
assert.deepEqual(run(i=>i===2?{precipitation:12,snowfall:8.4}:{}),[],'heavy snow is not a downpour');
console.log('PASS wind and rain thresholds, 24 h window and event grouping');
// Dry frost and dry snow in winter must not produce a permanent ice warning.
assert.deepEqual(run(()=>({temperature_2m:-3})),[]);
assert.deepEqual(run(()=>({temperature_2m:-3,precipitation:1,snowfall:.7,weather_code:73})),[]);
assert.deepEqual(run(i=>({temperature_2m:2,precipitation:1,weather_code:61})),[],'wet above zero does not freeze');
one(i=>({temperature_2m:i>=5?-2:2,precipitation:i<5&&i>=0?.4:0}),'ice',1,5);
one(i=>({temperature_2m:i>=2?-2:2,precipitation:i<0&&i>-4?.4:0}),'ice',1,2);
one(i=>({temperature_2m:-1,precipitation:i===4?.3:0,weather_code:i===4?66:3}),'ice',2,4);
one(i=>i>=4&&i<8?{weather_code:95}:{},'storm',1,4,4);
one(i=>i===4?{weather_code:99}:{},'storm',2,4,1);
const cold=one(i=>({temperature_2m:i>=8?-4:8}),'drop',1,8);assert.equal(cold.value,12);
one(i=>({temperature_2m:i>=8?-8:8}),'drop',2,8);
assert.deepEqual(run(i=>({temperature_2m:8+7*Math.sin((i+NOWI)/24*2*Math.PI)})),[],'normal day/night change is not a cooling event');
const both=run(i=>({wind_gusts_10m:i===1?60:20,weather_code:i===9?99:1}));
assert.deepEqual(both.map(w=>w.type+w.level),['storm2','wind1'],'dangerous first');
assert.deepEqual(JSON.parse(JSON.stringify(api.findWarnings({epoch:[]},NOW))),[]);
assert.deepEqual(run(()=>({temperature_2m:null,precipitation:null,snowfall:null,weather_code:null,wind_gusts_10m:null})),[]);
console.log('PASS ice needs moisture and frost, thunderstorm, cooling, order and missing data');
assert.equal(api.WARNING_KEYS.length,26);
assert.equal(Object.keys(api.WARNING_COPY).length,13);
for(const [lang,row] of Object.entries(api.WARNING_COPY)){
 assert.equal(row.length,26,lang);assert.ok(row.every(s=>s.trim()),lang);
 for(const k of ['windText','rainText','dropText'])assert.ok(row[api.WARNING_KEYS.indexOf(k)].includes('{v}'),lang+k);
}
assert.equal(api.warningDetail({type:'drop',level:1,value:10}),'на 10° холоднее, чем сутки назад');
ctx.state.unit='f';assert.equal(api.warningDetail({type:'drop',level:1,value:10}),'на 18° холоднее, чем сутки назад');
const html=fs.readFileSync(__dirname+'/../index.html','utf8');
assert.match(html,/<details id="weatherWarnings" hidden>/);assert.match(html,/<script src="warnings.js">/);
assert.match(fs.readFileSync(__dirname+'/../sw.js','utf8'),/"warnings\.js":/);
console.log('PASS 13 complete warning translations, temperature difference units, hidden-by-default card and offline asset');
