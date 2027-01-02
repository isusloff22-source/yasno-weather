'use strict';
let geoPermissionState='unknown', geoPermissionHandle=null, settingsHelpOpener=null;
// Move the original controls, retaining their IDs and existing event handlers.
(function buildSettings(){
 const byId=id=>document.getElementById(id);
 const button=document.createElement('button');
 button.id='settingsBtn';button.type='button';button.className='icoBtn';
 button.setAttribute('aria-controls','settingsModal');button.setAttribute('aria-expanded','false');
 button.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path stroke-linejoin="miter" d="M10 2h4v3l1.54.64 2.12-2.13 2.83 2.83-2.13 2.12L19 10h3v4h-3l-.64 1.54 2.13 2.12-2.83 2.83-2.12-2.13L14 19v3h-4v-3l-1.54-.64-2.12 2.13-2.83-2.83 2.13-2.12L5 14H2v-4h3l.64-1.54-2.13-2.12 2.83-2.83 2.12 2.13L10 5Z"/><circle cx="12" cy="12" r="3"/></svg><span data-settings="settings"></span>';
 document.querySelector('.headerControls .icoRow').append(button);
 const modal=document.createElement('dialog');modal.id='settingsModal';modal.setAttribute('aria-labelledby','settingsTitle');
 const line=(d)=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
 const bookIcon=line('<path d="M12 6.5C10.4 5 8.2 4.3 4.5 4.5v13c3.7-.2 5.9.5 7.5 2 1.6-1.5 3.8-2.2 7.5-2v-13c-3.7-.2-5.9.5-7.5 2Z"/><path d="M12 6.5v13"/>');
 const indicatorsIcon=line('<path d="M9 13.5V5.5a3 3 0 0 1 6 0v8a5 5 0 1 1-6 0Z"/><path d="M12 16.8V9.5M15.5 7.5h2M15.5 10.5h1.6M15.5 13.5h2"/>');
 const featuresIcon=line('<path d="M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1"/><circle cx="15" cy="6" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="18" r="2"/>');
 modal.innerHTML=`<div class="settings-head"><h2 id="settingsTitle" data-settings="settings"></h2><button id="settingsClose" type="button">✕</button></div>
 <div class="settings-body">
 <section id="settingsUnits"><h3 data-i18n="units">Units of measurement</h3><div class="settings-field"><span data-settings="temperature"></span><div id="temperatureSlot"></div></div></section>
 <section id="settingsTime"><h3 data-settings="timeFormat"></h3><div class="seg" id="timeFormat" role="group"><button type="button" data-time-format="24" data-settings="time24" aria-pressed="false"></button><button type="button" data-time-format="12" data-settings="time12" aria-pressed="false"></button></div></section>
 <section><h3 data-settings="automation"></h3><label class="settings-field"><span data-settings="interval"></span><select id="refreshInterval" aria-describedby="intervalHint"></select></label><p id="intervalHint" data-settings="intervalHint"></p><button type="button" id="geoPermissionBtn"><span data-settings="permission"></span><b id="geoPermissionStatus" aria-live="polite"></b></button></section>
 <section id="settingsHelpSection"><h3 class="settings-help-title">${bookIcon}<span data-settings="help"></span></h3><div class="settings-help-grid"><button type="button" class="settings-help-card" id="helpIndicatorsBtn">${indicatorsIcon}<span data-settings="helpIndicators"></span></button><button type="button" class="settings-help-card" id="helpFeaturesBtn">${featuresIcon}<span data-settings="helpFeatures"></span></button></div></section>
 <section id="settingsLinks"><h3 data-settings="links"></h3><div id="settingsResources"></div></section></div>`;
 document.body.append(modal);
 const helpGrid=modal.querySelector('.settings-help-grid');
 byId('weatherLegendBtn').classList.add('settings-help-card');
 byId('legalBtn').classList.add('settings-help-card');
 helpGrid.append(byId('helpIndicatorsBtn'),byId('weatherLegendBtn'),byId('helpFeaturesBtn'),byId('legalBtn'));
 modal.querySelectorAll('#timeFormat [data-time-format]').forEach(timeButton=>timeButton.addEventListener('click',()=>{
  if(typeof setTimeFormat==='function')setTimeFormat(timeButton.dataset.timeFormat);
 }));
 byId('temperatureSlot').append(byId('unit'));
 const languageButton=document.createElement('button');languageButton.id='languageBtn';languageButton.type='button';languageButton.className='icoBtn';
 languageButton.setAttribute('aria-controls','languageModal');languageButton.setAttribute('aria-expanded','false');
 languageButton.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18M5 6.5h14M5 17.5h14"/></svg><span data-settings="languageButton"></span>';
 const languageModal=document.createElement('dialog');languageModal.id='languageModal';languageModal.setAttribute('aria-labelledby','languageTitle');
 languageModal.innerHTML='<div class="settings-head"><h2 id="languageTitle" data-settings="languageButton"></h2><button id="languageClose" type="button">✕</button></div><div class="settings-body"><label class="settings-field"><span data-settings="language"></span><span id="languageSlot"></span></label></div>';
 document.body.append(languageModal);byId('languageSlot').append(byId('langSel'));
 languageButton.addEventListener('click',()=>{refreshSettingsUI();languageModal.showModal();languageButton.setAttribute('aria-expanded','true');byId('langSel').focus();});
 byId('languageClose').addEventListener('click',()=>YasnoMotion.closeDialog(languageModal));
 languageModal.addEventListener('close',()=>{languageButton.setAttribute('aria-expanded','false');languageButton.focus();});
 const icon=path=>'<svg class="settings-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+path+'</svg>';
 byId('geoPermissionBtn').insertAdjacentHTML('afterbegin',icon('<path d="M12 3 4 6v6c0 5 8 9 8 9s8-4 8-9V6Z"/><path id="geoPermissionMark" d=""/>'));
 byId('refreshInterval').previousElementSibling.insertAdjacentHTML('beforebegin',icon('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'));
 const units=byId('unitsPanel');units.open=true;byId('settingsUnits').append(units);
 byId('settingsResources').append(byId('appUpdatesBtn'),byId('installBtn'));
 byId('settingsLinks').append(document.querySelector('.feedback-actions'),byId('feedbackEmail'));
 const row=document.querySelector('.headerControls .icoRow');
 row.replaceChildren(languageButton,byId('geo'),button,byId('seniorToggle'),byId('refreshPageBtn'),byId('miniHeaderBtn'));
 // Keep both the visual order and keyboard order directly above the search field.
 document.querySelector('.top').insertBefore(document.querySelector('.headerControls'),document.querySelector('.searchRow'));
 document.querySelector('.langTools').remove();
 byId('settingsClose').addEventListener('click',()=>YasnoMotion.closeDialog(modal));
 button.addEventListener('click',()=>{refreshSettingsUI();modal.append(byId('toast'));modal.showModal();button.setAttribute('aria-expanded','true');readGeoPermission();});
 modal.addEventListener('close',()=>{document.body.append(byId('toast'));button.setAttribute('aria-expanded','false');if(!document.documentElement.classList.contains('mini-mode')&&byId('appUpdate').hidden)button.focus();});
 // Backdrop and Escape dismissal share the same animated close path.
 // Close the native dialog before opening the existing overlaid information windows.
 ['appUpdatesBtn','weatherLegendBtn','legalBtn'].forEach(id=>byId(id).addEventListener('click',event=>{
  event.stopImmediatePropagation();
  YasnoMotion.finish(modal,()=>{
   modal.close();
   if(id==='appUpdatesBtn')openAppUpdates();
   else if(id==='weatherLegendBtn')setWeatherLegend(true);
   else openLegalModal(false);
  });
 },{capture:true}));
 byId('helpIndicatorsBtn').addEventListener('click',()=>showSettingsTopic('ind',byId('helpIndicatorsBtn')));
 byId('helpFeaturesBtn').addEventListener('click',()=>showSettingsTopic('feat',byId('helpFeaturesBtn')));
 byId('refreshInterval').addEventListener('change',e=>{
  autoRefreshMinutes=normalRefreshMinutes(e.target.value);
  try{localStorage.setItem('yasno-refresh-minutes',String(autoRefreshMinutes));}catch(err){}
  scheduleWeatherRefresh();refreshCurrentWeatherIfStale();
 });
 byId('geoPermissionBtn').addEventListener('click',async()=>{
  if(geoPermissionState==='denied'){
   if(typeof toast==='function'&&typeof t==='function')toast(t('geoBlocked'));
   if(typeof window.YasnoGeoRequestRetry==='function')window.YasnoGeoRequestRetry();
   if(window.YASNO_ANDROID===true){
    if(typeof openNativeAppSettings==='function')openNativeAppSettings();
   }else if(typeof t==='function'){
    showSettingsHelpText(settingsText('permission'),t('geoDeniedDesc'),byId('geoPermissionBtn'));
   }
   return;
  }
  YasnoMotion.finish(modal,async()=>{modal.close();await requestGeo(false);await readGeoPermission();});
 });
 const mini=document.createElement('section');mini.id='miniScreen';mini.hidden=true;
 mini.innerHTML='<article class="mini-card"><h1 id="miniCity">—</h1><div id="miniIcon" aria-hidden="true"></div><p id="miniCondition">—</p><div id="miniTemperature">—</div><p><span data-i18n="feels">Feels like</span> <b id="miniFeels">—</b></p><p><span data-i18n="wind">Wind</span> <b id="miniWind">—</b></p><p id="miniUpdated" role="status">—</p><div class="mini-actions"><button id="miniFull" type="button" data-settings="full"></button></div></article>';
 document.body.append(mini);byId('miniFull').addEventListener('click',()=>setMiniMode(false));
 const help=document.createElement('dialog');help.id='settingsHelp';help.setAttribute('aria-labelledby','settingsHelpTitle');help.setAttribute('aria-describedby','settingsHelpText');
 help.innerHTML='<div class="settings-head"><h2 id="settingsHelpTitle"></h2><button id="settingsHelpClose" type="button">✕</button></div><div class="settings-body"><p id="settingsHelpText"></p><div id="settingsHelpList" class="settings-help-list" hidden></div></div>';
 document.body.append(help);
 YasnoMotion.setupDialog(modal);YasnoMotion.setupDialog(languageModal);YasnoMotion.setupDialog(help);
 byId('settingsHelpClose').addEventListener('click',()=>YasnoMotion.closeDialog(help));
 help.addEventListener('close',()=>{if(settingsHelpOpener?.isConnected)settingsHelpOpener.focus();});
 syncMiniMode(true);window.addEventListener('popstate',()=>{syncMiniMode();if(state.data)renderAll(state.data,state.place);});
 // Read the existing permission state at startup so the first-run hint reflects it.
 readGeoPermission();
})();
function installedYasno(){
 // Used to choose location guidance and to hide the Google Play link in the installed app.
 let androidApp=window.YASNO_ANDROID===true;
 try{const ref=new URL(document.referrer);androidApp=androidApp||ref.protocol==='android-app:'&&ref.hostname==='com.github.isusloff22_source.yasno_weather';}catch(e){}
 return androidApp||window.matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
}
try{window.matchMedia('(display-mode: standalone)').addEventListener('change',()=>{const play=document.getElementById('installBtn');if(play)play.hidden=installedYasno();});}catch(e){}
function setSettingsHelpList(items){
 const list=document.getElementById('settingsHelpList');if(!list)return;
 const rows=Array.isArray(items)?items.filter(item=>Array.isArray(item)&&item.length>=2).map(item=>{
  const row=document.createElement('div');row.className='settings-help-item';
  const term=document.createElement('b');term.textContent=item[0];
  const desc=document.createElement('p');desc.textContent=item[1];
  row.append(term,desc);return row;
 }):[];
 list.replaceChildren(...rows);list.hidden=!rows.length;
}
function showSettingsHelp(titleKey,textKey,opener){
 const help=document.getElementById('settingsHelp');settingsHelpOpener=opener;
 document.getElementById('settingsHelpTitle').textContent=settingsText(titleKey);
 document.getElementById('settingsHelpText').textContent=settingsText(textKey);
 setSettingsHelpList(null);
 help.showModal();
}
function showSettingsHelpText(title,text,opener){
 const help=document.getElementById('settingsHelp');settingsHelpOpener=opener;
 document.getElementById('settingsHelpTitle').textContent=title;
 document.getElementById('settingsHelpText').textContent=text;
 setSettingsHelpList(null);
 help.showModal();
}
function nativeAndroidApp(){
 // Android widgets and notification-panel card exist only in the native app, not in the web/PWA build.
 let app=window.YASNO_ANDROID===true;
 if(!app){try{const ref=new URL(document.referrer);app=ref.protocol==='android-app:'&&ref.hostname==='com.github.isusloff22_source.yasno_weather';}catch(e){}}
 return app;
}
function showSettingsTopic(kind,opener){
 const indicators=kind==='ind';
 const help=document.getElementById('settingsHelp');settingsHelpOpener=opener;
 document.getElementById('settingsHelpTitle').textContent=settingsText(indicators?'indTitle':'featTitle');
 document.getElementById('settingsHelpText').textContent=settingsText(indicators?'indIntro':'featIntro');
 const listKey=indicators?'indItems':(nativeAndroidApp()?'featItems':'featItemsWeb');
 setSettingsHelpList(settingsText(listKey));
 help.showModal();
}
window.addEventListener('storage',e=>{
 if(e.key==='yasno-refresh-minutes'){
  autoRefreshMinutes=normalRefreshMinutes(e.newValue);scheduleWeatherRefresh();refreshSettingsUI();
 }
 if(e.key==='yasno-time-format'&&typeof setTimeFormat==='function')setTimeFormat(e.newValue==='12'?'12':'24');
});
function refreshSettingsUI(){
 document.querySelectorAll('[data-settings]').forEach(e=>e.textContent=settingsText(e.dataset.settings));
 const timeGroup=document.getElementById('timeFormat');
 if(timeGroup){
  timeGroup.setAttribute('aria-label',settingsText('timeFormat'));
  timeGroup.querySelectorAll('[data-time-format]').forEach(timeButton=>{
   const active=timeButton.dataset.timeFormat===savedTimeFormat;
   timeButton.classList.toggle('on',active);timeButton.setAttribute('aria-pressed',String(active));
  });
 }
 const playButton=document.getElementById('installBtn');
 if(playButton)playButton.hidden=installedYasno();
 const closeLabel=(APP_UPDATE_LABELS[LANG]||APP_UPDATE_LABELS.en)[3];
 document.getElementById('settingsClose').setAttribute('aria-label',closeLabel);
 document.getElementById('languageClose').setAttribute('aria-label',closeLabel);
 document.getElementById('langSel').title=settingsText('language');
 document.getElementById('settingsHelpClose').setAttribute('aria-label',closeLabel);
 const select=document.getElementById('refreshInterval');
 if(select.dataset.lang!==LANG){
  select.replaceChildren(...[15,30,45,60,120,180,240,300].map((n,i)=>{const o=document.createElement('option');o.value=n;o.textContent=settingsText('intervals')[i];return o;}));
  select.dataset.lang=LANG;
 }
 select.value=String(autoRefreshMinutes);
 document.getElementById('langSel').setAttribute('aria-label',settingsText('language'));
 document.getElementById('geoPermissionStatus').textContent=settingsText(geoPermissionState);
 const marks={granted:'m8.5 12 2.5 2.5 4.5-5',denied:'m9 9 6 6m0-6-6 6'};
 // A clean shield also covers prompt/default and unsupported Permissions API.
 document.getElementById('geoPermissionMark').setAttribute('d',marks[geoPermissionState]||'');
 if(!state.data)document.getElementById('miniCity').textContent=comfortText('ph');
}
async function readGeoPermission(){
 try{
  if(!navigator.permissions?.query)throw new Error('unsupported');
  if(!geoPermissionHandle){geoPermissionHandle=await navigator.permissions.query({name:'geolocation'});geoPermissionHandle.addEventListener('change',()=>{geoPermissionState=geoPermissionHandle.state;refreshSettingsUI();if(typeof updateGeoHint==='function')updateGeoHint();});}
  geoPermissionState=geoPermissionHandle.state;
 }catch(e){geoPermissionState='unknown';}
 refreshSettingsUI();
 if(typeof updateGeoHint==='function')updateGeoHint();
}
function syncMiniMode(initial=false){
 let mini=new URLSearchParams(location.search).get('mode')==='mini';
 try{
  if(mini)localStorage.setItem('yasno-mini-mode','1');
  else if(initial){
   mini=localStorage.getItem('yasno-mini-mode')==='1';
   if(mini){const url=new URL(location.href);url.searchParams.set('mode','mini');history.replaceState(history.state,'',url);}
  }else localStorage.setItem('yasno-mini-mode','0');
 }catch(e){} // URL-based switching still works when storage is unavailable.
 document.documentElement.classList.toggle('mini-mode',mini);
 document.getElementById('miniScreen').hidden=!mini;
 document.getElementById('app').inert=mini;
}
function setMiniMode(on){
 if(document.documentElement.classList.contains('mini-mode')===on)return;
 const url=new URL(location.href);if(on)url.searchParams.set('mode','mini');else url.searchParams.delete('mode');
 const screen=document.getElementById(on?'app':'miniScreen');
 YasnoMotion.finish(screen,()=>{
  try{localStorage.setItem('yasno-mini-mode',on?'1':'0');}catch(e){}
  history.pushState(null,'',url);syncMiniMode();
  const app=document.getElementById('app');
  if(!on){app.classList.add('motion-enter');setTimeout(()=>app.classList.remove('motion-enter'),200);}
  if(state.data)renderAll(state.data,state.place);
  if(!on)requestAnimationFrame(()=>{if(state.data)renderChart(state.data);document.getElementById('settingsBtn').focus();});
  else document.getElementById('miniFull').focus();
 });
}
function renderMini(data,place){
 const put=(id,text)=>document.getElementById(id).textContent=text;
 const animate=(id,value,format)=>{
  const el=document.getElementById(id);if(!el)return;
  if(typeof animNum==='function')animNum(el,value,format);
  else el.textContent=format(value);
 };
 const c=data.current;let wk=WC[c.weather_code]||'over';
 if(c.rain>0&&c.snowfall>0)wk=pickHigher(wk,'ssn');
 put('miniCity',placeTitle(place));
 document.getElementById('miniIcon').innerHTML=WC[c.weather_code]?weatherIcon(wk,c.is_day):'';
 const temperature=document.getElementById('miniTemperature');
 temperature.classList.add('hbig');temperature.classList.toggle('hot',c.temperature_2m>=25);temperature.classList.toggle('cold',freezingShown(c.temperature_2m));
 put('miniCondition',WC[c.weather_code]?t('wx_'+wk):'—');
 animate('miniTemperature',c.temperature_2m,v=>Number.isFinite(v)?dispT(v)+(state.unit==='k'?'K':'°'+state.unit.toUpperCase()):'—');
 animate('miniFeels',c.apparent_temperature,v=>Number.isFinite(v)?dispT(v)+deg():'—');
 animate('miniWind',c.wind_speed_10m,v=>Number.isFinite(v)?windNum(v)+' '+windUnitLabel():'—');
 put('miniUpdated',document.getElementById('updAt').textContent);
}
