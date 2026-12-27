const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync('index.html','utf8');
const elements={},store=new Map(),events={};
const node=id=>elements[id]??=( {textContent:'',classList:{toggle(){}},setAttribute(k,v){this[k]=v;},addEventListener(k,f){events[id+':'+k]=f;}} );
const ctx=vm.createContext({window:{},LANG:'ru',t:k=>k,state:{},
 cityHourKey:()=> '2026-11-28T09:00',
 hourIndex:(h,ms)=>{if(Array.isArray(h?.epoch))return h.epoch.findIndex(t=>t<=ms&&ms<t+3600000);return 9;},
 dailyMean:(h,key,day)=>{const a=(h.time||[]).map((t,i)=>String(t).slice(0,10)===day?h[key]?.[i]:null).filter(Number.isFinite);return a.length?a.reduce((x,y)=>x+y,0)/a.length:null;},
 precipText:mm=>mm+' мм',fmt1:v=>String(Math.round(v*10)/10),
 pressNum:v=>String(Math.round(v*(ctx?.state?.pressureUnit==='mmhg'?.750062:1))),pressUnitLabel:()=>ctx.state.pressureUnit==='mmhg'?'мм рт. ст.':'гПа',
 document:{documentElement:node('html'),getElementById:node,querySelector:node,addEventListener:(k,f)=>events[k]=f},localStorage:{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)}});
const comfort=fs.readFileSync('comfort.js','utf8');new vm.Script(comfort);vm.runInContext(comfort,ctx);
assert.equal(vm.runInContext('Object.keys(COMFORT_COPY).length',ctx),13);
assert.ok(vm.runInContext('Object.values(COMFORT_COPY).every(row=>row.length===COMFORT_KEYS.length&&row.every(Boolean))',ctx));
ctx.refreshComfortUI();assert.equal(node('q').placeholder,'Город или место…');
events.DOMContentLoaded();events['seniorToggle:click']();assert.equal(store.get('yasno-senior'),'1');events['seniorToggle:click']();assert.equal(store.get('yasno-senior'),'0');
ctx.renderComfort({current:{time:'2026-11-28T09:15',temperature_2m:-1,apparent_temperature:-4,precipitation:1},hourly:{time:Array.from({length:24},(_,i)=>'2026-11-28T'+String(i).padStart(2,'0')+':00'),pressure_msl:Array.from({length:24},(_,i)=>1000+i/2),soil_temperature_0cm:Array(24).fill(-2),snow_depth:Array(24).fill(0)}});
assert.match(node('roadAdvice').textContent,/гололедицы/);assert.match(node('pressureAdvice').textContent,/Заметный перепад/);assert.match(node('clothingAdvice').textContent,/куртка/);
ctx.renderComfort({current:{time:'2026-11-28T09:15',temperature_2m:8,apparent_temperature:6,precipitation:2,weather_code:61,wind_speed_10m:5},hourly:{time:Array.from({length:24},(_,i)=>'2026-11-28T'+String(i).padStart(2,'0')+':00'),pressure_msl:Array(24).fill(1010)}});
assert.match(node('clothingAdvice').textContent,/зонт/);
ctx.state.pressureUnit='mmhg';
ctx.renderComfort({current:{time:'2026-11-28T09:15'},hourly:{time:Array.from({length:24},(_,i)=>'2026-11-28T'+String(i).padStart(2,'0')+':00'),pressure_msl:Array.from({length:24},(_,i)=>1000+i/2)}});
assert.match(node('pressureAdvice').textContent,/Δ 9 мм рт\. ст\./);assert.doesNotMatch(node('pressureAdvice').textContent,/гПа/);
ctx.state.pressureUnit='hpa';
ctx.renderComfort({});assert.equal(node('pressureAdvice').textContent,'Недостаточно данных');assert.equal(node('roadAdvice').textContent,'Недостаточно данных');
const start=html.indexOf('async function continueInit()'),end=html.indexOf('\n}',start);
const startup=html.slice(start,end);assert.doesNotMatch(startup,/requestGeo\(|showGeoModal\(|getCurrentPosition\(/);
const automaticRefresh=html.slice(html.indexOf('let _autoRefreshBusy'),html.indexOf('(function pullToRefresh()'));
assert.doesNotMatch(automaticRefresh,/requestGeo\(|getCurrentPosition\(/,'timer and returning to the app must not ask for a new position');
assert.match(automaticRefresh,/await loadWeather\(state\.place/);
assert.doesNotMatch(automaticRefresh,/requestGeo\(|getCurrentPosition\(|nativeLastKnownLocation\(/,'timer and returning to the app must not ask for a new position');
new vm.Script(fs.readFileSync('favorites.js','utf8'));
console.log('PASS 13 complete translations, saved senior toggle, cold/wet/pressure guidance, missing data and no startup geolocation');
