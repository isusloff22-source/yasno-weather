'use strict';
/* ============================================================
   YASNO . comfort.js — блок «Советы и рекомендации»
   Колонки: «Одежда на сейчас», «Дорога и погода», «Метеофон».
   Опора: шкалы WMO (коды погоды), ВОЗ (УФ-индекс), NOAA
   (тепловая нагрузка), Бофорта (ветер).
   Данные Open-Meteo приходят с ветром в км/ч — пороги 11/12/14 м/с
   пересчитываются из км/ч; осадки хранятся в мм и показываются
   через precipText() в выбранных пользователем единицах.
   Переводы новых ключей adv* живут в словаре i18n index.html
   (STR_EN + I18N, 13 языков) и читаются через глобальную t().
   ============================================================ */

const COMFORT_KEYS=['senior','ph','cloud','illumNow','moonReference','maximum','minimum','feelsMaximum','weeksub','advice','clothing','road','pressure','cold','warm','mild','light','umbrella','ice','wet','noIce','stable','change','unavailable','note','geoError'];

const COMFORT_COPY={
en:['Senior mode','City or place…','Cloud cover','Illumination now','Today: now; other days: local noon. Approximate calculation.','Maximum','Minimum','Feels-like maximum','daily maxima','Tips and recommendations','Clothing now','Road and weather','Pressure outlook','Very warm clothes','Warm clothes and a jacket','A light jacket','Light clothing','Bring an umbrella or waterproof outerwear','Possible ice: freezing conditions and moisture','Precipitation: surfaces may be slippery','No icing signal in this forecast','Pressure relatively stable','Marked pressure variation','Not enough data','Forecast guidance based on WMO, WHO and NOAA scales — not observed road conditions or medical advice. Pressure: today’s maximum minus minimum; noticeable from 8 hPa, sharp from 12 hPa.','Location unavailable. Check permission and connection, or search for a city.'],
ru:['Режим для старших','Город или место…','Облачность','Освещённость сейчас','Сегодня: сейчас; остальные дни: местный полдень. Приблизительный расчёт.','Максимум','Минимум','Ощущается: максимум','суточные максимумы','Советы и рекомендации','Одежда на сейчас','Дорога и погода','Метеофон','Очень тёплая одежда','Тёплая одежда и куртка','Лёгкая куртка','Лёгкая одежда','Возьмите зонт или непромокаемую одежду','Возможен гололёд: мороз и влага','Осадки: поверхность может быть скользкой','Признаков обледенения в прогнозе нет','Давление относительно стабильно','Заметный перепад давления','Недостаточно данных','Подсказки по прогнозу (шкалы WMO, ВОЗ и NOAA), а не наблюдение за дорогой и не медицинский совет. Давление: максимум минус минимум за сегодня; заметный перепад — от 8 гПа, резкий — от 12 гПа.','Не удалось определить местоположение. Проверьте разрешение и связь или найдите город.'],
es:['Modo para mayores','Ciudad o lugar…','Nubosidad','Iluminación ahora','Hoy: ahora; otros días: mediodía local. Cálculo aproximado.','Máxima','Mínima','Sensación máxima','máximas diarias','Consejos y recomendaciones','Ropa ahora','Carretera y tiempo','Presión prevista','Ropa muy abrigada','Ropa abrigada y chaqueta','Chaqueta ligera','Ropa ligera','Lleva paraguas o ropa impermeable','Posible hielo: heladas y humedad','Precipitaciones: superficie posiblemente resbaladiza','Sin indicios de hielo en el pronóstico','Presión relativamente estable','Variación notable de presión','Datos insuficientes','Orientación basada en las escalas OMM, OMS y NOAA; no es observación vial ni consejo médico. Presión: máxima menos mínima de hoy; notable desde 8 hPa, brusca desde 12 hPa.','Ubicación no disponible. Revisa permiso y conexión o busca una ciudad.'],
pt:['Modo para idosos','Cidade ou lugar…','Nebulosidade','Iluminação agora','Hoje: agora; outros dias: meio-dia local. Cálculo aproximado.','Máxima','Mínima','Sensação máxima','máximas diárias','Dicas e recomendações','Roupa agora','Estrada e tempo','Pressão prevista','Roupa muito quente','Roupa quente e casaco','Casaco leve','Roupa leve','Leve guarda-chuva ou roupa impermeável','Possível gelo: frio e umidade','Precipitação: superfície pode estar escorregadia','Sem sinal de gelo na previsão','Pressão relativamente estável','Variação acentuada da pressão','Dados insuficientes','Orientação baseada nas escalas OMM, OMS e NOAA; não é observação da estrada nem conselho médico. Pressão: máxima menos mínima de hoje; acentuada a partir de 8 hPa, brusca a partir de 12 hPa.','Localização indisponível. Confira permissão e conexão ou procure uma cidade.'],
de:['Seniorenmodus','Stadt oder Ort…','Bewölkung','Beleuchtung jetzt','Heute: jetzt; weitere Tage: Ortsmittag. Näherungsberechnung.','Maximum','Minimum','Gefühltes Maximum','Tageshöchstwerte','Tipps und Empfehlungen','Kleidung jetzt','Straße und Wetter','Luftdruckausblick','Sehr warme Kleidung','Warme Kleidung und Jacke','Leichte Jacke','Leichte Kleidung','Regenschirm oder Regenkleidung mitnehmen','Glatteis möglich: Frost und Feuchtigkeit','Niederschlag: Oberflächen eventuell rutschig','Kein Vereisungssignal in der Vorhersage','Luftdruck relativ stabil','Deutliche Luftdruckschwankung','Nicht genügend Daten','Vorhersagehinweise nach WMO-, WHO- und NOAA-Skalen; keine Straßenbeobachtung oder medizinische Beratung. Luftdruck: heutiges Maximum minus Minimum; deutlich ab 8 hPa, sprunghaft ab 12 hPa.','Standort nicht verfügbar. Berechtigung und Verbindung prüfen oder Stadt suchen.'],
fr:['Mode seniors','Ville ou lieu…','Couverture nuageuse','Illumination actuelle','Aujourd’hui : maintenant ; autres jours : midi local. Calcul approximatif.','Maximum','Minimum','Ressenti maximal','maximales quotidiennes','Conseils et recommandations','Vêtements actuels','Route et météo','Évolution de la pression','Vêtements très chauds','Vêtements chauds et veste','Veste légère','Vêtements légers','Prenez un parapluie ou un vêtement imperméable','Verglas possible : gel et humidité','Précipitations : surface potentiellement glissante','Pas de signal de gel dans les prévisions','Pression relativement stable','Variation marquée de pression','Données insuffisantes','Indications basées sur les échelles OMM, OMS et NOAA ; ni état routier observé ni avis médical. Pression : maximum moins minimum du jour ; marquée dès 8 hPa, brusque dès 12 hPa.','Position indisponible. Vérifiez autorisation et connexion ou cherchez une ville.'],
it:['Modalità anziani','Città o luogo…','Nuvolosità','Illuminazione attuale','Oggi: adesso; altri giorni: mezzogiorno locale. Calcolo approssimativo.','Massima','Minima','Percepita massima','massime giornaliere','Consigli e raccomandazioni','Abbigliamento ora','Strada e meteo','Andamento pressione','Vestiti molto caldi','Vestiti caldi e giacca','Giacca leggera','Vestiti leggeri','Porta ombrello o indumenti impermeabili','Possibile ghiaccio: gelo e umidità','Precipitazioni: superficie potenzialmente scivolosa','Nessun segnale di ghiaccio nelle previsioni','Pressione relativamente stabile','Variazione marcata di pressione','Dati insufficienti','Indicazioni basate sulle scale OMM, OMS e NOAA; non condizioni stradali osservate né consigli medici. Pressione: massima meno minima di oggi; marcata da 8 hPa, brusca da 12 hPa.','Posizione non disponibile. Controlla permesso e connessione o cerca una città.'],
ja:['シニアモード','都市・場所…','雲量','現在の照らされた割合','今日：現在、他の日：現地の正午。概算です。','最高','最低','体感最高','日ごとの最高値','ヒントとアドバイス','今の服装','道路と天気','気圧の見通し','十分に暖かい服装','暖かい服と上着','薄手の上着','軽装','傘や防水の上着を用意','凍結の可能性：氷点下と水分','降水：路面が滑りやすい可能性','予報に凍結の兆候なし','気圧は比較的安定','気圧の変動が大きい','データ不足','WMO・WHO・NOAAの基準に基づく予報の目安で、路面の実測や医療助言ではありません。気圧：今日の最高と最低の差。8 hPa以上で顕著、12 hPa以上で急変。','位置情報を取得できません。権限と接続を確認するか都市を検索してください。'],
ko:['시니어 모드','도시 또는 장소…','구름량','현재 밝은 면의 비율','오늘: 현재, 다른 날: 현지 정오. 근사 계산입니다.','최고','최저','체감 최고','일별 최고값','도움말 및 권장 사항','현재 옷차림','도로와 날씨','기압 전망','매우 따뜻한 옷','따뜻한 옷과 외투','가벼운 외투','가벼운 옷','우산이나 방수 외투를 준비하세요','결빙 가능성: 영하와 수분','강수: 표면이 미끄러울 수 있음','예보에 결빙 징후 없음','기압이 비교적 안정적','뚜렷한 기압 변화','데이터 부족','WMO.WHO.NOAA 기준에 따른 예보 참고 정보이며 실제 도로 관측이나 의학적 조언이 아닙니다. 기압: 오늘 최고와 최저의 차이. 8 hPa 이상이면 뚜렷, 12 hPa 이상이면 급변.','위치를 확인할 수 없습니다. 권한과 연결을 확인하거나 도시를 검색하세요.'],
hi:['वरिष्ठ मोड','शहर या स्थान…','बादलों का आवरण','अभी प्रकाशित भाग','आज: अभी; अन्य दिन: स्थानीय दोपहर। अनुमानित गणना।','अधिकतम','न्यूनतम','महसूस होने वाला अधिकतम','दैनिक अधिकतम','सुझाव और सलाह','अभी के कपड़े','सड़क और मौसम','वायुदाब का अनुमान','बहुत गर्म कपड़े','गर्म कपड़े और जैकेट','हल्की जैकेट','हल्के कपड़े','छाता या जलरोधी कपड़े रखें','बर्फ जमने की संभावना: ठंड और नमी','वर्षा: सतह फिसलन भरी हो सकती है','पूर्वानुमान में बर्फ जमने का संकेत नहीं','वायुदाब अपेक्षाकृत स्थिर','वायुदाब में उल्लेखनीय बदलाव','पर्याप्त डेटा नहीं','WMO, WHO और NOAA मानकों पर आधारित पूर्वानुमान जानकारी; सड़क का निरीक्षण या चिकित्सा सलाह नहीं। वायुदाब: आज का अधिकतम घटा न्यूनतम; 8 hPa से उल्लेखनीय, 12 hPa से तेज़ बदलाव।','स्थान उपलब्ध नहीं। अनुमति और कनेक्शन जाँचें या शहर खोजें।'],
id:['Mode lansia','Kota atau tempat…','Tutupan awan','Pencahayaan saat ini','Hari ini: sekarang; hari lain: tengah hari setempat. Perkiraan.','Maksimum','Minimum','Terasa maksimum','maksimum harian','Tips dan rekomendasi','Pakaian saat ini','Jalan dan cuaca','Prakiraan tekanan','Pakaian sangat hangat','Pakaian hangat dan jaket','Jaket ringan','Pakaian ringan','Bawa payung atau pakaian tahan air','Kemungkinan es: beku dan lembap','Hujan atau salju: permukaan mungkin licin','Tidak ada sinyal pembekuan dalam prakiraan','Tekanan relatif stabil','Perubahan tekanan nyata','Data tidak cukup','Panduan prakiraan berdasarkan skala WMO, WHO, dan NOAA; bukan pengamatan jalan atau saran medis. Tekanan: maksimum dikurangi minimum hari ini; nyata mulai 8 hPa, tajam mulai 12 hPa.','Lokasi tidak tersedia. Periksa izin dan koneksi atau cari kota.'],
ar:['وضع كبار السن','مدينة أو مكان…','الغطاء السحابي','الإضاءة الآن','اليوم: الآن؛ الأيام الأخرى: الظهر المحلي. حساب تقريبي.','العظمى','الصغرى','المحسوسة العظمى','القيم العظمى اليومية','نصائح وتوصيات','الملابس الآن','الطريق والطقس','توقع الضغط','ملابس دافئة جدًا','ملابس دافئة وسترة','سترة خفيفة','ملابس خفيفة','خذ مظلة أو ملابس مقاومة للماء','احتمال جليد: تجمد ورطوبة','هطول: قد يكون السطح زلقًا','لا توجد إشارة تجمد في التوقع','الضغط مستقر نسبيًا','تغير ملحوظ في الضغط','بيانات غير كافية','إرشادات توقعات وفق مقاييس WMO وWHO وNOAA، وليست رصدًا للطريق أو نصيحة طبية. الضغط: العظمى ناقص الصغرى اليوم؛ ملحوظ من 8 hPa، حاد من 12 hPa.','الموقع غير متاح. تحقق من الإذن والاتصال أو ابحث عن مدينة.'],
tr:['Yaşlı modu','Şehir veya yer…','Bulutluluk','Şimdiki aydınlanma','Bugün: şimdi; diğer günler: yerel öğle. Yaklaşık hesaplama.','En yüksek','En düşük','Hissedilen en yüksek','günlük en yüksekler','İpuçları ve öneriler','Şimdiki giyim','Yol ve hava','Basınç görünümü','Çok sıcak tutan giysiler','Sıcak giysiler ve mont','Hafif ceket','Hafif giysiler','Şemsiye veya su geçirmez giysi alın','Buzlanma olası: don ve nem','Yağış: yüzey kaygan olabilir','Tahminde buzlanma işareti yok','Basınç nispeten sabit','Belirgin basınç değişimi','Yetersiz veri','WMO, WHO ve NOAA ölçeklerine dayalı tahmin bilgisi; gözlemlenen yol durumu veya tıbbi tavsiye değildir. Basınç: bugünün en yükseği eksi en düşüğü; 8 hPa ve üzeri belirgin, 12 hPa ve üzeri keskin değişim.','Konum kullanılamıyor. İzin ve bağlantıyı kontrol edin veya şehir arayın.']
};

