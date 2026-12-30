'use strict';
/* ============================================================
   YASNO · comfort.js — блок «Советы и рекомендации»
   Колонки: «Одежда на сейчас», «Дорога и погода», «Метеофон».
   Опора: шкалы WMO (коды погоды), ВОЗ (УФ-индекс), NOAA
   (тепловая нагрузка), Бофорта (ветер).
   Данные Open-Meteo приходят с ветром в км/ч — пороги 11/12/14 м/с
   пересчитываются из км/ч; осадки хранятся в мм и показываются
   через precipText() в выбранных пользователем единицах.
   Переводы adv* встроены сюда (13 языков) и работают сразу.
   Если те же ключи добавлены в словарь i18n index.html —
   приоритет у словаря, встроенные строки служат запасными.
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
ko:['시니어 모드','도시 또는 장소…','구름량','현재 밝은 면의 비율','오늘: 현재, 다른 날: 현지 정오. 근사 계산입니다.','최고','최저','체감 최고','일별 최고값','도움말 및 권장 사항','현재 옷차림','도로와 날씨','기압 전망','매우 따뜻한 옷','따뜻한 옷과 외투','가벼운 외투','가벼운 옷','우산이나 방수 외투를 준비하세요','결빙 가능성: 영하와 수분','강수: 표면이 미끄러울 수 있음','예보에 결빙 징후 없음','기압이 비교적 안정적','뚜렷한 기압 변화','데이터 부족','WMO·WHO·NOAA 기준에 따른 예보 참고 정보이며 실제 도로 관측이나 의학적 조언이 아닙니다. 기압: 오늘 최고와 최저의 차이. 8 hPa 이상이면 뚜렷, 12 hPa 이상이면 급변.','위치를 확인할 수 없습니다. 권한과 연결을 확인하거나 도시를 검색하세요.'],
hi:['वरिष्ठ मोड','शहर या स्थान…','बादलों का आवरण','अभी प्रकाशित भाग','आज: अभी; अन्य दिन: स्थानीय दोपहर। अनुमानित गणना।','अधिकतम','न्यूनतम','महसूस होने वाला अधिकतम','दैनिक अधिकतम','सुझाव और सलाह','अभी के कपड़े','सड़क और मौसम','वायुदाब का अनुमान','बहुत गर्म कपड़े','गर्म कपड़े और जैकेट','हल्की जैकेट','हल्के कपड़े','छाता या जलरोधी कपड़े रखें','बर्फ जमने की संभावना: ठंड और नमी','वर्षा: सतह फिसलन भरी हो सकती है','पूर्वानुमान में बर्फ जमने का संकेत नहीं','वायुदाब अपेक्षाकृत स्थिर','वायुदाब में उल्लेखनीय बदलाव','पर्याप्त डेटा नहीं','WMO, WHO और NOAA मानकों पर आधारित पूर्वानुमान जानकारी; सड़क का निरीक्षण या चिकित्सा सलाह नहीं। वायुदाब: आज का अधिकतम घटा न्यूनतम; 8 hPa से उल्लेखनीय, 12 hPa से तेज़ बदलाव।','स्थान उपलब्ध नहीं। अनुमति और कनेक्शन जाँचें या शहर खोजें।'],
id:['Mode lansia','Kota atau tempat…','Tutupan awan','Pencahayaan saat ini','Hari ini: sekarang; hari lain: tengah hari setempat. Perkiraan.','Maksimum','Minimum','Terasa maksimum','maksimum harian','Tips dan rekomendasi','Pakaian saat ini','Jalan dan cuaca','Prakiraan tekanan','Pakaian sangat hangat','Pakaian hangat dan jaket','Jaket ringan','Pakaian ringan','Bawa payung atau pakaian tahan air','Kemungkinan es: beku dan lembap','Hujan atau salju: permukaan mungkin licin','Tidak ada sinyal pembekuan dalam prakiraan','Tekanan relatif stabil','Perubahan tekanan nyata','Data tidak cukup','Panduan prakiraan berdasarkan skala WMO, WHO, dan NOAA; bukan pengamatan jalan atau saran medis. Tekanan: maksimum dikurangi minimum hari ini; nyata mulai 8 hPa, tajam mulai 12 hPa.','Lokasi tidak tersedia. Periksa izin dan koneksi atau cari kota.'],
ar:['وضع كبار السن','مدينة أو مكان…','الغطاء السحابي','الإضاءة الآن','اليوم: الآن؛ الأيام الأخرى: الظهر المحلي. حساب تقريبي.','العظمى','الصغرى','المحسوسة العظمى','القيم العظمى اليومية','نصائح وتوصيات','الملابس الآن','الطريق والطقس','توقع الضغط','ملابس دافئة جدًا','ملابس دافئة وسترة','سترة خفيفة','ملابس خفيفة','خذ مظلة أو ملابس مقاومة للماء','احتمال جليد: تجمد ورطوبة','هطول: قد يكون السطح زلقًا','لا توجد إشارة تجمد في التوقع','الضغط مستقر نسبيًا','تغير ملحوظ في الضغط','بيانات غير كافية','إرشادات توقعات وفق مقاييس WMO وWHO وNOAA، وليست رصدًا للطريق أو نصيحة طبية. الضغط: العظمى ناقص الصغرى اليوم؛ ملحوظ من 8 hPa، حاد من 12 hPa.','الموقع غير متاح. تحقق من الإذن والاتصال أو ابحث عن مدينة.'],
tr:['Yaşlı modu','Şehir veya yer…','Bulutluluk','Şimdiki aydınlanma','Bugün: şimdi; diğer günler: yerel öğle. Yaklaşık hesaplama.','En yüksek','En düşük','Hissedilen en yüksek','günlük en yüksekler','İpuçları ve öneriler','Şimdiki giyim','Yol ve hava','Basınç görünümü','Çok sıcak tutan giysiler','Sıcak giysiler ve mont','Hafif ceket','Hafif giysiler','Şemsiye veya su geçirmez giysi alın','Buzlanma olası: don ve nem','Yağış: yüzey kaygan olabilir','Tahminde buzlanma işareti yok','Basınç nispeten sabit','Belirgin basınç değişimi','Yetersiz veri','WMO, WHO ve NOAA ölçeklerine dayalı tahmin bilgisi; gözlemlenen yol durumu veya tıbbi tavsiye değildir. Basınç: bugünün en yükseği eksi en düşüğü; 8 hPa ve üzeri belirgin, 12 hPa ve üzeri keskin değişim.','Konum kullanılamıyor. İzin ve bağlantıyı kontrol edin veya şehir arayın.']
};

/* ===== Тексты советов: 33 ключа × 13 языков ===== */
const ADVICE_KEYS=['advWearExtreme','advWearSevere','advWearFrost','advWearZero','advWearCool','advWearFresh','advWearComfort','advWearHot','advWearScorch','advGearStorm','advGearUmbrella','advGearWetSnow','advGearSnow','advGearWind','advRoadStorm','advRoadIceFog','advRoadIce','advRoadBlizzard','advRoadSnow','advRoadFogDense','advRoadFog','advRoadMist','advRoadDownpour','advRoadRain','advRoadWind','advRoadDry','advPressJump','advPressShift','advPressStable','advUvHigh','advUvDanger','advAirPoor','advHeatStress'];

