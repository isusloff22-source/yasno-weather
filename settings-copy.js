'use strict';
const SETTINGS_KEYS=['settings','temperature','interface','language','automation','interval','intervalHint','permission','granted','prompt','denied','unknown','mini','miniHint','full','links','privacyInterval','release'];
const SETTINGS_ROWS={
 en:['Settings','Temperature','Interface','Language','Updates and location','Automatic refresh interval','Refreshes while the app is open; checks forecast age when you return.','Location permission','Granted','Ask','Blocked','Status unavailable','Mini mode','A compact weather view on one screen without scrolling.','Open full app','About the app','The selected forecast refresh interval is stored only on this device. Location permission is managed by the system; viewing its status does not request coordinates.','The Google Play review button is always available. Mini mode no longer offers a shortcut. A symmetrical settings icon and shorter location guidance.'],
 ru:['Настройки','Температура','Интерфейс','Язык интерфейса','Обновление и геопозиция','Интервал автообновления','Обновляется, пока приложение открыто; при возврате проверяется возраст прогноза.','Доступ к геолокации','Предоставлено','Запрашивать','Заблокировано','Статус недоступен','Мини-режим','Компактный вид погоды на одном экране без прокрутки.','Открыть полностью','О приложении','Выбранный интервал автообновления прогноза хранится только на этом устройстве. Разрешением геолокации управляет система; просмотр статуса не запрашивает координаты.','Кнопка отзыва в Google Play доступна всегда. Из мини-режима убран ярлык. Симметричная иконка настроек и короткая подсказка геопозиции.'],
 es:['Ajustes','Temperatura','Interfaz','Idioma','Actualización y ubicación','Intervalo de actualización automática','Se actualiza con la aplicación abierta; al volver comprueba la antigüedad del pronóstico.','Permiso de ubicación','Concedido','Preguntar','Bloqueado','Estado no disponible','Modo mini','Vista compacta del tiempo en una sola pantalla sin desplazamiento.','Abrir aplicación completa','Acerca de la aplicación','El intervalo de actualización se guarda solo en este dispositivo. El sistema gestiona el permiso de ubicación; consultar su estado no solicita coordenadas.','El botón de reseñas de Google Play está siempre disponible. Modo mini sin acceso directo, icono de ajustes simétrico e instrucciones de ubicación más breves.'],
 pt:['Configurações','Temperatura','Interface','Idioma','Atualização e localização','Intervalo de atualização automática','Atualiza com o aplicativo aberto; ao voltar, verifica a idade da previsão.','Permissão de localização','Concedida','Perguntar','Bloqueada','Estado indisponível','Modo mini','Uma visão compacta do tempo em uma única tela, sem rolagem.','Abrir aplicativo completo','Sobre o aplicativo','O intervalo de atualização é salvo apenas neste dispositivo. O sistema gerencia a permissão de localização; consultar o status não solicita coordenadas.','O botão de avaliação no Google Play está sempre disponível. Modo mini sem atalho, ícone de configurações simétrico e orientações de localização mais curtas.'],
 de:['Einstellungen','Temperatur','Oberfläche','Sprache','Aktualisierung und Standort','Intervall der automatischen Aktualisierung','Aktualisiert bei geöffneter App; prüft bei der Rückkehr das Alter der Vorhersage.','Standortberechtigung','Erteilt','Nachfragen','Blockiert','Status nicht verfügbar','Mini-Modus','Kompakte Wetteransicht auf einem Bildschirm ohne Scrollen.','Vollständige App öffnen','Über die App','Das Aktualisierungsintervall wird nur auf diesem Gerät gespeichert. Das System verwaltet die Standortberechtigung; die Statusabfrage fordert keine Koordinaten an.','Die Google-Play-Bewertung ist immer verfügbar. Mini-Modus ohne Verknüpfung, symmetrisches Einstellungssymbol und kürzere Standorthilfe.'],
 fr:['Paramètres','Température','Interface','Langue','Actualisation et position','Intervalle d’actualisation automatique','Actualise lorsque l’application est ouverte ; vérifie l’ancienneté des prévisions au retour.','Autorisation de localisation','Accordée','Demander','Bloquée','État indisponible','Mode mini','Une vue météo compacte sur un seul écran, sans défilement.','Ouvrir l’application complète','À propos de l’application','L’intervalle d’actualisation est enregistré uniquement sur cet appareil. Le système gère l’autorisation de localisation ; consulter son état ne demande pas de coordonnées.','Le bouton d’avis Google Play est toujours disponible. Mode mini sans raccourci, icône de paramètres symétrique et aide de localisation plus courte.'],
 it:['Impostazioni','Temperatura','Interfaccia','Lingua','Aggiornamento e posizione','Intervallo di aggiornamento automatico','Si aggiorna con l’app aperta; al ritorno verifica l’età delle previsioni.','Autorizzazione alla posizione','Concessa','Chiedi','Bloccata','Stato non disponibile','Modalità mini','Una vista meteo compatta su una sola schermata, senza scorrimento.','Apri app completa','Informazioni sull’app','L’intervallo di aggiornamento è salvato solo su questo dispositivo. Il sistema gestisce l’autorizzazione alla posizione; consultarne lo stato non richiede coordinate.','Il pulsante recensioni Google Play è sempre disponibile. Modalità mini senza collegamento, icona delle impostazioni simmetrica e guida alla posizione più breve.'],
 ja:['設定','気温','表示','言語','更新と位置情報','自動更新の間隔','アプリを開いている間に更新し、戻ったときに予報の経過時間を確認します。','位置情報の権限','許可済み','確認する','ブロック済み','状態を取得できません','ミニモード','スクロールせずに1画面で天気を確認できるコンパクトな表示です。','完全版を開く','アプリについて','予報の更新間隔はこの端末だけに保存されます。位置情報の権限はシステムが管理し、状態の確認では座標を要求しません。','Google Playのレビューボタンを常に表示します。ミニモードのショートカットを削除し、設定アイコンを対称にして位置情報の案内を短くしました。'],
 ko:['설정','기온','화면','언어','새로고침 및 위치','자동 새로고침 간격','앱이 열려 있는 동안 새로고침하고, 돌아오면 예보의 경과 시간을 확인합니다.','위치 권한','허용됨','물어보기','차단됨','상태 확인 불가','미니 모드','스크롤 없이 한 화면에서 보는 간결한 날씨 화면입니다.','전체 앱 열기','앱 정보','예보 새로고침 간격은 이 기기에만 저장됩니다. 위치 권한은 시스템에서 관리하며, 상태 확인 시 좌표를 요청하지 않습니다.','Google Play 리뷰 버튼을 항상 표시합니다. 미니 모드 바로가기를 없애고 설정 아이콘을 대칭으로 바꾸었으며 위치 안내를 줄였습니다.'],
 hi:['सेटिंग','तापमान','इंटरफ़ेस','भाषा','अपडेट और स्थान','अपने आप अपडेट का अंतराल','ऐप खुला रहने पर अपडेट होता है; वापस आने पर पूर्वानुमान की उम्र जाँची जाती है।','स्थान की अनुमति','अनुमति मिली','पूछें','अवरुद्ध','स्थिति उपलब्ध नहीं','मिनी मोड','बिना स्क्रॉल किए एक ही स्क्रीन पर मौसम का छोटा दृश्य।','पूरा ऐप खोलें','ऐप के बारे में','पूर्वानुमान अपडेट का चुना अंतराल केवल इस डिवाइस पर सहेजा जाता है। स्थान अनुमति सिस्टम संभालता है; स्थिति देखने पर निर्देशांक नहीं माँगे जाते।','Google Play समीक्षा बटन हमेशा उपलब्ध है। मिनी मोड से शॉर्टकट हटाया गया, सेटिंग आइकन सममित किया गया और स्थान की जानकारी छोटी की गई।'],
 id:['Pengaturan','Suhu','Antarmuka','Bahasa','Pembaruan dan lokasi','Interval pembaruan otomatis','Memperbarui saat aplikasi terbuka; memeriksa usia prakiraan saat Anda kembali.','Izin lokasi','Diizinkan','Tanyakan','Diblokir','Status tidak tersedia','Mode mini','Tampilan cuaca ringkas dalam satu layar tanpa menggulir.','Buka aplikasi lengkap','Tentang aplikasi','Interval pembaruan prakiraan hanya disimpan di perangkat ini. Izin lokasi dikelola sistem; melihat statusnya tidak meminta koordinat.','Tombol ulasan Google Play selalu tersedia. Pintasan mode mini dihapus, ikon pengaturan dibuat simetris dan panduan lokasi dipersingkat.'],
 ar:['الإعدادات','درجة الحرارة','الواجهة','اللغة','التحديث والموقع','فاصل التحديث التلقائي','يُحدّث أثناء فتح التطبيق ويتحقق من عمر التوقع عند العودة.','إذن الموقع','ممنوح','السؤال','محظور','الحالة غير متاحة','الوضع المصغر','عرض مدمج للطقس في شاشة واحدة دون تمرير.','فتح التطبيق الكامل','حول التطبيق','يُحفظ فاصل تحديث التوقع على هذا الجهاز فقط. يدير النظام إذن الموقع؛ عرض حالته لا يطلب الإحداثيات.','زر مراجعة Google Play متاح دائمًا. أزيل اختصار الوضع المصغر وأصبحت أيقونة الإعدادات متناظرة وإرشادات الموقع أقصر.'],
 tr:['Ayarlar','Sıcaklık','Arayüz','Dil','Güncelleme ve konum','Otomatik yenileme aralığı','Uygulama açıkken yenilenir; geri döndüğünüzde tahminin yaşı kontrol edilir.','Konum izni','İzin verildi','Sor','Engellendi','Durum kullanılamıyor','Mini mod','Kaydırmadan tek ekranda kompakt hava durumu görünümü.','Tam uygulamayı aç','Uygulama hakkında','Seçilen tahmin yenileme aralığı yalnızca bu cihazda saklanır. Konum izni sistem tarafından yönetilir; durumuna bakmak koordinat istemez.','Google Play yorum düğmesi her zaman kullanılabilir. Mini mod kısayolu kaldırıldı, ayarlar simgesi simetrik yapıldı ve konum rehberi kısaltıldı.']
};
const SETTINGS_POLISH_KEYS=['intervals','geoBrowser','geoApp'];
const SETTINGS_POLISH_ROWS={
 en:[['15 min','30 min','45 min','1 hour','2 hours','3 hours','4 hours','5 hours'],'Allow location access in the system settings.','Allow location access in the app settings.'],
 ru:[['15 мин','30 мин','45 мин','1 час','2 часа','3 часа','4 часа','5 часов'],'Разрешите доступ к геолокации в системных настройках.','Разрешите доступ к геолокации в настройках приложения.'],
 es:[['15 min','30 min','45 min','1 hora','2 horas','3 horas','4 horas','5 horas'],'Permite el acceso a la ubicación en los ajustes del sistema.','Permite el acceso a la ubicación en los ajustes de la aplicación.'],
 pt:[['15 min','30 min','45 min','1 hora','2 horas','3 horas','4 horas','5 horas'],'Permita o acesso à localização nas configurações do sistema.','Permita o acesso à localização nas configurações do aplicativo.'],
 de:[['15 Min.','30 Min.','45 Min.','1 Stunde','2 Stunden','3 Stunden','4 Stunden','5 Stunden'],'Erlaube den Standortzugriff in den Systemeinstellungen.','Erlaube den Standortzugriff in den App-Einstellungen.'],
 fr:[['15 min','30 min','45 min','1 heure','2 heures','3 heures','4 heures','5 heures'],'Autorisez l’accès à la position dans les réglages système.','Autorisez l’accès à la position dans les réglages de l’application.'],
 it:[['15 min','30 min','45 min','1 ora','2 ore','3 ore','4 ore','5 ore'],'Consenti l’accesso alla posizione nelle impostazioni di sistema.','Consenti l’accesso alla posizione nelle impostazioni dell’app.'],
 ja:[['15分','30分','45分','1時間','2時間','3時間','4時間','5時間'],'システム設定で位置情報へのアクセスを許可してください。','アプリの設定で位置情報へのアクセスを許可してください。'],
 ko:[['15분','30분','45분','1시간','2시간','3시간','4시간','5시간'],'시스템 설정에서 위치 접근을 허용하세요.','앱 설정에서 위치 접근을 허용하세요.'],
 hi:[['15 मिनट','30 मिनट','45 मिनट','1 घंटा','2 घंटे','3 घंटे','4 घंटे','5 घंटे'],'सिस्टम सेटिंग में स्थान तक पहुँच की अनुमति दें।','ऐप सेटिंग में स्थान तक पहुँच की अनुमति दें।'],
 id:[['15 menit','30 menit','45 menit','1 jam','2 jam','3 jam','4 jam','5 jam'],'Izinkan akses lokasi di setelan sistem.','Izinkan akses lokasi di setelan aplikasi.'],
 ar:[['15 دقيقة','30 دقيقة','45 دقيقة','ساعة واحدة','ساعتان','3 ساعات','4 ساعات','5 ساعات'],'اسمح بالوصول إلى الموقع من إعدادات النظام.','اسمح بالوصول إلى الموقع من إعدادات التطبيق.'],
 tr:[['15 dk','30 dk','45 dk','1 saat','2 saat','3 saat','4 saat','5 saat'],'Sistem ayarlarından konum erişimine izin verin.','Uygulama ayarlarından konum erişimine izin verin.']
};
const SETTINGS_COPY=Object.fromEntries(Object.entries(SETTINGS_ROWS).map(([lang,row])=>[lang,{
 ...Object.fromEntries(SETTINGS_KEYS.map((key,i)=>[key,row[i]])),
 ...Object.fromEntries(SETTINGS_POLISH_KEYS.map((key,i)=>[key,SETTINGS_POLISH_ROWS[lang][i]]))
}]));
const SETTINGS_VISUAL_COPY={
 en:['Language','Clear sky (night)','Partly cloudy (night)','Choose the desired mode'],
 ru:['Язык','Ясно (ночь)','Переменная облачность (ночь)','Выберите нужный режим'],
 es:['Idioma','Despejado (noche)','Parcialmente nublado (noche)','Elige el modo que prefieras'],
 pt:['Idioma','Céu limpo (noite)','Parcialmente nublado (noite)','Escolha o modo desejado'],
 de:['Sprache','Klar (Nacht)','Teilweise bewölkt (Nacht)','Gewünschten Modus auswählen'],
 fr:['Langue','Ciel dégagé (nuit)','Partiellement nuageux (nuit)','Choisissez le mode souhaité'],
 it:['Lingua','Sereno (notte)','Parzialmente nuvoloso (notte)','Scegli la modalità desiderata'],
 ja:['言語','晴れ（夜）','晴れ時々曇り（夜）','希望するモードを選択'],
 ko:['언어','맑음 (밤)','구름 조금 (밤)','원하는 모드를 선택하세요'],
 hi:['भाषा','साफ़ आसमान (रात)','आंशिक रूप से बादल (रात)','अपना पसंदीदा मोड चुनें'],
 id:['Bahasa','Cerah (malam)','Berawan sebagian (malam)','Pilih mode yang diinginkan'],
 ar:['اللغة','صافٍ (ليلًا)','غائم جزئيًا (ليلًا)','اختر الوضع المطلوب'],
 tr:['Dil','Açık (gece)','Parçalı bulutlu (gece)','İstediğiniz modu seçin']
};
const SETTINGS_DAY_COPY={
 en:['Clear sky (day)','Partly cloudy (day)'],
 ru:['Ясно (день)','Переменная облачность (день)'],
 es:['Despejado (día)','Parcialmente nublado (día)'],
 pt:['Céu limpo (dia)','Parcialmente nublado (dia)'],
 de:['Klar (Tag)','Teilweise bewölkt (Tag)'],
 fr:['Ciel dégagé (jour)','Partiellement nuageux (jour)'],
 it:['Sereno (giorno)','Parzialmente nuvoloso (giorno)'],
 ja:['晴れ（昼）','晴れ時々曇り（昼）'],
 ko:['맑음 (낮)','구름 조금 (낮)'],
 hi:['साफ़ आसमान (दिन)','आंशिक रूप से बादल (दिन)'],
 id:['Cerah (siang)','Berawan sebagian (siang)'],
 ar:['صافٍ (نهارًا)','غائم جزئيًا (نهارًا)'],
 tr:['Açık (gündüz)','Parçalı bulutlu (gündüz)']
};
for(const [lang,[languageButton,clearNight,partlyCloudyNight]] of Object.entries(SETTINGS_VISUAL_COPY)){
 const [clearDay,partlyCloudyDay]=SETTINGS_DAY_COPY[lang];
 Object.assign(SETTINGS_COPY[lang],{clearDay,partlyCloudyDay});
 Object.assign(SETTINGS_COPY[lang],{languageButton,clearNight,partlyCloudyNight});
}
const GEO_MANUAL_INTRO={
 en:'If the system location permission prompt does not appear, open settings manually:',
 ru:'Если системное окно запроса геолокации не появляется, откройте настройки вручную:',
 es:'Si no aparece la ventana del sistema para solicitar acceso a la ubicación, abre los ajustes manualmente:',
 pt:'Se a janela do sistema para solicitar acesso à localização não aparecer, abra as configurações manualmente:',
 de:'Wenn die Systemabfrage für den Standortzugriff nicht erscheint, öffne die Einstellungen manuell:',
 fr:'Si la fenêtre système de demande d’accès à la position ne s’affiche pas, ouvrez les paramètres manuellement :',
 it:'Se la finestra di sistema per richiedere l’accesso alla posizione non appare, apri le impostazioni manualmente:',
 ja:'位置情報の許可を求めるシステム画面が表示されない場合は、設定を手動で開いてください：',
 ko:'위치 권한을 요청하는 시스템 창이 나타나지 않으면 설정을 직접 여세요:',
 hi:'यदि स्थान की अनुमति माँगने वाली सिस्टम विंडो दिखाई नहीं देती है, तो सेटिंग मैन्युअल रूप से खोलें:',
 id:'Jika jendela sistem untuk meminta izin lokasi tidak muncul, buka pengaturan secara manual:',
 ar:'إذا لم تظهر نافذة النظام لطلب إذن الموقع، فافتح الإعدادات يدويًا:',
 tr:'Sistemin konum izni penceresi görünmüyorsa ayarları elle açın:'
};
for(const [lang,intro] of Object.entries(GEO_MANUAL_INTRO)) SETTINGS_COPY[lang].geoManualIntro=intro;
const TIME_FORMAT_COPY={
 en:['Time format','24 h','12 h'],
 ru:['Формат времени','24 ч','12 ч'],
 es:['Formato de hora','24 h','12 h'],
 pt:['Formato da hora','24 h','12 h'],
 de:['Zeitformat','24 Std.','12 Std.'],
 fr:['Format de l’heure','24 h','12 h'],
 it:['Formato ora','24 h','12 h'],
 ja:['時刻の表示形式','24時間','12時間'],
 ko:['시간 형식','24시간','12시간'],
 hi:['समय प्रारूप','24 घंटे','12 घंटे'],
 id:['Format waktu','24 jam','12 jam'],
 ar:['تنسيق الوقت','24 ساعة','12 ساعة'],
 tr:['Saat biçimi','24 saat','12 saat']
};
for(const [lang,row] of Object.entries(TIME_FORMAT_COPY)){
 if(!SETTINGS_COPY[lang])continue;
 SETTINGS_COPY[lang].timeFormat=row[0];SETTINGS_COPY[lang].time24=row[1];SETTINGS_COPY[lang].time12=row[2];
}
const HELP_COPY={
 en:{help:'Help',helpIndicators:'Weather indicators',helpFeatures:'Settings and features',indTitle:'Weather indicators',indIntro:'What each figure on the screen means and where it comes from.',indItems:[
  ['Temperature and feels-like','Air temperature at 2 m and apparent temperature: how the air feels with wind, humidity and solar radiation.'],
  ['Wind and gusts','Wind speed and direction at 10 m; gusts are stronger short peaks. The compass needle shows where the wind blows from.'],
  ['Humidity and dew point','Relative humidity in percent. Dew point is the temperature to which air must cool to reach saturation.'],
  ['Pressure','Atmospheric pressure at sea level in the selected unit. The 24 h range and 3 h change help track trends.'],
  ['Precipitation','Total precipitation for the day in millimetres, litres per square metre or inches, probability in percent, and snowfall in centimetres.'],
  ['UV index','Strength of ultraviolet radiation from 0 to 11+. Higher values need stronger skin protection.'],
  ['Visibility and cloudiness','Visibility distance in metres, kilometres or miles; the percentage shows cloud cover of the sky.'],
  ['Air quality','US AQI and the European EAQI (EU AQI), based on PM2.5, PM10, O₃, NO₂, SO₂ and CO. Low values are better; the colour shows the level.'],
  ['Pollen','Pollen level where data is available; it is shown as low, moderate, high or very high.'],
  ['Sun and Moon','Sunrise, sunset, daylight, moon phase and moonrise or moonset.']
 ],featTitle:'Settings and features',featIntro:'Short overview of what can be adjusted in YASNO.',featItems:[
  ['Mini mode','A compact weather screen on one page without scrolling. Switch back to the full view at any time.'],
  ['Senior mode','Larger text, icons and controls, and one forecast card per row on narrow screens.'],
  ['Favourite cities','Star a city to keep it in the favourite list and switch between saved places quickly.'],
  ['Forecasts','Hourly conditions, 5-day or 7-day forecast, details for each day and a weekly temperature chart.'],
  ['Widgets','Home-screen widgets and the notification-panel weather card update in the background while a city is selected.'],
  ['Auto-refresh','Choose the refresh interval; weather updates while YASNO is open and checks freshness when you return.']
 ]},
 ru:{help:'Справка',helpIndicators:'Показатели погоды',helpFeatures:'Настройки и возможности',indTitle:'Показатели погоды',indIntro:'Что означает каждая цифра на экране и откуда она берётся.',indItems:[
  ['Температура и ощущаемая','Температура воздуха на высоте 2 м и ощущаемая температура: как воздух воспринимается с ветром, влажностью и солнечной радиацией.'],
  ['Ветер и порывы','Скорость и направление ветра на высоте 10 м; порывы — более сильные короткие пики. Стрелка компаса показывает, откуда дует ветер.'],
  ['Влажность и точка росы','Относительная влажность в процентах. Точка росы — температура, до которой воздух должен охладиться для насыщения.'],
  ['Давление','Атмосферное давление на уровне моря в выбранных единицах. Диапазон за 24 ч и изменение за 3 ч помогают следить за тенденцией.'],
  ['Осадки','Сумма осадков за день в миллиметрах, литрах на квадратный метр или дюймах, вероятность в процентах и снег в сантиметрах.'],
  ['УФ-индекс','Сила ультрафиолетового излучения от 0 до 11+. При высоких значениях нужна более сильная защита кожи.'],
  ['Видимость и облачность','Дальность видимости в метрах, километрах или милях; процент показывает облачность неба.'],
  ['Качество воздуха','Индексы US AQI и европейский EAQI (EU AQI) на основе PM2.5, PM10, O₃, NO₂, SO₂ и CO. Низкие значения лучше; цвет показывает уровень.'],
  ['Пыльца','Уровень пыльцы там, где есть данные; показывается как низкий, средний, высокий или очень высокий.'],
  ['Солнце и Луна','Восход, закат, длина дня, фаза Луны и восход или заход Луны.']
 ],featTitle:'Настройки и возможности',featIntro:'Краткий обзор того, что можно настроить в YASNO.',featItems:[
  ['Мини-режим','Компактный экран погоды на одной странице без прокрутки. Вернуться к полному виду можно в любой момент.'],
  ['Режим для старших','Крупнее шрифт, значки и элементы управления, а на узких экранах — одна карточка прогноза в строке.'],
  ['Любимые города','Отметьте город звездой, чтобы хранить его в списке избранного и быстро переключаться между сохранёнными местами.'],
  ['Прогнозы','Погода по часам, прогноз на 5 или 7 дней, подробности на каждый день и недельный график температуры.'],
  ['Виджеты','Виджеты на главном экране и карточка погоды в панели уведомлений обновляются в фоне, пока выбран город.'],
  ['Автообновление','Выберите интервал; погода обновляется, пока YASNO открыт, и проверяется на актуальность при возврате.']
 ]},
 es:{help:'Ayuda',helpIndicators:'Indicadores del tiempo',helpFeatures:'Ajustes y funciones',indTitle:'Indicadores del tiempo',indIntro:'Qué significa cada cifra de la pantalla y de dónde procede.',indItems:[
  ['Temperatura y sensación térmica','Temperatura del aire a 2 m y temperatura aparente: cómo se siente el aire con el viento, la humedad y la radiación solar.'],
  ['Viento y ráfagas','Velocidad y dirección del viento a 10 m; las ráfagas son picos breves más fuertes. La aguja de la brújula indica de dónde sopla.'],
  ['Humedad y punto de rocío','Humedad relativa en porcentaje. El punto de rocío es la temperatura a la que el aire debe enfriarse para saturarse.'],
  ['Presión','Presión atmosférica a nivel del mar en la unidad elegida. El rango de 24 h y el cambio en 3 h ayudan a seguir la tendencia.'],
  ['Precipitación','Precipitación total del día en milímetros, litros por metro cuadrado o pulgadas, probabilidad en porcentaje y nieve en centímetros.'],
  ['Índice UV','Intensidad de la radiación ultravioleta de 0 a 11+. Los valores altos exigen mayor protección de la piel.'],
  ['Visibilidad y nubosidad','Distancia de visibilidad en metros, kilómetros o millas; el porcentaje muestra la nubosidad del cielo.'],
  ['Calidad del aire','Índices US AQI y EAQI europeo (EU AQI) basados en PM2.5, PM10, O₃, NO₂, SO₂ y CO. Los valores bajos son mejores; el color indica el nivel.'],
  ['Polen','Nivel de polen cuando hay datos; se muestra como bajo, moderado, alto o muy alto.'],
  ['Sol y Luna','Amanecer, atardecer, luz diurna, fase lunar y salida o puesta de la Luna.']
 ],featTitle:'Ajustes y funciones',featIntro:'Resumen breve de lo que se puede ajustar en YASNO.',featItems:[
  ['Modo mini','Pantalla compacta del tiempo en una sola página sin desplazamiento. Vuelve a la vista completa cuando quieras.'],
  ['Modo senior','Texto, iconos y controles más grandes, y una tarjeta de pronóstico por fila en pantallas estrechas.'],
  ['Ciudades favoritas','Marca una ciudad con estrella para guardarla en la lista de favoritas y cambiar entre lugares guardados rápidamente.'],
  ['Pronósticos','Condiciones por horas, pronóstico de 5 o 7 días, detalles de cada día y un gráfico semanal de temperatura.'],
  ['Widgets','Los widgets de inicio y la tarjeta del panel de notificaciones se actualizan en segundo plano mientras hay una ciudad seleccionada.'],
  ['Actualización automática','Elige el intervalo de actualización; el tiempo se actualiza con YASNO abierto y comprueba la frescura al volver.']
 ]},
 pt:{help:'Ajuda',helpIndicators:'Indicadores do tempo',helpFeatures:'Configurações e recursos',indTitle:'Indicadores do tempo',indIntro:'O que significa cada número na tela e de onde ele vem.',indItems:[
  ['Temperatura e sensação térmica','Temperatura do ar a 2 m e temperatura aparente: como o ar é sentido com vento, umidade e radiação solar.'],
  ['Vento e rajadas','Velocidade e direção do vento a 10 m; as rajadas são picos curtos mais fortes. A agulha da bússola mostra de onde o vento sopra.'],
  ['Umidade e ponto de orvalho','Umidade relativa em porcentagem. O ponto de orvalho é a temperatura à qual o ar deve esfriar para ficar saturado.'],
  ['Pressão','Pressão atmosférica ao nível do mar na unidade escolhida. A faixa de 24 h e a variação em 3 h ajudam a acompanhar a tendência.'],
  ['Precipitação','Precipitação total do dia em milímetros, litros por metro quadrado ou polegadas, probabilidade em porcentagem e neve em centímetros.'],
  ['Índice UV','Força da radiação ultravioleta de 0 a 11+. Valores mais altos exigem maior proteção da pele.'],
  ['Visibilidade e nebulosidade','Distância de visibilidade em metros, quilômetros ou milhas; a porcentagem mostra a cobertura de nuvens do céu.'],
  ['Qualidade do ar','Índices US AQI e EAQI europeu (EU AQI) com base em PM2.5, PM10, O₃, NO₂, SO₂ e CO. Valores baixos são melhores; a cor indica o nível.'],
  ['Pólen','Nível de pólen onde há dados; exibido como baixo, moderado, alto ou muito alto.'],
  ['Sol e Lua','Nascer e pôr do sol, luz do dia, fase da Lua e nascer ou pôr da Lua.']
 ],featTitle:'Configurações e recursos',featIntro:'Visão breve do que pode ser ajustado no YASNO.',featItems:[
  ['Modo mini','Tela compacta do tempo em uma página sem rolagem. Volte à visualização completa quando quiser.'],
  ['Modo sênior','Texto, ícones e controles maiores e um cartão de previsão por linha em telas estreitas.'],
  ['Cidades favoritas','Marque uma cidade com estrela para mantê-la nos favoritos e alternar rapidamente entre lugares salvos.'],
  ['Previsões','Condições por hora, previsão de 5 ou 7 dias, detalhes de cada dia e gráfico semanal de temperatura.'],
  ['Widgets','Widgets da tela inicial e o cartão do painel de notificações são atualizados em segundo plano enquanto há uma cidade selecionada.'],
  ['Atualização automática','Escolha o intervalo; o tempo atualiza com o YASNO aberto e verifica a validade ao retornar.']
 ]},
 de:{help:'Hilfe',helpIndicators:'Wetterindikatoren',helpFeatures:'Einstellungen und Funktionen',indTitle:'Wetterindikatoren',indIntro:'Was jede Zahl auf dem Bildschirm bedeutet und woher sie kommt.',indItems:[
  ['Temperatur und gefühlte Temperatur','Lufttemperatur in 2 m Höhe und gefühlte Temperatur: wie sich die Luft mit Wind, Feuchtigkeit und Sonnenstrahlung anfühlt.'],
  ['Wind und Böen','Windgeschwindigkeit und -richtung in 10 m Höhe; Böen sind stärkere kurze Spitzen. Die Kompassnadel zeigt, woher der Wind weht.'],
  ['Luftfeuchtigkeit und Taupunkt','Relative Luftfeuchtigkeit in Prozent. Der Taupunkt ist die Temperatur, auf die die Luft abkühlen muss, um gesättigt zu sein.'],
  ['Luftdruck','Luftdruck auf Meereshöhe in der gewählten Einheit. Der 24-h-Bereich und die Änderung über 3 h zeigen den Trend.'],
  ['Niederschlag','Gesamtniederschlag des Tages in Millimetern, Litern pro Quadratmeter oder Zoll, Wahrscheinlichkeit in Prozent und Schnee in Zentimetern.'],
  ['UV-Index','Stärke der ultravioletten Strahlung von 0 bis 11+. Höhere Werte brauchen stärkeren Hautschutz.'],
  ['Sichtweite und Bewölkung','Sichtweite in Metern, Kilometern oder Meilen; der Prozentwert zeigt die Bewölkung des Himmels.'],
  ['Luftqualität','US AQI und europäischer EAQI (EU AQI) auf Basis von PM2.5, PM10, O₃, NO₂, SO₂ und CO. Niedrige Werte sind besser; die Farbe zeigt die Stufe.'],
  ['Pollen','Pollenbelastung, wo Daten vorliegen; angegeben als niedrig, mäßig, hoch oder sehr hoch.'],
  ['Sonne und Mond','Sonnenaufgang, Sonnenuntergang, Tageslicht, Mondphase sowie Mondaufgang oder Monduntergang.']
 ],featTitle:'Einstellungen und Funktionen',featIntro:'Kurzer Überblick, was sich in YASNO einstellen lässt.',featItems:[
  ['Mini-Modus','Kompakte Wetteransicht auf einer Seite ohne Scrollen. Jederzeit zur vollständigen Ansicht zurückkehren.'],
  ['Seniorenmodus','Größere Schrift, Symbole und Bedienelemente sowie eine Vorhersagekarte pro Zeile auf schmalen Bildschirmen.'],
  ['Lieblingsstädte','Eine Stadt mit Stern markieren, um sie in der Favoritenliste zu behalten und schnell zwischen Orten zu wechseln.'],
  ['Vorhersagen','Stündliche Werte, 5- oder 7-Tage-Vorhersage, Details je Tag und ein Wochen-Temperaturdiagramm.'],
  ['Widgets','Startbildschirm-Widgets und die Wetterkarte im Benachrichtigungsfeld aktualisieren sich im Hintergrund, solange eine Stadt gewählt ist.'],
  ['Automatische Aktualisierung','Intervall wählen; bei geöffnetem YASNO wird aktualisiert und bei Rückkehr die Frische geprüft.']
 ]},
 fr:{help:'Aide',helpIndicators:'Indicateurs météo',helpFeatures:'Paramètres et fonctions',indTitle:'Indicateurs météo',indIntro:'Ce que signifie chaque chiffre à l’écran et d’où il vient.',indItems:[
  ['Température et ressenti','Température de l’air à 2 m et température ressentie : sensation de l’air avec le vent, l’humidité et le rayonnement solaire.'],
  ['Vent et rafales','Vitesse et direction du vent à 10 m ; les rafales sont de brèves pointes plus fortes. L’aiguille de la boussole indique d’où souffle le vent.'],
  ['Humidité et point de rosée','Humidité relative en pourcentage. Le point de rosée est la température à laquelle l’air doit refroidir pour être saturé.'],
  ['Pression','Pression atmosphérique au niveau de la mer dans l’unité choisie. La plage sur 24 h et l’évolution sur 3 h indiquent la tendance.'],
  ['Précipitations','Total des précipitations du jour en millimètres, litres par mètre carré ou pouces, probabilité en pourcentage et neige en centimètres.'],
  ['Indice UV','Force du rayonnement ultraviolet de 0 à 11+. Les valeurs élevées demandent une meilleure protection de la peau.'],
  ['Visibilité et nébulosité','Distance de visibilité en mètres, kilomètres ou miles ; le pourcentage indique la couverture nuageuse du ciel.'],
  ['Qualité de l’air','Indices US AQI et EAQI européen (EU AQI) basés sur PM2.5, PM10, O₃, NO₂, SO₂ et CO. Les valeurs basses sont meilleures ; la couleur indique le niveau.'],
  ['Pollen','Niveau de pollen lorsque des données existent ; affiché comme faible, modéré, élevé ou très élevé.'],
  ['Soleil et Lune','Lever, coucher du soleil, durée du jour, phase lunaire et lever ou coucher de la Lune.']
 ],featTitle:'Paramètres et fonctions',featIntro:'Aperçu rapide de ce qui peut être ajusté dans YASNO.',featItems:[
  ['Mode mini','Vue météo compacte sur une page sans défilement. Revenir à la vue complète à tout moment.'],
  ['Mode senior','Texte, icônes et commandes plus grands, et une carte de prévision par ligne sur écrans étroits.'],
  ['Villes favorites','Marquer une ville d’une étoile pour la garder dans les favoris et passer rapidement entre les lieux enregistrés.'],
  ['Prévisions','Conditions horaires, prévision sur 5 ou 7 jours, détails de chaque jour et graphique hebdomadaire des températures.'],
  ['Widgets','Les widgets d’écran d’accueil et la carte météo du panneau de notifications s’actualisent en arrière-plan tant qu’une ville est choisie.'],
  ['Actualisation automatique','Choisir l’intervalle ; la météo s’actualise avec YASNO ouvert et vérifie sa fraîcheur à votre retour.']
 ]},
 it:{help:'Guida',helpIndicators:'Indicatori meteo',helpFeatures:'Impostazioni e funzioni',indTitle:'Indicatori meteo',indIntro:'Cosa significa ogni cifra sullo schermo e da dove proviene.',indItems:[
  ['Temperatura e percepita','Temperatura dell’aria a 2 m e temperatura percepita: come si sente l’aria con vento, umidità e radiazione solare.'],
  ['Vento e raffiche','Velocità e direzione del vento a 10 m; le raffiche sono brevi picchi più forti. L’ago della bussola indica da dove soffia.'],
  ['Umidità e punto di rugiada','Umidità relativa in percentuale. Il punto di rugiada è la temperatura a cui l’aria deve raffreddarsi per saturarsi.'],
  ['Pressione','Pressione atmosferica al livello del mare nell’unità scelta. L’intervallo su 24 h e la variazione su 3 h mostrano la tendenza.'],
  ['Precipitazioni','Precipitazioni totali del giorno in millimetri, litri per metro quadrato o pollici, probabilità in percentuale e neve in centimetri.'],
  ['Indice UV','Forza della radiazione ultravioletta da 0 a 11+. Valori più alti richiedono maggiore protezione della pelle.'],
  ['Visibilità e nuvolosità','Distanza di visibilità in metri, chilometri o miglia; la percentuale mostra la copertura nuvolosa del cielo.'],
  ['Qualità dell’aria','Indici US AQI ed EAQI europeo (EU AQI) basati su PM2.5, PM10, O₃, NO₂, SO₂ e CO. Valori bassi sono migliori; il colore indica il livello.'],
  ['Polline','Livello di polline dove ci sono dati; mostrato come basso, moderato, alto o molto alto.'],
  ['Sole e Luna','Alba, tramonto, luce diurna, fase lunare e sorgere o tramonto della Luna.']
 ],featTitle:'Impostazioni e funzioni',featIntro:'Breve panoramica di ciò che si può regolare in YASNO.',featItems:[
  ['Modalità mini','Vista meteo compatta su una pagina senza scorrimento. Si torna alla vista completa in qualsiasi momento.'],
  ['Modalità senior','Testo, icone e controlli più grandi e una scheda di previsione per riga su schermi stretti.'],
  ['Città preferite','Segna una città con la stella per tenerla nei preferiti e passare rapidamente tra i luoghi salvati.'],
  ['Previsioni','Condizioni orarie, previsione a 5 o 7 giorni, dettagli di ogni giorno e grafico settimanale delle temperature.'],
  ['Widget','I widget della schermata Home e la scheda meteo del pannello notifiche si aggiornano in background mentre è selezionata una città.'],
  ['Aggiornamento automatico','Scegli l’intervallo; il meteo si aggiorna con YASNO aperto e controlla la freschezza al ritorno.']
 ]},
 ja:{help:'ヘルプ',helpIndicators:'天気の指標',helpFeatures:'設定と機能',indTitle:'天気の指標',indIntro:'画面の各数値の意味と出どころです。',indItems:[
  ['気温と体感温度','地上2 mの気温と体感温度。風・湿度・日射を考慮した空気の感じ方です。'],
  ['風と突風','地上10 mの風速と風向。突風は短時間の強いピークです。コンパスの針は風が吹いてくる方向を示します。'],
  ['湿度と露点','相対湿度（％）。露点は空気が飽和するまで冷える温度です。'],
  ['気圧','選択した単位の海面気圧。24時間の範囲と3時間の変化で傾向を確認できます。'],
  ['降水','その日の総降水量（mm、L/m²またはインチ）、降水確率（％）、降雪量（cm）。'],
  ['UV指数','紫外線の強さを0〜11+で表示。高い値ではより強い肌の保護が必要です。'],
  ['視程と雲量','視程をm、kmまたはマイルで表示。割合は空の雲量を示します。'],
  ['大気質','米国のUS AQIと欧州のEAQI（EU AQI）をPM2.5、PM10、O₃、NO₂、SO₂、COから算出。値が低いほど良く、色でレベルを示します。'],
  ['花粉','データがある地域の花粉レベル。低い・中程度・高い・非常に高いで表示します。'],
  ['太陽と月','日の出、日の入り、昼の長さ、月相、月の出・月の入り。']
 ],featTitle:'設定と機能',featIntro:'YASNOで調整できる項目の簡単な一覧です。',featItems:[
  ['ミニモード','スクロールせずに1ページで見られるコンパクトな天気画面。いつでも通常表示に戻れます。'],
  ['シニアモード','文字・アイコン・操作を大きくし、狭い画面では予報カードを1行に1枚表示します。'],
  ['お気に入りの都市','星を付けた都市をお気に入りに保存し、保存した場所をすばやく切り替えます。'],
  ['予報','時間ごとの天気、5日・7日予報、各日の詳細、週間気温グラフ。'],
  ['ウィジェット','都市を選択している間、ホーム画面のウィジェットと通知パネルの天気カードがバックグラウンドで更新されます。'],
  ['自動更新','更新間隔を選択。アプリを開いている間は更新し、戻ったときに予報の新しさを確認します。']
 ]},
 ko:{help:'도움말',helpIndicators:'날씨 지표',helpFeatures:'설정 및 기능',indTitle:'날씨 지표',indIntro:'화면의 각 숫자가 뜻하는 바와 출처입니다.',indItems:[
  ['기온과 체감 온도','지상 2 m 기온과 체감 온도. 바람, 습도, 일사에 따른 공기 감각을 보여 줍니다.'],
  ['바람과 돌풍','지상 10 m 풍속과 풍향. 돌풍은 짧고 강한 피크입니다. 나침반 바늘은 바람이 불어오는 방향을 나타냅니다.'],
  ['습도와 이슬점','상대 습도(%). 이슬점은 공기가 포화되도록 식어야 하는 온도입니다.'],
  ['기압','선택한 단위의 해면 기압. 24시간 범위와 3시간 변화로 추세를 확인합니다.'],
  ['강수','오늘 총 강수량(mm, L/m² 또는 인치), 강수 확률(%), 강설량(cm).'],
  ['자외선 지수','자외선 세기를 0~11+로 표시. 높을수록 더 강한 피부 보호가 필요합니다.'],
  ['가시거리와 구름량','가시거리를 m, km 또는 마일로 표시. 백분율은 하늘의 구름량입니다.'],
  ['대기질','미국 US AQI와 유럽 EAQI(EU AQI)를 PM2.5, PM10, O₃, NO₂, SO₂, CO 기준으로 산출합니다. 낮을수록 좋으며 색으로 단계를 표시합니다.'],
  ['꽃가루','자료가 있는 곳의 꽃가루 농도. 낮음, 보통, 높음, 매우 높음으로 표시합니다.'],
  ['태양과 달','일출, 일몰, 낮 길이, 달 위상, 월출·월몰.']
 ],featTitle:'설정 및 기능',featIntro:'YASNO에서 조정할 수 있는 항목을 간단히 정리했습니다.',featItems:[
  ['미니 모드','스크롤 없이 한 화면에서 보는 간결한 날씨 화면. 언제든 전체 화면으로 돌아갈 수 있습니다.'],
  ['시니어 모드','글자, 아이콘, 조작을 크게 하고 좁은 화면에서는 예보 카드를 한 줄에 하나씩 표시합니다.'],
  ['즐겨찾는 도시','도시에 별을 표시해 즐겨찾기에 저장하고 저장한 곳을 빠르게 전환합니다.'],
  ['예보','시간별 날씨, 5일·7일 예보, 날짜별 상세, 주간 기온 그래프.'],
  ['위젯','도시를 선택한 동안 홈 화면 위젯과 알림 패널 날씨 카드가 백그라운드에서 업데이트됩니다.'],
  ['자동 새로고침','새로고침 간격을 선택. 앱이 열려 있는 동안 업데이트하고 돌아오면 예보의 최신 정도를 확인합니다.']
 ]},
 hi:{help:'सहायता',helpIndicators:'मौसम संकेतक',helpFeatures:'सेटिंग और सुविधाएँ',indTitle:'मौसम संकेतक',indIntro:'स्क्रीन पर हर आँकड़े का मतलब और वह कहाँ से आता है।',indItems:[
  ['तापमान और अनुभव','2 मीटर पर हवा का तापमान और अनुभव तापमान: हवा, नमी और सौर विकिरण के साथ हवा कैसी लगती है।'],
  ['हवा और झोंके','10 मीटर पर हवा की गति और दिशा; झोंके छोटे तेज़ शिखर होते हैं। कंपास सुई दिखाती है कि हवा कहाँ से चल रही है।'],
  ['नमी और ओसांक','सापेक्ष नमी प्रतिशत में। ओसांक वह तापमान है जिस तक हवा ठंडी होने पर संतृप्त होती है।'],
  ['दाब','चुनी गई इकाई में समुद्र तल का वायुमंडलीय दाब। 24 घंटे की सीमा और 3 घंटे का बदलाव प्रवृत्ति दिखाते हैं।'],
  ['वर्षण','दिन की कुल वर्षण मात्रा मिमी, L/m² या इंच में, संभावना प्रतिशत में और बर्फबारी सेंटीमीटर में।'],
  ['UV सूचकांक','0 से 11+ तक पराबैंगनी विकिरण की तीव्रता। अधिक मान पर त्वचा की अधिक सुरक्षा ज़रूरी है।'],
  ['दृश्यता और बादल','दृश्यता मीटर, किमी या मील में; प्रतिशत आकाश में बादलों की मात्रा दिखाता है।'],
  ['वायु गुणवत्ता','US AQI और यूरोपीय EAQI (EU AQI), PM2.5, PM10, O₃, NO₂, SO₂ और CO पर आधारित। कम मान बेहतर हैं; रंग स्तर दिखाता है।'],
  ['परागकण','जहाँ डेटा उपलब्ध है वहाँ परागकण स्तर; कम, मध्यम, उच्च या बहुत उच्च दिखाया जाता है।'],
  ['सूर्य और चंद्रमा','सूर्योदय, सूर्यास्त, दिन का प्रकाश, चंद्र कला और चंद्रमा का उदय या अस्त।']
 ],featTitle:'सेटिंग और सुविधाएँ',featIntro:'YASNO में समायोजित किए जा सकने वाले विकल्पों का संक्षिप्त विवरण।',featItems:[
  ['मिनी मोड','बिना स्क्रॉल किए एक पृष्ठ पर मौसम की छोटी स्क्रीन। कभी भी पूर्ण दृश्य पर लौटें।'],
  ['सीनियर मोड','बड़े अक्षर, आइकन और नियंत्रण, और संकरी स्क्रीन पर प्रति पंक्ति एक पूर्वानुमान कार्ड।'],
  ['पसंदीदा शहर','शहर पर तारा लगाकर उसे पसंदीदा सूची में रखें और सहेजे स्थानों के बीच जल्दी बदलें।'],
  ['पूर्वानुमान','घंटेवार स्थिति, 5 या 7 दिन का पूर्वानुमान, हर दिन का विवरण और साप्ताहिक तापमान चार्ट।'],
  ['विजेट','शहर चुने रहने पर होम स्क्रीन विजेट और सूचना पैनल का मौसम कार्ड पृष्ठभूमि में अपडेट होते हैं।'],
  ['स्वतः अपडेट','अपडेट अंतराल चुनें; YASNO खुला रहने पर मौसम अपडेट होता है और वापस आने पर ताज़गी जाँची जाती है।']
 ]},
 id:{help:'Bantuan',helpIndicators:'Indikator cuaca',helpFeatures:'Pengaturan dan fitur',indTitle:'Indikator cuaca',indIntro:'Arti setiap angka di layar dan dari mana asalnya.',indItems:[
  ['Suhu dan suhu terasa','Suhu udara 2 m dan suhu terasa: bagaimana udara terasa dengan angin, kelembapan, dan radiasi matahari.'],
  ['Angin dan hembusan','Kecepatan dan arah angin 10 m; hembusan adalah puncak singkat yang lebih kuat. Jarum kompas menunjukkan arah datangnya angin.'],
  ['Kelembapan dan titik embun','Kelembapan relatif dalam persen. Titik embun adalah suhu saat udara harus mendingin agar jenuh.'],
  ['Tekanan','Tekanan atmosfer di permukaan laut dalam unit pilihan. Rentang 24 jam dan perubahan 3 jam membantu melihat tren.'],
  ['Curah hujan','Total curah hujan hari ini dalam milimeter, liter per meter persegi, atau inci, peluang dalam persen, dan salju dalam sentimeter.'],
  ['Indeks UV','Kekuatan radiasi ultraviolet 0–11+. Nilai tinggi membutuhkan perlindungan kulit lebih kuat.'],
  ['Jarak pandang dan awan','Jarak pandang dalam meter, kilometer, atau mil; persentase menunjukkan tutupan awan di langit.'],
  ['Kualitas udara','Indeks US AQI dan EAQI Eropa (EU AQI) berdasarkan PM2.5, PM10, O₃, NO₂, SO₂, dan CO. Nilai rendah lebih baik; warna menunjukkan tingkatnya.'],
  ['Serbuk sari','Tingkat serbuk sari jika data tersedia; ditampilkan rendah, sedang, tinggi, atau sangat tinggi.'],
  ['Matahari dan Bulan','Terbit, terbenam, lama siang, fase Bulan, serta terbit atau terbenamnya Bulan.']
 ],featTitle:'Pengaturan dan fitur',featIntro:'Ringkasan singkat hal yang dapat diatur di YASNO.',featItems:[
  ['Mode mini','Tampilan cuaca ringkas dalam satu halaman tanpa menggulir. Kembali ke tampilan penuh kapan saja.'],
  ['Mode senior','Teks, ikon, dan kontrol lebih besar, serta satu kartu prakiraan per baris di layar sempit.'],
  ['Kota favorit','Beri bintang pada kota agar tersimpan di daftar favorit dan beralih cepat antar tempat tersimpan.'],
  ['Prakiraan','Kondisi per jam, prakiraan 5 atau 7 hari, detail tiap hari, dan grafik suhu mingguan.'],
  ['Widget','Widget layar utama dan kartu cuaca panel notifikasi diperbarui di latar belakang selama sebuah kota dipilih.'],
  ['Pembaruan otomatis','Pilih interval; cuaca diperbarui saat YASNO terbuka dan memeriksa kesegaran saat Anda kembali.']
 ]},
 ar:{help:'مساعدة',helpIndicators:'مؤشرات الطقس',helpFeatures:'الإعدادات والميزات',indTitle:'مؤشرات الطقس',indIntro:'معنى كل رقم على الشاشة ومصدره.',indItems:[
  ['درجة الحرارة والإحساس','درجة حرارة الهواء على ارتفاع 2 م ودرجة الحرارة المحسوسة: إحساس الهواء مع الرياح والرطوبة والإشعاع الشمسي.'],
  ['الرياح والهبات','سرعة الرياح واتجاهها على ارتفاع 10 م؛ الهبات قمم قصيرة أقوى. تُظهر إبرة البوصلة من أين تهب الرياح.'],
  ['الرطوبة ونقطة الندى','الرطوبة النسبية بالنسب المئوية. نقطة الندى هي الحرارة التي يجب أن يبرد إليها الهواء ليصبح مشبعًا.'],
  ['الضغط','الضغط الجوي عند مستوى البحر بالوحدة المختارة. يساعد نطاق 24 ساعة والتغير خلال 3 ساعات على متابعة الاتجاه.'],
  ['الهطول','إجمالي هطول اليوم بالمليمترات أو اللترات لكل متر مربع أو البوصات، والاحتمال بالنسبة المئوية، والثلوج بالسنتيمتر.'],
  ['مؤشر UV','قوة الإشعاع فوق البنفسجي من 0 إلى 11+. القيم الأعلى تحتاج حماية أقوى للبشرة.'],
  ['الرؤية والغيوم','مسافة الرؤية بالأمتار أو الكيلومترات أو الأميال؛ النسبة المئوية تُظهر غطاء الغيوم في السماء.'],
  ['جودة الهواء','مؤشرا US AQI وEAQI الأوروبي (EU AQI) مبنيان على PM2.5 وPM10 وO₃ وNO₂ وSO₂ وCO. القيم المنخفضة أفضل؛ اللون يدل على المستوى.'],
  ['حبوب اللقاح','مستوى حبوب اللقاح حيث تتوفر البيانات؛ يظهر منخفضًا أو متوسطًا أو مرتفعًا أو مرتفعًا جدًا.'],
  ['الشمس والقمر','شروق الشمس وغروبها وطول النهار وطور القمر وشروق القمر أو غروبه.']
 ],featTitle:'الإعدادات والميزات',featIntro:'نظرة سريعة على ما يمكن ضبطه في YASNO.',featItems:[
  ['الوضع المصغر','عرض طقس مدمج في صفحة واحدة دون تمرير. يمكن العودة إلى العرض الكامل في أي وقت.'],
  ['وضع كبار السن','نص وأيقونات وأزرار أكبر، وبطاقة توقعات واحدة في كل صف على الشاشات الضيقة.'],
  ['المدن المفضلة','ضع نجمة على مدينة لإبقائها في قائمة المفضلة والتنقل بسرعة بين الأماكن المحفوظة.'],
  ['التوقعات','حالة الطقس بالساعة، توقع 5 أو 7 أيام، تفاصيل كل يوم ورسم بياني أسبوعي للحرارة.'],
  ['الودجات','تُحدَّث ودجات الشاشة الرئيسية وبطاقة الطقس في لوحة الإشعارات في الخلفية أثناء تحديد مدينة.'],
  ['التحديث التلقائي','اختر فاصل التحديث؛ يُحدَّث الطقس أثناء فتح YASNO ويُفحص حداثة البيانات عند العودة.']
 ]},
 tr:{help:'Yardım',helpIndicators:'Hava göstergeleri',helpFeatures:'Ayarlar ve özellikler',indTitle:'Hava göstergeleri',indIntro:'Ekrandaki her sayının anlamı ve nereden geldiği.',indItems:[
  ['Sıcaklık ve hissedilen','2 m yükseklikte hava sıcaklığı ve hissedilen sıcaklık: rüzgâr, nem ve güneş ışınımıyla havanın nasıl hissedildiği.'],
  ['Rüzgâr ve hamleler','10 m yükseklikte rüzgâr hızı ve yönü; hamleler kısa ve daha güçlü zirvelerdir. Pusula iğnesi rüzgârın geldiği yönü gösterir.'],
  ['Nem ve çiy noktası','Bağıl nem yüzde olarak. Çiy noktası, havanın doyuma ulaşması için soğuması gereken sıcaklıktır.'],
  ['Basınç','Seçilen birimde deniz seviyesi basıncı. 24 saatlik aralık ve 3 saatlik değişim eğilimi izlemeye yardımcı olur.'],
  ['Yağış','Günün toplam yağışı milimetre, litre/metrekare veya inç, olasılık yüzde ve kar kalınlığı santimetre olarak.'],
  ['UV indeksi','0 ile 11+ arasında ultraviyole ışınım gücü. Yüksek değerler daha güçlü cilt koruması gerektirir.'],
  ['Görüş ve bulutluluk','Görüş mesafesi metre, kilometre veya mil olarak; yüzde gökyüzünün bulut örtüsünü gösterir.'],
  ['Hava kalitesi','US AQI ve Avrupa EAQI (EU AQI), PM2.5, PM10, O₃, NO₂, SO₂ ve CO değerlerine dayanır. Düşük değerler daha iyidir; renk seviyeyi gösterir.'],
  ['Polen','Veri olan yerlerde polen düzeyi; düşük, orta, yüksek veya çok yüksek olarak gösterilir.'],
  ['Güneş ve Ay','Gün doğumu, gün batımı, gündüz süresi, Ay evresi ve Ay doğuşu veya batışı.']
 ],featTitle:'Ayarlar ve özellikler',featIntro:'YASNO’da ayarlanabileceklerin kısa özeti.',featItems:[
  ['Mini mod','Kaydırmadan tek sayfada kompakt hava görünümü. İstediğiniz zaman tam görünüme dönün.'],
  ['Kıdemli mod','Daha büyük yazı, simge ve kontroller; dar ekranlarda her satırda bir tahmin kartı.'],
  ['Favori şehirler','Bir şehri yıldızlayarak favori listesinde tutun ve kayıtlı yerler arasında hızlıca geçin.'],
  ['Tahminler','Saatlik koşullar, 5 veya 7 günlük tahmin, her günün ayrıntıları ve haftalık sıcaklık grafiği.'],
  ['Widget’lar','Bir şehir seçiliyken ana ekran widget’ları ve bildirim panelindeki hava kartı arka planda güncellenir.'],
  ['Otomatik yenileme','Yenileme aralığını seçin; YASNO açıkken hava güncellenir ve geri döndüğünüzde verinin tazeliği denetlenir.']
 ]}
};
const HELP_EXTRA_COPY={
 en:{dash:['Dash (—)','A dash means that data has not loaded yet (for example, before a city is chosen or geolocation permission is granted), the event does not occur today (such as moonrise or moonset on some days), or the indicator is temporarily unavailable for the selected place.'],webFeature:['Offline access','The last loaded forecast is saved on your device and opens even without an internet connection.']},
 ru:{dash:['Прочерк (—)','Прочерк означает, что данные ещё не загрузились (например, до выбора города или разрешения геолокации), событие сегодня не наступает (как восход или закат Луны в некоторые сутки) либо показатель временно недоступен для выбранного места.'],webFeature:['Офлайн-доступ','Последний загруженный прогноз сохраняется на устройстве и открывается, даже когда интернета нет.']},
 es:{dash:['Guion (—)','Un guion significa que los datos aún no se han cargado (por ejemplo, antes de elegir una ciudad o conceder permiso de ubicación), que el evento no ocurre hoy (como la salida o puesta de la Luna en algunos días) o que el indicador no está disponible temporalmente para el lugar seleccionado.'],webFeature:['Acceso sin conexión','El último pronóstico cargado se guarda en el dispositivo y se abre incluso sin conexión a internet.']},
 pt:{dash:['Traço (—)','Um traço significa que os dados ainda não foram carregados (por exemplo, antes de escolher uma cidade ou permitir a localização), que o evento não ocorre hoje (como o nascer ou o pôr da Lua em alguns dias) ou que o indicador está temporariamente indisponível para o local selecionado.'],webFeature:['Acesso offline','A última previsão carregada fica salva no dispositivo e abre mesmo sem conexão com a internet.']},
 de:{dash:['Strich (—)','Ein Strich bedeutet, dass die Daten noch nicht geladen sind (zum Beispiel vor der Stadtauswahl oder der Standortfreigabe), das Ereignis heute nicht eintritt (wie Mondaufgang oder Monduntergang an manchen Tagen) oder der Wert für den gewählten Ort vorübergehend nicht verfügbar ist.'],webFeature:['Offline-Zugriff','Die zuletzt geladene Vorhersage wird auf dem Gerät gespeichert und öffnet sich auch ohne Internetverbindung.']},
 fr:{dash:['Tiret (—)','Un tiret signifie que les données ne sont pas encore chargées (par exemple avant de choisir une ville ou d’autoriser la géolocalisation), que l’événement n’a pas lieu aujourd’hui (comme le lever ou le coucher de la Lune certains jours) ou que l’indicateur est temporairement indisponible pour le lieu sélectionné.'],webFeature:['Accès hors ligne','La dernière prévision chargée est enregistrée sur l’appareil et s’ouvre même sans connexion Internet.']},
 it:{dash:['Trattino (—)','Un trattino significa che i dati non sono ancora stati caricati (per esempio prima di scegliere una città o consentire la geolocalizzazione), che l’evento non avviene oggi (come il sorgere o il tramonto della Luna in alcuni giorni) oppure che l’indicatore non è temporaneamente disponibile per il luogo selezionato.'],webFeature:['Accesso offline','L’ultima previsione caricata viene salvata sul dispositivo e si apre anche senza connessione a Internet.']},
 ja:{dash:['ダッシュ（—）','ダッシュは、データがまだ読み込まれていない（都市を選ぶ前や位置情報の許可前など）、今日その現象が起きない（一部の日に月の出・月の入りがないなど）、または選択した場所では指標が一時的に利用できないことを意味します。'],webFeature:['オフラインアクセス','最後に読み込んだ予報は端末に保存され、インターネットに接続していなくても開けます。']},
 ko:{dash:['대시(—)','대시는 자료가 아직 불러오지 않은 상태(도시를 선택하기 전이나 위치 권한을 허용하기 전 등), 오늘 해당 현상이 일어나지 않음(일부 날 월출·월몰이 없는 경우 등), 또는 선택한 곳에서 지표를 일시적으로 이용할 수 없음을 뜻합니다.'],webFeature:['오프라인 접근','마지막으로 불러온 예보는 기기에 저장되며 인터넷에 연결되어 있지 않아도 열립니다.']},
 hi:{dash:['डैश (—)','डैश का अर्थ है कि डेटा अभी लोड नहीं हुआ है (जैसे शहर चुनने या स्थान की अनुमति देने से पहले), आज वह घटना नहीं होती (जैसे कुछ दिनों में चंद्रमा का उदय या अस्त न होना), या चुने गए स्थान के लिए संकेतक अस्थायी रूप से उपलब्ध नहीं है।'],webFeature:['ऑफ़लाइन पहुँच','आख़िरी बार लोड किया गया पूर्वानुमान डिवाइस पर सहेजा जाता है और इंटरनेट कनेक्शन के बिना भी खुलता है।']},
 id:{dash:['Tanda pisah (—)','Tanda pisah berarti data belum dimuat (misalnya sebelum kota dipilih atau izin lokasi diberikan), peristiwa tidak terjadi hari ini (seperti terbit atau terbenamnya Bulan pada beberapa hari), atau indikator sementara tidak tersedia untuk tempat yang dipilih.'],webFeature:['Akses offline','Prakiraan terakhir yang dimuat disimpan di perangkat dan terbuka meski tanpa koneksi internet.']},
 ar:{dash:['الشرطة (—)','تعني الشرطة أن البيانات لم تُحمَّل بعد (مثلًا قبل اختيار المدينة أو منح إذن الموقع)، أو أن الحدث لا يقع اليوم (مثل شروق القمر أو غروبه في بعض الأيام)، أو أن المؤشر غير متاح مؤقتًا للمكان المحدد.'],webFeature:['الوصول دون اتصال','تُحفظ آخر توقعات تم تحميلها على الجهاز وتُفتح حتى دون اتصال بالإنترنت.']},
 tr:{dash:['Tire (—)','Tire, verilerin henüz yüklenmediğini (örneğin şehir seçilmeden veya konum izni verilmeden önce), olayın bugün gerçekleşmediğini (bazı günlerde Ay doğuşu veya batışı gibi) ya da göstergenin seçilen yer için geçici olarak kullanılamadığını belirtir.'],webFeature:['Çevrimdışı erişim','Son yüklenen tahmin cihazda saklanır ve internet bağlantısı olmasa bile açılır.']}
};
for(const [lang,row] of Object.entries(HELP_COPY)){
 if(!SETTINGS_COPY[lang])continue;
 const extra=HELP_EXTRA_COPY[lang]||HELP_EXTRA_COPY.en;
 row.indItems=[...row.indItems,extra.dash];
 row.featItemsWeb=[...row.featItems.slice(0,4),extra.webFeature,...row.featItems.slice(5)];
 Object.assign(SETTINGS_COPY[lang],row);
}
function settingsText(key){return (SETTINGS_COPY[LANG]||SETTINGS_COPY.en)[key];}
