'use strict';
/* YASNO · pollen.js: pollen card on the main screen and pollen block in day details.
   Values come with the air quality response (Open-Meteo / CAMS, Europe only), so there is
   no extra request. A place without pollen data gets no card at all. */
const POLLEN_FIELDS=['alder_pollen','birch_pollen','grass_pollen','mugwort_pollen','ragweed_pollen','olive_pollen'];
// Lower bounds of moderate, high and very high, grains/m³, daily means.
// MeteoSwiss classes; olive: Spanish REA network, which has no "very high" class.
const POLLEN_LIMITS={alder_pollen:[11,70,250],birch_pollen:[11,70,300],grass_pollen:[20,50,150],mugwort_pollen:[6,15,50],ragweed_pollen:[6,11,40],olive_pollen:[51,201,Infinity]};
const POLLEN_COLORS=['','#39d353','#ffd166','#ff8c00','#ff898c'];
const POLLEN_KEYS=['title','forecast','none','noneDay','top','unit','level1','level2','level3','level4',...POLLEN_FIELDS];
const POLLEN_COPY={
en:['Pollen level','Pollen forecast','No pollen in the air right now','No pollen expected','Highest: {x}','grains/m³','Low','Moderate','High','Very high','Alder','Birch','Grasses','Mugwort','Ragweed','Olive'],
ru:['Уровень содержания пыльцы','Прогноз содержания пыльцы','Сейчас пыльцы в воздухе нет','Пыльца не ожидается','Сильнее всего: {x}','зёрен/м³','Низкий','Умеренный','Высокий','Очень высокий','Ольха','Берёза','Злаки','Полынь','Амброзия','Олива'],
es:['Nivel de polen','Pronóstico de polen','Ahora no hay polen en el aire','No se espera polen','Más alto: {x}','granos/m³','Bajo','Moderado','Alto','Muy alto','Aliso','Abedul','Gramíneas','Artemisa','Ambrosía','Olivo'],
pt:['Nível de pólen','Previsão de pólen','Sem pólen no ar agora','Nenhum pólen previsto','Mais alto: {x}','grãos/m³','Baixo','Moderado','Alto','Muito alto','Amieiro','Bétula','Gramíneas','Artemísia','Ambrósia','Oliveira'],
de:['Pollenbelastung','Pollenvorhersage','Derzeit keine Pollen in der Luft','Keine Pollen erwartet','Am stärksten: {x}','Pollen/m³','Niedrig','Mäßig','Hoch','Sehr hoch','Erle','Birke','Gräser','Beifuß','Ambrosia','Olive'],
fr:['Niveau de pollen','Prévision du pollen','Pas de pollen dans l’air actuellement','Pas de pollen prévu','Le plus élevé : {x}','grains/m³','Faible','Modéré','Élevé','Très élevé','Aulne','Bouleau','Graminées','Armoise','Ambroisie','Olivier'],
it:['Livello di polline','Previsione del polline','Nessun polline nell’aria al momento','Nessun polline previsto','Più alto: {x}','granuli/m³','Basso','Moderato','Alto','Molto alto','Ontano','Betulla','Graminacee','Artemisia','Ambrosia','Olivo'],
ja:['花粉レベル','花粉予報','現在、空気中に花粉はありません','花粉の飛散は予想されていません','最多: {x}','個/m³','低い','中程度','高い','非常に高い','ハンノキ','シラカバ','イネ科','ヨモギ','ブタクサ','オリーブ'],
ko:['꽃가루 수준','꽃가루 예보','현재 공기 중 꽃가루가 없습니다','꽃가루가 예상되지 않습니다','가장 높음: {x}','입자/m³','낮음','보통','높음','매우 높음','오리나무','자작나무','벼과 식물','쑥','돼지풀','올리브'],
hi:['पराग का स्तर','पराग का पूर्वानुमान','अभी हवा में पराग नहीं है','पराग की संभावना नहीं है','सबसे अधिक: {x}','कण/m³','कम','मध्यम','अधिक','बहुत अधिक','एल्डर','बर्च','घास','नागदौना','रैगवीड','जैतून'],
id:['Tingkat serbuk sari','Prakiraan serbuk sari','Saat ini tidak ada serbuk sari di udara','Serbuk sari tidak diperkirakan','Tertinggi: {x}','butir/m³','Rendah','Sedang','Tinggi','Sangat tinggi','Alder','Birch','Rumput','Mugwort','Ragweed','Zaitun'],
ar:['مستوى حبوب اللقاح','توقعات حبوب اللقاح','لا توجد حبوب لقاح في الهواء الآن','لا يُتوقع وجود حبوب لقاح','الأعلى: {x}','حبة/m³','منخفض','متوسط','مرتفع','مرتفع جدًا','جار الماء','البتولا','النجيليات','الشيح','الأمبروزيا','الزيتون'],
tr:['Polen seviyesi','Polen tahmini','Şu anda havada polen yok','Polen beklenmiyor','En yüksek: {x}','polen/m³','Düşük','Orta','Yüksek','Çok yüksek','Kızılağaç','Huş','Çimler','Pelin','Ambrosya','Zeytin']
};
function pollenText(key){return (POLLEN_COPY[LANG]||POLLEN_COPY.en)[POLLEN_KEYS.indexOf(key)];}
/** 0 none, 1 low … 4 very high; null when there is no value. */
function pollenLevel(field,value){
 if(!Number.isFinite(value)||value<0)return null;
 if(value<1)return 0;
 return 1+POLLEN_LIMITS[field].filter(limit=>Math.round(value)>=limit).length;
}
/** The overall level is the worst species, not a sum. null: no data for this place or day. */
function pollenSummary(values){
 let level=null,position=0,top=[];
 for(const field of POLLEN_FIELDS){
  const value=values?.[field],own=pollenLevel(field,value);
  if(own===null)continue;
  if(level===null||own>level){level=own;top=[];position=0;}
  if(own!==level||!own)continue;
  top.push(field);
  const edges=[1,...POLLEN_LIMITS[field]],from=edges[own-1],to=Number.isFinite(edges[own])?edges[own]:from*2;
  position=Math.max(position,(own-1+Math.min(1,Math.max(0,(value-from)/(to-from))))*25);
 }
 return level===null?null:{level,position,top};
}
function pollenCells(values){
 const grid=document.createElement('div');grid.className='air-grid';
 for(const field of POLLEN_FIELDS){
  const value=values?.[field],level=pollenLevel(field,value),cell=document.createElement('div'),number=document.createElement('b');
  cell.className='air-cell';cell.textContent=pollenText(field);number.textContent='—';
  if(level!==null)animNum(number,value,value>0&&value<9.95?fmt1:fmt);
  if(level)cell.style.setProperty('--level',POLLEN_COLORS[level]);
  const unit=document.createElement('span');unit.dir='ltr';unit.textContent=pollenText('unit');
  cell.append(number,unit);grid.append(cell);
 }
 return grid;
}
/** The line under the level, the colour scale and the species cells. */
function pollenBody(values,summary){
 const note=document.createElement('div'),scale=document.createElement('div'),marker=document.createElement('i');
 const names=summary.top.map(field=>LANG==='de'?pollenText(field):pollenText(field).toLocaleLowerCase(LANG)).join(', ');
 note.className='c-sub pollen-top';note.textContent=pollenText('top').replace('{x}',names);note.style.color=POLLEN_COLORS[summary.level];
 scale.className='pollen-scale';scale.setAttribute('aria-hidden','true');marker.style.setProperty('--x',summary.position+'%');scale.append(marker);
 return [note,scale,pollenCells(values)];
}
function renderPollen(values){
 const card=document.getElementById('pollenCard'),summary=pollenSummary(values);
 card.hidden=!summary;if(!summary)return;
 document.getElementById('pollenTitle').textContent=pollenText('title');
 const body=document.getElementById('pollenBody');body.replaceChildren();
 const line=document.createElement('div');
 line.className=summary.level?'c-big':'c-sub';line.textContent=pollenText(summary.level?'level'+summary.level:'none');
 body.append(line);
 if(summary.level)body.append(...pollenBody(values,summary));
}
/** Day details: null when the provider has no complete day of pollen values. */
function pollenDayItem(values,meanLabel){
 const summary=pollenSummary(values);if(!summary)return null;
 const item=document.createElement('div'),dt=document.createElement('dt'),dd=document.createElement('dd');
 item.className='day-air day-pollen';dt.textContent=pollenText('forecast');
 dd.textContent=pollenText(summary.level?'level'+summary.level:'noneDay');
 item.append(dt,dd);
 if(summary.level){
  dd.append(...pollenBody(values,summary));
  const small=document.createElement('small');small.textContent=meanLabel;item.append(small);
 }
 return item;
}
