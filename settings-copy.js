'use strict';
const SETTINGS_KEYS=['settings','temperature','interface','language','automation','interval','intervalHint','permission','granted','prompt','denied','unknown','mini','miniHint','full','links','privacyInterval','release'];
const SETTINGS_ROWS={
 en:['Settings','Temperature','Interface','Language','Updates and location','Automatic refresh interval','Refreshes while the app is open; checks forecast age when you return.','Location permission','Granted','Ask','Blocked','Status unavailable','Mini mode','A compact weather view on one screen without scrolling.','Open full app','About the app','The selected forecast refresh interval is stored only on this device. Location permission is managed by your browser or system; viewing its status does not request coordinates.','The Google Play review button is always available. Mini mode no longer offers a shortcut. A symmetrical settings icon and shorter location guidance.'],
 ru:['Настройки','Температура','Интерфейс','Язык интерфейса','Обновление и геопозиция','Интервал автообновления','Обновляется, пока приложение открыто; при возврате проверяется возраст прогноза.','Доступ к геопозиции','Предоставлено','Запрашивать','Заблокировано','Статус недоступен','Мини-режим','Компактный вид погоды на одном экране без прокрутки.','Открыть полностью','О приложении','Выбранный интервал автообновления прогноза хранится только на этом устройстве. Разрешением геопозиции управляет браузер или система; просмотр статуса не запрашивает координаты.','Кнопка отзыва в Google Play доступна всегда. Из мини-режима убран ярлык. Симметричная иконка настроек и короткая подсказка геопозиции.'],
 es:['Ajustes','Temperatura','Interfaz','Idioma','Actualización y ubicación','Intervalo de actualización automática','Se actualiza con la aplicación abierta; al volver comprueba la antigüedad del pronóstico.','Permiso de ubicación','Concedido','Preguntar','Bloqueado','Estado no disponible','Modo mini','Vista compacta del tiempo en una sola pantalla sin desplazamiento.','Abrir aplicación completa','Acerca de la aplicación','El intervalo de actualización se guarda solo en este dispositivo. El navegador o el sistema gestiona el permiso de ubicación; consultar su estado no solicita coordenadas.','El botón de reseñas de Google Play está siempre disponible. Modo mini sin acceso directo, icono de ajustes simétrico e instrucciones de ubicación más breves.'],
 pt:['Configurações','Temperatura','Interface','Idioma','Atualização e localização','Intervalo de atualização automática','Atualiza com o aplicativo aberto; ao voltar, verifica a idade da previsão.','Permissão de localização','Concedida','Perguntar','Bloqueada','Estado indisponível','Modo mini','Uma visão compacta do tempo em uma única tela, sem rolagem.','Abrir aplicativo completo','Sobre o aplicativo','O intervalo de atualização é salvo apenas neste dispositivo. O navegador ou sistema gerencia a permissão de localização; consultar o estado não solicita coordenadas.','O botão de avaliação no Google Play está sempre disponível. Modo mini sem atalho, ícone de configurações simétrico e orientações de localização mais curtas.'],
 de:['Einstellungen','Temperatur','Oberfläche','Sprache','Aktualisierung und Standort','Intervall der automatischen Aktualisierung','Aktualisiert bei geöffneter App; prüft bei der Rückkehr das Alter der Vorhersage.','Standortberechtigung','Erteilt','Nachfragen','Blockiert','Status nicht verfügbar','Mini-Modus','Kompakte Wetteransicht auf einem Bildschirm ohne Scrollen.','Vollständige App öffnen','Über die App','Das Aktualisierungsintervall wird nur auf diesem Gerät gespeichert. Browser oder System verwalten die Standortberechtigung; die Statusabfrage fordert keine Koordinaten an.','Die Google-Play-Bewertung ist immer verfügbar. Mini-Modus ohne Verknüpfung, symmetrisches Einstellungssymbol und kürzere Standorthilfe.'],
 fr:['Paramètres','Température','Interface','Langue','Actualisation et position','Intervalle d’actualisation automatique','Actualise lorsque l’application est ouverte ; vérifie l’ancienneté des prévisions au retour.','Autorisation de localisation','Accordée','Demander','Bloquée','État indisponible','Mode mini','Une vue météo compacte sur un seul écran, sans défilement.','Ouvrir l’application complète','À propos de l’application','L’intervalle d’actualisation est enregistré uniquement sur cet appareil. Le navigateur ou le système gère l’autorisation de localisation ; consulter son état ne demande pas de coordonnées.','Le bouton d’avis Google Play est toujours disponible. Mode mini sans raccourci, icône de paramètres symétrique et aide de localisation plus courte.'],
 it:['Impostazioni','Temperatura','Interfaccia','Lingua','Aggiornamento e posizione','Intervallo di aggiornamento automatico','Si aggiorna con l’app aperta; al ritorno verifica l’età delle previsioni.','Autorizzazione alla posizione','Concessa','Chiedi','Bloccata','Stato non disponibile','Modalità mini','Una vista meteo compatta su una sola schermata, senza scorrimento.','Apri app completa','Informazioni sull’app','L’intervallo di aggiornamento è salvato solo su questo dispositivo. Il browser o il sistema gestisce il permesso di posizione; consultarne lo stato non richiede coordinate.','Il pulsante recensioni Google Play è sempre disponibile. Modalità mini senza collegamento, icona delle impostazioni simmetrica e guida alla posizione più breve.'],
 ja:['設定','気温','表示','言語','更新と位置情報','自動更新の間隔','アプリを開いている間に更新し、戻ったときに予報の経過時間を確認します。','位置情報の権限','許可済み','確認する','ブロック済み','状態を取得できません','ミニモード','スクロールせずに1画面で天気を確認できるコンパクトな表示です。','完全版を開く','アプリについて','予報の更新間隔はこの端末だけに保存されます。位置情報の権限はブラウザーまたはシステムが管理し、状態の確認では座標を要求しません。','Google Playのレビューボタンを常に表示します。ミニモードのショートカットを削除し、設定アイコンを対称にして位置情報の案内を短くしました。'],
 ko:['설정','기온','화면','언어','새로고침 및 위치','자동 새로고침 간격','앱이 열려 있는 동안 새로고침하고, 돌아오면 예보의 경과 시간을 확인합니다.','위치 권한','허용됨','물어보기','차단됨','상태 확인 불가','미니 모드','스크롤 없이 한 화면에서 보는 간결한 날씨 화면입니다.','전체 앱 열기','앱 정보','예보 새로고침 간격은 이 기기에만 저장됩니다. 위치 권한은 브라우저나 시스템에서 관리하며, 상태 확인 시 좌표를 요청하지 않습니다.','Google Play 리뷰 버튼을 항상 표시합니다. 미니 모드 바로가기를 없애고 설정 아이콘을 대칭으로 바꾸었으며 위치 안내를 줄였습니다.'],
 hi:['सेटिंग','तापमान','इंटरफ़ेस','भाषा','अपडेट और स्थान','अपने आप अपडेट का अंतराल','ऐप खुला रहने पर अपडेट होता है; वापस आने पर पूर्वानुमान की उम्र जाँची जाती है।','स्थान की अनुमति','अनुमति मिली','पूछें','अवरुद्ध','स्थिति उपलब्ध नहीं','मिनी मोड','बिना स्क्रॉल किए एक ही स्क्रीन पर मौसम का छोटा दृश्य।','पूरा ऐप खोलें','ऐप के बारे में','पूर्वानुमान अपडेट का चुना अंतराल केवल इस डिवाइस पर सहेजा जाता है। स्थान अनुमति ब्राउज़र या सिस्टम संभालता है; स्थिति देखने पर निर्देशांक नहीं माँगे जाते।','Google Play समीक्षा बटन हमेशा उपलब्ध है। मिनी मोड से शॉर्टकट हटाया गया, सेटिंग आइकन सममित किया गया और स्थान की जानकारी छोटी की गई।'],
 id:['Pengaturan','Suhu','Antarmuka','Bahasa','Pembaruan dan lokasi','Interval pembaruan otomatis','Memperbarui saat aplikasi terbuka; memeriksa usia prakiraan saat Anda kembali.','Izin lokasi','Diizinkan','Tanyakan','Diblokir','Status tidak tersedia','Mode mini','Tampilan cuaca ringkas dalam satu layar tanpa menggulir.','Buka aplikasi lengkap','Tentang aplikasi','Interval pembaruan prakiraan hanya disimpan di perangkat ini. Izin lokasi dikelola browser atau sistem; melihat statusnya tidak meminta koordinat.','Tombol ulasan Google Play selalu tersedia. Pintasan mode mini dihapus, ikon pengaturan dibuat simetris dan panduan lokasi dipersingkat.'],
 ar:['الإعدادات','درجة الحرارة','الواجهة','اللغة','التحديث والموقع','فاصل التحديث التلقائي','يُحدّث أثناء فتح التطبيق ويتحقق من عمر التوقع عند العودة.','إذن الموقع','ممنوح','السؤال','محظور','الحالة غير متاحة','الوضع المصغر','عرض مدمج للطقس في شاشة واحدة دون تمرير.','فتح التطبيق الكامل','حول التطبيق','يُحفظ فاصل تحديث التوقع على هذا الجهاز فقط. يدير المتصفح أو النظام إذن الموقع؛ عرض حالته لا يطلب الإحداثيات.','زر مراجعة Google Play متاح دائمًا. أزيل اختصار الوضع المصغر وأصبحت أيقونة الإعدادات متناظرة وإرشادات الموقع أقصر.'],
 tr:['Ayarlar','Sıcaklık','Arayüz','Dil','Güncelleme ve konum','Otomatik yenileme aralığı','Uygulama açıkken yenilenir; geri döndüğünüzde tahminin yaşı kontrol edilir.','Konum izni','İzin verildi','Sor','Engellendi','Durum kullanılamıyor','Mini mod','Kaydırmadan tek ekranda kompakt hava durumu görünümü.','Tam uygulamayı aç','Uygulama hakkında','Seçilen tahmin yenileme aralığı yalnızca bu cihazda saklanır. Konum iznini tarayıcı veya sistem yönetir; durumuna bakmak koordinat istemez.','Google Play yorum düğmesi her zaman kullanılabilir. Mini mod kısayolu kaldırıldı, ayarlar simgesi simetrik yapıldı ve konum rehberi kısaltıldı.']
};
const SETTINGS_POLISH_KEYS=['intervals','geoBrowser','geoApp'];
const SETTINGS_POLISH_ROWS={
 en:[['15 min','30 min','45 min','1 hour','2 hours','3 hours','4 hours','5 hours'],'Open site settings in the browser address bar → Location → Allow.','Long-press the YASNO home-screen icon → Site Settings → Location → Allow.'],
 ru:[['15 мин','30 мин','45 мин','1 час','2 часа','3 часа','4 часа','5 часов'],'Откройте настройки сайта в адресной строке браузера → Геоданные (Location) → Разрешить.','Удерживайте иконку YASNO на рабочем столе → Site Settings → Геоданные (Location) → Разрешить.'],
 es:[['15 min','30 min','45 min','1 hora','2 horas','3 horas','4 horas','5 horas'],'Abre los ajustes del sitio en la barra de direcciones del navegador → Ubicación (Location) → Permitir.','Mantén pulsado el icono de YASNO en la pantalla de inicio → Ajustes del sitio (Site Settings) → Ubicación (Location) → Permitir.'],
 pt:[['15 min','30 min','45 min','1 hora','2 horas','3 horas','4 horas','5 horas'],'Abra as configurações do site na barra de endereço do navegador → Localização (Location) → Permitir.','Mantenha pressionado o ícone do YASNO na tela inicial → Configurações do site (Site Settings) → Localização (Location) → Permitir.'],
 de:[['15 Min.','30 Min.','45 Min.','1 Stunde','2 Stunden','3 Stunden','4 Stunden','5 Stunden'],'Öffne die Website-Einstellungen in der Adressleiste des Browsers → Standort (Location) → Zulassen.','Halte das YASNO-Symbol auf dem Startbildschirm gedrückt → Website-Einstellungen (Site Settings) → Standort (Location) → Zulassen.'],
 fr:[['15 min','30 min','45 min','1 heure','2 heures','3 heures','4 heures','5 heures'],'Ouvrez les paramètres du site dans la barre d’adresse du navigateur → Position (Location) → Autoriser.','Appuyez longuement sur l’icône YASNO sur l’écran d’accueil → Paramètres du site (Site Settings) → Position (Location) → Autoriser.'],
 it:[['15 min','30 min','45 min','1 ora','2 ore','3 ore','4 ore','5 ore'],'Apri le impostazioni del sito nella barra degli indirizzi del browser → Posizione (Location) → Consenti.','Tieni premuta l’icona YASNO sulla schermata Home → Impostazioni sito (Site Settings) → Posizione (Location) → Consenti.'],
 ja:[['15分','30分','45分','1時間','2時間','3時間','4時間','5時間'],'ブラウザーのアドレスバーでサイト設定を開く → 位置情報（Location）→ 許可。','ホーム画面のYASNOアイコンを長押し → サイト設定（Site Settings）→ 位置情報（Location）→ 許可。'],
 ko:[['15분','30분','45분','1시간','2시간','3시간','4시간','5시간'],'브라우저 주소창의 사이트 설정 열기 → 위치(Location) → 허용.','홈 화면의 YASNO 아이콘 길게 누르기 → 사이트 설정(Site Settings) → 위치(Location) → 허용.'],
 hi:[['15 मिनट','30 मिनट','45 मिनट','1 घंटा','2 घंटे','3 घंटे','4 घंटे','5 घंटे'],'ब्राउज़र के पता बार में साइट सेटिंग खोलें → स्थान (Location) → अनुमति दें।','होम स्क्रीन पर YASNO आइकन को दबाकर रखें → साइट सेटिंग (Site Settings) → स्थान (Location) → अनुमति दें।'],
 id:[['15 menit','30 menit','45 menit','1 jam','2 jam','3 jam','4 jam','5 jam'],'Buka pengaturan situs di bilah alamat browser → Lokasi (Location) → Izinkan.','Tekan lama ikon YASNO di layar utama → Setelan situs (Site Settings) → Lokasi (Location) → Izinkan.'],
 ar:[['15 دقيقة','30 دقيقة','45 دقيقة','ساعة واحدة','ساعتان','3 ساعات','4 ساعات','5 ساعات'],'افتح إعدادات الموقع في شريط عنوان المتصفح ← الموقع الجغرافي (Location) ← السماح.','اضغط مطولًا على أيقونة YASNO في الشاشة الرئيسية ← إعدادات الموقع (Site Settings) ← الموقع الجغرافي (Location) ← السماح.'],
 tr:[['15 dk','30 dk','45 dk','1 saat','2 saat','3 saat','4 saat','5 saat'],'Tarayıcının adres çubuğundaki site ayarlarını açın → Konum (Location) → İzin ver.','Ana ekrandaki YASNO simgesine basılı tutun → Site Ayarları (Site Settings) → Konum (Location) → İzin ver.']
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
for(const [lang,[languageButton,clearNight,partlyCloudyNight,mode]] of Object.entries(SETTINGS_VISUAL_COPY)){
 const [clearDay,partlyCloudyDay]=SETTINGS_DAY_COPY[lang];
 Object.assign(SETTINGS_COPY[lang],{clearDay,partlyCloudyDay});
 Object.assign(SETTINGS_COPY[lang],{languageButton,clearNight,partlyCloudyNight});
 // Keep the device-specific steps, but never prescribe granting permission.
 for(const key of ['geoBrowser','geoApp']) SETTINGS_COPY[lang][key]=SETTINGS_COPY[lang][key].replace(/([→←])[^→←]+$/,(_,arrow)=>arrow+' '+mode+(lang==='hi'?'।':lang==='ja'?'。':'.'));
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
function settingsText(key){return (SETTINGS_COPY[LANG]||SETTINGS_COPY.en)[key];}
