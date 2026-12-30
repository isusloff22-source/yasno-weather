'use strict';
/* YASNO · warnings.js: one quiet card under the current weather, shown only when
   the next 24 forecast hours contain a risk. It uses the forecast already loaded,
   sends no requests and shows no push notifications.
   Open-Meteo units: wind km/h, precipitation mm, snowfall cm, temperature °C. */
const WARNING_LIMITS={
 gust:[15,25],     // m/s; 25 m/s: Roshydromet dangerous-wind threshold
 rain:[10,30],     // mm in one hour; 30 mm/h: Roshydromet heavy downpour
 drop:[10,15]      // °C colder than at the same hour one day earlier
};
const WARNING_HOUR=3600000;

const WARNING_KEYS=['label','note','level1','level2','wind1','wind2','rain1','rain2','ice1','ice2','drop1','drop2','storm1','storm2','windText','rainText','iceText1','iceText2','dropText','stormText1','stormText2','windTip','rainTip','iceTip','dropTip','stormTip'];
const WARNING_COPY={
en:['Weather warnings','Based on the forecast. This is not an official warning.','Be careful','Dangerous','Strong wind','Very strong wind','Heavy rain','Torrential rain','Icy surfaces','Freezing rain','Sharp cooling','Severe cooling','Thunderstorm','Thunderstorm with hail','gusts up to {v}','up to {v} per hour','wet ground may freeze','ice on roads and pavements','{v} colder than a day earlier','lightning, gusts possible','lightning, hail possible','Stay away from trees and billboards, and secure loose things on the balcony.','Avoid flooded roads and underpasses, and allow extra time.','Walk slowly, wear non-slip shoes and keep a longer distance on the road.','Dress warmer than yesterday and protect children and older people from the cold.','Wait it out indoors. Outside, stay away from tall trees and open water.'],
ru:['Предупреждения о погоде','По данным прогноза. Это не официальное предупреждение.','Осторожно','Опасно','Сильный ветер','Очень сильный ветер','Сильный дождь','Сильный ливень','Гололёд','Ледяной дождь','Резкое похолодание','Сильное похолодание','Гроза','Гроза с градом','порывы до {v}','до {v} за час','мокрые дороги могут замёрзнуть','лёд на дорогах и тротуарах','на {v} холоднее, чем сутки назад','молнии, возможны порывы ветра','молнии, возможен град','Держитесь подальше от деревьев и рекламных щитов, уберите лёгкие вещи с балкона.','Объезжайте затопленные дороги и тоннели, выходите с запасом времени.','Идите не спеша, наденьте обувь с нескользящей подошвой, на дороге держите дистанцию.','Оденьтесь теплее, чем вчера, берегите от холода детей и пожилых.','Переждите в помещении. На улице не стойте у высоких деревьев и у воды.'],
es:['Avisos del tiempo','Según el pronóstico. No es un aviso oficial.','Precaución','Peligro','Viento fuerte','Viento muy fuerte','Lluvia intensa','Lluvia torrencial','Hielo en el suelo','Lluvia helada','Bajada brusca de temperatura','Fuerte bajada de temperatura','Tormenta','Tormenta con granizo','rachas de hasta {v}','hasta {v} por hora','el suelo mojado puede helarse','hielo en calles y aceras','{v} menos que hace un día','rayos, posibles rachas de viento','rayos, posible granizo','Aléjate de árboles y vallas publicitarias y recoge lo que haya suelto en el balcón.','Evita calles y túneles inundados y sal con más tiempo.','Camina despacio, usa calzado antideslizante y guarda más distancia al conducir.','Abrígate más que ayer y protege del frío a niños y mayores.','Espera a cubierto. En la calle, aléjate de árboles altos y del agua.'],
pt:['Alertas do tempo','Com base na previsão. Não é um alerta oficial.','Atenção','Perigo','Vento forte','Vento muito forte','Chuva forte','Chuva torrencial','Gelo no chão','Chuva congelante','Queda brusca de temperatura','Forte queda de temperatura','Trovoada','Trovoada com granizo','rajadas de até {v}','até {v} por hora','o chão molhado pode congelar','gelo nas ruas e calçadas','{v} mais frio que há um dia','raios, possíveis rajadas de vento','raios, possível granizo','Fique longe de árvores e outdoors e recolha objetos soltos da varanda.','Evite ruas e túneis alagados e saia com mais tempo.','Ande devagar, use calçado antiderrapante e mantenha mais distância ao dirigir.','Vista-se com mais agasalho que ontem e proteja crianças e idosos do frio.','Espere em local fechado. Na rua, fique longe de árvores altas e da água.'],
de:['Wetterwarnungen','Auf Basis der Vorhersage. Keine amtliche Warnung.','Vorsicht','Gefährlich','Starker Wind','Sehr starker Wind','Starker Regen','Sintflutartiger Regen','Glätte','Gefrierender Regen','Deutliche Abkühlung','Starker Temperatursturz','Gewitter','Gewitter mit Hagel','Böen bis {v}','bis {v} pro Stunde','nasse Wege können gefrieren','Eis auf Straßen und Gehwegen','{v} kälter als am Vortag','Blitze, Windböen möglich','Blitze, Hagel möglich','Halte Abstand zu Bäumen und Werbetafeln und sichere lose Gegenstände auf dem Balkon.','Meide überflutete Straßen und Unterführungen und plane mehr Zeit ein.','Geh langsam, trage rutschfeste Schuhe und halte im Verkehr mehr Abstand.','Zieh dich wärmer an als gestern und schütze Kinder und ältere Menschen vor Kälte.','Warte drinnen ab. Halte draußen Abstand zu hohen Bäumen und Gewässern.'],
fr:['Avertissements météo','D’après les prévisions. Ce n’est pas une alerte officielle.','Prudence','Danger','Vent fort','Vent très fort','Forte pluie','Pluie torrentielle','Sol verglacé','Pluie verglaçante','Net refroidissement','Chute brutale des températures','Orage','Orage avec grêle','rafales jusqu’à {v}','jusqu’à {v} par heure','le sol mouillé peut geler','verglas sur les routes et trottoirs','{v} de moins qu’il y a un jour','éclairs, rafales possibles','éclairs, grêle possible','Éloignez-vous des arbres et des panneaux, et rentrez les objets légers du balcon.','Évitez les routes et tunnels inondés et prévoyez plus de temps.','Marchez lentement, portez des chaussures antidérapantes et gardez vos distances sur la route.','Couvrez-vous plus qu’hier et protégez du froid les enfants et les personnes âgées.','Attendez à l’intérieur. Dehors, éloignez-vous des grands arbres et de l’eau.'],
it:['Avvisi meteo','In base alle previsioni. Non è un avviso ufficiale.','Attenzione','Pericolo','Vento forte','Vento molto forte','Pioggia forte','Pioggia torrenziale','Ghiaccio al suolo','Pioggia gelata','Brusco calo di temperatura','Forte calo di temperatura','Temporale','Temporale con grandine','raffiche fino a {v}','fino a {v} all’ora','il suolo bagnato può gelare','ghiaccio su strade e marciapiedi','{v} in meno rispetto a un giorno fa','fulmini, possibili raffiche di vento','fulmini, possibile grandine','Stai lontano da alberi e cartelloni e metti al riparo gli oggetti sul balcone.','Evita strade e sottopassi allagati e parti con più anticipo.','Cammina piano, usa scarpe antiscivolo e tieni più distanza in auto.','Vestiti più pesante di ieri e proteggi dal freddo bambini e anziani.','Aspetta al chiuso. All’aperto stai lontano da alberi alti e dall’acqua.'],
ja:['気象の注意','予報に基づく目安です。公式の警報ではありません。','注意','危険','強風','非常に強い風','強い雨','猛烈な雨','路面凍結','着氷性の雨','急な冷え込み','厳しい冷え込み','雷雨','ひょうを伴う雷雨','最大瞬間風速 {v}','1時間に最大 {v}','ぬれた路面が凍るおそれ','道路や歩道が凍結','1日前より {v} 低い','落雷、突風のおそれ','落雷、ひょうのおそれ','木や看板から離れ、ベランダの軽い物は片付けてください。','冠水した道路や地下道を避け、時間に余裕を持ってください。','滑りにくい靴でゆっくり歩き、車間距離を長めに取ってください。','昨日より暖かい服装にし、子どもや高齢者を寒さから守ってください。','屋内で待ちましょう。屋外では高い木や水辺から離れてください。'],
ko:['날씨 주의 정보','예보를 바탕으로 한 안내이며 공식 특보가 아닙니다.','주의','위험','강한 바람','매우 강한 바람','강한 비','폭우','빙판길','어는 비','급격한 기온 하강','매우 큰 기온 하강','뇌우','우박을 동반한 뇌우','최대 돌풍 {v}','시간당 최대 {v}','젖은 길이 얼 수 있음','도로와 인도 결빙','하루 전보다 {v} 낮음','번개, 돌풍 가능','번개, 우박 가능','나무와 간판에서 떨어지고 발코니의 가벼운 물건을 치워 두세요.','침수된 도로와 지하차도를 피하고 여유 있게 출발하세요.','미끄럼 방지 신발을 신고 천천히 걸으며 차간 거리를 넓게 유지하세요.','어제보다 따뜻하게 입고 어린이와 어르신을 추위로부터 보호하세요.','실내에서 기다리세요. 야외에서는 높은 나무와 물가에서 떨어지세요.'],
hi:['मौसम की चेतावनियाँ','पूर्वानुमान पर आधारित। यह आधिकारिक चेतावनी नहीं है।','सावधान','खतरनाक','तेज़ हवा','बहुत तेज़ हवा','तेज़ बारिश','मूसलाधार बारिश','फिसलन भरी बर्फ़','जमने वाली बारिश','अचानक ठंड','बहुत तेज़ ठंड','आंधी-तूफ़ान','ओलों के साथ आंधी-तूफ़ान','झोंके {v} तक','एक घंटे में {v} तक','गीली ज़मीन जम सकती है','सड़कों और फुटपाथों पर बर्फ़','एक दिन पहले से {v} कम','बिजली, तेज़ झोंके संभव','बिजली, ओले संभव','पेड़ों और होर्डिंग से दूर रहें और बालकनी की हल्की चीज़ें अंदर रख लें।','पानी भरी सड़कों और अंडरपास से बचें और थोड़ा पहले निकलें।','धीरे चलें, न फिसलने वाले जूते पहनें और गाड़ी में ज़्यादा दूरी रखें।','कल से गर्म कपड़े पहनें और बच्चों व बुज़ुर्गों को ठंड से बचाएँ।','घर के अंदर रुकें। बाहर हों तो ऊँचे पेड़ों और पानी से दूर रहें।'],
id:['Peringatan cuaca','Berdasarkan prakiraan. Ini bukan peringatan resmi.','Hati-hati','Berbahaya','Angin kencang','Angin sangat kencang','Hujan lebat','Hujan sangat lebat','Permukaan berlapis es','Hujan beku','Suhu turun tajam','Suhu turun drastis','Badai petir','Badai petir disertai hujan es','embusan hingga {v}','hingga {v} per jam','jalan basah bisa membeku','es di jalan dan trotoar','{v} lebih dingin dari sehari sebelumnya','petir, mungkin ada angin kencang','petir, mungkin ada hujan es','Jauhi pohon dan papan reklame, dan amankan barang ringan di balkon.','Hindari jalan dan terowongan yang banjir, dan berangkat lebih awal.','Berjalan pelan, pakai sepatu antiselip, dan jaga jarak lebih jauh saat berkendara.','Pakai baju lebih hangat dari kemarin dan lindungi anak-anak serta lansia dari dingin.','Tunggu di dalam ruangan. Di luar, jauhi pohon tinggi dan air.'],
ar:['تحذيرات الطقس','استنادًا إلى التوقعات. هذا ليس تحذيرًا رسميًا.','انتبه','خطر','رياح قوية','رياح شديدة جدًا','أمطار غزيرة','أمطار غزيرة جدًا','أسطح جليدية','أمطار متجمدة','انخفاض حاد في الحرارة','انخفاض شديد في الحرارة','عاصفة رعدية','عاصفة رعدية مع بَرَد','هبات تصل إلى {v}','حتى {v} في الساعة','قد تتجمد الطرق المبللة','جليد على الطرق والأرصفة','أبرد بمقدار {v} من اليوم السابق','برق وهبات رياح محتملة','برق وبَرَد محتمل','ابتعد عن الأشجار واللوحات الإعلانية وأدخل الأغراض الخفيفة من الشرفة.','تجنب الطرق والأنفاق المغمورة بالمياه وانطلق مبكرًا.','امشِ ببطء وارتدِ حذاءً مانعًا للانزلاق واترك مسافة أكبر أثناء القيادة.','ارتدِ ملابس أدفأ من الأمس واحمِ الأطفال وكبار السن من البرد.','انتظر في الداخل. وفي الخارج ابتعد عن الأشجار العالية والماء.'],
tr:['Hava uyarıları','Tahmine dayanır. Resmî bir uyarı değildir.','Dikkat','Tehlikeli','Kuvvetli rüzgâr','Çok kuvvetli rüzgâr','Kuvvetli yağmur','Çok şiddetli yağmur','Buzlanma','Donan yağmur','Ani soğuma','Sert soğuma','Gök gürültülü fırtına','Dolu ve gök gürültülü fırtına','hamleler en çok {v}','saatte en çok {v}','ıslak zemin donabilir','yollarda ve kaldırımlarda buz','bir gün öncesine göre {v} daha soğuk','şimşek, ani rüzgâr olabilir','şimşek, dolu olabilir','Ağaçlardan ve reklam panolarından uzak durun, balkondaki hafif eşyaları kaldırın.','Su basmış yollardan ve alt geçitlerden kaçının, erken yola çıkın.','Yavaş yürüyün, kaymayan ayakkabı giyin ve trafikte mesafeyi artırın.','Dünden daha kalın giyinin, çocukları ve yaşlıları soğuktan koruyun.','İçeride bekleyin. Dışarıdaysanız yüksek ağaçlardan ve sudan uzak durun.']
};
const WARNING_ICONS={
 wind:'<path d="M3 8h11a3 3 0 1 0-3-3M3 12h16a3 3 0 1 1-3 3M3 16h8a2.5 2.5 0 1 1-2.5 2.5"/>',
 rain:'<path d="M12 3s6 6.4 6 11a6 6 0 0 1-12 0c0-4.6 6-11 6-11z"/>',
 ice:'<path d="M12 3.4L12 20.6M19.45 7.7L4.55 16.3M19.45 16.3L4.55 7.7M12 6.7L9.95 5.27M12 6.7L14.05 5.27M16.59 9.35L16.81 6.86M16.59 9.35L18.86 10.41M16.59 14.65L18.86 13.59M16.59 14.65L16.81 17.14M12 17.3L14.05 18.73M12 17.3L9.95 18.73M7.41 14.65L7.19 17.14M7.41 14.65L5.14 13.59M7.41 9.35L5.14 10.41M7.41 9.35L7.19 6.86"/>',
 drop:'<path d="M10 14V5a2 2 0 1 1 4 0v9a4 4 0 1 1-4 0zM19 5v7M16.5 9.5 19 12l2.5-2.5"/>',
 storm:'<path d="m13 2-8 12h6l-1 8 9-12h-6z"/>'
};

