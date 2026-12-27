const fs=require('node:fs');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const html=fs.readFileSync('index.html','utf8');
const code=html.split('// APP_UPDATE_START')[1].split('// APP_UPDATE_END')[0];
function target(extra={}){const events={};return Object.assign({events,addEventListener(n,f){events[n]=f;}},extra);}
async function setup({waiting=true,online=true,seen='older',controller=true,fail=false,android=false,manual=false,deferRegister=false,releaseVersion=JSON.parse(fs.readFileSync('release.json','utf8')).version}={}){
 const elements={};
 for(const id of ['appUpdatesBtn','appUpdatesLabel','appUpdate','appUpdateShade','appUpdateTitle','appUpdateText','appUpdateDetails','appUpdateApply','appUpdateLater','appUpdateCheck'])elements[id]=target({hidden:true,dataset:{},setAttribute(){},focus(){},showModal(){this.open=true;},close(){this.open=false;this.hidden=true;},getBoundingClientRect(){return {left:0,right:0,top:0,bottom:0};}});
 let reloads=0,messages=0,timer;
 const worker=target({postMessage(m){assert.equal(m.type,'SKIP_WAITING');messages++;}});
 const reg=target({waiting:waiting?worker:null,update:async()=>{if(fail)throw Error('network');}});
 let releaseRegister=null,registerCalls=0;
 const sw=target({controller:controller?{}:null,register:async()=>{registerCalls++;return deferRegister?new Promise(resolve=>{releaseRegister=()=>resolve(reg);}):reg;}});
 const win=target({YASNO_ANDROID:android,location:{reload(){reloads++;}}});
 const doc=target({visibilityState:'visible',documentElement:{classList:{contains:()=>false}},getElementById:id=>elements[id]});
 const store=new Map(seen?[['yasno-release-seen',seen]]:[]);
 const ctx=vm.createContext({navigator:{serviceWorker:sw,onLine:online},window:win,document:doc,LANG:'ru',console,Date,AbortController,YasnoMotion:{show:(el,fn)=>{fn();return true;},finish:(el,fn)=>{fn();return true;}},
 localStorage:{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)},fetch:async()=>{if(!online)return {ok:false};return {ok:true,json:async()=>({version:releaseVersion})};},
 setTimeout:f=>{timer=f;return 1;},clearTimeout(){},setInterval(){}});
 vm.runInContext(fs.readFileSync('comfort.js','utf8').split('let seniorEnabled=')[0],ctx);
 vm.runInContext(code,ctx);if(!manual)await win.events.load();
 return {ctx,elements,reg,sw,win,doc,store,get reloads(){return reloads;},get messages(){return messages;},get registerCalls(){return registerCalls;},releaseRegister(){if(!releaseRegister)throw Error('registration was not requested');releaseRegister();},timeout(){timer();}};
}
async function run(){
 const android=await setup({android:true});assert.equal(android.elements.appUpdate.open,undefined,'Android updates must not auto-open About');assert.equal(android.store.get('yasno-release-seen'),'older','Android must not consume web release notes');
 const a=await setup();
 assert.equal(a.elements.appUpdateTitle.textContent,'Обновления');
 const pending=await setup({releaseVersion:'2026.11.09.1'});
 assert.match(pending.elements.appUpdateDetails.textContent,/Текущая версия: /);
 assert.match(pending.elements.appUpdateDetails.textContent,/Доступная версия: 2026\.11\.09\.1/);
 assert.ok(!pending.elements.appUpdateDetails.textContent.includes('Что нового — 2026.11.09.1'));
 const applied=await setup({waiting:false});
 assert.equal(applied.elements.appUpdateTitle.textContent,'YASNO обновлён');
 assert.equal(applied.elements.appUpdateApply.hidden,true);
 assert.equal(a.messages,0);assert.equal(a.reloads,0);
 a.elements.appUpdateLater.events.click();assert.equal(a.elements.appUpdate.hidden,true);
 a.elements.appUpdatesBtn.events.click();assert.equal(a.elements.appUpdate.hidden,false);
 assert.match(a.elements.appUpdatesLabel.textContent,/•/);assert.equal(a.elements.appUpdateApply.hidden,false);
 a.elements.appUpdateApply.events.click();a.elements.appUpdateApply.events.click();assert.equal(a.messages,1);
 a.sw.events.controllerchange();a.sw.events.controllerchange();assert.equal(a.reloads,1);
 console.log('PASS persistent button, close/reopen, ready indicator, explicit apply and single reload');
 const b=await setup();b.elements.appUpdateApply.events.click();b.timeout();assert.equal(b.elements.appUpdateApply.disabled,false);assert.match(b.elements.appUpdateText.textContent,/Не удалось применить/);
 console.log('PASS activation timeout allows retry');
 const c=await setup({waiting:false,online:false});assert.match(c.elements.appUpdateText.textContent,/Не удалось проверить/);assert.ok(!c.elements.appUpdateText.textContent.includes('последняя'));assert.equal(c.reloads,0);
 const failed=await setup({waiting:false,fail:true});assert.match(failed.elements.appUpdateText.textContent,/Не удалось проверить/);
 const fresh=await setup({waiting:false,seen:null,controller:false});assert.equal(fresh.elements.appUpdate.hidden,true);assert.match(fresh.elements.appUpdateText.textContent,/последняя/);
 const repeat=await setup({waiting:false,seen:JSON.parse(fs.readFileSync('release.json','utf8')).version});assert.equal(repeat.elements.appUpdate.hidden,true);
 repeat.sw.events.controllerchange();assert.equal(repeat.reloads,0);assert.equal(repeat.elements.appUpdateApply.hidden,false);
 console.log('PASS offline/failed checks, first install, one-time notes and other-tab activation without forced reload');
 // A manual check must wait for the registration promise when registration is still pending.
 assert.match(code,/appUpdateRegistration\|\|await appUpdateRegistrationPromise/);
 assert.match(code,/appUpdateRegistrationPromise=navigator\.serviceWorker\.register/);
 console.log('PASS immediate update check waits for Service Worker registration');
 // An early click before window load (or while registration is still pending) must not end as a false network error.
 const early=await setup({manual:true,deferRegister:true,waiting:false,releaseVersion:JSON.parse(fs.readFileSync('release.json','utf8')).version});
 early.elements.appUpdateCheck.events.click();
 await new Promise(resolve=>setTimeout(resolve,20));
 assert.equal(early.elements.appUpdateCheck.disabled,true,'check stays in progress while registration is pending');
 assert.doesNotMatch(early.elements.appUpdateText.textContent,/Не удалось проверить/);
 assert.equal(early.registerCalls,1);
 early.releaseRegister();
 await new Promise(resolve=>setTimeout(resolve,20));
 assert.match(early.elements.appUpdateText.textContent,/^Установлена последняя версия/);
 assert.equal(early.elements.appUpdateCheck.disabled,false);
 await early.win.events.load();
 await new Promise(resolve=>setTimeout(resolve,20));
 assert.equal(early.registerCalls,1,'load reuses the registration instead of starting it twice');
 console.log('PASS early check click before load waits for registration and reports the real result');
 const events={};let skips=0;
 // Serve the real shell files so install verifies every release digest.
 const worker=vm.createContext({URL,Request,TextEncoder,crypto:globalThis.crypto,btoa,
  self:{registration:{scope:'https://example.test/yasno/'},addEventListener:(n,f)=>events[n]=f,skipWaiting:async()=>{skips++;}},
  fetch:async url=>{const file=decodeURIComponent(new URL(String(url)).pathname.replace(/^\/yasno\//,'')),data=fs.readFileSync(file);return {ok:true,clone(){return this;},arrayBuffer:async()=>data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength),text:async()=>data.toString('utf8')};},
  caches:{open:async()=>({put:async()=>{}})}});
 vm.runInContext(fs.readFileSync('sw.js','utf8'),worker);let promise;
 events.install({waitUntil:p=>promise=p});await promise;assert.equal(skips,0);
 events.message({data:{type:'SKIP_WAITING'},waitUntil:p=>promise=p});await promise;assert.equal(skips,1);
 assert.equal(JSON.parse(fs.readFileSync('release.json','utf8')).version,html.match(/const APP_VERSION='([^']+)'/)[1]);
 console.log('PASS worker uses natural activation or explicit apply; published release matches app');
}
run().catch(e=>{console.error(e);process.exitCode=1;});
