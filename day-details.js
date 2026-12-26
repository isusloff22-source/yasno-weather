'use strict';
let selectedForecastDay=null;
let forecastDayOpener=null;
const dayDetailsDialog=document.createElement('dialog');
dayDetailsDialog.id='dayDetailsModal';
dayDetailsDialog.setAttribute('aria-labelledby','dayDetailsTitle');
dayDetailsDialog.innerHTML='<header class="day-details-head"><button type="button" id="dayDetailsBack" autofocus></button><h2 id="dayDetailsTitle"></h2><p id="dayDetailsPlace"></p></header><div class="day-details-body"><h3 id="daySummaryTitle"></h3><dl id="daySummary"></dl><p id="dayTemperatureNote"></p><h3 id="dayHoursTitle"></h3><div class="strip" id="dayHours" tabindex="0"></div><p id="dayDetailsSource"></p></div>';
document.body.append(dayDetailsDialog);
document.getElementById('dayDetailsBack').addEventListener('click',()=>YasnoMotion.closeDialog(dayDetailsDialog));
YasnoMotion.setupDialog(dayDetailsDialog);
dayDetailsDialog.addEventListener('close',()=>{
 const day=selectedForecastDay;selectedForecastDay=null;
 document.documentElement.classList.remove('day-details-open');
 const opener=forecastDayOpener?.isConnected?forecastDayOpener:document.querySelector(`[data-forecast-day="${day}"]`);
 (opener||document.querySelector('#days5 [data-forecast-day]'))?.focus({preventScroll:true});forecastDayOpener=null;
});
document.getElementById('days5').addEventListener('click',e=>{
 const card=e.target.closest('[data-forecast-day]');if(!card||!state.data)return;
 selectedForecastDay=card.dataset.forecastDay;forecastDayOpener=card;
 renderSelectedForecastDay();
 if(selectedForecastDay){dayDetailsDialog.showModal();document.documentElement.classList.add('day-details-open');document.getElementById('dayHours').scrollLeft=0;}
});
function renderSelectedForecastDay(){
 if(!selectedForecastDay||!state.data)return;
 const data=state.data,d=data.daily,h=data.hourly;
 const di=d.time.indexOf(selectedForecastDay);
 if(di<0){if(dayDetailsDialog.open)YasnoMotion.closeDialog(dayDetailsDialog);else selectedForecastDay=null;return;}
 const text=dayDetailsText;
 const put=(id,value)=>document.getElementById(id).textContent=value;
 const date=new Intl.DateTimeFormat(LANG,{weekday:'long',day:'numeric',month:'long',timeZone:'UTC'}).format(new Date(selectedForecastDay+'T12:00:00Z'));
 put('dayDetailsTitle',text('title').replace('{date}',date));
 put('dayDetailsPlace',placeTitle(state.place));put('dayDetailsBack',text('back'));
 put('daySummaryTitle',text('summary'));put('dayHoursTitle',text('hours'));
 const indices=[];h.time.forEach((time,i)=>{if(time.slice(0,10)===selectedForecastDay)indices.push(i);});
 const mean=values=>{const valid=values.filter(Number.isFinite);return valid.length?valid.reduce((a,b)=>a+b,0)/valid.length:null;};
 // Do not label an incomplete or missing hourly series as a daily average.
 const completeMean=values=>values.length&&values.every(Number.isFinite)?mean(values):null;
 const full=completeHours(h,selectedForecastDay,data.timezone);
 const average=key=>dailyMean(h,key,selectedForecastDay,data.timezone);
 const summary=document.getElementById('daySummary');summary.replaceChildren();
 const metric=(label,value,note)=>{
  if(value==null)return;
  const item=document.createElement('div'),dt=document.createElement('dt'),dd=document.createElement('dd');
  dt.textContent=label;dd.textContent=value;item.append(dt,dd);
  if(note){const small=document.createElement('small');small.textContent=note;item.append(small);}
  summary.append(item);
 };
 // Use the provider's is_day rather than fixed clock hours, including polar days/nights.
 let hasTemperature=false;
 for(const [flag,key] of [[1,'day'],[0,'night']]){
  const v=full.length&&full.every(i=>[0,1].includes(h.is_day[i]))?completeMean(indices.filter(i=>h.is_day?.[i]===flag).map(i=>h.temperature_2m?.[i])):null;
  if(v!=null){metric(text(key),dispT(v)+deg());hasTemperature=true;}
 }
 put('dayTemperatureNote',hasTemperature?text('dayNightHint'):'');
 const total=d.precipitation_sum?.[di];
 if(Number.isFinite(total))metric(t('precS'),precipText(total));
 const wind=d.wind_speed_10m_max?.[di];
 if(Number.isFinite(wind))metric(t('wind'),windNum(wind)+' '+windUnitLabel(),text('maximum'));
 const humidity=average('relative_humidity_2m');
 if(humidity!=null)metric(t('hum'),fmt(humidity)+'%',text('mean'));
 const pressure=average('pressure_msl');
 if(pressure!=null){
  metric(t('press'),pressNum(pressure)+' '+pressUnitLabel(),text('mean'));
  summary.lastElementChild.classList.add('day-summary-pressure');
 }
 const aq=data.yasnoAqiHourly,key=state.aqiScale==='eu'?'european_aqi':'us_aqi';
 const airMean=field=>dailyMean(aq,field,selectedForecastDay,data.timezone);
 const aqi=airMean(key);
 const components=Object.fromEntries(airComponents.map(([field])=>[field,airMean(field)]));
 const hasComponents=Object.values(components).some(Number.isFinite);
 if(aqi!=null||hasComponents){
  metric(text('aqi'),(aqi==null?'—':fmt(aqi))+' '+aqiScaleLabel(),text('mean'));
  if(hasComponents){
   const item=summary.lastElementChild,grid=document.createElement('div');
   item.classList.add('day-air');
   grid.className='air-grid';
   renderAirComponents(grid,components);
   item.querySelector('dd').append(grid);
  }
 }
 const pollen=pollenDayItem(Object.fromEntries(POLLEN_FIELDS.map(field=>[field,airMean(field)])),text('mean'));
 if(pollen)summary.append(pollen);
 document.getElementById('daySummaryTitle').hidden=!summary.children.length;
 summary.hidden=!summary.children.length;
 document.getElementById('dayTemperatureNote').hidden=!hasTemperature;
 const strip=document.getElementById('dayHours');strip.setAttribute('aria-label',text('hours'));strip.replaceChildren();
 const timeline=[];
 for(const i of indices)timeline.push({ms:h.epoch[i],i});
 for(const event of sunEventsForDay(data,di))timeline.push(event);
 timeline.sort((a,b)=>a.ms-b.ms);
 for(const entry of timeline){
  if(entry.type){strip.insertAdjacentHTML('beforeend',renderSunEvent(entry,timeline.indexOf(entry)));continue;}
  const i=entry.i;
  const item=document.createElement('article');item.className='hitem day-hour';
  const time=document.createElement('time');time.dateTime=new Date(entry.ms).toISOString();time.textContent=cityTimeStr(h.time[i]);time.className='ht';
  item.append(time);
  if(Number.isFinite(h.weather_code?.[i])){
   const kind=kindForHour(h,i);
   const icon=document.createElement('span');icon.className='day-hour-icon';icon.setAttribute('aria-hidden','true');icon.innerHTML=weatherIcon(kind,h.is_day?.[i]);
   const condition=document.createElement('p');condition.className='day-hour-condition';condition.textContent=t('wx_'+kind);
   item.append(icon,condition);
  }
  const values=document.createElement('dl');
  const row=(label,v)=>{if(v==null)return;const wrap=document.createElement('div'),dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=label;dd.textContent=v;wrap.append(dt,dd);values.append(wrap);};
  const temperature=h.temperature_2m?.[i],feels=h.apparent_temperature?.[i],precip=h.precipitation?.[i],speed=h.wind_speed_10m?.[i];
  row(settingsText('temperature'),Number.isFinite(temperature)?dispT(temperature)+deg():null);
  row(t('feels'),Number.isFinite(feels)?dispT(feels)+deg():null);
  row(t('precS'),Number.isFinite(precip)?precipText(precip):null);
  row(t('wind'),Number.isFinite(speed)?windNum(speed)+' '+windUnitLabel():null);
  item.append(values);strip.append(item);
 }
 if(!indices.length){const p=document.createElement('p');p.textContent=text('empty');strip.append(p);}
 put('dayDetailsSource',(state.cached?cachedForecastLabel()+' · ':'')+'Open-Meteo'+(aqi!=null||hasComponents||pollen?' · CAMS':'')+' · '+document.getElementById('updAt').textContent);
}
