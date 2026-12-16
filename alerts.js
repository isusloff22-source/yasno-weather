'use strict';
/* ============================================================
   YASNO · alerts.js — оповещения об опасной погоде
   Общий файл веб-версии и Android-приложения (assets/www).

   Анализ ближайших 12 часов по уже загруженным почасовым данным
   Open-Meteo (weather_code, wind_gusts_10m, uv_index,
   temperature_2m) и качеству воздуха (us_aqi). Критерии:
   — коды ВМО: гроза 95 (жёлтый), град 96/99 (красный),
     сильный ливень 65/82 (жёлтый), сильный снегопад 75 (жёлтый),
     ледяной дождь 66/67 (красный);
   — порывы ветра: ≥14 м/с (жёлтый), ≥18 м/с (красный);
   — УФ-индекс: ≥8 (жёлтый), ≥11 (красный) — шкала ВОЗ;
   — US AQI: ≥151 (жёлтый), ≥201 (красный) — диапазоны US EPA;
   — перепад температуры ≥8 °C внутри окна (жёлтый).
   Рисков нет — зелёный статус «Опасных явлений нет».

   UI: бейдж-таблетка с цветным треугольником и счётчиком
   у названия города; по нажатию — модальное окно со списком
   предупреждений, временем действия, советом и подписью
   «Источник: метеоданные Open-Meteo • Критерии ВМО / ВОЗ».
   Переводы встроены (13 языков); словарь index.html имеет
   приоритет, встроенные строки — запасные.
   ============================================================ */
