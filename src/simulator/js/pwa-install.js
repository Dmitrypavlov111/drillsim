// =========================================================================
// v37: PWA (Service Worker + Установка приложения + Офлайн на буровой)
// =========================================================================
let __deferredPwaPrompt = null;

window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    __deferredPwaPrompt = e;
});

window.addEventListener('appinstalled', () => {
    __deferredPwaPrompt = null;
    const btn = document.getElementById('btnInstallPwaMenu');
    if (btn) btn.classList.add('hidden');
});

if (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) {
    const btn = document.getElementById('btnInstallPwaMenu');
    if (btn) btn.classList.add('hidden');
}

function triggerPwaInstall() {
    const menu = document.getElementById('mainDropdownMenu');
    const backdrop = document.getElementById('mainMenuBackdrop');
    if (menu) menu.classList.add('hidden');
    if (backdrop) backdrop.classList.add('hidden');

    if (__deferredPwaPrompt) {
        __deferredPwaPrompt.prompt();
        __deferredPwaPrompt.userChoice.finally(() => { __deferredPwaPrompt = null; });
        return;
    }

    const lang = (typeof siteState !== 'undefined' && siteState.lang) ? siteState.lang : 'ru';
    const copy = {
        ru: {
            badge: 'Приложение • Офлайн на буровой',
            title: 'Установка DrillSim PRO на телефон и ПК',
            close: 'Понятно',
            body: '<div class="p-3 rounded-xl bg-slate-800/80 border border-slate-700"><div class="font-bold text-white mb-1">📱 iPhone / iPad (Safari):</div>Нажмите кнопку <b>«Поделиться»</b> (квадрат со стрелкой вверх внизу экрана) → выберите <b>«На экран Домой»</b> → нажмите <b>«Добавить»</b>.</div>' +
                  '<div class="p-3 rounded-xl bg-slate-800/80 border border-slate-700"><div class="font-bold text-white mb-1">🤖 Android (Chrome / Яндекс / Edge):</div>Откройте меню браузера (<b>⋮</b> справа сверху) → нажмите <b>«Установить приложение»</b> или <b>«Добавить на главный экран»</b>.</div>' +
                  '<div class="text-xs text-emerald-400 font-semibold">После установки пульт СВП, 526 запчастей, калькулятор болтов и тесты работают на весь экран и без интернета.</div>'
        },
        en: {
            badge: 'App • Rig Offline Mode',
            title: 'Install DrillSim PRO on Phone or PC',
            close: 'Got it',
            body: '<div class="p-3 rounded-xl bg-slate-800/80 border border-slate-700"><div class="font-bold text-white mb-1">📱 iPhone / iPad (Safari):</div>Tap the <b>Share</b> button (square with up arrow) → select <b>Add to Home Screen</b> → tap <b>Add</b>.</div>' +
                  '<div class="p-3 rounded-xl bg-slate-800/80 border border-slate-700"><div class="font-bold text-white mb-1">🤖 Android (Chrome / Edge):</div>Open the browser menu (<b>⋮</b> top-right) → tap <b>Install app</b> or <b>Add to Home screen</b>.</div>' +
                  '<div class="text-xs text-emerald-400 font-semibold">Once installed, the TDS console, 526 spare parts, bolt torque calculator, and exams run full-screen and offline.</div>'
        },
        az: {
            badge: 'Tətbiq • Qazmada oflayn rejim',
            title: 'DrillSim PRO-nu telefona və ya PC-yə quraşdır',
            close: 'Aydındır',
            body: '<div class="p-3 rounded-xl bg-slate-800/80 border border-slate-700"><div class="font-bold text-white mb-1">📱 iPhone / iPad (Safari):</div><b>Paylaş</b> düyməsini basın (yuxarı ox işarəsi) → <b>Əsas ekrana əlavə et</b> seçin → <b>Əlavə et</b> basın.</div>' +
                  '<div class="p-3 rounded-xl bg-slate-800/80 border border-slate-700"><div class="font-bold text-white mb-1">🤖 Android (Chrome / Edge):</div>Brauzer menyusunu açın (yuxarı sağda <b>⋮</b>) → <b>Tətbiqi quraşdır</b> və ya <b>Əsas ekrana əlavə et</b> seçin.</div>' +
                  '<div class="text-xs text-emerald-400 font-semibold">Quraşdırıldıqdan sonra YİS pultu, 526 ehtiyat hissəsi, bolt kalkulyatoru və testlər tam ekranda və internetsiz işləyir.</div>'
        }
    }[lang] || {};
    const set = (id, val, isHtml) => { const el = document.getElementById(id); if (el && val) { if (isHtml) el.innerHTML = val; else el.textContent = val; } };
    set('pwaModalBadge', copy.badge);
    set('pwaModalTitle', copy.title);
    set('pwaModalBody', copy.body, true);
    set('pwaModalCloseBtn', copy.close);
    const modal = document.getElementById('pwaInstallModal');
    if (modal) modal.classList.remove('hidden');
}