function comfortText(key){
const row=COMFORT_COPY[LANG]||COMFORT_COPY.en;
const i=COMFORT_KEYS.indexOf(key);
return (i>=0&&row[i])||key;
}

let seniorEnabled=false;
try{seniorEnabled=localStorage.getItem('yasno-senior')==='1';}catch(e){}
document.documentElement.classList.toggle('senior-mode',seniorEnabled);

function refreshComfortUI(){
const set=(id,key)=>{const el=document.getElementById(id);if(el)el.textContent=comfortText(key);};
set('seniorLabel','senior');set('adviceTitle','advice');set('clothingTitle','clothing');set('roadTitle','road');set('pressureTitle','pressure');set('adviceNote','note');set('moonReference','moonReference');
const clearNames={en:'Clear search',ru:'Очистить поиск',es:'Borrar búsqueda',pt:'Limpar pesquisa',de:'Suche löschen',fr:'Effacer la recherche',it:'Cancella ricerca',ja:'検索を消去',ko:'검색 지우기',hi:'खोज साफ़ करें',id:'Hapus pencarian',ar:'مسح البحث',tr:'Aramayı temizle'};
const clear=document.getElementById('clear');
if(clear){clear.setAttribute('aria-label',clearNames[LANG]||clearNames.en);clear.title=clearNames[LANG]||clearNames.en;}
const b=document.getElementById('seniorToggle');
if(b){b.title=comfortText('senior');b.setAttribute('aria-label',b.title);b.setAttribute('aria-pressed',String(seniorEnabled));}
const qEl=document.getElementById('q');if(qEl)qEl.placeholder=comfortText('ph');
const cloud=document.querySelector('[data-i18n="clear"]');if(cloud)cloud.textContent=comfortText('cloud');
const ws=document.querySelector('[data-i18n="weeksub"]');if(ws)ws.textContent=comfortText('weeksub');
const ld=document.querySelector('.legend [data-i18n="legDay"]');if(ld)ld.textContent=comfortText('maximum');
const lf=document.querySelector('.legend [data-i18n="legFeel"]');if(lf)lf.textContent=comfortText('feelsMaximum');
}