(function(){
'use strict';

var WINDOW_HOURS=12;
var KMH_TO_MS=1/3.6;
var LEVEL_NONE=0,LEVEL_YELLOW=1,LEVEL_RED=2;

/* ===== Тексты: 24 ключа × 13 языков ===== */
var ALERT_COPY={
en:{title:'Severe weather alerts',window:'Next 12 hours',none:'No dangerous phenomena',close:'Close',ms:'m/s',range:'from {1} until {2}',source:'Source: Open-Meteo weather data • WMO / WHO criteria',storm:'Thunderstorm',hail:'Thunderstorm with hail',rain:'Heavy downpour',snow:'Heavy snowfall',ice:'Freezing rain',gust:'Strong wind gusts',uv:'Extreme UV',aqi:'Hazardous air pollution',tempdrop:'Sharp temperature swing',adv_storm:'Take shelter in a building; stay away from trees and metal structures.',adv_hail:'Take cover under a sturdy roof and protect your head.',adv_rain:'Avoid travelling: flooding and aquaplaning are possible.',adv_snow:'Take care on the road: drifts and poor visibility.',adv_ice:'Beware of black ice; postpone car trips.',adv_gust:'Close windows, clear balconies, avoid trees and billboards.',adv_uv:'Avoid the sun between 11:00 and 16:00; use SPF 30+ and a hat.',adv_aqi:'Limit time outdoors, close windows, consider a mask.',adv_tempdrop:'Take warm clothes and dress in layers.'},
ru:{title:'Оповещения об опасной погоде',window:'Ближайшие 12 часов',none:'Опасных явлений нет',close:'Закрыть',ms:'м/с',range:'с {1} до {2}',source:'Источник: метеоданные Open-Meteo • Критерии ВМО / ВОЗ',storm:'Гроза',hail:'Гроза с градом',rain:'Сильный ливень',snow:'Сильный снегопад',ice:'Ледяной дождь',gust:'Сильные порывы ветра',uv:'Экстремальный УФ',aqi:'Опасное загрязнение воздуха',tempdrop:'Резкий перепад температуры',adv_storm:'Укройтесь в здании, держитесь подальше от деревьев и металлических конструкций.',adv_hail:'Спрячьтесь под прочной крышей и защитите голову.',adv_rain:'Избегайте поездок: возможны подтопления и аквапланирование.',adv_snow:'Будьте осторожны на дороге: заносы и плохая видимость.',adv_ice:'Остерегайтесь гололедицы; отложите поездки на автомобиле.',adv_gust:'Закройте окна, уберите вещи с балкона, обходите деревья и рекламные щиты.',adv_uv:'Избегайте солнца с 11:00 до 16:00, используйте SPF 30+ и головной убор.',adv_aqi:'Сократите время на улице, закройте окна, при необходимости используйте маску.',adv_tempdrop:'Возьмите тёплую одежду, одевайтесь слоями.'},
es:{title:'Alertas de tiempo severo',window:'Próximas 12 horas',none:'Sin fenómenos peligrosos',close:'Cerrar',ms:'m/s',range:'de {1} a {2}',source:'Fuente: datos meteorológicos de Open-Meteo • Criterios OMM / OMS',storm:'Tormenta',hail:'Tormenta con granizo',rain:'Lluvia torrencial',snow:'Nevada intensa',ice:'Lluvia helada',gust:'Rachas de viento fuertes',uv:'UV extremo',aqi:'Contaminación del aire peligrosa',tempdrop:'Cambio brusco de temperatura',adv_storm:'Refúgiese en un edificio; aléjese de árboles y estructuras metálicas.',adv_hail:'Cúbrase bajo un tejado firme y protéjase la cabeza.',adv_rain:'Evite viajar: posibles inundaciones y aquaplaning.',adv_snow:'Precaución en la carretera: nieve acumulada y mala visibilidad.',adv_ice:'Cuidado con el hielo; aplace los viajes en coche.',adv_gust:'Cierre ventanas, retire objetos del balcón, evite árboles y vallas publicitarias.',adv_uv:'Evite el sol de 11:00 a 16:00; use SPF 30+ y sombrero.',adv_aqi:'Reduzca el tiempo al aire libre, cierre ventanas, considere una mascarilla.',adv_tempdrop:'Lleve ropa de abrigo y vístase por capas.'},
pt:{title:'Alertas de tempo severo',window:'Próximas 12 horas',none:'Sem fenômenos perigosos',close:'Fechar',ms:'m/s',range:'de {1} a {2}',source:'Fonte: dados meteorológicos do Open-Meteo • Critérios OMM / OMS',storm:'Tempestade',hail:'Tempestade com granizo',rain:'Chuva torrencial',snow:'Neve intensa',ice:'Chuva congelante',gust:'Rajadas de vento fortes',uv:'UV extremo',aqi:'Poluição do ar perigosa',tempdrop:'Mudança brusca de temperatura',adv_storm:'Abrigue-se num prédio; afaste-se de árvores e estruturas metálicas.',adv_hail:'Proteja-se sob um teto firme e proteja a cabeça.',adv_rain:'Evite viajar: risco de alagamentos e aquaplanagem.',adv_snow:'Cuidado na estrada: acúmulos de neve e baixa visibilidade.',adv_ice:'Cuidado com o gelo; adie viagens de carro.',adv_gust:'Feche janelas, retire objetos da varanda, evite árvores e outdoors.',adv_uv:'Evite o sol entre 11:00 e 16:00; use FPS 30+ e chapéu.',adv_aqi:'Reduza o tempo ao ar livre, feche janelas, considere uma máscara.',adv_tempdrop:'Leve roupas quentes e vista-se em camadas.'},
de:{title:'Unwetterwarnungen',window:'Die nächsten 12 Stunden',none:'Keine gefährlichen Wettererscheinungen',close:'Schließen',ms:'m/s',range:'von {1} bis {2}',source:'Quelle: Wetterdaten von Open-Meteo • WMO-/WHO-Kriterien',storm:'Gewitter',hail:'Gewitter mit Hagel',rain:'Starkregen',snow:'Starker Schneefall',ice:'Eisregen',gust:'Starke Windböen',uv:'Extreme UV-Strahlung',aqi:'Gefährliche Luftverschmutzung',tempdrop:'Starker Temperatursprung',adv_storm:'Suchen Sie ein Gebäude auf; meiden Sie Bäume und Metallkonstruktionen.',adv_hail:'Suchen Sie Schutz unter einem festen Dach und schützen Sie den Kopf.',adv_rain:'Fahrten vermeiden: Überschwemmungen und Aquaplaning möglich.',adv_snow:'Vorsicht auf der Straße: Schneeverwehungen und schlechte Sicht.',adv_ice:'Vorsicht vor Glatteis; Autofahrten verschieben.',adv_gust:'Fenster schließen, Balkon räumen, Bäume und Werbetafeln meiden.',adv_uv:'Sonne von 11:00 bis 16:00 meiden; SPF 30+ und Kopfbedeckung nutzen.',adv_aqi:'Zeit im Freien reduzieren, Fenster schließen, ggf. Maske tragen.',adv_tempdrop:'Warme Kleidung mitnehmen und in Schichten anziehen.'},
fr:{title:'Alertes météo dangereuses',window:'12 prochaines heures',none:'Aucun phénomène dangereux',close:'Fermer',ms:'m/s',range:'de {1} à {2}',source:'Source : données météo Open-Meteo • Critères OMM / OMS',storm:'Orage',hail:'Orage avec grêle',rain:'Averse torrentielle',snow:'Fortes chutes de neige',ice:'Pluie verglaçante',gust:'Fortes rafales de vent',uv:'UV extrême',aqi:'Pollution de l’air dangereuse',tempdrop:'Variation brutale de température',adv_storm:'Mettez-vous à l’abri dans un bâtiment ; éloignez-vous des arbres et des structures métalliques.',adv_hail:'Abritez-vous sous un toit solide et protégez votre tête.',adv_rain:'Évitez de vous déplacer : risques d’inondations et d’aquaplaning.',adv_snow:'Prudence sur la route : congères et mauvaise visibilité.',adv_ice:'Méfiez-vous du verglas ; reportez vos trajets en voiture.',adv_gust:'Fermez les fenêtres, rangez le balcon, évitez arbres et panneaux publicitaires.',adv_uv:'Évitez le soleil de 11 h à 16 h ; utilisez SPF 30+ et un chapeau.',adv_aqi:'Réduisez le temps extérieur, fermez les fenêtres, envisagez un masque.',adv_tempdrop:'Prenez des vêtements chauds et habillez-vous en couches.'},
it:{title:'Allerte meteo pericolose',window:'Prossime 12 ore',none:'Nessun fenomeno pericoloso',close:'Chiudi',ms:'m/s',range:'dalle {1} alle {2}',source:'Fonte: dati meteo Open-Meteo • Criteri OMM / OMS',storm:'Temporale',hail:'Temporale con grandine',rain:'Pioggia torrenziale',snow:'Forte nevicata',ice:'Pioggia congelante',gust:'Forti raffiche di vento',uv:'UV estremo',aqi:'Inquinamento dell’aria pericoloso',tempdrop:'Brusco sbalzo di temperatura',adv_storm:'Riparatevi in un edificio; tenetevi lontani da alberi e strutture metalliche.',adv_hail:'Riparatevi sotto un tetto solido e proteggete la testa.',adv_rain:'Evitate i viaggi: possibili allagamenti e aquaplaning.',adv_snow:'Attenzione alla strada: neve accumulata e scarsa visibilità.',adv_ice:'Attenzione al ghiaccio; rimandate i viaggi in auto.',adv_gust:'Chiudete le finestre, svuotate il balcone, evitate alberi e cartelloni.',adv_uv:'Evitate il sole dalle 11:00 alle 16:00; usate SPF 30+ e un cappello.',adv_aqi:'Riducete il tempo all’aperto, chiudete le finestre, valutate una mascherina.',adv_tempdrop:'Portate vestiti caldi e vestitevi a strati.'},
ja:{title:'危険な天気の警報',window:'今後12時間',none:'危険な気象現象はありません',close:'閉じる',ms:'m/s',range:'{1}〜{2}',source:'出典：Open-Meteoの気象データ • WMO/WHO基準',storm:'雷雨',hail:'ひょうを伴う雷雨',rain:'激しい大雨',snow:'大雪',ice:'着氷性の雨',gust:'強い突風',uv:'極端な紫外線',aqi:'危険な大気汚染',tempdrop:'気温の急変',adv_storm:'建物の中に避難し、木や金属構造物から離れてください。',adv_hail:'頑丈な屋根の下に隠れ、頭を守ってください。',adv_rain:'浸水やハイドロプレーニングのおそれがあるため、移動は避けてください。',adv_snow:'路面の雪積もりや視界不良に注意してください。',adv_ice:'凍結路面に注意し、車の運転は控えてください。',adv_gust:'窓を閉め、バルコニーの物を片付け、木や看板を避けてください。',adv_uv:'11時から16時は直射日光を避け、SPF30+の日焼け止めと帽子を使ってください。',adv_aqi:'屋外の滞在を減らし、窓を閉め、必要ならマスクを使用してください。',adv_tempdrop:'暖かい服を用意し、重ね着してください。'},
ko:{title:'위험 기상 경보',window:'향후 12시간',none:'위험한 기상 현상 없음',close:'닫기',ms:'m/s',range:'{1}~{2}',source:'출처: Open-Meteo 기상 데이터 • WMO/WHO 기준',storm:'뇌우',hail:'우박 동반 뇌우',rain:'폭우',snow:'폭설',ice:'착빙성 비',gust:'강한 돌풍',uv:'극단적 자외선',aqi:'위험한 대기 오염',tempdrop:'급격한 기온 변화',adv_storm:'건물 안으로 대피하고 나무와 금속 구조물을 멀리하세요.',adv_hail:'단단한 지붕 아래로 피하고 머리를 보호하세요.',adv_rain:'침수와 수막현상 위험이 있으니 이동을 피하세요.',adv_snow:'눈 쌓인 도로와 시야 불량에 주의하세요.',adv_ice:'결빙에 주의하고 운전은 자제하세요.',adv_gust:'창문을 닫고 발코니 물건을 치우며 나무와 광고판을 피하세요.',adv_uv:'11시부터 16시까지는 햇볕을 피하고 SPF30+ 자외선 차단제와 모자를 사용하세요.',adv_aqi:'야외 활동을 줄이고 창문을 닫으며 필요하면 마스크를 쓰세요.',adv_tempdrop:'따뜻한 옷을 챙기고 겹쳐 입으세요.'},
hi:{title:'खतरनाक मौसम की चेतावनियाँ',window:'अगले 12 घंटे',none:'कोई खतरनाक घटना नहीं',close:'बंद करें',ms:'मी/से',range:'{1} से {2} तक',source:'स्रोत: Open-Meteo मौसम डेटा • WMO / WHO मानक',storm:'आंधी-तूफान',hail:'ओलावृष्टि के साथ तूफान',rain:'मूसलाधार बारिश',snow:'भारी बर्फ़बारी',ice:'जमने वाली बारिश',gust:'तेज़ हवा के झोंके',uv:'अत्यधिक यूवी',aqi:'खतरनाक वायु प्रदूषण',tempdrop:'तापमान में अचानक बदलाव',adv_storm:'इमारत में शरण लें; पेड़ों और धातु संरचनाओं से दूर रहें।',adv_hail:'मज़बूत छत के नीचे शरण लें और सिर की रक्षा करें।',adv_rain:'यात्रा से बचें: बाढ़ और एक्वाप्लेनिंग संभव है।',adv_snow:'सड़क पर सावधान रहें: बर्फ जमना और कम दृश्यता।',adv_ice:'बर्फीले रास्तों से सावधान रहें; गाड़ी चलाना टालें।',adv_gust:'खिड़कियाँ बंद करें, बालकनी की चीज़ें हटाएँ, पेड़ों और बिलबोर्डों से बचें।',adv_uv:'11:00 से 16:00 तक धूप से बचें; SPF 30+ और टोपी का उपयोग करें।',adv_aqi:'बाहर का समय कम करें, खिड़कियाँ बंद रखें, ज़रूरत पर मास्क पहनें।',adv_tempdrop:'गर्म कपड़े साथ रखें और परतों में कपड़े पहनें।'},
id:{title:'Peringatan cuaca berbahaya',window:'12 jam ke depan',none:'Tidak ada fenomena berbahaya',close:'Tutup',ms:'m/s',range:'{1}–{2}',source:'Sumber: data cuaca Open-Meteo • Kriteria WMO / WHO',storm:'Badai petir',hail:'Badai petir dengan hujan es',rain:'Hujan lebat',snow:'Salju lebat',ice:'Hujan membeku',gust:'Hembusan angin kencang',uv:'UV ekstrem',aqi:'Polusi udara berbahaya',tempdrop:'Perubahan suhu mendadak',adv_storm:'Berlindung di dalam bangunan; jauhi pohon dan struktur logam.',adv_hail:'Berlindung di bawah atap yang kokoh dan lindungi kepala.',adv_rain:'Hindari bepergian: banjir dan aquaplaning mungkin terjadi.',adv_snow:'Hati-hati di jalan: salju menumpuk dan jarak pandang buruk.',adv_ice:'Awas permukaan licin karena es; tunda perjalanan dengan mobil.',adv_gust:'Tutup jendela, kosongkan balkon, hindari pohon dan papan iklan.',adv_uv:'Hindari matahari pukul 11:00–16:00; gunakan SPF 30+ dan topi.',adv_aqi:'Kurangi waktu di luar ruangan, tutup jendela, pertimbangkan masker.',adv_tempdrop:'Bawa pakaian hangat dan berpakaian berlapis.'},
ar:{title:'تنبيهات الطقس الخطير',window:'الـ 12 ساعة القادمة',none:'لا توجد ظواهر خطيرة',close:'إغلاق',ms:'م/ث',range:'من {1} إلى {2}',source:'المصدر: بيانات طقس Open-Meteo • معايير WMO / WHO',storm:'عاصفة رعدية',hail:'عاصفة رعدية مع بَرَد',rain:'أمطار غزيرة',snow:'ثلوج كثيفة',ice:'مطر متجمد',gust:'هبات رياح قوية',uv:'أشعة فوق بنفسجية شديدة',aqi:'تلوث هواء خطير',tempdrop:'تغير حاد في درجة الحرارة',adv_storm:'احتمِ داخل مبنى وابتعد عن الأشجار والهياكل المعدنية.',adv_hail:'احتمِ تحت سقف متين واحمِ رأسك.',adv_rain:'تجنب التنقل: احتمال فيضانات وانزلاق مائي.',adv_snow:'احترس على الطريق: تراكم ثلوج ورؤية ضعيفة.',adv_ice:'احترس من الجليد وأجّل القيادة بالسيارة.',adv_gust:'أغلق النوافذ وأفرغ الشرفة وتجنب الأشجار واللوحات الإعلانية.',adv_uv:'تجنب الشمس من 11:00 إلى 16:00 واستخدم واقي شمس SPF 30+ وقبعة.',adv_aqi:'قلّل الوقت في الخارج وأغلق النوافذ وفكّر في الكمامة.',adv_tempdrop:'خذ ملابس دافئة والبس طبقات.'},
tr:{title:'Tehlikeli hava uyarıları',window:'Önümüzdeki 12 saat',none:'Tehlikeli olay yok',close:'Kapat',ms:'m/s',range:'{1}–{2} arası',source:'Kaynak: Open-Meteo hava durumu verileri • WMO/WHO kriterleri',storm:'Gök gürültülü fırtına',hail:'Dolulu gök gürültülü fırtına',rain:'Şiddetli sağanak',snow:'Yoğun kar yağışı',ice:'Donan yağmur',gust:'Kuvvetli rüzgar hamleleri',uv:'Aşırı UV',aqi:'Tehlikeli hava kirliliği',tempdrop:'Sıcaklıkta ani değişim',adv_storm:'Bir binaya sığının; ağaçlardan ve metal yapılardan uzak durun.',adv_hail:'Sağlam bir çatı altına sığının ve başınızı koruyun.',adv_rain:'Seyahatten kaçının: su baskını ve suda kızaklama riski.',adv_snow:'Yolda dikkat: kar birikimi ve görüş azlığı.',adv_ice:'Buzlanmaya dikkat edin; araçla seyahati erteleyin.',adv_gust:'Pencereleri kapatın, balkondaki eşyaları kaldırın, ağaç ve reklam panolarından uzak durun.',adv_uv:'11:00–16:00 arası güneşten kaçının; SPF 30+ ve şapka kullanın.',adv_aqi:'Dışarıda geçen süreyi azaltın, pencereleri kapatın, maske düşünün.',adv_tempdrop:'Sıcak kıyafet alın ve kat kat giyinin.'}
};

/* Словарь index.html имеет приоритет; встроенный перевод — запасной. */
function alertsText(key){
  if(typeof t==='function'){
    try{var s=t(key);if(typeof s==='string'&&s&&s!==key)return s;}catch(e){}
  }
  var row=ALERT_COPY[(typeof LANG!=='undefined'&&LANG)||'en']||ALERT_COPY.en;
  return row[key]||ALERT_COPY.en[key]||key;
}
function langCode(){return (typeof LANG!=='undefined'&&LANG)||'en';}

/* ===== Движок рисков ===== */
var cache={has:false,level:0,count:0,items:[],tz:''};
function finite(v){return typeof v==='number'&&Number.isFinite(v);}

function computeAlerts(){
  var data=null,place=null;
  try{ if(typeof state!=='undefined'){data=state.data;place=state.place;} }catch(e){}
  var fresh={has:false,level:0,count:0,items:[],tz:''};
  if(!data||!data.hourly||!data.hourly.time||!place){
    cache=fresh;return;
  }
  var h=data.hourly,tz=data.timezone||(place.tz)||'';
  var nowSec=Date.now()/1000,endSec=nowSec+WINDOW_HOURS*3600;
  var idx=[],i,t;
  for(i=0;i<h.time.length;i++){ t=+h.time[i]; if(t>=nowSec-3600&&t<endSec)idx.push(i); }
  if(!idx.length){ cache=fresh; return; }

  var out=[];
  function scan(key,level,test,valueAt){
    var first=-1,last=-1,val=NaN,k,j;
    for(k=0;k<idx.length;k++){
      j=idx[k];
      if(test(j)){
        if(first<0)first=j;
        last=j;
        var v=valueAt?valueAt(j):NaN;
        if(finite(v)&&(!finite(val)||v>val))val=v;
      }
    }
    if(first<0)return;
    out.push({key:key,level:level,from:+h.time[first],to:+h.time[last],value:val});
  }
  function codeAt(j){return +h.weather_code[j];}
  function gustAt(j){var v=+h.wind_gusts_10m[j];return finite(v)?v*KMH_TO_MS:NaN;}
  function uvAt(j){return +h.uv_index[j];}

  /* Коды ВМО. */
  scan('storm',LEVEL_YELLOW,function(j){return codeAt(j)===95;});
  scan('hail',LEVEL_RED,function(j){var c=codeAt(j);return c===96||c===99;});
  scan('rain',LEVEL_YELLOW,function(j){var c=codeAt(j);return c===65||c===82;});
  scan('snow',LEVEL_YELLOW,function(j){return codeAt(j)===75;});
  scan('ice',LEVEL_RED,function(j){var c=codeAt(j);return c===66||c===67;});

  /* Порывы ветра (данные — км/ч). */
  scan('gust',LEVEL_RED,function(j){var g=gustAt(j);return finite(g)&&g>=18;},gustAt);
  scan('gust',LEVEL_YELLOW,function(j){var g=gustAt(j);return finite(g)&&g>=14;},gustAt);

  /* УФ-индекс (шкала ВОЗ). */
  scan('uv',LEVEL_RED,function(j){var u=uvAt(j);return finite(u)&&u>=11;},uvAt);
  scan('uv',LEVEL_YELLOW,function(j){var u=uvAt(j);return finite(u)&&u>=8;},uvAt);

  /* US AQI: почасовой ряд качества воздуха, выровненный по времени. */
  var aq=null;
  try{
    var aqh=data.yasnoAqiHourly;
    if(aqh&&aqh.time&&aqh.us_aqi&&aqh.time.length){
      var map={};
      for(var a=0;a<aqh.time.length;a++)map[+aqh.time[a]]=+aqh.us_aqi[a];
      var hits=[];
      for(var b=0;b<idx.length;b++){
        var tt=+h.time[idx[b]],vv=map[tt];
        if(finite(vv)&&vv>=0)hits.push([tt,vv]);
      }
      if(hits.length){
        var worst=-Infinity;
        for(var c=0;c<hits.length;c++)worst=Math.max(worst,hits[c][1]);
        if(worst>=201)aq={level:LEVEL_RED,from:hits[0][0],to:hits[hits.length-1][0],value:worst};
        else if(worst>=151)aq={level:LEVEL_YELLOW,from:hits[0][0],to:hits[hits.length-1][0],value:worst};
      }
    }
  }catch(e){}
  if(!aq&&typeof state!=='undefined'&&state.aqi&&finite(+state.aqi.us_aqi)&&state.aqi.us_aqi>=151){
    var hour0=Math.floor(nowSec/3600)*3600;
    aq={level:state.aqi.us_aqi>=201?LEVEL_RED:LEVEL_YELLOW,from:hour0,to:hour0+3600,value:+state.aqi.us_aqi};
  }
  if(aq)out.push({key:'aqi',level:aq.level,from:aq.from,to:aq.to,value:aq.value});

  /* Перепад температуры ≥ 8 °C внутри окна (падение или рост). */
  try{
    var ts=[],tts=[];
    for(var d=0;d<idx.length;d++){
      var tv=+h.temperature_2m[idx[d]];
      if(finite(tv)){ts.push(tv);tts.push(+h.time[idx[d]]);}
    }
    if(ts.length>=2){
      var pmax=ts[0],pmin=ts[0],hit=-1;
      for(var e2=1;e2<ts.length;e2++){
        pmax=Math.max(pmax,ts[e2]);pmin=Math.min(pmin,ts[e2]);
        if(pmax-ts[e2]>=8||ts[e2]-pmin>=8){hit=e2;break;}
      }
      if(hit>0){
        var lo=Math.min.apply(null,ts),hi=Math.max.apply(null,ts);
        out.push({key:'tempdrop',level:LEVEL_YELLOW,from:tts[0],to:tts[hit],value:Math.abs(hi-lo)});
      }
    }
  }catch(e){}

  /* Один пункт на тип: оставляем максимальный уровень. */
  var best={};
  for(var f=0;f<out.length;f++){
    var it=out[f];
    if(!best[it.key]||it.level>best[it.key].level)best[it.key]=it;
  }
  var items=Object.keys(best).map(function(k){return best[k];});
  items.sort(function(a,b){ return (b.level-a.level)||(a.from-b.from); });

  var level=LEVEL_NONE;
  for(var g=0;g<items.length;g++)level=Math.max(level,items[g].level);
  cache={has:true,level:level,count:items.length,items:items,tz:tz};
}

/* ===== UI ===== */
var LEVEL_CLASS=['0','1','2'];
function escHtml(s){
  return String(s).replace(/[&<>"']/g,function(ch){
    return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch];
  });
}
function fmtClock(sec){
  if(!finite(sec))return '—';
  try{
    if(typeof formatClockTime==='function')return formatClockTime(new Date(sec*1000),cache.tz||null,false);
  }catch(e){}
  var d=new Date(sec*1000);
  var hh=String(d.getHours()).padStart(2,'0'),mm=String(d.getMinutes()).padStart(2,'0');
  return hh+':'+mm;
}
function itemRange(a){
  return alertsText('range').replace('{1}',fmtClock(a.from)).replace('{2}',fmtClock(a.to));
}
function itemValue(a){
  if(a.key==='gust'&&finite(a.value))return ' · '+Math.round(a.value)+' '+alertsText('ms');
  if(a.key==='uv'&&finite(a.value))return ' · UV '+Math.round(a.value);
  if(a.key==='aqi'&&finite(a.value))return ' · AQI '+Math.round(a.value);
  if(a.key==='tempdrop'&&finite(a.value))return ' · '+Math.round(Math.abs(a.value))+'°';
  return '';
}

function buildUI(){
  try{
    var style=document.createElement('style');
    style.textContent=
      '#alertsBadge{display:inline-flex;align-items:center;gap:7px;height:32px;padding:0 13px;border-radius:999px;border:1px solid var(--line,rgba(160,215,255,.14));background:rgba(6,18,30,.55);color:var(--ink,#eef7ff);font:600 13px var(--body,system-ui);cursor:pointer;flex:none;vertical-align:middle;transition:transform .25s,border-color .25s,box-shadow .25s}'
      +'#alertsBadge:is(:hover,:focus-visible){transform:translateY(-2px);border-color:rgba(255,209,102,.5);box-shadow:0 8px 20px rgba(0,0,0,.33);outline:none}'
      +'#alertsBadge:active{transform:none}'
      +'#alertsBadge svg{width:15px;height:15px;flex:none}'
      +'#alertsBadge[data-level="0"] svg{fill:#39d353}'
      +'#alertsBadge[data-level="1"]{border-color:rgba(255,209,102,.45)}#alertsBadge[data-level="1"] svg{fill:#ffd166}'
      +'#alertsBadge[data-level="2"]{border-color:rgba(255,137,140,.55)}#alertsBadge[data-level="2"] svg{fill:#ff898c}'
      +'#alertsBadge b{font:700 12px var(--body,system-ui);color:var(--ink,#eef7ff);min-width:1ch}'
      +'.senior-mode #alertsBadge{height:40px;padding:0 15px;font-size:17px}.senior-mode #alertsBadge svg{width:18px;height:18px}'
      +'#alertsModal{color:var(--ink,#eef7ff);background:#091e30;border:1px solid var(--line,rgba(160,215,255,.14));border-radius:24px;width:min(480px,calc(100% - 24px));max-height:calc(100vh - 32px);max-height:calc(100dvh - 32px);margin:auto;padding:0;overflow:auto;overscroll-behavior:contain;box-shadow:0 24px 80px rgba(0,0,0,.53);text-align:start}'
      +'#alertsModal::backdrop{background:rgba(2,12,25,.73);backdrop-filter:blur(6px)}'
      +'#alertsClose{min-width:44px;min-height:44px;border-radius:12px;background:rgba(255,255,255,.07);font-size:20px}'
      +'#alertsModal .alerts-sub{font:500 13px var(--body,system-ui);color:var(--mut,#a6c3d6);margin:0 0 14px}'
      +'.alerts-item{display:flex;gap:12px;align-items:flex-start;padding:12px 14px;border:1px solid var(--line,rgba(160,215,255,.14));border-radius:14px;background:#102c42;margin-bottom:10px}'
      +'.alerts-item .alerts-tri{width:18px;height:18px;flex:none;margin-top:3px}'
      +'.alerts-item[data-level="0"] .alerts-tri{fill:#39d353}'
      +'.alerts-item[data-level="1"] .alerts-tri{fill:#ffd166}'
      +'.alerts-item[data-level="2"]{border-color:rgba(255,137,140,.45)}'
      +'.alerts-item[data-level="2"] .alerts-tri{fill:#ff898c}'
      +'.alerts-name{display:block;font:600 15px var(--body,system-ui);color:var(--ink,#eef7ff);overflow-wrap:anywhere}'
      +'.alerts-window{display:block;font:500 12.5px var(--body,system-ui);color:var(--acc2,#8fd8ff);margin-top:3px}'
      +'.alerts-advice{margin:6px 0 0;font:400 13px/1.55 var(--body,system-ui);color:var(--mut,#a6c3d6);overflow-wrap:anywhere}'
      +'.alerts-source{margin:4px 0 0;font:400 11.5px/1.5 var(--body,system-ui);color:var(--mut,#a6c3d6);overflow-wrap:anywhere}'
      +'.senior-mode #alertsModal .alerts-name{font-size:19px}.senior-mode #alertsModal .alerts-window{font-size:16px}.senior-mode #alertsModal .alerts-advice{font-size:17px}.senior-mode #alertsModal .alerts-source{font-size:15px}';
    document.head.appendChild(style);

    var badge=document.createElement('button');
    badge.type='button';badge.id='alertsBadge';badge.dataset.level='0';
    badge.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 2 20h20Z"/></svg><b id="alertsCount"></b>';
    var heading=document.querySelector('.city-heading');
    if(heading)heading.appendChild(badge);

    var modal=document.createElement('dialog');
    modal.id='alertsModal';
    modal.setAttribute('aria-labelledby','alertsTitle');
    modal.innerHTML='<div class="settings-head"><h2 id="alertsTitle"></h2><button id="alertsClose" type="button">✕</button></div>'
      +'<div class="settings-body"><p class="alerts-sub" id="alertsSub"></p><div id="alertsList"></div>'
      +'<p class="alerts-source" id="alertsSource"></p></div>';
    document.body.appendChild(modal);

    if(window.YasnoMotion&&typeof YasnoMotion.setupDialog==='function'){
      try{YasnoMotion.setupDialog(modal);}catch(e){}
    }
    badge.addEventListener('click',function(){
      renderModal();
      try{ modal.showModal(); }catch(e){ modal.setAttribute('open',''); }
    });
    var closeBtn=document.getElementById('alertsClose');
    if(closeBtn)closeBtn.addEventListener('click',function(){
      if(window.YasnoMotion&&typeof YasnoMotion.closeDialog==='function'){
        try{YasnoMotion.closeDialog(modal);return;}catch(e){}
      }
      try{modal.close();}catch(e){modal.removeAttribute('open');}
    });
    modal.addEventListener('close',function(){
      try{ if(badge.isConnected)badge.focus(); }catch(e){}
    });
  }catch(e){}
}

function renderModal(){
  var modal=document.getElementById('alertsModal');
  if(!modal)return;
  var title=document.getElementById('alertsTitle');
  if(title)title.textContent=alertsText('title');
  var sub=document.getElementById('alertsSub');
  if(sub)sub.textContent=alertsText('window');
  var src=document.getElementById('alertsSource');
  if(src)src.textContent=alertsText('source');
  var list=document.getElementById('alertsList');
  if(!list)return;
  var html='';
  if(!cache.has||!cache.items.length){
    html='<article class="alerts-item" data-level="0">'
      +'<svg viewBox="0 0 24 24" aria-hidden="true" class="alerts-tri"><path d="M12 3 2 20h20Z"/></svg>'
      +'<div><b class="alerts-name">'+escHtml(alertsText('none'))+'</b></div></article>';
  }else{
    for(var i=0;i<cache.items.length;i++){
      var a=cache.items[i];
      html+='<article class="alerts-item" data-level="'+LEVEL_CLASS[a.level]+'">'
        +'<svg viewBox="0 0 24 24" aria-hidden="true" class="alerts-tri"><path d="M12 3 2 20h20Z"/></svg>'
        +'<div><b class="alerts-name">'+escHtml(alertsText(a.key))+escHtml(itemValue(a))+'</b>'
        +'<span class="alerts-window">'+escHtml(itemRange(a))+'</span>'
        +'<p class="alerts-advice">'+escHtml(alertsText('adv_'+a.key))+'</p></div></article>';
    }
  }
  list.innerHTML=html;
}

function refreshUI(){
  try{
    var badge=document.getElementById('alertsBadge');
    if(badge){
      badge.dataset.level=String(cache.level);
      badge.hidden=!cache.has;
      var count=document.getElementById('alertsCount');
      if(count)count.textContent=(cache.level>0&&cache.count>0)?String(cache.count):'';
      var label=cache.level>0?(alertsText('title')+' · '+cache.count):alertsText('none');
      badge.title=label;
      badge.setAttribute('aria-label',label);
    }
    var modal=document.getElementById('alertsModal');
    if(modal&&modal.open)renderModal();
  }catch(e){}
}

function recompute(){
  try{ computeAlerts(); }catch(e){ cache={has:false,level:0,count:0,items:[],tz:''}; }
  refreshUI();
}

/* Пересчёт при каждом обновлении погоды и качества воздуха. */
if(typeof renderAll==='function'){
  var baseRenderAll=renderAll;
  renderAll=function(){
    var out=baseRenderAll.apply(this,arguments);
    recompute();
    return out;
  };
}
if(typeof renderAQ==='function'){
  var baseRenderAQ=renderAQ;
  renderAQ=function(){
    var out=baseRenderAQ.apply(this,arguments);
    recompute();
    return out;
  };
}
/* Язык мог смениться — обновляем только тексты. */
if(typeof applyLang==='function'){
  var baseApplyLang=applyLang;
  applyLang=function(){
    var out=baseApplyLang.apply(this,arguments);
    try{refreshUI();}catch(e){}
    return out;
  };
}

buildUI();
recompute();

/* Мост для Android-сборки (android-bridge.js читает уровень опасности). */
window.YasnoAlerts={
  get:function(){ return {level:cache.level,count:cache.count,has:cache.has}; }
};
})();