function warningText(key){
 const row=WARNING_COPY[LANG]||WARNING_COPY.en;
 return row[WARNING_KEYS.indexOf(key)]||key;
}

/** Pure calculation: hourly forecast in, risks for the next 24 hours out. */
function findWarnings(h,now=Date.now()){
 const finite=Number.isFinite,epoch=h?.epoch||[],from=hourIndex(h||{epoch:[]},now);
 if(from<0)return [];
 const at=(key,i)=>finite(h[key]?.[i])?h[key][i]:null;
 const hours=[];
 for(let i=from;i<epoch.length&&epoch[i]<epoch[from]+24*WARNING_HOUR;i++)hours.push(i);
 // 7 cm of snowfall is about 10 mm of water; only the liquid part makes ice or a downpour.
 const liquid=i=>{const p=at('precipitation',i);return p===null?0:Math.max(0,p-(at('snowfall',i)||0)/.7);};
 const freezing=i=>[56,57,66,67].includes(at('weather_code',i));
 const icy=i=>{
  const temp=at('temperature_2m',i);
  if(temp===null||temp>0)return false;
  let water=0;
  for(let k=i;k>=0&&epoch[k]>epoch[i]-12*WARNING_HOUR;k--){
   const past=at('temperature_2m',k);
   if(past!==null&&past>=-4&&past<=3)water+=liquid(k);
  }
  return water>=.2;
 };
 const cooling=i=>{
  const before=epoch.indexOf(epoch[i]-24*WARNING_HOUR),temp=at('temperature_2m',i),past=at('temperature_2m',before);
  return temp===null||past===null?0:past-temp;
 };
 const graded=(value,[low,high])=>value>=high?2:value>=low?1:0;
 const rules={
  storm:i=>{const code=at('weather_code',i);return code===96||code===99?[2,2]:code===95?[1,1]:[0,0];},
  wind:i=>{const ms=(at('wind_gusts_10m',i)||0)/3.6;return [graded(ms,WARNING_LIMITS.gust),ms];},
  rain:i=>[graded(liquid(i),WARNING_LIMITS.rain),liquid(i)],
  ice:i=>freezing(i)?[2,2]:icy(i)?[1,1]:[0,0],
  drop:i=>{const d=cooling(i);return [graded(d,WARNING_LIMITS.drop),d];}
 };
 const found=[];
 for(const [type,rule] of Object.entries(rules)){
  // Hours with a short pause (up to 2 h) belong to one event; keep the strongest event.
  const events=[];let event=null;
  for(const i of hours){
   const [level,value]=rule(i);
   if(!level)continue;
   if(event&&epoch[i]-event.last<=3*WARNING_HOUR){event.last=epoch[i];event.level=Math.max(event.level,level);event.value=Math.max(event.value,value);}
   else events.push(event={type,level,value,start:epoch[i],last:epoch[i]});
  }
  events.sort((a,b)=>b.level-a.level||b.value-a.value||a.start-b.start);
  if(events[0])found.push({...events[0],end:events[0].last+WARNING_HOUR,current:events[0].start===epoch[from]});
 }
 return found.sort((a,b)=>b.level-a.level||a.start-b.start);
}