document.addEventListener('DOMContentLoaded',()=>{
const btn=document.getElementById('seniorToggle');
if(btn)btn.addEventListener('click',()=>{
seniorEnabled=!seniorEnabled;
document.documentElement.classList.toggle('senior-mode',seniorEnabled);
try{localStorage.setItem('yasno-senior',seniorEnabled?'1':'0');}catch(e){}
refreshComfortUI();
if(typeof state!=='undefined'&&state.data&&typeof renderChart==='function')renderChart(state.data);
});
// Качество воздуха приходит отдельным запросом уже после renderAll.
// Обновляем «Метеофон» сразу после каждой отрисовки AQI — без правок index.html.
const baseAQ=window.renderAQ;
if(typeof baseAQ==='function'&&!baseAQ._yasnoComfort){
const wrapped=function(){
const out=baseAQ.apply(this,arguments);
try{if(typeof state!=='undefined'&&state.data)renderComfort(state.data);}catch(e){}
return out;
};
wrapped._yasnoComfort=true;
window.renderAQ=wrapped;
}
});

/* Пороги ветра в м/с; исходные данные Open-Meteo — км/ч. */
const COMFORT_KMH_TO_MS=1/3.6;

function renderComfort(data){
const c=data.current||{},h=data.hourly||{};
const finite=Number.isFinite;
const put=(id,s)=>{const el=document.getElementById(id);if(el)el.textContent=s;};

// Устаревший офлайн-кэш: советы не выдумываем.
if(state.cached&&(String(c.time||'').slice(0,10)!==cityHourKey(data.timezone).slice(0,10)||!finite(c.epoch)||Date.now()-c.epoch>3600000)){
for(const id of ['clothingAdvice','roadAdvice','pressureAdvice'])put(id,comfortText('unavailable'));
return;
}

let idx=hourIndex(h,c.epoch);
if(idx<0)idx=hourIndex(h);
const at=arr=>idx>=0&&Array.isArray(arr)&&finite(arr[idx])?arr[idx]:null;

const feels=c.apparent_temperature;   // ступени одежды и тепловой стресс
const temp=c.temperature_2m;          // тип осадков и дорожные риски — по фактической T
const code=c.weather_code;
const precip=finite(c.precipitation)?c.precipitation:at(h.precipitation);
const vis=finite(c.visibility)?c.visibility:at(h.visibility);
const hum=c.relative_humidity_2m;
const dew=at(h.dew_point_2m);
const gustMs=finite(c.wind_gusts_10m)?c.wind_gusts_10m*COMFORT_KMH_TO_MS:null;
const windMs=finite(c.wind_speed_10m)?c.wind_speed_10m*COMFORT_KMH_TO_MS:null;
const snowfall=finite(c.snowfall)?c.snowfall:at(h.snowfall);

const inWMO=(a,b)=>finite(code)&&code>=a&&code<=b;
const stormCode=inWMO(95,99);
const heavyCode=code===65||code===81||code===82||stormCode;
const rainCode=inWMO(51,55)||code===61||code===63||code===80;
const freezeCode=inWMO(56,57)||inWMO(66,69);
const snowCode=inWMO(71,77)||code===85||code===86;
const precipCode=inWMO(51,99);
const snowNow=snowCode||(finite(snowfall)&&snowfall>0);
const wetNow=precipCode||snowNow||(finite(precip)&&precip>0);
const rainNow=rainCode||code===65||code===81||code===82||(finite(precip)&&precip>0&&finite(temp)&&temp>2&&!snowNow&&!freezeCode);
const wind11=(gustMs!==null&&gustMs>=11)||(windMs!==null&&windMs>=11);
const gust12=gustMs!==null&&gustMs>=12;
const gust14=(gustMs!==null&&gustMs>=14)||(windMs!==null&&windMs>=13.9); // Бофорт 7+
const fogNow=(finite(vis)&&vis<1000)||code===45||code===48;
// Количество осадков добавляем только когда оно реально измерено (> 0).
const amount=finite(precip)&&precip>0?' ('+precipText(precip)+')':'';

/* ===== 1) Одежда на сейчас: 9 ступеней по ощущаемой температуре ===== */
let clothing=comfortText('unavailable');
if(finite(feels)){
clothing=t(
feels<=-20?'advWearExtreme':
feels<=-10?'advWearSevere':
feels<=-2?'advWearFrost':
feels<=4?'advWearZero':
feels<=12?'advWearCool':
feels<=19?'advWearFresh':
feels<=26?'advWearComfort':
feels<=31?'advWearHot':'advWearScorch');
let gear='';
if(heavyCode||(rainNow&&wind11))gear=t('advGearStorm')+amount;
else if(rainCode&&finite(temp)&&temp>2)gear=t('advGearUmbrella')+amount;
else if(freezeCode||(snowNow&&finite(temp)&&temp>=-2&&temp<=3))gear=t('advGearWetSnow')+amount;
else if(snowCode&&finite(temp)&&temp<-2)gear=t('advGearSnow')+amount;
else if(!wetNow&&gustMs!==null&&gustMs>=11)gear=t('advGearWind');
if(gear)clothing+=' . '+gear;
}
put('clothingAdvice',clothing);

/* ===== 2) Дорога и погода: строгий приоритет опасности =====
   Гололёд возможен только около нуля и ниже (T ≤ +3 °C);
   при тёплой погоде он не упоминается никогда. */
const roadFreeze=(code===56||code===57||code===66||code===67)&&(!finite(temp)||temp<=3);
const iceWet=wetNow&&finite(temp)&&temp>=-4&&temp<=3;
const condensation=finite(temp)&&temp>=-3&&temp<=2&&finite(hum)&&hum>=88&&finite(dew)&&temp-dew<=1.5;
let road;
if(stormCode)road=t('advRoadStorm');
else if(roadFreeze||iceWet||condensation)road=t(fogNow?'advRoadIceFog':'advRoadIce');
else if(code===75||code===86||((snowCode||snowNow)&&gust12))road=t('advRoadBlizzard');
else if((code===71||code===73||code===77||code===85)&&finite(temp)&&temp<-4)road=t('advRoadSnow');
else if(finite(vis)&&vis<200)road=t('advRoadFogDense');
else if(fogNow)road=t('advRoadFog');
else if(finite(vis)&&vis<3000)road=t('advRoadMist');
else if(finite(temp)&&temp>3&&((finite(precip)&&precip>=4)||code===65||code===81||code===82))road=t('advRoadDownpour');
else if(finite(temp)&&temp>3&&((finite(precip)&&precip>0)||rainCode))road=t('advRoadRain');
else if(gust14)road=t('advRoadWind');
else road=t('advRoadDry');
put('roadAdvice',road);

/* ===== 3) Метеофон: давление + УФ (ВОЗ) + воздух + духота (NOAA) ===== */
const today=String(c.time||'').slice(0,10);
const samples=(h.time||[]).map((tt,i)=>String(tt).slice(0,10)===today?h.pressure_msl?.[i]:null).filter(finite);
const complete=dailyMean(h,'pressure_msl',today,data.timezone)!=null&&samples.length>0;
const low=complete?Math.min(...samples):null;
const high=complete?Math.max(...samples):null;
const range=finite(low)&&finite(high)&&high>=low?high-low:null;
let meta=range===null?comfortText('unavailable'):t(range>=12?'advPressJump':range>=8?'advPressShift':'advPressStable')+' . Δ '+fmt1(range)+' '+t('hpa');
const uv=at(h.uv_index);
if(Number(c.is_day)===1&&uv!==null&&uv>=6)meta+=' . '+t(uv>=8?'advUvDanger':'advUvHigh').replace('__X__',fmt1(uv));
const aq=state.aqi;
if(aq&&((finite(aq.us_aqi)&&aq.us_aqi>100)||(finite(aq.european_aqi)&&aq.european_aqi>60)))meta+=' . '+t('advAirPoor');
if(finite(feels)&&feels>=33)meta+=' . '+t('advHeatStress');
put('pressureAdvice',meta);
}