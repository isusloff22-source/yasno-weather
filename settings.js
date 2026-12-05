'use strict';
// Move the original controls, retaining their IDs and existing event handlers.
(function buildSettings(){
 const byId=id=>document.getElementById(id);
 const button=document.createElement('button');
 button.id='settingsBtn';button.type='button';button.className='icoBtn';
 button.setAttribute('aria-controls','settingsModal');button.setAttribute('aria-expanded','false');
 button.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="m9 3-1 3-3 1-2 3 2 2-1 3 2 3 3-1 3 2 3-2 3 1 2-3-1-3 2-2-2-3-3-1-1-3Z"/><circle cx="12" cy="12" r="3"/></svg><span data-settings="settings"></span>';
 document.querySelector('.headerControls .icoRow').append(button);
 const modal=document.createElement('dialog');modal.id='settingsModal';modal.setAttribute('aria-labelledby','settingsTitle');
 modal.innerHTML=`<div class="settings-head"><h2 id="settingsTitle" data-settings="settings"></h2><button id="settingsClose" type="button">✕</button></div>
 <div class="settings-body">
 <section id="settingsUnits"><h3 data-i18n="units">Units of measurement</h3><div class="settings-field"><span data-settings="temperature"></span><div id="temperatureSlot"></div></div></section>
 <section><h3 data-settings="interface"></h3><label class="settings-field"><span data-settings="language"></span><span id="languageSlot"></span></label></section>
 <section><h3 data-settings="automation"></h3><label class="settings-field"><span data-settings="interval"></span><select id="refreshInterval" aria-describedby="intervalHint"></select></label><p id="intervalHint" data-settings="intervalHint"></p><button type="button" id="geoPermissionBtn"><span data-settings="permission"></span><b id="geoPermissionStatus" aria-live="polite"></b></button><button type="button" id="miniBtn" data-settings="mini"></button><p data-settings="miniHint"></p></section>
 <section id="settingsLinks"><h3 data-settings="links"></h3><div id="settingsResources"></div></section></div>`;
 document.body.append(modal);
 byId('temperatureSlot').append(byId('unit'));
 byId('languageSlot').append(byId('langSel'));
 const units=byId('unitsPanel');units.open=true;byId('settingsUnits').append(units);
 byId('settingsResources').append(byId('weatherLegendBtn'),byId('legalBtn'),byId('installBtn'));
 byId('settingsLinks').append(document.querySelector('.feedback-actions'),byId('feedbackEmail'));
 const row=document.querySelector('.headerControls .icoRow');
 row.replaceChildren(byId('appUpdatesBtn'),byId('geo'),button,byId('seniorToggle'),byId('refreshPageBtn'),byId('changeCityBtn'));
 // Keep both the visual order and keyboard order directly above the search field.
 document.querySelector('.top').insertBefore(document.querySelector('.headerControls'),document.querySelector('.searchRow'));
 document.querySelector('.langTools').remove();
 byId('settingsClose').addEventListener('click',()=>modal.close());
 button.addEventListener('click',()=>{refreshSettingsUI();modal.append(byId('toast'));modal.showModal();button.setAttribute('aria-expanded','true');readGeoPermission();});
 modal.addEventListener('close',()=>{document.body.append(byId('toast'));button.setAttribute('aria-expanded','false');if(!document.documentElement.classList.contains('mini-mode'))button.focus();});
 modal.addEventListener('click',e=>{if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close();}});
 // Close the native dialog before opening the existing overlaid information windows.
 ['weatherLegendBtn','legalBtn'].forEach(id=>byId(id).addEventListener('click',()=>modal.close()));
 byId('miniBtn').addEventListener('click',()=>{modal.close();setMiniMode(true);});
 byId('refreshInterval').addEventListener('change',e=>{
  autoRefreshMinutes=normalRefreshMinutes(e.target.value);
  try{localStorage.setItem('yasno-refresh-minutes',String(autoRefreshMinutes));}catch(err){}
  scheduleWeatherRefresh();refreshCurrentWeatherIfStale();
 });
 byId('geoPermissionBtn').addEventListener('click',async()=>{
  if(geoPermissionState==='denied'||geoPermissionState==='granted'){showSettingsHelp('permission',installedYasno()?'geoApp':'geoBrowser',false,byId('geoPermissionBtn'));return;}
  modal.close();await requestGeo(false);await readGeoPermission();
 });
 const mini=document.createElement('section');mini.id='miniScreen';mini.hidden=true;
 mini.innerHTML='<article class="mini-card"><h1 id="miniCity">—</h1><div id="miniIcon" aria-hidden="true"></div><p id="miniCondition">—</p><div id="miniTemperature">—</div><p><span data-i18n="feels">Feels like</span> <b id="miniFeels">—</b></p><p><span data-i18n="wind">Wind</span> <b id="miniWind">—</b></p><p id="miniUpdated" role="status">—</p><button id="miniFull" type="button" data-settings="full"></button><button id="miniShortcut" type="button" data-settings="shortcut"></button></article>';
 document.body.append(mini);byId('miniFull').addEventListener('click',()=>setMiniMode(false));
 byId('miniShortcut').addEventListener('click',requestMiniShortcut);
 const help=document.createElement('dialog');help.id='settingsHelp';help.setAttribute('aria-labelledby','settingsHelpTitle');help.setAttribute('aria-describedby','settingsHelpText');
 help.innerHTML='<div class="settings-head"><h2 id="settingsHelpTitle"></h2><button id="settingsHelpClose" type="button">✕</button></div><div class="settings-body"><p id="settingsHelpText"></p><button id="copyMiniLink" type="button" data-settings="copyMini"></button><p id="miniCopyStatus" role="status"></p></div>';
 document.body.append(help);
 byId('settingsHelpClose').addEventListener('click',()=>help.close());
 byId('copyMiniLink').addEventListener('click',copyMiniLink);
 help.addEventListener('close',()=>{if(settingsHelpOpener?.isConnected)settingsHelpOpener.focus();});
 syncMiniMode();window.addEventListener('popstate',syncMiniMode);
})();
let geoPermissionState='unknown', geoPermissionHandle=null, settingsHelpOpener=null;
function installedYasno(){return isPlayApp()||window.matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;}
function showSettingsHelp(titleKey,textKey,copy,opener){
 const help=document.getElementById('settingsHelp');settingsHelpOpener=opener;
 document.getElementById('settingsHelpTitle').textContent=settingsText(titleKey);
 document.getElementById('settingsHelpText').textContent=settingsText(textKey);
 document.getElementById('copyMiniLink').hidden=!copy;
 document.getElementById('miniCopyStatus').textContent='';
 help.showModal();
}
async function requestMiniShortcut(){
 // The manifest start_url installs the full PWA, not a distinct mini widget.
 // Always leave the exact mini-page link available after the native prompt.
 if(deferredPrompt&&!installedYasno()){
  const prompt=deferredPrompt;deferredPrompt=null;
  try{await prompt.prompt();await prompt.userChoice;}catch(e){}
 }
 showSettingsHelp('shortcut','shortcutHint',true,document.getElementById('miniShortcut'));
}
async function copyMiniLink(){
 const url=new URL(location.href);url.searchParams.set('mode','mini');url.searchParams.delete('action');url.hash='';
 const labels=SHARE_LABELS[LANG]||SHARE_LABELS.en;
 let ok=false;
 try{await navigator.clipboard.writeText(url.href);ok=true;}catch(e){
  // A native modal makes nodes outside it inert; keep the fallback inside.
  const area=document.createElement('textarea');area.value=url.href;area.readOnly=true;
  area.style.cssText='position:fixed;top:0;left:0;opacity:0';
  const help=document.getElementById('settingsHelp');help.append(area);
  try{area.select();ok=document.execCommand('copy');}catch(err){}finally{area.remove();}
 }
 document.getElementById('miniCopyStatus').textContent=ok?labels[2]:labels[3];
}
window.addEventListener('storage',e=>{
 if(e.key==='yasno-refresh-minutes'){
  autoRefreshMinutes=normalRefreshMinutes(e.newValue);scheduleWeatherRefresh();refreshSettingsUI();
 }
});
function refreshSettingsUI(){
 document.querySelectorAll('[data-settings]').forEach(e=>e.textContent=settingsText(e.dataset.settings));
 const closeLabel=(APP_UPDATE_LABELS[LANG]||APP_UPDATE_LABELS.en)[3];
 document.getElementById('settingsClose').setAttribute('aria-label',closeLabel);
 document.getElementById('settingsHelpClose').setAttribute('aria-label',closeLabel);
 const select=document.getElementById('refreshInterval');
 select.replaceChildren(...[15,30,45,60,120,180,240,300].map((n,i)=>{const o=document.createElement('option');o.value=n;o.textContent=settingsText('intervals')[i];return o;}));
 select.value=String(autoRefreshMinutes);
 document.getElementById('langSel').setAttribute('aria-label',settingsText('language'));
 document.getElementById('geoPermissionStatus').textContent=settingsText(geoPermissionState);
 if(!state.data)document.getElementById('miniCity').textContent=comfortText('ph');
}
async function readGeoPermission(){
 try{
  if(!navigator.permissions?.query)throw new Error('unsupported');
  if(!geoPermissionHandle){geoPermissionHandle=await navigator.permissions.query({name:'geolocation'});geoPermissionHandle.addEventListener('change',()=>{geoPermissionState=geoPermissionHandle.state;refreshSettingsUI();});}
  geoPermissionState=geoPermissionHandle.state;
 }catch(e){geoPermissionState='unknown';}
 refreshSettingsUI();
}
function syncMiniMode(){
 const mini=new URLSearchParams(location.search).get('mode')==='mini';
 document.documentElement.classList.toggle('mini-mode',mini);
 document.getElementById('miniScreen').hidden=!mini;
 document.getElementById('app').inert=mini;
}
function setMiniMode(on){
 const url=new URL(location.href);if(on)url.searchParams.set('mode','mini');else url.searchParams.delete('mode');
 history.pushState(null,'',url);syncMiniMode();
 if(state.data)renderAll(state.data,state.place);
 if(!on)requestAnimationFrame(()=>{if(state.data)renderChart(state.data);document.getElementById('settingsBtn').focus();});
 else document.getElementById('miniFull').focus();
}
function renderMini(data,place){
 const put=(id,text)=>document.getElementById(id).textContent=text;
 const c=data.current;let wk=WC[c.weather_code]||'over';
 if(c.rain>0&&c.snowfall>0)wk=pickHigher(wk,'ssn');
 put('miniCity',place.geo?(place.geoCity||t('yourPlace')):(LANG==='en'?(place.nameEn||place.name):(place.name||place.nameEn)));
 document.getElementById('miniIcon').innerHTML=ICON[!c.is_day&&KIND[wk].icon==='sun'?'moon':KIND[wk].icon]||ICON.cloud;
 put('miniCondition',t('wx_'+wk));
 put('miniTemperature',dispT(c.temperature_2m)+(state.unit==='k'?'K':'°'+state.unit.toUpperCase()));
 put('miniFeels',Number.isFinite(c.apparent_temperature)?dispT(c.apparent_temperature)+deg():'—');
 put('miniWind',Number.isFinite(c.wind_speed_10m)?windNum(c.wind_speed_10m)+' '+windUnitLabel():'—');
 put('miniUpdated',document.getElementById('updAt').textContent);
}