// Register Service Worker safely only on HTTPS or localhost
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js').catch(() => {});
    });
}

// Handle PWA shortcut deep links (#sim, #tools, #courses)
window.addEventListener('load', () => {
    const h = (location.hash || '').replace('#', '');
    if (['sim', 'tools', 'courses', 'docs', 'profile', 'instructor'].includes(h) && typeof switchSiteTab === 'function') {
        switchSiteTab(h);
    }
});

// Add Install button translations to EXACT_UI_MAP
if (typeof EXACT_UI_MAP !== 'undefined') {
    if (EXACT_UI_MAP.en) EXACT_UI_MAP.en['Установить приложение'] = 'Install App';
    if (EXACT_UI_MAP.az) EXACT_UI_MAP.az['Установить приложение'] = 'Tətbiqi quraşdır';
    if (EXACT_UI_MAP.en) EXACT_UI_MAP.en['Политика конфиденциальности'] = 'Privacy Policy';
    if (EXACT_UI_MAP.az) EXACT_UI_MAP.az['Политика конфиденциальности'] = 'Məxfilik Siyasəti';
    if (EXACT_UI_MAP.en) Object.assign(EXACT_UI_MAP.en, {"⏳ 7 дней бесплатно • Полный доступ, далее по подписке": "⏳ 7 Days Free • Full Access, Subscription Required After", "Регистрация • 7 дней бесплатно, далее по подписке": "Registration • 7 Days Free, Then Subscription", "Зарегистрируйтесь один раз — сразу откроется бесплатный пробный доступ на 7 дней ко всем разделам (пульт, курсы, 526 запчастей и калькуляторы). После 7 дней потребуется активация подписки по ключу устройства.": "Register once to unlock a full 7-day free trial across all sections (console, courses, 526 spare parts, and calculators). After 7 days, a device license key is required.", "Пробный доступ 7 дней бесплатно • далее по подписке • support@drillsim.ru": "7-Day Free Trial • Subscription After 7 Days • support@drillsim.ru"});
    if (EXACT_UI_MAP.az) Object.assign(EXACT_UI_MAP.az, {"⏳ 7 дней бесплатно • Полный доступ, далее по подписке": "⏳ 7 gün pulsuz • Tam giriş, sonra abunəlik", "Регистрация • 7 дней бесплатно, далее по подписке": "Qeydiyyat • 7 gün pulsuz, sonra abunəlik", "Зарегистрируйтесь один раз — сразу откроется бесплатный пробный доступ на 7 дней ко всем разделам (пульт, курсы, 526 запчастей и калькуляторы). После 7 дней потребуется активация подписки по ключу устройства.": "Bir dəfə qeydiyyatdan keçin — bütün bölmələrə (pult, kurslar, 526 ehtiyat hissəsi və kalkulyatorlar) 7 günlük pulsuz giriş açılacaq. 7 gündən sonra cihaz açarı ilə abunəlik tələb olunur.", "Пробный доступ 7 дней бесплатно • далее по подписке • support@drillsim.ru": "7 gün pulsuz sınaq • sonra abunəlik • support@drillsim.ru"});
    if (EXACT_UI_MAP.en) Object.assign(EXACT_UI_MAP.en, {"📱 Скачать DrillSim PRO на телефон (Android, 1.9 МБ)": "📱 Download DrillSim PRO for Phone (Android, 4.1 MB)", "💻 Скачать DrillSim PRO на компьютер (Windows, 13.6 МБ)": "💻 Download DrillSim PRO for PC (Windows, 13.6 MB)"});
    if (EXACT_UI_MAP.az) Object.assign(EXACT_UI_MAP.az, {"📱 Скачать DrillSim PRO на телефон (Android, 1.9 МБ)": "📱 DrillSim PRO-nu telefona yüklə (Android, 4.1 MB)", "💻 Скачать DrillSim PRO на компьютер (Windows, 13.6 МБ)": "💻 DrillSim PRO-nu kompüterə yüklə (Windows, 13.6 MB)"});
    if (EXACT_UI_MAP.en) Object.assign(EXACT_UI_MAP.en, {"📱 На телефон • Android (3.6 МБ)": "📱 For Phone • Android (3.6 MB)", "💻 На компьютер • Windows (11.2 МБ)": "💻 For PC • Windows (11.2 MB)", "📱 Скачать на телефон (Android)": "📱 Download for Phone (Android)", "💻 Скачать на компьютер (Windows)": "💻 Download for PC (Windows)", "Телефон / ПК": "Phone / PC"});
    if (EXACT_UI_MAP.az) Object.assign(EXACT_UI_MAP.az, {"📱 На телефон • Android (3.6 МБ)": "📱 Telefon üçün • Android (3.6 MB)", "💻 На компьютер • Windows (11.2 МБ)": "💻 Kompüter üçün • Windows (11.2 MB)", "📱 Скачать на телефон (Android)": "📱 Telefona yüklə (Android)", "💻 Скачать на компьютер (Windows)": "💻 Kompüterə yüklə (Windows)", "Телефон / ПК": "Telefon / PC"});
    if (EXACT_UI_MAP.en) Object.assign(EXACT_UI_MAP.en, {"💻 Windows EXE (11.2 МБ)": "💻 Windows EXE (11.2 MB)", "💻 Скачать для Windows (.EXE)": "💻 Download for Windows (.EXE)", "✉ Запросить ключ лицензии — support@drillsim.ru": "✉ Request License Key — support@drillsim.ru"});
    if (EXACT_UI_MAP.az) Object.assign(EXACT_UI_MAP.az, {"💻 Windows EXE (11.2 МБ)": "💻 Windows EXE (11.2 MB)", "💻 Скачать для Windows (.EXE)": "💻 Windows üçün yüklə (.EXE)", "✉ Запросить ключ лицензии — support@drillsim.ru": "✉ Lisenziya açarı istə — support@drillsim.ru"});
    if (EXACT_UI_MAP.en) Object.assign(EXACT_UI_MAP.en, {"8. S7 TD Studio (ПЛК S7-300/400)": "8. S7 TD Studio (S7-300/400 PLC)", "Анализ проектов .s7p/.zip без STEP 7, диагностика и бэкап ПЛК": "Inspect .s7p/.zip projects without STEP 7, PLC diagnostics & backup", "Триал 7 дней • Android APK & Windows": "7-Day Trial • Android APK & Windows", "💻 S7 TD Studio — анализ и диагностика ПЛК без STEP 7": "💻 S7 TD Studio — PLC Analysis & Diagnostics Without STEP 7", "Открыть S7 TD Studio →": "Open S7 TD Studio →", "📥 Скачать APK (3.6 МБ)": "📥 Download APK (3.6 MB)", "S7 TD Studio — анализ, диагностика и правка ПЛК без STEP 7": "S7 TD Studio — PLC Analysis, Diagnostics & Editing Without STEP 7", "📥 Скачать для Android (.APK)": "📥 Download for Android (.APK)", "📄 Руководство пользователя (PDF)": "📄 User Manual (PDF)", "✉ Запросить Windows (.exe) / ключ — support@drillsim.ru": "✉ Request Windows (.exe) / Key — support@drillsim.ru", "1. Проект STEP 7": "1. STEP 7 Project", "2. Карта блоков": "2. Block Map", "3. Диагностика": "3. Diagnostics", "4. ПЛК / Экспорт": "4. PLC / Export", "1. Версии программы: Android и Windows": "1. Software Editions: Android & Windows", "Версия": "Edition", "Файл": "File", "Основные возможности": "Key Capabilities", "2.1. Установка на Android (S7_TD_Studio.apk)": "2.1. Android Installation (S7_TD_Studio.apk)", "2.2. Установка на Windows и PC Adapter USB": "2.2. Windows & PC Adapter USB Setup", "3. Пробный период (7 дней) и тарифы лицензии": "3. Free Trial (7 Days) & License Pricing", "30 дней": "30 Days", "1 год": "1 Year", "Выгода 49%": "Save 49%", "Бессрочно": "Lifetime", "Запросить ключ →": "Request Key →", "⚠ Обязательные требования безопасности на буровой": "⚠ Mandatory Rig Safety Requirements"});
    if (EXACT_UI_MAP.az) Object.assign(EXACT_UI_MAP.az, {"8. S7 TD Studio (ПЛК S7-300/400)": "8. S7 TD Studio (S7-300/400 PLC)", "Анализ проектов .s7p/.zip без STEP 7, диагностика и бэкап ПЛК": "STEP 7 olmadan .s7p/.zip layihələrinin təhlili, diaqnostika və PLC ehtiyat nüsxəsi", "Триал 7 дней • Android APK & Windows": "7 gün sınaq • Android APK və Windows", "💻 S7 TD Studio — анализ и диагностика ПЛК без STEP 7": "💻 S7 TD Studio — STEP 7 olmadan PLC təhlili və diaqnostikası", "Открыть S7 TD Studio →": "S7 TD Studio-nu aç →", "📥 Скачать APK (3.6 МБ)": "📥 APK yüklə (3.6 MB)", "S7 TD Studio — анализ, диагностика и правка ПЛК без STEP 7": "S7 TD Studio — STEP 7 olmadan PLC təhlili, diaqnostika və redaktə", "📥 Скачать для Android (.APK)": "📥 Android üçün yüklə (.APK)", "📄 Руководство пользователя (PDF)": "📄 İstifadəçi təlimatı (PDF)", "✉ Запросить Windows (.exe) / ключ — support@drillsim.ru": "✉ Windows (.exe) / açar sorğusu — support@drillsim.ru", "1. Проект STEP 7": "1. STEP 7 Layihəsi", "2. Карта блоков": "2. Bloklar xəritəsi", "3. Диагностика": "3. Diaqnostika", "4. ПЛК / Экспорт": "4. PLC / İxrac", "1. Версии программы: Android и Windows": "1. Proqram versiyaları: Android və Windows", "Версия": "Versiya", "Файл": "Fayl", "Основные возможности": "Əsas imkanlar", "2.1. Установка на Android (S7_TD_Studio.apk)": "2.1. Android quraşdırılması (S7_TD_Studio.apk)", "2.2. Установка на Windows и PC Adapter USB": "2.2. Windows və PC Adapter USB sazlanması", "3. Пробный период (7 дней) и тарифы лицензии": "3. Sınaq müddəti (7 gün) və lisenziya tarifləri", "30 дней": "30 gün", "1 год": "1 il", "Выгода 49%": "49% qənaət", "Бессрочно": "Müddətsiz", "Запросить ключ →": "Açar istə →", "⚠ Обязательные требования безопасности на буровой": "⚠ Qazma qurğusunda məcburi təhlükəsizlik tələbləri"});
}
    