const ADVICE_COPY={
en:['Extreme cold: layered clothing, thermal base layer, scarf, hat and mittens','Severe frost: warm down jacket, hat, scarf and gloves','Frost: winter jacket, hat and gloves','Near freezing: insulated jacket and headwear','Cool: transitional jacket or coat','Fresh: light jacket, windbreaker or hoodie','Comfortable: light everyday clothing','Hot: light breathable clothing in natural fabrics','Scorching heat: light loose clothing and a hat','Reliable raincoat and waterproof footwear','Take an umbrella or raincoat','Waterproof jacket and non-slip footwear','Warm windproof clothing with a hood','Windproof outer layer','Thunderstorm (hail possible): downpour, gusts and reduced visibility','Wet snow and fog: slippery with poor visibility','Near freezing with moisture: high risk of black ice and slush','Heavy snow / blizzard: drifts, packed snow and poor visibility','Snow and frost: packed snow possible, keep your distance','Very dense fog: visibility under 200 m, extreme caution','Dense fog: visibility up to 1 km, use fog lights','Mist / fog: reduced visibility','Heavy rain: puddles, aquaplaning risk and reduced visibility','Rain: wet road surface, increase following distance','Strong gusts: possible crosswind drift on highways','Dry surface, good visibility','Sharp pressure swing','Noticeable pressure change','Pressure relatively stable','High UV (__X__): sun protection and SPF sunscreen needed','Dangerous UV (__X__): avoid direct sun','Elevated air pollution','High heat stress: drink more water'],
ru:['Экстремальный мороз: многослойная одежда, термобельё, шарф, шапка и варежки','Сильный мороз: тёплый пуховик, шапка, шарф и перчатки','Мороз: зимняя куртка, шапка и перчатки','Около нуля: утеплённая куртка и головной убор','Прохладно: демисезонная куртка или пальто','Свежо: лёгкая куртка, ветровка или худи','Комфортно: лёгкая повседневная одежда','Жарко: лёгкая дышащая одежда из натуральных тканей','Сильный зной: светлая свободная одежда и головной убор','Надёжный дождевик и непромокаемая обувь','Возьмите зонт или дождевик','Непромокаемая куртка и нескользящая обувь','Тёплая непродуваемая одежда с капюшоном','Ветрозащитная верхняя одежда','Гроза (возможен град): ливень, порывы ветра и снижение видимости','Мокрый снег и туман: скользко и плохая видимость','Около нуля и влага: высок риск гололедицы и слякоти','Сильный снег / метель: заносы, накат и плохая видимость','Снег и мороз: возможен снежный накат, держите дистанцию','Очень густой туман: видимость менее 200 м, предельно осторожно','Густой туман: видимость до 1 км, включите противотуманные фары','Дымка / туман: видимость снижена','Сильный дождь: лужи, риск аквапланирования и снижение видимости','Дождь: влажное дорожное покрытие, увеличьте дистанцию','Сильные порывы ветра: возможен боковой снос на трассе','Покрытие сухое, видимость хорошая','Резкий скачок давления','Заметный перепад давления','Давление относительно стабильно','Высокий УФ (__X__): нужна защита от солнца и крем SPF','Опасный УФ (__X__): избегайте прямого солнца','Повышенное загрязнение воздуха','Высокая тепловая нагрузка: пейте больше воды'],
es:['Frío extremo: ropa por capas, camiseta térmica, bufanda, gorro y manoplas','Helada fuerte: plumífero abrigado, gorro, bufanda y guantes','Helada: chaqueta de invierno, gorro y guantes','Cerca de cero: chaqueta abrigada y gorro','Fresco: chaqueta de entretiempo o abrigo','Fresquito: chaqueta ligera, cortavientos o sudadera','Agradable: ropa ligera de diario','Calor: ropa ligera y transpirable de tejidos naturales','Calor intenso: ropa clara y holgada y sombrero','Chubasquero fiable y calzado impermeable','Lleva paraguas o chubasquero','Chaqueta impermeable y calzado antideslizante','Ropa abrigada y cortavientos con capucha','Prenda exterior cortavientos','Tormenta (posible granizo): aguacero, rachas y menor visibilidad','Aguanieve y niebla: resbaladizo y mala visibilidad','Cerca de cero y humedad: alto riesgo de hielo y aguanieve','Nieve intensa / ventisca: acumulaciones, nieve compactada y mala visibilidad','Nieve y helada: posible nieve compactada, mantén la distancia','Niebla muy densa: visibilidad inferior a 200 m, extrema la precaución','Niebla densa: visibilidad de hasta 1 km, enciende las antiniebla','Neblina / niebla: visibilidad reducida','Lluvia intensa: charcos, riesgo de aquaplaning y menor visibilidad','Lluvia: calzada mojada, aumenta la distancia de seguridad','Rachas fuertes: posible desvío lateral en carretera','Calzada seca, buena visibilidad','Cambio brusco de presión','Variación notable de presión','Presión relativamente estable','UV alto (__X__): necesitas protección solar y crema SPF','UV peligroso (__X__): evita el sol directo','Contaminación del aire elevada','Alta carga térmica: bebe más agua'],
pt:['Frio extremo: roupas em camadas, segunda pele térmica, cachecol, gorro e luvas','Geada forte: casaco de plumas quente, gorro, cachecol e luvas','Geada: jaqueta de inverno, gorro e luvas','Perto de zero: jaqueta acolchoada e gorro','Fresco: jaqueta de meia-estação ou casaco','Fresquinho: jaqueta leve, corta-vento ou moletom','Agradável: roupas leves do dia a dia','Calor: roupas leves e respiráveis de tecidos naturais','Calor intenso: roupas claras e folgadas e chapéu','Capa de chuva confiável e calçado impermeável','Leve guarda-chuva ou capa de chuva','Jaqueta impermeável e calçado antiderrapante','Roupa quente e corta-vento com capuz','Camada externa corta-vento','Trovoada (possível granizo): aguaceiro, rajadas e visibilidade reduzida','Neve molhada e neblina: escorregadio e pouca visibilidade','Perto de zero e umidade: alto risco de gelo e lama de neve','Neve forte / nevasca: acúmulos, neve compactada e pouca visibilidade','Neve e geada: possível neve compactada, mantenha distância','Neblina muito densa: visibilidade abaixo de 200 m, cuidado máximo','Neblina densa: visibilidade de até 1 km, ligue os faróis de neblina','Névoa / neblina: visibilidade reduzida','Chuva forte: poças, risco de aquaplanagem e visibilidade reduzida','Chuva: pista molhada, aumente a distância','Rajadas fortes: possível desvio lateral na rodovia','Pista seca, boa visibilidade','Mudança brusca de pressão','Variação acentuada da pressão','Pressão relativamente estável','UV alto (__X__): precisa de proteção solar e protetor SPF','UV perigoso (__X__): evite o sol direto','Poluição do ar elevada','Alta carga térmica: beba mais água'],
de:['Extreme Kälte: Kleidung im Zwiebellook, Thermounterwäsche, Schal, Mütze und Fäustlinge','Strenger Frost: warmer Daunenmantel, Mütze, Schal und Handschuhe','Frost: Winterjacke, Mütze und Handschuhe','Um den Gefrierpunkt: gefütterte Jacke und Kopfbedeckung','Kühl: Übergangsjacke oder Mantel','Frisch: leichte Jacke, Windbreaker oder Hoodie','Angenehm: leichte Alltagskleidung','Heiß: leichte, atmungsaktive Kleidung aus Naturfasern','Große Hitze: helle, lockere Kleidung und Kopfbedeckung','Zuverlässige Regenjacke und wasserdichte Schuhe','Regenschirm oder Regenjacke mitnehmen','Wasserdichte Jacke und rutschfeste Schuhe','Warme, winddichte Kleidung mit Kapuze','Winddichte Oberbekleidung','Gewitter (Hagel möglich): Starkregen, Böen und eingeschränkte Sicht','Schneeregen und Nebel: rutschig und schlechte Sicht','Um den Gefrierpunkt und feucht: hohes Risiko für Glatteis und Matsch','Starker Schnee / Schneesturm: Verwehungen, festgefahrener Schnee und schlechte Sicht','Schnee und Frost: festgefahrener Schnee möglich, Abstand halten','Sehr dichter Nebel: Sicht unter 200 m, äußerste Vorsicht','Dichter Nebel: Sicht bis 1 km, Nebelscheinwerfer einschalten','Dunst / Nebel: eingeschränkte Sicht','Starkregen: Pfützen, Aquaplaning-Gefahr und eingeschränkte Sicht','Regen: nasse Fahrbahn, Abstand vergrößern','Starke Böen: möglicher Seitenversatz auf der Autobahn','Trockene Fahrbahn, gute Sicht','Sprunghafter Luftdruckwechsel','Deutliche Luftdruckschwankung','Luftdruck relativ stabil','Hoher UV-Index (__X__): Sonnenschutz und SPF-Creme nötig','Gefährlicher UV-Index (__X__): direkte Sonne meiden','Erhöhte Luftverschmutzung','Hohe Hitzebelastung: mehr Wasser trinken'],
fr:['Froid extrême : vêtements multicouches, sous-vêtements thermiques, écharpe, bonnet et moufles','Fort gel : doudoune chaude, bonnet, écharpe et gants','Gel : veste d’hiver, bonnet et gants','Proche de zéro : veste chaude et couvre-chef','Frais : veste de mi-saison ou manteau','Fraîcheur : veste légère, coupe-vent ou sweat à capuche','Agréable : vêtements légers du quotidien','Chaud : vêtements légers et respirants en fibres naturelles','Forte chaleur : vêtements clairs et amples et chapeau','Imperméable fiable et chaussures étanches','Prenez un parapluie ou un imperméable','Veste imperméable et chaussures antidérapantes','Vêtements chauds et coupe-vent avec capuche','Couche extérieure coupe-vent','Orage (grêle possible) : averse, rafales et visibilité réduite','Neige fondue et brouillard : glissant et mauvaise visibilité','Proche de zéro et humide : risque élevé de verglas et de neige fondue','Neige forte / blizzard : congères, neige tassée et mauvaise visibilité','Neige et gel : neige tassée possible, gardez vos distances','Brouillard très dense : visibilité inférieure à 200 m, prudence extrême','Brouillard dense : visibilité jusqu’à 1 km, allumez les antibrouillards','Brume / brouillard : visibilité réduite','Forte pluie : flaques, risque d’aquaplaning et visibilité réduite','Pluie : chaussée mouillée, augmentez les distances','Fortes rafales : déport latéral possible sur autoroute','Chaussée sèche, bonne visibilité','Changement brusque de pression','Variation marquée de pression','Pression relativement stable','UV élevé (__X__) : protection solaire et crème SPF nécessaires','UV dangereux (__X__) : évitez le soleil direct','Pollution de l’air élevée','Forte charge thermique : buvez plus d’eau'],
it:['Freddo estremo: abbigliamento a strati, intimo termico, sciarpa, cappello e muffole','Gelo intenso: piumino caldo, cappello, sciarpa e guanti','Gelo: giacca invernale, cappello e guanti','Vicino allo zero: giacca imbottita e copricapo','Fresco: giacca di mezza stagione o cappotto','Freschino: giacca leggera, giacca a vento o felpa con cappuccio','Confortevole: abiti leggeri di tutti i giorni','Caldo: abiti leggeri e traspiranti in tessuti naturali','Caldo torrido: abiti chiari e larghi e cappello','Impermeabile affidabile e calzature impermeabili','Porta ombrello o impermeabile','Giacca impermeabile e calzature antiscivolo','Abiti caldi e antivento con cappuccio','Capo esterno antivento','Temporale (possibile grandine): acquazzone, raffiche e visibilità ridotta','Nevischio e nebbia: scivoloso e scarsa visibilità','Vicino allo zero e umido: alto rischio di ghiaccio e fanghiglia','Neve intensa / bufera: cumuli, neve compattata e scarsa visibilità','Neve e gelo: possibile neve compattata, mantieni le distanze','Nebbia fittissima: visibilità sotto 200 m, massima prudenza','Nebbia fitta: visibilità fino a 1 km, accendi i fendinebbia','Foschia / nebbia: visibilità ridotta','Pioggia intensa: pozzanghere, rischio aquaplaning e visibilità ridotta','Pioggia: asfalto bagnato, aumenta la distanza','Raffiche forti: possibile sbandamento laterale in autostrada','Asfalto asciutto, buona visibilità','Brusco sbalzo di pressione','Variazione marcata di pressione','Pressione relativamente stabile','UV alto (__X__): servono protezione solare e crema SPF','UV pericoloso (__X__): evita il sole diretto','Inquinamento atmosferico elevato','Elevato stress da calore: bevi più acqua'],
ja:['極寒：重ね着、保温肌着、マフラー、帽子、ミトン','厳寒：暖かいダウンジャケット、帽子、マフラー、手袋','氷点下：冬用ジャケット、帽子、手袋','氷点近く：中綿ジャケットと帽子','肌寒い：春秋用ジャケットまたはコート','涼しい：薄手のジャケット、ウインドブレーカー、パーカー','快適：軽い普段着','暑い：天然素材の軽く通気性のよい服','猛暑：明るい色のゆったりした服と帽子','信頼できるレインコートと防水の靴','傘またはレインコートを持参','防水ジャケットと滑りにくい靴','フード付きの暖かく防風性の服','防風のアウター','雷雨（雹の可能性）：豪雨、突風、視程低下','みぞれと霧：滑りやすく視界不良','氷点近くで湿潤：凍結路面とシャーベットの危険大','大雪／吹雪：吹きだまり、圧雪、視界不良','雪と寒さ：圧雪の可能性、車間距離を確保','非常に濃い霧：視程200 m未満、最大限の注意','濃い霧：視程1 kmまで、フォグランプを点灯','もや／霧：視程低下','大雨：水たまり、ハイドロプレーニングと視程低下に注意','雨：濡れた路面、車間距離を広げる','強い突風：高速道路で横風に流される恐れ','路面は乾燥、視界良好','気圧の急変','気圧の顕著な変化','気圧は比較的安定','高いUV指数（__X__）：日焼け対策とSPFクリームが必要','危険なUV指数（__X__）：直射日光を避ける','大気汚染が上昇','熱ストレス大：こまめに水分補給'],
ko:['극심한 추위: 겹쳐 입기, 보온 내의, 목도리, 모자, 벙어리장갑','강한 한파: 따뜻한 패딩, 모자, 목도리, 장갑','영하: 겨울 재킷, 모자, 장갑','영하 근처: 보온 재킷과 모자','쌀쌀함: 간절기 재킷 또는 코트','선선함: 얇은 재킷, 바람막이, 후드티','쾌적함: 가벼운 일상복','더움: 천연 소재의 가볍고 통기성 좋은 옷','폭염: 밝고 헐렁한 옷과 모자','튼튼한 우비와 방수 신발','우산이나 우비를 챙기세요','방수 재킷과 미끄럼 방지 신발','후드 달린 따뜻하고 방풍되는 옷','방풍 겉옷','뇌우(우박 가능): 폭우, 돌풍, 시야 감소','젖은 눈과 안개: 미끄럽고 시야 불량','영하 근처와 수분: 블랙아이스와 진눈깨비 위험 높음','폭설/눈보라: 눈더미, 다져진 눈, 시야 불량','눈과 추위: 다져진 눈 가능, 차간 거리 유지','매우 짙은 안개: 가시거리 200 m 미만, 각별히 주의','짙은 안개: 가시거리 1 km까지, 안개등 켜기','박무/안개: 시야 감소','폭우: 물웅덩이, 수막현상 위험, 시야 감소','비: 젖은 노면, 차간 거리 늘리기','강한 돌풍: 고속도로에서 측풍 밀림 가능','노면 건조, 시야 양호','기압 급변','뚜렷한 기압 변화','기압이 비교적 안정적','높은 자외선(__X__): 자외선 차단과 SPF 크림 필요','위험한 자외선(__X__): 직사광선 피하기','대기 오염 상승','높은 열 스트레스: 물을 더 마시세요'],
hi:['अत्यधिक ठंड: परतदार कपड़े, थर्मल इनरवियर, स्कार्फ, टोपी और दस्ताने','कड़ा पाला: गर्म डाउन जैकेट, टोपी, स्कार्फ और दस्ताने','पाला: सर्दियों की जैकेट, टोपी और दस्ताने','शून्य के पास: गर्म जैकेट और सिर का ढकाव','ठंडक: मध्यम मौसम की जैकेट या कोट','हल्की ठंड: हल्की जैकेट, विंडब्रेकर या हुडी','आरामदायक: हल्के रोज़मर्रा के कपड़े','गर्मी: प्राकृतिक कपड़ों के हल्के, हवादार वस्त्र','भीषण गर्मी: हल्के रंग के ढीले कपड़े और टोपी','भरोसेमंद रेनकोट और वाटरप्रूफ जूते','छाता या रेनकोट रखें','वाटरप्रूफ जैकेट और फिसलन-रोधी जूते','हुड वाली गर्म, हवा-रोधी पोशाक','हवा-रोधी ऊपरी परत','आंधी-तूफान (ओले संभव): मूसलाधार बारिश, झोंके और कम दृश्यता','गीली बर्फ और कोहरा: फिसलन और खराब दृश्यता','शून्य के पास और नमी: ब्लैक आइस और कीचड़ का बड़ा खतरा','भारी बर्फ / बर्फीला तूफान: जमाव, जमी बर्फ और खराब दृश्यता','बर्फ और पाला: जमी बर्फ संभव, दूरी बनाए रखें','बहुत घना कोहरा: दृश्यता 200 मी से कम, अत्यधिक सावधानी','घना कोहरा: दृश्यता 1 किमी तक, फॉग लाइट जलाएँ','धुंध / कोहरा: दृश्यता कम','भारी बारिश: भरे गड्ढे, हाइड्रोप्लेनिंग का खतरा और कम दृश्यता','बारिश: गीली सड़क, दूरी बढ़ाएँ','तेज़ झोंके: हाईवे पर बगल में खिसकने का खतरा','सूखी सड़क, अच्छी दृश्यता','दबाव में तेज़ उछाल','दबाव में उल्लेखनीय बदलाव','दबाव अपेक्षाकृत स्थिर','उच्च UV (__X__): धूप से बचाव और SPF क्रीम ज़रूरी','खतरनाक UV (__X__): सीधी धूप से बचें','वायु प्रदूषण बढ़ा हुआ','अधिक गर्मी का तनाव: अधिक पानी पिएँ'],
id:['Dingin ekstrem: pakaian berlapis, pakaian dalam termal, syal, topi, dan sarung tangan','Beku parah: jaket bulu angsa hangat, topi, syal, dan sarung tangan','Beku: jaket musim dingin, topi, dan sarung tangan','Sekitar nol: jaket berinsulasi dan penutup kepala','Sejuk: jaket peralihan atau mantel','Agak dingin: jaket ringan, jaket tahan angin, atau hoodie','Nyaman: pakaian harian yang ringan','Panas: pakaian ringan dan bernapas dari bahan alami','Panas terik: pakaian terang dan longgar serta topi','Jas hujan andal dan sepatu tahan air','Bawa payung atau jas hujan','Jaket tahan air dan sepatu antiselip','Pakaian hangat tahan angin berhoodie','Lapisan luar tahan angin','Badai petir (mungkin hujan es): hujan lebat, hembusan kencang, dan jarak pandang menurun','Salju basah dan kabut: licin dan jarak pandang buruk','Sekitar nol dan lembap: risiko tinggi es licin dan lumpur salju','Salju lebat / badai salju: tumpukan, salju padat, dan jarak pandang buruk','Salju dan beku: salju padat mungkin, jaga jarak','Kabut sangat tebal: jarak pandang di bawah 200 m, sangat berhati-hati','Kabut tebal: jarak pandang hingga 1 km, nyalakan lampu kabut','Kabut tipis / kabut: jarak pandang menurun','Hujan lebat: genangan, risiko aquaplaning, dan jarak pandang menurun','Hujan: permukaan jalan basah, tambah jarak aman','Hembusan kencang: mungkin terdorong ke samping di jalan tol','Jalan kering, jarak pandang baik','Lonjakan tekanan tajam','Perubahan tekanan nyata','Tekanan relatif stabil','UV tinggi (__X__): perlu pelindung matahari dan krim SPF','UV berbahaya (__X__): hindari sinar matahari langsung','Polusi udara meningkat','Beban panas tinggi: perbanyak minum air'],
ar:['برد قارس شديد: ملابس متعددة الطبقات وملابس داخلية حرارية ووشاح وقبعة وقفازات','صقيع شديد: سترة دافئة محشوة بالريش وقبعة ووشاح وقفازات','صقيع: سترة شتوية وقبعة وقفازات','قرب الصفر: سترة مبطنة وغطاء للرأس','برودة: سترة موسمية أو معطف','أجواء منعشة: سترة خفيفة أو سترة واقية من الرياح أو هودي','مريح: ملابس يومية خفيفة','حر: ملابس خفيفة تسمح بالتهوية من أقمشة طبيعية','حر شديد: ملابس فاتحة فضفاضة وقبعة','معطف مطر موثوق وحذاء مقاوم للماء','خذ مظلة أو معطف مطر','سترة مقاومة للماء وحذاء مانع للانزلاق','ملابس دافئة مقاومة للرياح مع قبعة','طبقة خارجية واقية من الرياح','عاصفة رعدية (احتمال بَرَد): أمطار غزيرة وهبات رياح وانخفاض الرؤية','ثلج رطب وضباب: انزلاق ورؤية ضعيفة','قرب الصفر مع رطوبة: خطر عالٍ للجليد الأسود والوحل الثلجي','ثلوج كثيفة / عاصفة ثلجية: تراكمات وثلج مدكوك ورؤية ضعيفة','ثلج وصقيع: احتمال ثلج مدكوك، حافظ على المسافة','ضباب كثيف جدًا: الرؤية أقل من 200 م، توخَّ أقصى الحذر','ضباب كثيف: الرؤية حتى 1 كم، شغّل أضواء الضباب','سديم / ضباب: الرؤية منخفضة','مطر غزير: برك ماء وخطر الانزلاق المائي وانخفاض الرؤية','مطر: سطح طريق مبلل، زد مسافة الأمان','هبات قوية: انحراف جانبي محتمل على الطريق السريع','الطريق جاف والرؤية جيدة','قفزة حادة في الضغط','تغير ملحوظ في الضغط','الضغط مستقر نسبيًا','أشعة فوق بنفسجية عالية (__X__): يلزم الوقاية من الشمس وكريم SPF','أشعة فوق بنفسجية خطيرة (__X__): تجنب الشمس المباشرة','تلوث الهواء مرتفع','إجهاد حراري مرتفع: اشرب مزيدًا من الماء'],
tr:['Aşırı soğuk: kat kat giysi, termal içlik, atkı, bere ve eldiven','Sert don: sıcak kuş tüyü mont, bere, atkı ve eldiven','Don: kışlık mont, bere ve eldiven','Sıfır civarı: yalıtımlı mont ve başlık','Serin: mevsimlik ceket veya palto','Hafif serin: ince ceket, rüzgarlık veya kapüşonlu','Konforlu: hafif günlük giysiler','Sıcak: doğal kumaşlardan hafif, nefes alan giysiler','Bunaltıcı sıcak: açık renkli bol giysiler ve şapka','Sağlam yağmurluk ve su geçirmez ayakkabı','Şemsiye veya yağmurluk alın','Su geçirmez ceket ve kaymaz ayakkabı','Kapüşonlu sıcak, rüzgar geçirmez giysi','Rüzgar geçirmez dış katman','Gök gürültülü fırtına (dolu olabilir): sağanak, hamleler ve düşen görüş','Islak kar ve sis: kaygan ve kötü görüş','Sıfır civarı ve nem: yüksek buzlanma ve sulu kar riski','Yoğun kar / tipi: yığınlar, sıkışmış kar ve kötü görüş','Kar ve don: sıkışmış kar olabilir, mesafeyi koruyun','Çok yoğun sis: görüş 200 m’nin altında, azami dikkat','Yoğun sis: görüş 1 km’ye kadar, sis farlarını yakın','Pus / sis: görüş azalmış','Şiddetli yağmur: birikintiler, suda kızaklama riski ve düşen görüş','Yağmur: ıslak yol yüzeyi, takip mesafesini artırın','Güçlü hamleler: otoyolda yana savrulma olabilir','Yol kuru, görüş iyi','Keskin basınç sıçraması','Belirgin basınç değişimi','Basınç nispeten sabit','Yüksek UV (__X__): güneşten korunma ve SPF krem gerekli','Tehlikeli UV (__X__): doğrudan güneşten kaçının','Hava kirliliği yükseldi','Yüksek ısı yükü: daha çok su için']
};

