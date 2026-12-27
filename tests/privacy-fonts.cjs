const fs=require('node:fs');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const html=fs.readFileSync('index.html','utf8').replace(/\r\n/g,'\n');
const privacy=fs.readFileSync('privacy.html','utf8');
function fn(name){
 const start=html.search(new RegExp('(?:async )?function '+name+'\\('));
 assert.ok(start>=0,name);
 return html.slice(start,html.indexOf('\n}',start)+2);
}
async function geo({cached=null,error=3,saved=null,missing=false}={}){
 let loaded=null,requests=0,toasts=0,modals=0;
 const ctx=vm.createContext({
  window:{},nativeGeoStatus:()=>'',nativeGeoGranted:()=>false,
  nativeLastKnownLocation:()=>cached,GEO_SOFT_TIMEOUT:20,
  setTimeout,clearTimeout,locationIntent:0,geoRequestId:0,state:{},
  $:()=>({classList:{add(){},remove(){}}}),readSavedPlace:()=>saved,
  cancelCitySearch(){},hidePickBar(){},goBtn:{},LANG:'en',
  document:{getElementById:()=>({classList:{add(){}}})},
  localStorage:{removeItem(){},setItem(){}},
  navigator:missing?{}:{geolocation:{getCurrentPosition:(ok,fail)=>fail({code:error})}},
  validPlace:p=>Number.isFinite(p.lat)&&Number.isFinite(p.lon),
  nominatimFetch:async()=>{requests++;return {json:async()=>({address:{city:'Cached city'}})};},
  fetch:()=>{throw Error('Unexpected location network request');},
  loadWeather:async p=>{loaded=p;},toast(){toasts++;},showGeoModal(){modals++;},
  comfortText:x=>x,t:x=>x,q:{focus(){}}
 });
 vm.runInContext(fn('requestGeo'),ctx);
 await ctx.requestGeo(false);
 return {loaded,requests,toasts,modals};
}
async function main(){
 for(const content of [html,privacy]){
  assert.doesNotMatch(content,/(?:https?:)?\/\/fonts\.(?:googleapis|gstatic)\.com/);
  assert.match(content,/<link rel="stylesheet" href="\.\/fonts\.css">/);
  assert.doesNotMatch(content,/ipwho\.is|ipapi\.co|networkCityPlace|fetchGeoJson/);
 }
 const css=fs.readFileSync('fonts.css','utf8');
 assert.doesNotMatch(css,/https?:|@import/);
 const fonts=[...css.matchAll(/url\('(.+?\.woff2)'\)/g)];
 assert.equal(fonts.length,3);
 for(const [,path] of fonts){
  assert.equal(fs.readFileSync(path).subarray(0,4).toString(),'wOF2');
  assert.match(fs.readFileSync(path.replace('-variable.woff2','-OFL.txt'),'utf8'),/SIL OPEN FONT LICENSE Version 1\.1/);
 }
 assert.equal((css.match(/font-display: swap/g)||[]).length,3);
 console.log('PASS local WOFF2 fonts, OFL licenses, swap and no remote font/IP endpoints');
 const policyCtx=vm.createContext({});
 const start=html.indexOf('const PRIVACY_EN =');
 const end=html.indexOf('const FORECAST_STORAGE_TEXT=',start);
 vm.runInContext(html.slice(start,end)+'\nglobalThis.policies={en:PRIVACY_EN,ru:PRIVACY_RU,...PRIVACY_I18N};',policyCtx);
 assert.equal(Object.keys(policyCtx.policies).length,13);
 for(const [lang,policy] of Object.entries(policyCtx.policies)){
  assert.ok(policy.p3l4.includes('IP'),lang+' explicit IP disclosure');
  assert.ok(policy.p5c.includes('Google'),lang+' Google backup disclosure');
  assert.ok(policy.p5c.length>200,lang+' complete backup explanation');
  assert.ok(policy.p4l4.includes('Google Fonts'),lang+' local font explanation');
  assert.ok(!policy.p4a.includes('Google Fonts'),lang+' obsolete font provider removed');
 }
 assert.match(html,/list:\['p3l1','p3l2','p3l3','p3l4'\]/);
 assert.match(html,/after:\['p5b','p5c'\]/);
 assert.match(privacy,/clearing app data does not delete an existing cloud backup/);
 console.log('PASS all 13 policies disclose no IP location, local fonts and Google backups of saved places');
 const now=Date.now();
 let r=await geo({cached:{la:55.75,lo:37.61,time:now-3600000}});
 assert.equal(r.loaded.lat,55.75);assert.equal(r.loaded.lon,37.61);
 assert.equal(r.requests,1,'only reverse geocoding for cached coordinates');
 r=await geo({cached:{la:0,lo:0,time:0},missing:true});
 assert.equal(r.loaded.lat,0);assert.equal(r.loaded.lon,0);
 r=await geo({cached:{la:55,lo:37,time:now-25*3600000}});
 assert.equal(r.loaded,null);assert.equal(r.requests,0);assert.equal(r.toasts,1);
 r=await geo();
 assert.equal(r.loaded,null);assert.equal(r.requests,0);assert.equal(r.toasts,1);
 r=await geo({error:1});
 assert.equal(r.modals,1);assert.equal(r.requests,0);
 const saved={lat:10,lon:20,name:'Saved'};
 r=await geo({saved,missing:true});
 assert.equal(r.loaded,saved);assert.equal(r.requests,0);
 console.log('PASS GPS failures reuse lo (including zero), reject stale fixes, preserve denial/manual/saved-place paths without IP lookup');
}
main().catch(e=>{console.error(e);process.exitCode=1;});