function warningPeriod(w,tz){
 const dayOf=ms=>new Intl.DateTimeFormat('en-CA',{timeZone:tz||'UTC',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(ms));
 const relative=new Intl.RelativeTimeFormat(LANG,{numeric:'auto'});
 const today=dayOf(Date.now()),day=ms=>relative.format(dayOf(ms)===today?0:1,'day');
 const clock=ms=>formatClockTime(new Date(ms),tz);
 const sameDay=dayOf(w.start)===dayOf(w.last);
 if(w.current)return relative.format(0,'second')+' – '+(sameDay?'':day(w.last)+', ')+clock(w.end);
 return day(w.start)+', '+clock(w.start)+(sameDay?'–':' – '+day(w.last)+', ')+clock(w.end);
}

function warningDetail(w){
 if(w.type==='wind')return warningText('windText').replace('{v}',windNum(w.value*3.6)+' '+windUnitLabel());
 if(w.type==='rain')return warningText('rainText').replace('{v}',precipText(w.value));
 if(w.type==='drop')return warningText('dropText').replace('{v}',fmt(state.unit==='f'?w.value*1.8:w.value)+deg());
 return warningText(w.type+'Text'+w.level);
}

function renderWarnings(data,place){
 const card=document.getElementById('weatherWarnings');
 if(!card)return;
 const key=`${place?.lat},${place?.lon}`;
 if(card._place!==key){card.open=false;card._place=key;}
 // A saved forecast older than 12 hours is too old to warn from.
 const age=Date.now()-data.current?.epoch;
 const list=state.cached&&!(age<12*WARNING_HOUR)?[]:findWarnings(data.hourly);
 card.hidden=!list.length;
 if(!list.length){card.open=false;return;}
 const node=(tag,cls,text)=>{const el=document.createElement(tag);if(cls)el.className=cls;if(text!=null)el.textContent=text;return el;};
 const icon=type=>{const el=node('span','warning-icon');el.setAttribute('aria-hidden','true');el.innerHTML=`<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" preserveAspectRatio="xMidYMid meet" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${WARNING_ICONS[type]}</svg>`;return el;};
 const when=w=>warningPeriod(w,data.timezone);
 const top=list[0],summary=card.querySelector('summary'),body=card.querySelector('.warning-body');
 card.dataset.level=top.level;
 card.setAttribute('aria-label',warningText('label'));
 const text=node('span','warning-main');
 text.append(node('b','',warningText(top.type+top.level)),node('span','',when(top)),node('span','',warningDetail(top)));
 if(list.length>1)text.append(node('span','warning-more','+ '+list.slice(1).map(w=>warningText(w.type+w.level)).join(', ')));
 const arrow=node('span','warning-arrow');arrow.setAttribute('aria-hidden','true');
 summary.replaceChildren(icon(top.type),text,arrow);
 body.replaceChildren(...list.map((w,i)=>{
  const item=node('div','warning-item');item.dataset.level=w.level;
  item.append(node('span','warning-level',warningText('level'+w.level)));
  if(i)item.append(node('b','',warningText(w.type+w.level)),node('span','',when(w)+' · '+warningDetail(w)));
  item.append(node('p','',warningText(w.type+'Tip')));
  return item;
 }),node('small','',warningText('note')));
}