function comfortText(key){
const row=COMFORT_COPY[LANG]||COMFORT_COPY.en;
const i=COMFORT_KEYS.indexOf(key);
return (i>=0&&row[i])||key;
}

/* Словарь index.html имеет приоритет; встроенный перевод — запасной. */
function adviceText(key){
if(typeof t==='function'){
try{const s=t(key);if(typeof s==='string'&&s&&s!==key)return s;}catch(e){}
}
const row=ADVICE_COPY[LANG]||ADVICE_COPY.en;
const i=ADVICE_KEYS.indexOf(key);
return (i>=0&&row[i])||key;
}

let seniorEnabled=false;
try{seniorEnabled=localStorage.getItem('yasno-senior')==='1';}catch(e){}
document.documentElement.classList.toggle('senior-mode',seniorEnabled);

/* Shrink the place title until its longest word fits on one line, so a word is
   never cut in the middle. Languages without spaces wrap normally. */
function fitCityTitle(){
const title=document.getElementById('cityName'),row=title&&title.parentElement;
if(!row||!row.clientWidth)return;
const star=document.getElementById('favoriteToggle');
const width=.97*row.clientWidth-(star&&star.offsetWidth?star.offsetWidth+12:0);
const parts=[title.querySelector('.geoHead'),title.querySelector('.geoCity')].filter(Boolean);
const pen=fitCityTitle.pen||(fitCityTitle.pen=document.createElement('canvas').getContext('2d'));
for(const el of parts.length?parts:[title]){
el.style.fontSize='';
const css=getComputedStyle(el),base=parseFloat(css.fontSize);
pen.font=css.fontWeight+' '+base+'px '+css.fontFamily;
const text=[...el.childNodes].filter(n=>n.nodeType===3||getComputedStyle(n).display!=='none').map(n=>n.textContent).join('');
const words=text.split(/\s+|(?<=-)/).filter(w=>w&&!/[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]/.test(w));
const longest=Math.max(0,...words.map(w=>pen.measureText(w).width));
if(longest>width-2)el.style.fontSize=Math.max(18,Math.floor(base*(width-2)/longest*10)/10)+'px';
}
if(typeof syncCitySnow==='function')syncCitySnow();
}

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
if(window.addEventListener)window.addEventListener('resize',fitCityTitle);
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fitCityTitle).catch(()=>{});
const btn=document.getElementById('seniorToggle');
if(btn)btn.addEventListener('click',()=>{
seniorEnabled=!seniorEnabled;
document.documentElement.classList.toggle('senior-mode',seniorEnabled);
try{localStorage.setItem('yasno-senior',seniorEnabled?'1':'0');}catch(e){}
refreshComfortUI();
fitCityTitle();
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
const COMFORT_SEP=' · ';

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
// Visibility is the primary signal; fog codes 45/48 are only a fallback when the sensor value is missing.
const fogByCode=!finite(vis)&&(code===45||code===48);
const fogNow=(finite(vis)&&vis<1000)||fogByCode;
// Количество осадков добавляем только когда оно реально измерено (> 0).
const amount=finite(precip)&&precip>0?' ('+precipText(precip)+')':'';

/* ===== 1) Одежда на сейчас: 9 ступеней по ощущаемой и фактической температуре ===== */
let clothing=comfortText('unavailable');
const wear=finite(feels)?feels:temp;
if(finite(wear)){
const actual=finite(temp)?temp:null;
clothing=adviceText(
wear<=-20?'advWearExtreme':
wear<=-10?'advWearSevere':
(wear<=-2||(actual!==null&&actual<=-2&&wear<=2))?'advWearFrost':
(wear<=2||(wear<=4&&actual!==null&&actual<=4))?'advWearZero':
wear<=12?'advWearCool':
wear<=19?'advWearFresh':
wear<=26?'advWearComfort':
wear<=31?'advWearHot':'advWearScorch');
let gear='';
if(heavyCode||(rainNow&&wind11))gear=adviceText('advGearStorm')+amount;
else if(rainCode&&finite(temp)&&temp>2)gear=adviceText('advGearUmbrella')+amount;
else if(freezeCode||(snowNow&&finite(temp)&&temp>=-2&&temp<=3))gear=adviceText('advGearWetSnow')+amount;
else if(snowCode&&finite(temp)&&temp<-2)gear=adviceText('advGearSnow')+amount;
else if(!wetNow&&gustMs!==null&&gustMs>=11)gear=adviceText('advGearWind');
if(gear)clothing+=COMFORT_SEP+gear;
}
put('clothingAdvice',clothing);

/* ===== 2) Дорога и погода: строгий приоритет опасности =====
   Гололёд возможен только около нуля и ниже (T ≤ +3 °C);
   при тёплой погоде он не упоминается никогда. */
const roadFreeze=(code===56||code===57||code===66||code===67)&&(!finite(temp)||temp<=3);
const iceWet=wetNow&&finite(temp)&&temp>=-4&&temp<=3;
const condensation=finite(temp)&&temp>=-3&&temp<=2&&finite(hum)&&hum>=88&&finite(dew)&&temp-dew<=1.5;
let road;
if(!finite(temp)&&!finite(code)&&!finite(precip)&&!finite(vis)&&!finite(snowfall)&&!finite(windMs)&&!finite(gustMs)&&!finite(feels)){
 road=comfortText('unavailable');
}
else if(stormCode)road=adviceText('advRoadStorm');
else if(roadFreeze||iceWet||condensation)road=adviceText(fogNow?'advRoadIceFog':'advRoadIce');
else if(code===75||code===86||((snowCode||snowNow)&&gust12))road=adviceText('advRoadBlizzard');
else if((code===71||code===73||code===77||code===85)&&finite(temp)&&temp<-4)road=adviceText('advRoadSnow');
else if(finite(vis)&&vis<200)road=adviceText('advRoadFogDense');
else if(fogNow)road=adviceText('advRoadFog');
else if(finite(vis)&&vis<3000)road=adviceText('advRoadMist');
else if(finite(temp)&&temp>3&&((finite(precip)&&precip>=4)||code===65||code===81||code===82))road=adviceText('advRoadDownpour');
else if(finite(temp)&&temp>3&&((finite(precip)&&precip>0)||rainCode))road=adviceText('advRoadRain');
else if(gust14)road=adviceText('advRoadWind');
else road=adviceText('advRoadDry');
put('roadAdvice',road);

/* ===== 3) Метеофон: давление + УФ (ВОЗ) + воздух + духота (NOAA) ===== */
const today=String(c.time||'').slice(0,10);
const samples=(h.time||[]).map((tt,i)=>String(tt).slice(0,10)===today?h.pressure_msl?.[i]:null).filter(finite);
const complete=dailyMean(h,'pressure_msl',today,data.timezone)!=null&&samples.length>0;
const low=complete?Math.min(...samples):null;
const high=complete?Math.max(...samples):null;
const range=finite(low)&&finite(high)&&high>=low?high-low:null;
let meta=range===null?comfortText('unavailable'):adviceText(range>=12?'advPressJump':range>=8?'advPressShift':'advPressStable')+COMFORT_SEP+'Δ '+pressNum(range)+' '+pressUnitLabel();
const uv=at(h.uv_index);
if(Number(c.is_day)===1&&uv!==null&&uv>=6)meta+=COMFORT_SEP+adviceText(uv>=8?'advUvDanger':'advUvHigh').replace('__X__',fmt1(uv));
const aq=state.aqi;
if(aq&&((finite(aq.us_aqi)&&aq.us_aqi>100)||(finite(aq.european_aqi)&&aq.european_aqi>60)))meta+=COMFORT_SEP+adviceText('advAirPoor');
if(finite(feels)&&feels>=33)meta+=COMFORT_SEP+adviceText('advHeatStress');
put('pressureAdvice',meta);
}