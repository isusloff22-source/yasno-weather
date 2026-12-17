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
   — перепад температуры ≥8 °C внутри окна (жёлтый);
   — сильный мороз: ≤ −28 °C (жёлтый), ≤ −38 °C (красный);
   — сильная жара: ≥ +34 °C (жёлтый), ≥ +39 °C (красный).
   Рисков нет — зелёный статус «Опасных явлений нет».

   UI: бейдж-таблетка с цветным треугольником и счётчиком
   у названия города; по нажатию — модальное окно со списком
   предупреждений. Карточка каждого явления оформлена как у
   крупных метеослужб: цветной треугольник, уровень риска
   («Умеренный риск» / «Высокий риск») и название явления,
   строки «Начало» / «Окончание» с точной датой и временем,
   «Описание» и совет по безопасности, строка «Локация» и
   подпись «Источник: метеоданные Open-Meteo • Критерии ВМО / ВОЗ».
   Переводы встроены (13 языков) и самодостаточны: index.html
   для подписей оповещений не требуется.
   ============================================================ */
(function(){
'use strict';

var WINDOW_HOURS=12;
var KMH_TO_MS=1/3.6;
var LEVEL_NONE=0,LEVEL_YELLOW=1,LEVEL_RED=2;

/* ===== Тексты: ключи × 13 языков ===== */
var ALERT_COPY={
en:{title:'Severe weather alerts',window:'Next 12 hours',none:'No dangerous phenomena',close:'Close',ms:'m/s',range:'from {1} until {2}',source:'Source: Open-Meteo weather data • WMO / WHO criteria',level1:'Moderate risk',level2:'High risk',start:'Start',end:'End',desc:'Description',advice:'Safety advice',location:'Location',storm:'Thunderstorm',hail:'Thunderstorm with hail',rain:'Heavy downpour',snow:'Heavy snowfall',ice:'Freezing rain',gust:'Strong wind gusts',uv:'Extreme UV',aqi:'Hazardous air pollution',tempdrop:'Sharp temperature swing',frost:'Extreme frost',heat:'Extreme heat',desc_storm:'Thunderstorm with frequent lightning, heavy showers and squally wind is expected in the coming hours.',desc_hail:'A thunderstorm with hail is expected: hailstones can damage cars, roofs and crops.',desc_rain:'Intense downpours may flood streets and low-lying areas; drivers face aquaplaning.',desc_snow:'Heavy snowfall will reduce visibility and cover the roads; journey times will increase.',desc_ice:'Freezing rain glazes roads, trees and power lines with ice; black ice forms.',desc_gust:'Very strong wind gusts, up to {v} m/s, may break branches and topple light structures.',desc_uv:'Extreme UV radiation: unprotected skin can burn within 15–30 minutes.',desc_aqi:'Air pollution has reached a dangerous level ({v} AQI); limit outdoor activity.',desc_tempdrop:'The temperature swings sharply, by {v} degrees, within a few hours.',desc_frost:'Severe frost: the air temperature drops to {v} °C; exposed skin may freeze quickly.',desc_heat:'Severe heat: the air temperature rises to {v} °C; overheating is possible.',adv_storm:'Take shelter in a building; stay away from trees and metal structures.',adv_hail:'Take cover under a sturdy roof and protect your head.',adv_rain:'Avoid travelling: flooding and aquaplaning are possible.',adv_snow:'Take care on the road: drifts and poor visibility.',adv_ice:'Beware of black ice; postpone car trips.',adv_gust:'Close windows, clear balconies, avoid trees and billboards.',adv_uv:'Avoid the sun between 11:00 and 16:00; use SPF 30+ and a hat.',adv_aqi:'Limit time outdoors, close windows, consider a mask.',adv_tempdrop:'Take warm clothes and dress in layers.',adv_frost:'Dress in layers, cover your head and hands, limit time outdoors, and watch for frostbite and hypothermia.',adv_heat:'Drink more water, avoid the sun between 11:00 and 16:00, wear light clothing and never leave children or pets in a car.'},
ru:{title:'Оповещения об опасной погоде',window:'Ближайшие 12 часов',none:'Опасных явлений нет',close:'Закрыть',ms:'м/с',range:'с {1} до {2}',source:'Источник: метеоданные Open-Meteo • Критерии ВМО / ВОЗ',level1:'Умеренный риск',level2:'Высокий риск',start:'Начало',end:'Окончание',desc:'Описание',advice:'Совет по безопасности',location:'Локация',storm:'Гроза',hail:'Гроза с градом',rain:'Сильный ливень',snow:'Сильный снегопад',ice:'Ледяной дождь',gust:'Сильные порывы ветра',uv:'Экстремальный УФ',aqi:'Опасное загрязнение воздуха',tempdrop:'Резкий перепад температуры',frost:'Сильный мороз',heat:'Сильная жара',desc_storm:'В ближайшие часы ожидается гроза с частыми молниями, ливнями и шквалистым ветром.',desc_hail:'Ожидается гроза с градом: градины могут повредить автомобили, крыши и посевы.',desc_rain:'Сильные ливни могут подтопить улицы и низины; на дорогах возможно аквапланирование.',desc_snow:'Сильный снегопад ухудшит видимость и занесёт дороги; время в пути увеличится.',desc_ice:'Ледяной дождь покрывает льдом дороги, деревья и провода; образуется гололедица.',desc_gust:'Очень сильные порывы ветра, до {v} м/с, могут ломать ветки и опрокидывать лёгкие конструкции.',desc_uv:'Экстремальная УФ-радиация: незащищённая кожа может обгореть за 15–30 минут.',desc_aqi:'Загрязнение воздуха достигло опасного уровня ({v} AQI); сократите активность на улице.',desc_tempdrop:'Температура резко меняется, на {v} градусов, в течение нескольких часов.',desc_frost:'Сильный мороз: температура воздуха опускается до {v} °C; открытая кожа может обморожаться быстро.',desc_heat:'Сильная жара: температура воздуха поднимается до {v} °C; возможен перегрев организма.',adv_storm:'Укройтесь в здании, держитесь подальше от деревьев и металлических конструкций.',adv_hail:'Спрячьтесь под прочной крышей и защитите голову.',adv_rain:'Избегайте поездок: возможны подтопления и аквапланирование.',adv_snow:'Будьте осторожны на дороге: заносы и плохая видимость.',adv_ice:'Остерегайтесь гололедицы; отложите поездки на автомобиле.',adv_gust:'Закройте окна, уберите вещи с балкона, обходите деревья и рекламные щиты.',adv_uv:'Избегайте солнца с 11:00 до 16:00, используйте SPF 30+ и головной убор.',adv_aqi:'Сократите время на улице, закройте окна, при необходимости используйте маску.',adv_tempdrop:'Возьмите тёплую одежду, одевайтесь слоями.',adv_frost:'Одевайтесь слоями, закрывайте голову и руки, сокращайте время на улице и следите за признаками обморожения и переохлаждения.',adv_heat:'Пейте больше воды, избегайте солнца с 11:00 до 16:00, носите лёгкую одежду и никогда не оставляйте детей и животных в машине.'},
es:{title:'Alertas de tiempo severo',window:'Próximas 12 horas',none:'Sin fenómenos peligrosos',close:'Cerrar',ms:'m/s',range:'de {1} a {2}',source:'Fuente: datos meteorológicos de Open-Meteo • Criterios OMM / OMS',level1:'Riesgo moderado',level2:'Riesgo alto',start:'Inicio',end:'Fin',desc:'Descripción',advice:'Consejo de seguridad',location:'Ubicación',storm:'Tormenta',hail:'Tormenta con granizo',rain:'Lluvia torrencial',snow:'Nevada intensa',ice:'Lluvia helada',gust:'Rachas de viento fuertes',uv:'UV extremo',aqi:'Contaminación del aire peligrosa',tempdrop:'Cambio brusco de temperatura',frost:'Helada extrema',heat:'Calor extremo',desc_storm:'En las próximas horas se espera una tormenta con relámpagos frecuentes, chubascos intensos y rachas de viento.',desc_hail:'Se espera tormenta con granizo: las piedras pueden dañar coches, tejados y cultivos.',desc_rain:'Las lluvias torrenciales pueden inundar calles y zonas bajas; riesgo de aquaplaning al conducir.',desc_snow:'La nevada intensa reducirá la visibilidad y cubrirá las carreteras; los trayectos serán más largos.',desc_ice:'La lluvia helada cubre de hielo carreteras, árboles y tendidos eléctricos; se forma hielo negro.',desc_gust:'Rachas de viento muy fuertes, de hasta {v} m/s, pueden romper ramas y volcar estructuras ligeras.',desc_uv:'Radiación UV extrema: la piel sin protección puede quemarse en 15–30 minutos.',desc_aqi:'La contaminación del aire ha alcanzado un nivel peligroso ({v} AQI); limite la actividad al aire libre.',desc_tempdrop:'La temperatura cambia bruscamente, {v} grados, en pocas horas.',desc_frost:'Helada intensa: la temperatura del aire baja hasta {v} °C; la piel expuesta puede congelarse rápido.',desc_heat:'Calor extremo: la temperatura del aire sube hasta {v} °C; riesgo de golpe de calor.',adv_storm:'Refúgiese en un edificio; aléjese de árboles y estructuras metálicas.',adv_hail:'Cúbrase bajo un tejado firme y protéjase la cabeza.',adv_rain:'Evite viajar: posibles inundaciones y aquaplaning.',adv_snow:'Precaución en la carretera: nieve acumulada y mala visibilidad.',adv_ice:'Cuidado con el hielo; aplace los viajes en coche.',adv_gust:'Cierre ventanas, retire objetos del balcón, evite árboles y vallas publicitarias.',adv_uv:'Evite el sol de 11:00 a 16:00; use SPF 30+ y sombrero.',adv_aqi:'Reduzca el tiempo al aire libre, cierre ventanas, considere una mascarilla.',adv_tempdrop:'Lleve ropa de abrigo y vístase por capas.',adv_frost:'Vístase por capas, cúbrase la cabeza y las manos, reduzca el tiempo al aire libre y esté atento a congelaciones e hipotermia.',adv_heat:'Beba más agua, evite el sol de 11:00 a 16:00, use ropa ligera y nunca deje niños ni mascotas en el coche.'},
pt:{title:'Alertas de tempo severo',window:'Próximas 12 horas',none:'Sem fenômenos perigosos',close:'Fechar',ms:'m/s',range:'de {1} a {2}',source:'Fonte: dados meteorológicos do Open-Meteo • Critérios OMM / OMS',level1:'Risco moderado',level2:'Risco alto',start:'Início',end:'Fim',desc:'Descrição',advice:'Conselho de segurança',location:'Local',storm:'Tempestade',hail:'Tempestade com granizo',rain:'Chuva torrencial',snow:'Neve intensa',ice:'Chuva congelante',gust:'Rajadas de vento fortes',uv:'UV extremo',aqi:'Poluição do ar perigosa',tempdrop:'Mudança brusca de temperatura',frost:'Frio extremo',heat:'Calor extremo',desc_storm:'Nas próximas horas espera-se trovoada com relâmpagos frequentes, aguaceiros fortes e rajadas de vento.',desc_hail:'Espera-se trovoada com granizo: as pedras podem danificar carros, telhados e plantações.',desc_rain:'Chuvas torrenciais podem alagar ruas e áreas baixas; risco de aquaplanagem ao dirigir.',desc_snow:'A neve intensa reduzirá a visibilidade e cobrirá as estradas; os trajetos ficarão mais longos.',desc_ice:'A chuva congelante cobre de gelo estradas, árvores e redes elétricas; forma-se gelo negro.',desc_gust:'Rajadas de vento muito fortes, até {v} m/s, podem quebrar galhos e derrubar estruturas leves.',desc_uv:'Radiação UV extrema: a pele sem proteção pode queimar em 15–30 minutos.',desc_aqi:'A poluição do ar atingiu um nível perigoso ({v} AQI); limite a atividade ao ar livre.',desc_tempdrop:'A temperatura muda bruscamente, {v} graus, em poucas horas.',desc_frost:'Frio extremo: a temperatura do ar cai até {v} °C; a pele exposta pode congelar rápido.',desc_heat:'Calor extremo: a temperatura do ar sobe até {v} °C; risco de hipertermia.',adv_storm:'Abrigue-se num prédio; afaste-se de árvores e estruturas metálicas.',adv_hail:'Proteja-se sob um teto firme e proteja a cabeça.',adv_rain:'Evite viajar: risco de alagamentos e aquaplanagem.',adv_snow:'Cuidado na estrada: acúmulos de neve e baixa visibilidade.',adv_ice:'Cuidado com o gelo; adie viagens de carro.',adv_gust:'Feche janelas, retire objetos da varanda, evite árvores e outdoors.',adv_uv:'Evite o sol entre 11:00 e 16:00; use FPS 30+ e chapéu.',adv_aqi:'Reduza o tempo ao ar livre, feche janelas, considere uma máscara.',adv_tempdrop:'Leve roupas quentes e vista-se em camadas.',adv_frost:'Vista-se em camadas, cubra a cabeça e as mãos, reduza o tempo ao ar livre e fique atento a queimaduras por frio e hipotermia.',adv_heat:'Beba mais água, evite o sol entre 11:00 e 16:00, use roupas leves e nunca deixe crianças ou animais no carro.'},
de:{title:'Unwetterwarnungen',window:'Die nächsten 12 Stunden',none:'Keine gefährlichen Wettererscheinungen',close:'Schließen',ms:'m/s',range:'von {1} bis {2}',source:'Quelle: Wetterdaten von Open-Meteo • WMO-/WHO-Kriterien',level1:'Mäßiges Risiko',level2:'Hohes Risiko',start:'Beginn',end:'Ende',desc:'Beschreibung',advice:'Sicherheitshinweis',location:'Ort',storm:'Gewitter',hail:'Gewitter mit Hagel',rain:'Starkregen',snow:'Starker Schneefall',ice:'Eisregen',gust:'Starke Windböen',uv:'Extreme UV-Strahlung',aqi:'Gefährliche Luftverschmutzung',tempdrop:'Starker Temperatursprung',frost:'Extremer Frost',heat:'Extreme Hitze',desc_storm:'In den kommenden Stunden ist ein Gewitter mit häufigen Blitzen, Starkregen und Böen zu erwarten.',desc_hail:'Ein Gewitter mit Hagel wird erwartet: Hagelkörner können Autos, Dächer und Kulturen beschädigen.',desc_rain:'Starkregen kann Straßen und tiefe Lagen überfluten; Aquaplaning-Gefahr beim Fahren.',desc_snow:'Starker Schneefall verringert die Sicht und bedeckt die Straßen; Fahrzeiten verlängern sich.',desc_ice:'Eisregen überzieht Straßen, Bäume und Leitungen mit Eis; es bildet sich Glatteis.',desc_gust:'Sehr starke Windböen, bis zu {v} m/s, können Äste brechen und leichte Konstruktionen umwerfen.',desc_uv:'Extreme UV-Strahlung: ungeschützte Haut kann sich in 15–30 Minuten verbrennen.',desc_aqi:'Die Luftverschmutzung hat einen gefährlichen Wert erreicht ({v} AQI); begrenzen Sie Aktivitäten im Freien.',desc_tempdrop:'Die Temperatur ändert sich innerhalb weniger Stunden sprunghaft um {v} Grad.',desc_frost:'Extremer Frost: Die Lufttemperatur fällt auf {v} °C; unbedeckte Haut kann schnell erfrieren.',desc_heat:'Extreme Hitze: Die Lufttemperatur steigt auf {v} °C; Überhitzung ist möglich.',adv_storm:'Suchen Sie ein Gebäude auf; meiden Sie Bäume und Metallkonstruktionen.',adv_hail:'Suchen Sie Schutz unter einem festen Dach und schützen Sie den Kopf.',adv_rain:'Fahrten vermeiden: Überschwemmungen und Aquaplaning möglich.',adv_snow:'Vorsicht auf der Straße: Schneeverwehungen und schlechte Sicht.',adv_ice:'Vorsicht vor Glatteis; Autofahrten verschieben.',adv_gust:'Fenster schließen, Balkon räumen, Bäume und Werbetafeln meiden.',adv_uv:'Sonne von 11:00 bis 16:00 meiden; SPF 30+ und Kopfbedeckung nutzen.',adv_aqi:'Zeit im Freien reduzieren, Fenster schließen, ggf. Maske tragen.',adv_tempdrop:'Warme Kleidung mitnehmen und in Schichten anziehen.',adv_frost:'Ziehen Sie sich in Schichten an, bedecken Sie Kopf und Hände, begrenzen Sie die Zeit im Freien und achten Sie auf Erfrierungen und Unterkühlung.',adv_heat:'Trinken Sie mehr Wasser, meiden Sie die Sonne von 11:00 bis 16:00, tragen Sie leichte Kleidung und lassen Sie nie Kinder oder Haustiere im Auto.'},
fr:{title:'Alertes météo dangereuses',window:'12 prochaines heures',none:'Aucun phénomène dangereux',close:'Fermer',ms:'m/s',range:'de {1} à {2}',source:'Source : données météo Open-Meteo • Critères OMM / OMS',level1:'Risque modéré',level2:'Risque élevé',start:'Début',end:'Fin',desc:'Description',advice:'Conseil de sécurité',location:'Localisation',storm:'Orage',hail:'Orage avec grêle',rain:'Averse torrentielle',snow:'Fortes chutes de neige',ice:'Pluie verglaçante',gust:'Fortes rafales de vent',uv:'UV extrême',aqi:'Pollution de l’air dangereuse',tempdrop:'Variation brutale de température',frost:'Froid extrême',heat:'Chaleur extrême',desc_storm:'Dans les prochaines heures, un orage avec éclairs fréquents, averses violentes et rafales est attendu.',desc_hail:'Un orage avec grêle est attendu : les grêlons peuvent endommager voitures, toits et cultures.',desc_rain:'Des averses torrentielles peuvent inonder rues et zones basses ; risque d’aquaplaning au volant.',desc_snow:'De fortes chutes de neige réduiront la visibilité et couvriront les routes ; les trajets seront plus longs.',desc_ice:'La pluie verglaçante recouvre routes, arbres et lignes électriques de glace ; du verglas se forme.',desc_gust:'De très fortes rafales, jusqu’à {v} m/s, peuvent casser des branches et renverser des structures légères.',desc_uv:'Rayonnement UV extrême : la peau non protégée peut brûler en 15–30 minutes.',desc_aqi:'La pollution de l’air a atteint un niveau dangereux ({v} AQI) ; limitez les activités extérieures.',desc_tempdrop:'La température varie brutalement de {v} degrés en quelques heures.',desc_frost:'Froid extrême : la température de l’air descend jusqu’à {v} °C ; la peau exposée risque de geler rapidement.',desc_heat:'Chaleur extrême : la température de l’air monte jusqu’à {v} °C ; risque de coup de chaleur.',adv_storm:'Mettez-vous à l’abri dans un bâtiment ; éloignez-vous des arbres et des structures métalliques.',adv_hail:'Abritez-vous sous un toit solide et protégez votre tête.',adv_rain:'Évitez de vous déplacer : risques d’inondations et d’aquaplaning.',adv_snow:'Prudence sur la route : congères et mauvaise visibilité.',adv_ice:'Méfiez-vous du verglas ; reportez vos trajets en voiture.',adv_gust:'Fermez les fenêtres, rangez le balcon, évitez arbres et panneaux publicitaires.',adv_uv:'Évitez le soleil de 11 h à 16 h ; utilisez SPF 30+ et un chapeau.',adv_aqi:'Réduisez le temps extérieur, fermez les fenêtres, envisagez un masque.',adv_tempdrop:'Prenez des vêtements chauds et habillez-vous en couches.',adv_frost:'Habillez-vous en couches, couvrez la tête et les mains, limitez le temps extérieur et surveillez gelures et hypothermie.',adv_heat:'Buvez plus d’eau, évitez le soleil de 11 h à 16 h, portez des vêtements légers et ne laissez jamais enfants ni animaux en voiture.'},
it:{title:'Allerte meteo pericolose',window:'Prossime 12 ore',none:'Nessun fenomeno pericoloso',close:'Chiudi',ms:'m/s',range:'dalle {1} alle {2}',source:'Fonte: dati meteo Open-Meteo • Criteri OMM / OMS',level1:'Rischio moderato',level2:'Rischio elevato',start:'Inizio',end:'Fine',desc:'Descrizione',advice:'Consiglio di sicurezza',location:'Località',storm:'Temporale',hail:'Temporale con grandine',rain:'Pioggia torrenziale',snow:'Forte nevicata',ice:'Pioggia congelante',gust:'Forti raffiche di vento',uv:'UV estremo',aqi:'Inquinamento dell’aria pericoloso',tempdrop:'Brusco sbalzo di temperatura',frost:'Gelo estremo',heat:'Caldo estremo',desc_storm:'Nelle prossime ore è previsto un temporale con fulmini frequenti, rovesci intensi e raffiche di vento.',desc_hail:'È previsto un temporale con grandine: i chicchi possono danneggiare auto, tetti e coltivazioni.',desc_rain:'Rovesci intensi possono allagare strade e zone basse; rischio di aquaplaning alla guida.',desc_snow:'La forte nevicata ridurrà la visibilità e coprirà le strade; i tempi di viaggio aumenteranno.',desc_ice:'La pioggia congelante ricopre di ghiaccio strade, alberi e linee elettriche; si forma ghiaccio nero.',desc_gust:'Raffiche di vento molto forti, fino a {v} m/s, possono spezzare rami e rovesciare strutture leggere.',desc_uv:'Radiazione UV estrema: la pelle non protetta può scottarsi in 15–30 minuti.',desc_aqi:'L’inquinamento dell’aria ha raggiunto un livello pericoloso ({v} AQI); limitate le attività all’aperto.',desc_tempdrop:'La temperatura cambia bruscamente di {v} gradi in poche ore.',desc_frost:'Gelo estremo: la temperatura dell’aria scende fino a {v} °C; la pelle esposta può congelare rapidamente.',desc_heat:'Caldo estremo: la temperatura dell’aria sale fino a {v} °C; rischio di colpo di calore.',adv_storm:'Riparatevi in un edificio; tenetevi lontani da alberi e strutture metalliche.',adv_hail:'Riparatevi sotto un tetto solido e proteggete la testa.',adv_rain:'Evitate i viaggi: possibili allagamenti e aquaplaning.',adv_snow:'Attenzione alla strada: neve accumulata e scarsa visibilità.',adv_ice:'Attenzione al ghiaccio; rimandate i viaggi in auto.',adv_gust:'Chiudete le finestre, svuotate il balcone, evitate alberi e cartelloni.',adv_uv:'Evitate il sole dalle 11:00 alle 16:00; usate SPF 30+ e un cappello.',adv_aqi:'Riducete il tempo all’aperto, chiudete le finestre, valutate una mascherina.',adv_tempdrop:'Portate vestiti caldi e vestitevi a strati.',adv_frost:'Vestitevi a strati, coprite testa e mani, limitate il tempo all’aperto e fate attenzione a congelamenti e ipotermia.',adv_heat:'Bevete più acqua, evitate il sole dalle 11:00 alle 16:00, indossate vestiti leggeri e non lasciate mai bambini o animali in auto.'},
ja:{title:'危険な天気の警報',window:'今後12時間',none:'危険な気象現象はありません',close:'閉じる',ms:'m/s',range:'{1}〜{2}',source:'出典：Open-Meteoの気象データ • WMO/WHO基準',level1:'中程度のリスク',level2:'高いリスク',start:'開始',end:'終了',desc:'説明',advice:'安全アドバイス',location:'場所',storm:'雷雨',hail:'ひょうを伴う雷雨',rain:'激しい大雨',snow:'大雪',ice:'着氷性の雨',gust:'強い突風',uv:'極端な紫外線',aqi:'危険な大気汚染',tempdrop:'気温の急変',frost:'極度の寒さ',heat:'極度の暑さ',desc_storm:'今数時間で、頻繁な雷・激しい雨・突風を伴う雷雨となる見込みです。',desc_hail:'ひょうを伴う雷雨の見込みです：ひょうは車や屋根、農作物を損傷するおそれがあります。',desc_rain:'激しい大雨により街や低い土地が浸水するおそれがあり、運転中はハイドロプレーニングにご注意ください。',desc_snow:'大雪により視界が悪化し道路が雪に覆われます；移動時間が延びます。',desc_ice:'着氷性の雨により道路・木・電線が氷に覆われ、路面が凍結します。',desc_gust:'非常に強い突風（最大 {v} m/s）で枝が折れたり軽い構造物が倒れるおそれがあります。',desc_uv:'極端な紫外線：防御していない肌は15〜30分でやけどするおそれがあります。',desc_aqi:'大気汚染が危険な水準（{v} AQI）に達しました；屋外活動を控えてください。',desc_tempdrop:'数時間のうちに気温が{v}度も急変します。',desc_frost:'極度の寒さ：気温が{v} °Cまで下がり、露出した肌はすぐに凍傷のおそれがあります。',desc_heat:'極度の暑さ：気温が{v} °Cまで上がり、熱中症のおそれがあります。',adv_storm:'建物の中に避難し、木や金属構造物から離れてください。',adv_hail:'頑丈な屋根の下に隠れ、頭を守ってください。',adv_rain:'浸水やハイドロプレーニングのおそれがあるため、移動は避けてください。',adv_snow:'路面の雪積もりや視界不良に注意してください。',adv_ice:'凍結路面に注意し、車の運転は控えてください。',adv_gust:'窓を閉め、バルコニーの物を片付け、木や看板を避けてください。',adv_uv:'11時から16時は直射日光を避け、SPF30+の日焼け止めと帽子を使ってください。',adv_aqi:'屋外の滞在を減らし、窓を閉め、必要ならマスクを使用してください。',adv_tempdrop:'暖かい服を用意し、重ね着してください。',adv_frost:'重ね着をして頭と手を覆い、屋外の滞在時間を減らし、凍傷と低体温症に注意してください。',adv_heat:'こまめに水分を取り、11時から16時は日光を避け、軽装で過ごし、子どもやペットを車に残さないでください。'},
ko:{title:'위험 기상 경보',window:'향후 12시간',none:'위험한 기상 현상 없음',close:'닫기',ms:'m/s',range:'{1}~{2}',source:'출처: Open-Meteo 기상 데이터 • WMO/WHO 기준',level1:'보통 위험',level2:'높은 위험',start:'시작',end:'종료',desc:'설명',advice:'안전 수칙',location:'위치',storm:'뇌우',hail:'우박 동반 뇌우',rain:'폭우',snow:'폭설',ice:'착빙성 비',gust:'강한 돌풍',uv:'극단적 자외선',aqi:'위험한 대기 오염',tempdrop:'급격한 기온 변화',frost:'극한 추위',heat:'극한 더위',desc_storm:'향후 몇 시간 안에 잦은 번개와 강한 비, 돌풍을 동반한 뇌우가 예상됩니다.',desc_hail:'우박을 동반한 뇌우가 예상됩니다: 우박이 차량, 지붕, 농작물을 손상시킬 수 있습니다.',desc_rain:'폭우로 거리와 낮은 지대가 침수될 수 있으며, 운전 중 수막현상 위험이 있습니다.',desc_snow:'폭설로 시야가 나빠지고 도로가 눈에 덮여 이동 시간이 늘어납니다.',desc_ice:'착빙성 비가 도로, 나무, 전선을 얼음으로 덮어 노면이 결빙됩니다.',desc_gust:'매우 강한 돌풍(최대 {v} m/s)이 나뭇가지를 부러뜨리고 가벼운 구조물을 쓰러뜨릴 수 있습니다.',desc_uv:'극단적 자외선: 보호되지 않은 피부는 15~30분 만에 화상을 입을 수 있습니다.',desc_aqi:'대기 오염이 위험 수준({v} AQI)에 도달했습니다; 야외 활동을 줄이세요.',desc_tempdrop:'몇 시간 안에 기온이 {v}도 급변합니다.',desc_frost:'극한 추위: 기온이 {v} °C까지 내려가 노출된 피부가 빠르게 얼 수 있습니다.',desc_heat:'극한 더위: 기온이 {v} °C까지 올라 열사병 위험이 있습니다.',adv_storm:'건물 안으로 대피하고 나무와 금속 구조물을 멀리하세요.',adv_hail:'단단한 지붕 아래로 피하고 머리를 보호하세요.',adv_rain:'침수와 수막현상 위험이 있으니 이동을 피하세요.',adv_snow:'눈 쌓인 도로와 시야 불량에 주의하세요.',adv_ice:'결빙에 주의하고 운전은 자제하세요.',adv_gust:'창문을 닫고 발코니 물건을 치우며 나무와 광고판을 피하세요.',adv_uv:'11시부터 16시까지는 햇볕을 피하고 SPF30+ 자외선 차단제와 모자를 사용하세요.',adv_aqi:'야외 활동을 줄이고 창문을 닫으며 필요하면 마스크를 쓰세요.',adv_tempdrop:'따뜻한 옷을 챙기고 겹쳐 입으세요.',adv_frost:'겹쳐 입고 머리와 손을 감싸며, 야외 활동 시간을 줄이고 동상과 저체온증을 주의하세요.',adv_heat:'물을 자주 마시고 11시~16시에는 햇볕을 피하며 가벼운 옷을 입고, 어린이나 반려동물을 차 안에 두지 마세요.'},
hi:{title:'खतरनाक मौसम की चेतावनियाँ',window:'अगले 12 घंटे',none:'कोई खतरनाक घटना नहीं',close:'बंद करें',ms:'मी/से',range:'{1} से {2} तक',source:'स्रोत: Open-Meteo मौसम डेटा • WMO / WHO मानक',level1:'मध्यम जोखिम',level2:'उच्च जोखिम',start:'शुरुआत',end:'समाप्ति',desc:'विवरण',advice:'सुरक्षा सलाह',location:'स्थान',storm:'आंधी-तूफान',hail:'ओलावृष्टि के साथ तूफान',rain:'मूसलाधार बारिश',snow:'भारी बर्फ़बारी',ice:'जमने वाली बारिश',gust:'तेज़ हवा के झोंके',uv:'अत्यधिक यूवी',aqi:'खतरनाक वायु प्रदूषण',tempdrop:'तापमान में अचानक बदलाव',frost:'कड़ाके की ठंड',heat:'तेज़ गर्मी',desc_storm:'अगले कुछ घंटों में बार-बार बिजली, तेज़ बारिश और झोंकों वाली आंधी-तूफान की संभावना है।',desc_hail:'ओलावृष्टि के साथ तूफान की संभावना है: ओले कारों, छतों और फसलों को नुकसान पहुँचा सकते हैं।',desc_rain:'मूसलाधार बारिश से सड़कें और निचले इलाके जलभराव हो सकते हैं; गाड़ी चलाते समय स्किडिंग का खतरा रहता है।',desc_snow:'भारी बर्फ़बारी से दृश्यता घटेगी और सड़कें बर्फ़ से ढक जाएँगी; यात्रा में ज़्यादा समय लगेगा।',desc_ice:'जमने वाली बारिश सड़कों, पेड़ों और बिजली के तारों पर बर्फ़ जमा देती है; सड़कें फिसलन भर हो जाती हैं।',desc_gust:'बहुत तेज़ हवा के झोंके ({v} मी/से तक) डालियाँ तोड़ सकते हैं और हल्की संरचनाएँ गिरा सकते हैं।',desc_uv:'अत्यधिक पराबैंगनी किरणें: बिना सुरक्षा की त्वचा 15–30 मिनट में जल सकती है।',desc_aqi:'वायु प्रदूषण खतरनाक स्तर ({v} AQI) पर पहुँच गया है; बाहर की गतिविधि सीमित रखें।',desc_tempdrop:'कुछ घंटों में ही तापमान {v} डिग्री तक अचानक बदल जाता है।',desc_frost:'कड़ाके की ठंड: तापमान {v} °C तक गिर जाता है; खुली त्वचा जल्दी जम सकती है।',desc_heat:'तेज़ गर्मी: तापमान {v} °C तक बढ़ जाता है; लू लगने का खतरा रहता है।',adv_storm:'इमारत में शरण लें; पेड़ों और धातु संरचनाओं से दूर रहें।',adv_hail:'मज़बूत छत के नीचे शरण लें और सिर की रक्षा करें।',adv_rain:'यात्रा से बचें: बाढ़ और एक्वाप्लेनिंग संभव है।',adv_snow:'सड़क पर सावधान रहें: बर्फ जमना और कम दृश्यता।',adv_ice:'बर्फीले रास्तों से सावधान रहें; गाड़ी चलाना टालें।',adv_gust:'खिड़कियाँ बंद करें, बालकनी की चीज़ें हटाएँ, पेड़ों और बिलबोर्डों से बचें।',adv_uv:'11:00 से 16:00 तक धूप से बचें; SPF 30+ और टोपी का उपयोग करें।',adv_aqi:'बाहर का समय कम करें, खिड़कियाँ बंद रखें, ज़रूरत पर मास्क पहनें।',adv_tempdrop:'गर्म कपड़े साथ रखें और परतों में कपड़े पहनें।',adv_frost:'कपड़े परतों में पहनें, सिर और हाथ ढकें, बाहर का समय कम रखें और त्वचा के जमने व ठंड से बचने के लक्षणों पर ध्यान दें।',adv_heat:'ज़्यादा पानी पिएँ, 11:00 से 16:00 तक धूप से बचें, हल्के कपड़े पहनें और बच्चों व पालतू जानवरों को गाड़ी में कभी न छोड़ें।'},
id:{title:'Peringatan cuaca berbahaya',window:'12 jam ke depan',none:'Tidak ada fenomena berbahaya',close:'Tutup',ms:'m/s',range:'{1}–{2}',source:'Sumber: data cuaca Open-Meteo • Kriteria WMO / WHO',level1:'Risiko sedang',level2:'Risiko tinggi',start:'Mulai',end:'Berakhir',desc:'Deskripsi',advice:'Saran keselamatan',location:'Lokasi',storm:'Badai petir',hail:'Badai petir dengan hujan es',rain:'Hujan lebat',snow:'Salju lebat',ice:'Hujan membeku',gust:'Hembusan angin kencang',uv:'UV ekstrem',aqi:'Polusi udara berbahaya',tempdrop:'Perubahan suhu mendadak',frost:'Dingin ekstrem',heat:'Panas ekstrem',desc_storm:'Dalam beberapa jam ke depan diharapkan badai petir dengan kilat yang sering, hujan lebat, dan hembusan angin kencang.',desc_hail:'Badai petir dengan hujan es diharapkan: butiran es dapat merusak mobil, atap, dan tanaman.',desc_rain:'Hujan sangat lebat dapat menggenangi jalan dan area rendah; risiko aquaplaning saat berkendara.',desc_snow:'Salju lebat akan menurunkan jarak pandang dan menutupi jalan; waktu tempuh bertambah.',desc_ice:'Hujan membeku melapisi jalan, pohon, dan jaringan listrik dengan es; permukaan licin terbentuk.',desc_gust:'Hembusan angin sangat kencang, hingga {v} m/s, dapat mematahkan cabang dan menjatuhkan struktur ringan.',desc_uv:'Radiasi UV ekstrem: kulit tanpa pelindung dapat terbakar dalam 15–30 menit.',desc_aqi:'Polusi udara telah mencapai tingkat berbahaya ({v} AQI); batasi aktivitas di luar ruangan.',desc_tempdrop:'Suhu berubah drastis, {v} derajat, dalam beberapa jam.',desc_frost:'Dingin ekstrem: suhu udara turun hingga {v} °C; kulit yang terpapar dapat membeku dengan cepat.',desc_heat:'Panas ekstrem: suhu udara naik hingga {v} °C; risiko kepanasan.',adv_storm:'Berlindung di dalam bangunan; jauhi pohon dan struktur logam.',adv_hail:'Berlindung di bawah atap yang kokoh dan lindungi kepala.',adv_rain:'Hindari bepergian: banjir dan aquaplaning mungkin terjadi.',adv_snow:'Hati-hati di jalan: salju menumpuk dan jarak pandang buruk.',adv_ice:'Awas permukaan licin karena es; tunda perjalanan dengan mobil.',adv_gust:'Tutup jendela, kosongkan balkon, hindari pohon dan papan iklan.',adv_uv:'Hindari matahari pukul 11:00–16:00; gunakan SPF 30+ dan topi.',adv_aqi:'Kurangi waktu di luar ruangan, tutup jendela, pertimbangkan masker.',adv_tempdrop:'Bawa pakaian hangat dan berpakaian berlapis.',adv_frost:'Berpakaian berlapis, tutupi kepala dan tangan, kurangi waktu di luar, dan waspadai radang dingin serta hipotermia.',adv_heat:'Minum lebih banyak air, hindari matahari pukul 11:00–16:00, kenakan pakaian ringan, dan jangan pernah meninggalkan anak atau hewan peliharaan di mobil.'},
ar:{title:'تنبيهات الطقس الخطير',window:'الـ 12 ساعة القادمة',none:'لا توجد ظواهر خطيرة',close:'إغلاق',ms:'م/ث',range:'من {1} إلى {2}',source:'المصدر: بيانات طقس Open-Meteo • معايير WMO / WHO',level1:'خطر معتدل',level2:'خطر مرتفع',start:'البدء',end:'الانتهاء',desc:'الوصف',advice:'نصيحة السلامة',location:'الموقع',storm:'عاصفة رعدية',hail:'عاصفة رعدية مع بَرَد',rain:'أمطار غزيرة',snow:'ثلوج كثيفة',ice:'مطر متجمد',gust:'هبات رياح قوية',uv:'أشعة فوق بنفسجية شديدة',aqi:'تلوث هواء خطير',tempdrop:'تغير حاد في درجة الحرارة',frost:'برد شديد',heat:'حرارة شديدة',desc_storm:'يُتوقع في الساعات القادمة عاصفة رعدية مع برق متكرر وأمطار غزيرة وهبات رياح.',desc_hail:'يُتوقع عاصفة رعدية مع بَرَد: يمكن أن يتلف حَجَر البَرَد السيارات والأسقف والمحاصيل.',desc_rain:'قد تُغرق الأمطار الغزيرة الشوارع والمناطق المنخفضة؛ خطر الانزلاق المائي أثناء القيادة.',desc_snow:'سيقلل الثلج الكثيف مدى الرؤية ويغطي الطرق؛ ستزداد مدة التنقل.',desc_ice:'يغطي المطر المتجمد الطرق والأشجار وخطوط الكهرباء بالجليد؛ يتكوّن جليد أسود.',desc_gust:'هبات رياح قوية جدًا، حتى {v} م/ث، قد تكسر الأغصان وتُسقط الهياكل الخفيفة.',desc_uv:'إشعاع فوق بنفسجي شديد: يمكن أن تحترق البشرة غير المحمية خلال 15–30 دقيقة.',desc_aqi:'وصل تلوث الهواء إلى مستوى خطر ({v} AQI)؛ قلّل النشاط في الهواء الطلق.',desc_tempdrop:'تتغير درجة الحرارة بشكل حاد بمقدار {v} درجة خلال ساعات قليلة.',desc_frost:'برد شديد: تنخفض درجة حرارة الهواء إلى {v} °C؛ قد تتجمّد البشرة المكشوفة سريعًا.',desc_heat:'حرارة شديدة: ترتفع درجة حرارة الهواء إلى {v} °C؛ خطر الإجهاد الحراري.',adv_storm:'احتمِ داخل مبنى وابتعد عن الأشجار والهياكل المعدنية.',adv_hail:'احتمِ تحت سقف متين واحمِ رأسك.',adv_rain:'تجنب التنقل: احتمال فيضانات وانزلاق مائي.',adv_snow:'احترس على الطريق: تراكم ثلوج ورؤية ضعيفة.',adv_ice:'احترس من الجليد وأجّل القيادة بالسيارة.',adv_gust:'أغلق النوافذ وأفرغ الشرفة وتجنب الأشجار واللوحات الإعلانية.',adv_uv:'تجنب الشمس من 11:00 إلى 16:00 واستخدم واقي شمس SPF 30+ وقبعة.',adv_aqi:'قلّل الوقت في الخارج وأغلق النوافذ وفكّر في الكمامة.',adv_tempdrop:'خذ ملابس دافئة والبس طبقات.',adv_frost:'البس طبقات من الملابس وغطِّ الرأس واليدين وقلّل الوقت في الخارج وانتبه لعلامات قضمة الصقيع وانخفاض حرارة الجسم.',adv_heat:'اشرب المزيد من الماء وتجنب الشمس من 11:00 إلى 16:00 وارتدِ ملابس خفيفة ولا تترك الأطفال أو الحيوانات في السيارة أبدًا.'},
tr:{title:'Tehlikeli hava uyarıları',window:'Önümüzdeki 12 saat',none:'Tehlikeli olay yok',close:'Kapat',ms:'m/s',range:'{1}–{2} arası',source:'Kaynak: Open-Meteo hava durumu verileri • WMO/WHO kriterleri',level1:'Orta risk',level2:'Yüksek risk',start:'Başlangıç',end:'Bitiş',desc:'Açıklama',advice:'Güvenlik tavsiyesi',location:'Konum',storm:'Gök gürültülü fırtına',hail:'Dolulu gök gürültülü fırtına',snow:'Yoğun kar yağışı',ice:'Donan yağmur',gust:'Kuvvetli rüzgar hamleleri',uv:'Aşırı UV',aqi:'Tehlikeli hava kirliliği',tempdrop:'Sıcaklıkta ani değişim',frost:'Aşırı soğuk',heat:'Aşırı sıcak',rain:'Şiddetli sağanak',desc_storm:'Önümüzdeki birkaç saat içinde sık yıldırım, şiddetli sağanak ve fırtına rüzgarlarıyla gök gürültülü fırtına bekleniyor.',desc_hail:'Dolulu gök gürültülü fırtına bekleniyor: dolu taneleri araçlara, çatılara ve ürünlere zarar verebilir.',desc_rain:'Şiddetli sağanaklar sokakları ve alçak bölgeleri su altında bırakabilir; sürüşte su kızaklaması riski vardır.',desc_snow:'Yoğun kar yağışı görüşü azaltır ve yolları kaplar; yolculuk süreleri uzar.',desc_ice:'Donan yağmur yolları, ağaçları ve elektrik hatlarını buzla kaplar; kara buz oluşur.',desc_gust:'Çok kuvvetli rüzgar hamleleri, {v} m/s’ye kadar, dalları kırıp hafif yapıları devirebilir.',desc_uv:'Aşırı UV ışınları: korumasız cilt 15–30 dakikada yanabilir.',desc_aqi:'Hava kirliliği tehlikeli bir seviyeye ({v} AQI) ulaştı; dışarıdaki etkinlikleri sınırlayın.',desc_tempdrop:'Sıcaklık birkaç saat içinde {v} derece ani şekilde değişiyor.',desc_frost:'Aşırı soğuk: hava sıcaklığı {v} °C’ye kadar düşüyor; açıkta kalan cilt hızla donabilir.',desc_heat:'Aşırı sıcak: hava sıcaklığı {v} °C’ye kadar çıkıyor; sıcak çarpması riski vardır.',adv_storm:'Bir binaya sığının; ağaçlardan ve metal yapılardan uzak durun.',adv_hail:'Sağlam bir çatı altına sığının ve başınızı koruyun.',adv_rain:'Seyahatten kaçının: su baskını ve suda kızaklama riski.',adv_snow:'Yolda dikkat: kar birikimi ve görüş azlığı.',adv_ice:'Buzlanmaya dikkat edin; araçla seyahati erteleyin.',adv_gust:'Pencereleri kapatın, balkondaki eşyaları kaldırın, ağaç ve reklam panolarından uzak durun.',adv_uv:'11:00–16:00 arası güneşten kaçının; SPF 30+ ve şapka kullanın.',adv_aqi:'Dışarıda geçen süreyi azaltın, pencereleri kapatın, maske düşünün.',adv_tempdrop:'Sıcak kıyafet alın ve kat kat giyinin.',adv_frost:'Kat kat giyinin, başınızı ve ellerinizi koruyun, dışarıda geçen süreyi azaltın ve donma ile hipotermi belirtilerine dikkat edin.',adv_heat:'Daha fazla su için, 11:00–16:00 arası güneşten kaçının, hafif giysiler giyin ve çocukları ya da evcil hayvanları asla araçta bırakmayın.'}
};

/* Все подписи оповещений живут в ALERT_COPY: глобальный t() из index.html
   не используется, потому что часть ключей (snow, gust, uv, aqi) там
   означает другие погодные подписи. */
function alertsText(key){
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
  function scan(key,level,test,valueAt,agg){
    var pick=agg||Math.max;
    var first=-1,last=-1,val=NaN,k,j;
    for(k=0;k<idx.length;k++){
      j=idx[k];
      if(test(j)){
        if(first<0)first=j;
        last=j;
        var v=valueAt?valueAt(j):NaN;
        if(finite(v)){val=finite(val)?pick(val,v):v;}
      }
    }
    if(first<0)return;
    out.push({key:key,level:level,from:+h.time[first],to:+h.time[last],value:val});
  }
  function codeAt(j){return +h.weather_code[j];}
  function gustAt(j){var v=+h.wind_gusts_10m[j];return finite(v)?v*KMH_TO_MS:NaN;}
  function uvAt(j){return +h.uv_index[j];}
  function tempAt(j){var v=+h.temperature_2m[j];return finite(v)?v:NaN;}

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

  /* Экстремальные температуры: сильный мороз ≤ −28 °C (жёлтый) /
     ≤ −38 °C (красный); сильная жара ≥ +34 °C (жёлтый) /
     ≥ +39 °C (красный). Худшее значение — минимум для мороза
     и максимум для жары. */
  scan('frost',LEVEL_RED,function(j){var v=tempAt(j);return finite(v)&&v<=-38;},tempAt,Math.min);
  scan('frost',LEVEL_YELLOW,function(j){var v=tempAt(j);return finite(v)&&v<=-28;},tempAt,Math.min);
  scan('heat',LEVEL_RED,function(j){var v=tempAt(j);return finite(v)&&v>=39;},tempAt,Math.max);
  scan('heat',LEVEL_YELLOW,function(j){var v=tempAt(j);return finite(v)&&v>=34;},tempAt,Math.max);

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
function fmtDatePart(sec){
  if(!finite(sec))return '';
  try{
    var opts={weekday:'short',day:'numeric',month:'short'};
    if(cache.tz)opts.timeZone=cache.tz;
    return new Intl.DateTimeFormat(langCode(),opts).format(new Date(sec*1000));
  }catch(e){
    try{return new Date(sec*1000).toLocaleDateString();}catch(e2){return '';}
  }
}
/* Точная дата и время действия явления (как у крупных служб). */
function fmtDateTime(sec){
  if(!finite(sec))return '—';
  var tm=fmtClock(sec),dt=fmtDatePart(sec);
  return dt?dt+', '+tm:tm;
}
/* Чистое название текущего города/региона для строки «Локация». */
function placeLabelNow(){
  try{
    if(typeof state==='undefined'||!state||!state.place)return '';
    var place=state.place;
    var label=place.geo?(place.geoCity||place.name||place.nameEn||''):
      ((langCode()==='en')?(place.nameEn||place.name||''):(place.name||place.nameEn||''));
    label=String(label||'').trim();
    if(!label&&typeof placeTitle==='function')label=String(placeTitle(place)||'').trim();
    return label;
  }catch(e){return '';}
}
function itemValue(a){
  if(a.key==='gust'&&finite(a.value))return ' · '+Math.round(a.value)+' '+alertsText('ms');
  if(a.key==='uv'&&finite(a.value))return ' · UV '+Math.round(a.value);
  if(a.key==='aqi'&&finite(a.value))return ' · AQI '+Math.round(a.value);
  if(a.key==='tempdrop'&&finite(a.value))return ' · '+Math.round(Math.abs(a.value))+'°';
  if((a.key==='frost'||a.key==='heat')&&finite(a.value))return ' · '+Math.round(a.value)+'°';
  return '';
}
function descValue(a){
  return finite(a.value)?String(Math.round(a.value)):'—';
}
function itemDesc(a){
  return alertsText('desc_'+a.key).replace('{v}',descValue(a));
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
      +'#alertsModal .alerts-sub{font:500 13px var(--body,system-ui);color:var(--mut,#a6c3d6);margin:14px 0 14px}'
      +'.alerts-item{display:flex;gap:12px;align-items:flex-start;padding:13px 14px;border:1px solid var(--line,rgba(160,215,255,.14));border-radius:14px;background:#102c42;margin-bottom:10px}'
      +'.alerts-item .alerts-tri{width:20px;height:20px;flex:none;margin-top:2px}'
      +'.alerts-item[data-level="0"] .alerts-tri{fill:#39d353}'
      +'.alerts-item[data-level="1"] .alerts-tri{fill:#ffd166}'
      +'.alerts-item[data-level="2"]{border-color:rgba(255,137,140,.45)}'
      +'.alerts-item[data-level="2"] .alerts-tri{fill:#ff898c}'
      +'.alerts-body{flex:1;min-width:0}'
      +'.alerts-top{display:flex;align-items:baseline;gap:8px;flex-wrap:wrap}'
      +'.alerts-name{font:600 15px var(--body,system-ui);color:var(--ink,#eef7ff);overflow-wrap:anywhere}'
      +'.alerts-level{display:inline-block;flex:none;font:700 11px var(--body,system-ui);letter-spacing:.02em;padding:3px 9px;border-radius:8px;border:1px solid transparent}'
      +'.alerts-item[data-level="1"] .alerts-level{color:#ffd166;background:rgba(255,209,102,.1);border-color:rgba(255,209,102,.38)}'
      +'.alerts-item[data-level="2"] .alerts-level{color:#ff898c;background:rgba(255,137,140,.1);border-color:rgba(255,137,140,.42)}'
      +'.alerts-meta{display:flex;flex-direction:column;gap:3px;margin-top:8px}'
      +'.alerts-meta-row{display:flex;gap:8px;font:500 12.5px/1.45 var(--body,system-ui);color:var(--mut,#a6c3d6);overflow-wrap:anywhere}'
      +'.alerts-k{flex:none;font-weight:600;color:var(--dim,#7f9bb0)}'
      +'.alerts-desc{display:flex;gap:8px;margin:8px 0 0;font:400 13px/1.55 var(--body,system-ui);color:var(--mut,#a6c3d6);overflow-wrap:anywhere}'
      +'.alerts-advice{display:flex;gap:8px;margin:6px 0 0;font:400 13px/1.55 var(--body,system-ui);color:var(--mut,#a6c3d6);overflow-wrap:anywhere}'
      +'.alerts-loc{display:flex;gap:8px;margin:8px 0 0;font:500 12.5px/1.45 var(--body,system-ui);color:var(--mut,#a6c3d6);overflow-wrap:anywhere}'
      +'.alerts-src{margin:8px 0 0;font:400 11.5px/1.5 var(--body,system-ui);color:var(--dim,#7f9bb0);overflow-wrap:anywhere}'
      +'#alertsModal .alerts-source{margin:2px 0 0;font:400 11.5px/1.5 var(--body,system-ui);color:var(--mut,#a6c3d6);overflow-wrap:anywhere}'
      +'.senior-mode #alertsModal .alerts-name{font-size:19px}.senior-mode #alertsModal .alerts-level{font-size:14px}.senior-mode #alertsModal .alerts-meta-row{font-size:16px}.senior-mode #alertsModal .alerts-k{font-size:16px}.senior-mode #alertsModal .alerts-desc{font-size:17px}.senior-mode #alertsModal .alerts-advice{font-size:17px}.senior-mode #alertsModal .alerts-loc{font-size:16px}.senior-mode #alertsModal .alerts-src{font-size:15px}.senior-mode #alertsModal .alerts-source{font-size:15px}';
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
  var loc=placeLabelNow();
  if(!cache.has||!cache.items.length){
    html='<article class="alerts-item" data-level="0">'
      +'<svg viewBox="0 0 24 24" aria-hidden="true" class="alerts-tri"><path d="M12 3 2 20h20Z"/></svg>'
      +'<div class="alerts-body"><b class="alerts-name">'+escHtml(alertsText('none'))+'</b>'
      +(loc?'<p class="alerts-loc"><b class="alerts-k">'+escHtml(alertsText('location'))+'</b><span>'+escHtml(loc)+'</span></p>':'')
      +'<p class="alerts-src">'+escHtml(alertsText('source'))+'</p></div></article>';
  }else{
    for(var i=0;i<cache.items.length;i++){
      var a=cache.items[i];
      var lvlKey=a.level===LEVEL_RED?'level2':'level1';
      html+='<article class="alerts-item" data-level="'+LEVEL_CLASS[a.level]+'">'
        +'<svg viewBox="0 0 24 24" aria-hidden="true" class="alerts-tri"><path d="M12 3 2 20h20Z"/></svg>'
        +'<div class="alerts-body">'
        +'<div class="alerts-top"><b class="alerts-name">'+escHtml(alertsText(a.key))+escHtml(itemValue(a))+'</b>'
        +'<span class="alerts-level">'+escHtml(alertsText(lvlKey))+'</span></div>'
        +'<div class="alerts-meta">'
        +'<span class="alerts-meta-row"><b class="alerts-k">'+escHtml(alertsText('start'))+'</b><span>'+escHtml(fmtDateTime(a.from))+'</span></span>'
        +'<span class="alerts-meta-row"><b class="alerts-k">'+escHtml(alertsText('end'))+'</b><span>'+escHtml(fmtDateTime(a.to))+'</span></span>'
        +'</div>'
        +'<p class="alerts-desc"><b class="alerts-k">'+escHtml(alertsText('desc'))+'</b><span>'+escHtml(itemDesc(a))+'</span></p>'
        +'<p class="alerts-advice"><b class="alerts-k">'+escHtml(alertsText('advice'))+'</b><span>'+escHtml(alertsText('adv_'+a.key))+'</span></p>'
        +'<p class="alerts-loc"><b class="alerts-k">'+escHtml(alertsText('location'))+'</b><span>'+escHtml(loc||'—')+'</span></p>'
        +'<p class="alerts-src">'+escHtml(alertsText('source'))+'</p>'
        +'</div></article>';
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
  get:function(){ return {level:cache.level,count:cache.count,has:cache.has}; },
  /* Открывает окно «Оповещения об опасной погоде» (кнопка в шторке Android). */
  open:function(){
    try{
      var modal=document.getElementById('alertsModal');
      if(!modal)return false;
      renderModal();
      if(!modal.open){
        if(typeof modal.showModal==='function'){ try{ modal.showModal(); }catch(e){ modal.setAttribute('open',''); } }
        else modal.setAttribute('open','');
      }
      return true;
    }catch(e){ return false; }
  }
};
})();
