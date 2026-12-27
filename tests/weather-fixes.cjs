const fs=require('node:fs');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const html=fs.readFileSync('index.html','utf8');
function fn(name){
 const start=html.search(new RegExp('(?:async )?function '+name+'\\('));
 assert.ok(start>=0,name);
 return html.slice(start,html.indexOf('\n}',start)+2);
}
async function geo(saved,lat,lon,reverseFails=false){
 let fetched=0,loaded;
 const ctx=vm.createContext({window:{},nativeGeoStatus:()=>'',nativeLastKnownLocation:()=>null,setTimeout,clearTimeout,GEO_SOFT_TIMEOUT:3000,locationIntent:0,geoRequestId:0,state:{},LANG:'ru',
  $:()=>({classList:{add(){},remove(){}}}),readSavedPlace:()=>saved,
  document:{getElementById:()=>({classList:{add(){}}})},localStorage:{removeItem(){}},
  navigator:{geolocation:{getCurrentPosition:success=>success({coords:{latitude:lat,longitude:lon}})}},
  validPlace:()=>true,nominatimFetch:async()=>{fetched++;if(reverseFails)throw Error('offline');return {json:async()=>({address:{state:'Краснодарский край',country:'Россия',country_code:'ru'}})};},
  loadWeather:async place=>{loaded=place;},hidePickBar(){},goBtn:{},t:x=>x
 });
 vm.runInContext(fn('requestGeo'),ctx);
 await ctx.requestGeo(true);
 return {fetched,loaded};
}
async function main(){
 const saved={geo:true,lat:45.05,lon:38.96,admin:'Краснодарский край',country:'Россия'};
 let result=await geo(saved,45.08,38.98);
 assert.equal(result.fetched,1);assert.equal(result.loaded.admin,'Краснодарский край');
 result=await geo({...saved,admin:'',country:''},45.05,38.96);
 assert.equal(result.fetched,1);assert.equal(result.loaded.country,'Россия');
 result=await geo(saved,45.051,38.961);
 assert.equal(result.fetched,0);assert.equal(result.loaded.admin,saved.admin);
 result=await geo(saved,46,39,true);
 assert.equal(result.loaded.lat,46);assert.equal(result.loaded.admin,'');
 console.log('PASS requested geolocation resolves moved/missing addresses, reuses nearby names and tolerates provider failure');
 const store=new Map();let listener,renders=0;
 const title={},button={addEventListener:(event,cb)=>listener=cb};
 const ctx=vm.createContext({state:{d5n:5,data:{}},localStorage:{setItem:(k,v)=>store.set(k,v)},
  $:s=>s==='#d5Toggle'?button:title,t:k=>({d5:'Прогноз на 5 дней',d5more:'Показать 7 дней',d5less:'Показать 5 дней'})[k],renderDays5:()=>renders++});
 const start=html.indexOf("$('#d5Toggle').addEventListener('click',");
 vm.runInContext(html.slice(start,html.indexOf('\n});',start)+4),ctx);
 listener();assert.equal(ctx.state.d5n,7);assert.equal(title.textContent,'Прогноз на 7 дней');assert.equal(store.get('yasno-forecast-days'),'7');
 const init=html.slice(html.indexOf("let savedUnit='c';"),html.indexOf('let locationIntent='));
 const restored=vm.createContext({localStorage:{getItem:k=>store.get(k)}});
 vm.runInContext(init+'\nglobalThis.days=state.d5n;',restored);assert.equal(restored.days,7);
 listener();assert.equal(ctx.state.d5n,5);assert.equal(store.get('yasno-forecast-days'),'5');assert.equal(renders,2);
 console.log('PASS 5/7-day cards switch, matching heading and preference restoration');
 let chart='';
 const dates=Array.from({length:7},(_,i)=>`2026-11-${String(i+7).padStart(2,'0')}`);
 for(const width of [334,700,1000]){
  const chartCtx=vm.createContext({$:()=>({clientWidth:width,set innerHTML(v){chart=v;}}),seniorEnabled:false,
   dateShort:x=>x.slice(5),fmt:x=>String(x),fmt1:x=>String(x),comfortText:k=>k,dispT:v=>v,deg:()=>'°',dayName:(v,i)=>'day'+i,t:()=> 'today',precipText:x=>String(x)+' мм',requestAnimationFrame:()=>{}});
  vm.runInContext(fn('renderChart'),chartCtx);
  chartCtx.renderChart({current:{time:dates[0]+'T12:00'},daily:{time:dates,temperature_2m_max:Array(7).fill(12),temperature_2m_min:Array(7).fill(3),apparent_temperature_max:Array(7).fill(9),precipitation_sum:Array(7).fill(1)},hourly:{time:dates.map(d=>d+'T12:00'),temperature_2m:Array(7).fill(10),apparent_temperature:Array(7).fill(8)}});
  assert.ok(chart.includes('viewBox="0 0 '+Math.max(width,7*96+24)+' 324"'));assert.ok(!chart.includes('NaN'));
  assert.equal((chart.match(/class="value" style="fill:#ffd166">12°/g)||[]).length,7,'daily maxima, not noon values');
  assert.equal((chart.match(/class="value" style="fill:#8fd8ff">9°/g)||[]).length,7,'feels-like maxima, not noon values');
  assert.ok(!chart.includes('>10°')&&!chart.includes('>8°'));
  chartCtx.seniorEnabled=true;
  chartCtx.renderChart({daily:{time:dates,temperature_2m_max:Array(7).fill(12),apparent_temperature_max:Array(7).fill(9),precipitation_sum:Array(7).fill(0)},hourly:{}});
  assert.ok(chart.includes('font-size:22px'));assert.ok(!chart.includes('NaN'));
 }
 console.log('PASS weekly chart uses readable mobile/tablet coordinates and valid geometry');
}
main().catch(e=>{console.error(e);process.exitCode=1;});
