// =========================================================================
// i18n.js — реконструирован из index.html (строки 12144–14131)
// Локализация ru/en/az: перевод DOM-поддерева по словарю, каталог Академии, вкладка документов, курс-баннер.
// =========================================================================
function startMasterUkkExam() {
    if (!academyModules.some(m => m.id === 'master_exam')) {
        academyModules.push(masterExamModule);
    }
    switchSiteTab('courses');
    openAcademyLesson('master_exam');
    setLessonStep('quiz');
}

document.getElementById('btnInstLaunchMasterExam')?.addEventListener('click', startMasterUkkExam);

document.getElementById('btnInstPrintReport')?.addEventListener('click', () => window.print());
document.getElementById('btnInstExportCsv')?.addEventListener('click', () => {
    const headers = ['ID', 'Дата', 'ФИО специалиста', 'Профиль', 'Организация', 'Модуль', 'Верно', 'Всего', 'Процент', 'Ошибки пульта', 'Решение инструктора', 'Комментарий'];
    const rows = instructorAttempts.map(a => [
        a.id, a.date, a.fio, a.role, a.company, a.moduleTitle, a.correct, a.total, `${a.pct}%`, a.simMistakes, a.verdict, a.comment || ''
    ].map(v => `"${String(v).replace(/"/g, '""')}"`).join(';'));
    const csvContent = '\uFEFF' + [headers.join(';'), ...rows].join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'vedomost_attestacii_tds11sa.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    audio.playClick(760, 0.08);
});

// =========================================================================================
// 3. ПОЛНАЯ СИСТЕМА МНОГОЯЗЫЧНОГО ПЕРЕВОДА (RU / EN / AZ / KZ)
// =========================================================================================
const I18N_DICT = {
    ru: {
        brand_title: 'Академия бурильщика СВП TDS-11SA',
        brand_badge: 'Пульт новой модификации',
        brand_sub: 'Обучение • Симуляция • Документация NOV Varco (11395000-MAN)',
        nav_cabinet_short: '👤 Кабинет',
        tab_home: '🏠 О сайте',
        tab_sim: '1. 🎛 Тренажер СВП',
        tab_docs: '2. 📚 Документация TDS-11SA',
        tab_courses: '3. 🎓 Онлайн-курсы (12 узлов)',
        tab_pricing: '4. 💎 Подписка PRO и Тарифы',
        tab_profile: '5. 👤 Личный кабинет',
        tab_maintenance: '6. 🛠 Карты ТО и Сальник',
        tab_troubleshoot: '7. 🔍 Поиск отказов и ЧРП',
        tab_merchant: '8. 🏦 Счет и Выкладка',
        tab_instructor: '👨‍🏫 Кабинет инструктора',
        hero_pill: '🛢 Профессиональная платформа подготовки • Пульт СВП TDS-11SA новой модификации (WAGO Profibus DP / ЧРП ABB ACS880)',
        hero_h1: 'Интерактивный тренажер и база знаний верхнего привода <span class="text-amber-400">NOV TDS-11SA</span>',
        hero_p: 'Отрабатывайте запуск гидростанции и открытие шаровых кранов КШЦ (IBOP) перед пуском насосов, наращивание свечей со сбросом резьбы Stand Jump после срыва замка, плавный вывод оборотов ЧРП ABB ACS880 и герметизацию скважины при ГНВП — без риска аварий на реальной буровой.',
        hero_btn_sim: '🎛 1. Открыть тренажер (1 час бесплатно)',
        hero_btn_courses: '🎓 3. Перейти к курсам (Уровни 1–6)',
        hero_btn_docs: '📚 2. Документация TDS-11SA',
        card1_tag: 'Раздел 1 • Тренажер',
        card1_title: 'Реальный пульт ATEX Zone 2',
        card1_desc: 'Учебный справочник по СВП SM00856: аппаратные блокировки трубного зажима от тормозов, кривая мощности 800 л.с., лебедка, буровой насос и роторные клинья ПКР.',
        card1_btn: 'Запустить пульт бурильщика →',
        card2_tag: 'Раздел 2 • Документация PRO',
        card2_title: 'Полный мануал 11395000-MAN',
        card2_desc: 'Структурированный инженерный справочник: гидравлические уставки манифольда, карта каналов ПЛК WAGO, коды отказов ЧРП ABB ACS880 и карты смазки.',
        card2_btn: 'Открыть раздел документации →',
        card3_tag: 'Раздел 3 • Онлайн-академия',
        card3_title: 'Пошаговые курсы с проверкой',
        card3_desc: '12 специализированных модулей для бурильщиков, механиков СВП и электриков ЧРП: теория по узлам, интерактивные стенды наладки и зачетные тесты.',
        card3_btn: 'Смотреть программу уровней →',
        sim_badge: 'ПУЛЬТ СВП',
        sim_sub: 'TDS-11SA (Пульт новой модификации Gen-2) • 800 л.с. • PH-75 • ЧРП ABB ACS880',
        sim_scenario_lbl: 'Сценарий пульта:',
        sim_reset_btn: '↻ Сброс этапа',
        sim_faults_btn: '⚠ Неисправности',
        sim_faults_hdr: 'Ввод отказов (Глава 4 и 6):',
        fault_oil: 'Падение давл. масла (<10 PSI)',
        fault_blower: 'Отказ обдува двигателей',
        fault_temp: 'Перегрев эл. двигателей',
        fault_vfd: 'Отказ инвертора ЧРП ABB 880',
        fault_kick: 'Приток в скважину (ГНВП!)',
        sim_manual_btn: '📖 Памятка пульта',
        rig_header: '🏗 Шахта буровой • СВП NOV Varco TDS-11SA (500 т)',
        rig_vfd_lbl: 'Инвертор ЧРП:',
        ov_upper_ibop: 'Верхний КШЦ:',
        ov_lower_ibop: 'Нижний КШЦ:',
        ov_links: 'Штропы PH-75:',
        ov_clamp: 'Зажим TW:',
        ov_cb: 'Противовес:',
        ov_thread: 'Замок ствола:',
        btn_lower_ibop_prefix: '🔧 Ручной Нижний КШЦ:',
        btn_stand_prefix: '🪜 Свеча у верхового:',
        tel_hook: 'Вес на крюке',
        tel_wob: 'Нагрузка WOB',
        tel_spp: 'Манифольд SPP',
        tel_depth: 'Забой скваж.',
        tel_lube: 'Смазка редукт.',
        tel_hyd: 'Гидроканал SA',
        log_header: '📋 Оперативный журнал вахты и блокировок ПЛК WAGO',
        log_clear: 'Очистить',
        aux_header: '⚙ Смежное буровое оборудование (Лебедка • Буровой насос • Роторные клинья ПКР)',
        aux_hotkeys: 'Клавиши: [↑/↓] Лебедка • [К] Клинья • [C] Зажим TW',
        aux_dw_title: 'Буровая лебедка',
        aux_hoist_fast: '▲▲ Подъем',
        aux_hoist_slow: '▲ Малый',
        aux_lower_slow: '▼ Подача',
        aux_lower_fast: '▼▼ Спуск',
        aux_pump_title: 'Буровой насос №1',
        aux_pump_spm: 'Ходы (SPM):',
        aux_pump_rule: '⚠ Правило бурильщика: <b>Сначала открой КШЦ (IBOP)</b>, затем запускай буровой насос!',
        aux_slips_title: 'Клинья ротора (ПКР)',
        aux_slips_set: '▼ ПОСАДИТЬ ПКР',
        aux_slips_pull: '▲ ПОДНЯТЬ ПКР',
        aux_slips_desc: 'Удерживают колонну в столе ротора при развинчивании и наращивании свечей.',
        bug_btn: '🐞 Нашли баг / Отзыв',
        docs_kicker: 'Учебная база знаний по СВП TDS-11SA • Заказ 232795 (БУ 320 т)',
        docs_h2: 'Техническая документация верхнего привода TDS-11SA (11395000-MAN Ред. 04)',
        docs_sub: 'Сводный справочник по эксплуатации, гидравлическим уставкам, параметрам ЧРП ABB ACS880, каналам ПЛК WAGO и нормам ТО.',
        docs_search_lbl: '🔍 Поиск по базе 11395000-MAN:',
        docs_search_ph: 'Например: UV1, Stand Jump, 3220, 10DI12.5, Washpipe, 251 Н·м, азот...',
        acad_kicker: 'Инженерная онлайн-академия NOV Varco TDS-11SA',
        acad_h2: 'Учебные курсы по узлам: Теория → Стенд наладки → Экзамен',
        acad_sub: 'Каждый курс построен по заводскому руководству <b>11395000-MAN Ред. 04</b>: подробный разбор схем и клапанов узла, работа на специализированном стенде наладки и аттестационный тест.',
        acad_done_lbl: 'Аттестовано модулей:',
        filter_all: '📚 Все модули (14)',
        filter_driller: '🛢 Бурильщик и Помбур (4)',
        filter_mechanic: '🔧 Механик СВП — Гидравлика и Узлы (4)',
        filter_electrician: '⚡ Электрик — ЧРП ABB ACS880 и ПЛК WAGO (4)',
        maint_kicker: 'Глава 5 SM00856 • SM01053 • Стандарт контровки ASP00019',
        maint_h2: '🛠 Регламент ППР, Узел сальника Washpipe (7500 PSI) и Калькуляторы ТО',
        maint_sub: 'Интерактивные чек-листы технического обслуживания, тренажер шприцевания грязевой трубы, подбор масел по температуре и динамометрическая карта.',
        ts_kicker: 'Глава 6 SM00856 • Руководство ЧРП 16525241-MAN • Новая модификация пульта',
        ts_h2: '🔍 Интерактивный поиск неисправностей и Декодер аварий ABB ACS880',
        ts_sub: 'Диагностический мастер по симптомам отказов на буровой, расшифровка субкодов параллельных модулей R8i и сравнение модификаций пульта СВП.'
    },
    en: {
        brand_title: 'TDS-11SA Top Drive Driller Academy',
        brand_badge: 'New Gen-2 Console',
        brand_sub: 'Training • Simulation • NOV Varco Manual (11395000-MAN)',
        nav_cabinet_short: '👤 Profile',
        tab_home: '🏠 Overview',
        tab_sim: '1. 🎛 TDS Simulator',
        tab_docs: '2. 📚 TDS-11SA Manual',
        tab_courses: '3. 🎓 Courses (12 Modules)',
        tab_pricing: '4. 💎 PRO Plans',
        tab_profile: '5. 👤 Profile & QA',
        tab_maintenance: '6. 🛠 PM, Washpipe & Lube',
        tab_troubleshoot: '7. 🔍 Troubleshooting & VFD',
        tab_merchant: '8. 🏦 Billing & Export',
        tab_instructor: '👨‍🏫 Instructor Dashboard',
        hero_pill: '🛢 Professional Training Platform • New Gen-2 TDS-11SA Console (WAGO Profibus DP / ABB ACS880 VFD)',
        hero_h1: 'Interactive Simulator & Engineering Knowledge Base for <span class="text-amber-400">NOV TDS-11SA</span> Top Drive',
        hero_p: 'Practice HPU startup, opening IBOP valves before starting mud pumps, making stand connections with Stand Jump thread compensation after breakout, smooth ABB ACS880 RPM ramping, and well shut-in during kicks — risk-free.',
        hero_btn_sim: '🎛 1. Launch TDS Simulator',
        hero_btn_courses: '🎓 3. Open Courses (12 Modules)',
        hero_btn_docs: '📚 2. TDS-11SA Documentation',
        card1_tag: 'Section 1 • Simulator',
        card1_title: 'Authentic ATEX Zone 2 Console',
        card1_desc: '100% faithful to drawing SM00856: hardware Torque Wrench interlocks from motor brakes, 800 HP power curve, drawworks, mud pump, and rotary slips.',
        card1_btn: 'Launch Driller Console →',
        card2_tag: 'Section 2 • Documentation',
        card2_title: 'Complete Manual 11395000-MAN',
        card2_desc: 'Structured engineering reference: main manifold hydraulic setpoints, WAGO PLC I/O map, ABB ACS880 VFD fault codes, and lubrication charts.',
        card2_btn: 'Open Documentation →',
        card3_tag: 'Section 3 • Online Academy',
        card3_title: 'Step-by-Step Courses & Benches',
        card3_desc: '12 specialized modules for Drillers, TDS Mechanics, and VFD Electricians: schematics theory, interactive calibration benches, and certification exams.',
        card3_btn: 'Explore Course Curriculum →',
        sim_badge: 'TDS CONSOLE',
        sim_sub: 'TDS-11SA (New Gen-2 Console) • 800 HP • PH-75 • ABB ACS880 VFD',
        sim_scenario_lbl: 'Console Scenario:',
        sim_reset_btn: '↻ Reset Stage',
        sim_faults_btn: '⚠ Fault Injection',
        sim_faults_hdr: 'Inject Faults (Ch. 4 & 6):',
        fault_oil: 'Lube Oil Press Loss (<10 PSI)',
        fault_blower: 'Blower Motor Loss',
        fault_temp: 'Drilling Motor Overtemp',
        fault_vfd: 'ABB ACS880 VFD Fault',
        fault_kick: 'Wellbore Kick (Influx!)',
        sim_manual_btn: '📖 Console Guide',
        rig_header: '🏗 Derrick Shaft • NOV Varco TDS-11SA Top Drive (500 Ton)',
        rig_vfd_lbl: 'VFD Inverter:',
        ov_upper_ibop: 'Upper IBOP:',
        ov_lower_ibop: 'Lower IBOP:',
        ov_links: 'PH-75 Links:',
        ov_clamp: 'TW Clamp:',
        ov_cb: 'Counterbalance:',
        ov_thread: 'Main Stem Joint:',
        btn_lower_ibop_prefix: '🔧 Manual Lower IBOP:',
        btn_stand_prefix: '🪜 Assistant Driller Stand:',
        tel_hook: 'Hookload',
        tel_wob: 'Weight on Bit',
        tel_spp: 'Standpipe SPP',
        tel_depth: 'Hole Depth',
        tel_lube: 'Gear Lube',
        tel_hyd: 'SA Hyd Press',
        log_header: '📋 Driller Operational Log & WAGO PLC Interlocks',
        log_clear: 'Clear',
        aux_header: '⚙ Auxiliary Rig Controls (Drawworks • Mud Pump #1 • Power Rotary Slips)',
        aux_hotkeys: 'Keys: [↑/↓] Drawworks • [K] Slips • [C] TW Clamp',
        aux_dw_title: 'Drawworks',
        aux_hoist_fast: '▲▲ Fast Hoist',
        aux_hoist_slow: '▲ Slow Hoist',
        aux_lower_slow: '▼ Feed / Drill',
        aux_lower_fast: '▼▼ Fast Lower',
        aux_pump_title: 'Mud Pump #1',
        aux_pump_spm: 'Strokes (SPM):',
        aux_pump_rule: '⚠ Driller Rule: <b>Open IBOP valve FIRST</b>, then start the mud pump!',
        aux_slips_title: 'Rotary Slips (PKR)',
        aux_slips_set: '▼ SET SLIPS',
        aux_slips_pull: '▲ PULL SLIPS',
        aux_slips_desc: 'Support the drill string in the rotary table during breakout and stand connections.',
        bug_btn: '🐞 Report Bug / Feedback',
        docs_kicker: 'NOV Varco Factory Knowledge Base • Order 232795 (320t Rig)',
        docs_h2: 'TDS-11SA Top Drive Technical Documentation (11395000-MAN Rev. 04)',
        docs_sub: 'Comprehensive reference for operation, hydraulic manifold settings, ABB ACS880 VFD parameters, WAGO PLC channels, and PM schedules.',
        docs_search_lbl: '🔍 Search 11395000-MAN:',
        docs_search_ph: 'E.g.: UV1, Stand Jump, 3220, 10DI12.5, Washpipe, 251 Nm, nitrogen...',
        acad_kicker: 'NOV Varco TDS-11SA Online Engineering Academy',
        acad_h2: 'Subsystem Training Modules: Theory → Calibration Bench → Exam',
        acad_sub: 'Built on factory manual <b>11395000-MAN Rev. 04</b>: detailed hydraulic/electrical schematic breakdown, hands-on calibration bench, and certification quiz.',
        acad_done_lbl: 'Certified Modules:',
        filter_all: '📚 All Modules (14)',
        filter_driller: '🛢 Driller & Assistant (4)',
        filter_mechanic: '🔧 TDS Mechanic — Hydraulics & Gear (5)',
        filter_electrician: '⚡ Electrician — ABB ACS880 VFD & WAGO PLC (5)',
        maint_kicker: 'Chapter 5 SM00856 • SM01053 • Wirelock Standard ASP00019',
        maint_h2: '🛠 PM Checklists, Washpipe Packing (7500 PSI) & Torque/Lube Calculators',
        maint_sub: 'Interactive preventive maintenance checklists, Washpipe greasing & seating simulator, ambient temperature oil selector, and torque specs.',
        ts_kicker: 'Chapter 6 SM00856 • VFD Manual 16525241-MAN • New Console Modification',
        ts_h2: '🔍 Interactive Troubleshooting Wizard & ABB ACS880 Fault Decoder',
        ts_sub: 'Symptom-based rig troubleshooting wizard, parallel R8i module subcode decoder, and Gen-2 Driller Console comparison.'
    },
    az: {
        brand_title: 'TDS-11SA Yuxarı İntiqal (YİS) Akademiyası',
        brand_badge: 'Yeni nəsil pult',
        brand_sub: 'Təlim • Simulyator • NOV Varco Sənədləri (11395000-MAN)',
        nav_cabinet_short: '👤 Kabinet',
        tab_home: '🏠 Haqqında',
        tab_sim: '1. 🎛 YİS Trenajoru',
        tab_docs: '2. 📚 TDS-11SA Sənədləri',
        tab_courses: '3. 🎓 Onlayn Kurslar (12)',
        tab_pricing: '4. 💎 PRO Tariflər',
        tab_profile: '5. 👤 Şəxsi Kabinet',
        tab_maintenance: '6. 🛠 TX Xəritələri və Kipkəc',
        tab_troubleshoot: '7. 🔍 Nasazlıqlar və ÇTİ',
        tab_merchant: '8. 🏦 Hesab və Yayım',
        tab_instructor: '👨‍🏫 Təlimatçı Kabineti',
        hero_pill: '🛢 Peşəkar Hazırlıq Platforması • Yeni modifikasiyalı TDS-11SA pultu (WAGO Profibus DP / ABB ACS880 ÇTİ)',
        hero_h1: '<span class="text-amber-400">NOV TDS-11SA</span> Yuxarı İntiqal Sistemi üçün İnteraktiv Trenajor və Bilik Bazası',
        hero_p: 'Nasosları işə salmazdan əvvəl HPU və IBOP kürəvi kranlarının açılmasını, Stand Jump yiv yükünün azaldılması ilə şamların artırılmasını, ABB ACS880 dövrlərinin səlis tənzimlənməsini və QNTF zamanı quyunun hermetikləşdirilməsini təhlükəsiz məşq edin.',
        hero_btn_sim: '🎛 1. YİS Trenajorunu aç',
        hero_btn_courses: '🎓 3. Kurslara keç (12 modul)',
        hero_btn_docs: '📚 2. TDS-11SA Sənədləri',
        card1_tag: 'Bölmə 1 • Trenajor',
        card1_title: 'Real ATEX Zone 2 Qazmaçı Pultu',
        card1_desc: 'SM00856 cizgilərinə 100% uyğunluq: boru sıxıcısının əyləclərdən aparat bloklamaları, 800 a.g. güc əyrisi, bucurqad, qazma nasosu və rotor pazları.',
        card1_btn: 'Qazmaçı pultunu işə sal →',
        card2_tag: 'Bölmə 2 • Sənədlər',
        card2_title: 'Tam Təlimat 11395000-MAN',
        card2_desc: 'Strukturlaşdırılmış mühəndis məlumat kitabçası: hidromanifold təzyiq tənzimləmələri, WAGO PLK kanal xəritəsi, ABB ACS880 xəta kodları və yağlama xəritələri.',
        card2_btn: 'Sənədlər bölməsini aç →',
        card3_tag: 'Bölmə 3 • Onlayn Akademiya',
        card3_title: 'Addım-addım Kurslar və Stendlər',
        card3_desc: 'Qazmaçılar, YİS mexanikləri və ÇTİ elektrikləri üçün 12 ixtisaslaşdırılmış modul: nəzəriyyə, interaktiv sazlama stendləri və attestasiya testləri.',
        card3_btn: 'Kurs proqramına bax →',
        sim_badge: 'YİS PULTU',
        sim_sub: 'TDS-11SA (Yeni Gen-2 Pult) • 800 a.g. • PH-75 • ABB ACS880 ÇTİ',
        sim_scenario_lbl: 'Pult ssenarisi:',
        sim_reset_btn: '↻ Mərhələni sıfırla',
        sim_faults_btn: '⚠ Nasazlıqlar',
        sim_faults_hdr: 'Nasazlıq daxil et (Fəsil 4 və 6):',
        fault_oil: 'Reduktor yağ təzyiqi (<10 PSI)',
        fault_blower: 'Soyutma ventilyatoru imtinası',
        fault_temp: 'Qazma mühərriklərinin qızması',
        fault_vfd: 'ABB ACS880 ÇTİ invertor xətası',
        fault_kick: 'Quyuya axın (QNTF / Kick!)',
        sim_manual_btn: '📖 Pult yaddaş kitabçası',
        rig_header: '🏗 Qazma vışkası • NOV Varco TDS-11SA Yuxarı İntiqal (500 t)',
        rig_vfd_lbl: 'ÇTİ İnvertor:',
        ov_upper_ibop: 'Yuxarı IBOP:',
        ov_lower_ibop: 'Aşağı IBOP:',
        ov_links: 'PH-75 Ştroplar:',
        ov_clamp: 'TW Sıxıcı:',
        ov_cb: 'Əks-yük (CB):',
        ov_thread: 'Lülə yivi:',
        btn_lower_ibop_prefix: '🔧 Əl ilə Aşağı IBOP:',
        btn_stand_prefix: '🪜 Yuxarı fəhlədə şam:',
        tel_hook: 'Qarmaq yükü',
        tel_wob: 'Balta yükü WOB',
        tel_spp: 'Manifold SPP',
        tel_depth: 'Quyu dibi',
        tel_lube: 'Reduktor yağı',
        tel_hyd: 'SA Hidravlika',
        log_header: '📋 Növbə əməliyyat jurnalı və WAGO PLK bloklamaları',
        log_clear: 'Təmizlə',
        aux_header: '⚙ Yanaşı qazma avadanlığı (Bucurqad • Qazma nasosu №1 • Rotor pazları PKR)',
        aux_hotkeys: 'Düymələr: [↑/↓] Bucurqad • [K] Pazlar • [C] TW Sıxıcı',
        aux_dw_title: 'Qazma bucurqadı',
        aux_hoist_fast: '▲▲ Qaldırma',
        aux_hoist_slow: '▲ Yavaş',
        aux_lower_slow: '▼ Verilmə',
        aux_lower_fast: '▼▼ Endirmə',
        aux_pump_title: 'Qazma nasosu №1',
        aux_pump_spm: 'Gediş (SPM):',
        aux_pump_rule: '⚠ Qazmaçı qaydası: <b>Əvvəlcə IBOP kranını AÇ</b>, sonra qazma nasosunu işə sal!',
        aux_slips_title: 'Rotor pazları (PKR)',
        aux_slips_set: '▼ PAZLARI OTURT',
        aux_slips_pull: '▲ PAZLARI QALDIR',
        aux_slips_desc: 'Şamların açılması və artırılması zamanı kəməri rotor stolunda saxlayır.',
        bug_btn: '🐞 Xəta / Rəy bildir',
        docs_kicker: 'NOV Varco Zavod Bilik Bazası • Sifariş 232795 (Qazma qurğusu 320 t)',
        docs_h2: 'TDS-11SA Yuxarı İntiqal Sisteminin Texniki Sənədləri (11395000-MAN Red. 04)',
        docs_sub: 'İstismar, hidravlik tənzimləmələr, ABB ACS880 ÇTİ parametrləri, WAGO PLK kanalları və TX normaları üzrə toplu məlumat kitabçası.',
        docs_search_lbl: '🔍 11395000-MAN bazasında axtarış:',
        docs_search_ph: 'Məsələn: UV1, Stand Jump, 3220, 10DI12.5, Washpipe, 251 N·m, azot...',
        acad_kicker: 'NOV Varco TDS-11SA Onlayn Mühəndislik Akademiyası',
        acad_h2: 'Qovşaqlar üzrə təlim kursları: Nəzəriyyə → Sazlama Stendi → İmtahan',
        acad_sub: 'Hər bir kurs <b>11395000-MAN Red. 04</b> zavod təlimatı əsasında qurulub: sxem və klapanların təhlili, sazlama stendində praktika və attestasiya testi.',
        acad_done_lbl: 'Attestasiya olunmuş modullar:',
        filter_all: '📚 Bütün modullar (14)',
        filter_driller: '🛢 Qazmaçı və Köməkçi (4)',
        filter_mechanic: '🔧 YİS Mexaniki — Hidravlika və Qovşaqlar (5)',
        filter_electrician: '⚡ Elektrik — ABB ACS880 ÇTİ və WAGO PLK (5)',
        maint_kicker: 'Fəsil 5 SM00856 • SM01053 • Məftillə bərkitmə standartı ASP00019',
        maint_h2: '🛠 TX Reqlamenti, Washpipe Kipkəc Qovşağı (7500 PSI) və Kalkulyatorlar',
        maint_sub: 'İnteraktiv texniki xidmət yoxlama vərəqləri, yuyucu boru kipkəcinin yağlanması trenajoru, temperatura görə yağ seçimi və sıxma momentləri.',
        ts_kicker: 'Fəsil 6 SM00856 • ÇTİ Təlimatı 16525241-MAN • Yeni modifikasiyalı pult',
        ts_h2: '🔍 İnteraktiv Nasazlıq Axtarışı və ABB ACS880 Xəta Dekoderi',
        ts_sub: 'Əlamətlərə görə diaqnostika ustası, paralel R8i modullarının subkod dekoderi və yeni nəsil YİS pultunun müqayisəsi.'
    },
    kz: {
        brand_title: 'TDS-11SA Жоғарғы жетек (ЖЖЖ) академиясы',
        brand_badge: 'Жаңа модификация пульті',
        brand_sub: 'Оқыту • Тренажер • NOV Varco құжаттамасы (11395000-MAN)',
        nav_cabinet_short: '👤 Кабинет',
        tab_home: '🏠 Платформа туралы',
        tab_sim: '1. 🎛 ЖЖЖ Тренажері',
        tab_docs: '2. 📚 TDS-11SA Құжаттамасы',
        tab_courses: '3. 🎓 Онлайн-курстар (12)',
        tab_pricing: '4. 💎 PRO Тарифтер',
        tab_profile: '5. 👤 Жеке кабинет',
        tab_maintenance: '6. 🛠 ТҚК карталары мен Тығыздағыш',
        tab_troubleshoot: '7. 🔍 Ақауларды іздеу және ЖРЖ',
        tab_merchant: '8. 🏦 Есепшот және Жариялау',
        tab_instructor: '👨‍🏫 Нұсқаушы кабинеті',
        hero_pill: '🛢 Кәсіби даярлау платформасы • Жаңа модификациядағы TDS-11SA пульті (WAGO Profibus DP / ABB ACS880 ЖРЖ)',
        hero_h1: '<span class="text-amber-400">NOV TDS-11SA</span> жоғарғы жетек жүйесінің интерактивті тренажері мен білім базасы',
        hero_p: 'Сораптарды іске қосар алдында гидравликалық станцияны қосу мен IBOP шар крандарын ашуды, Stand Jump бұранда жүктемесін азайту арқылы шамдарды жалғауды, ABB ACS880 айналымдарын бірқалыпты реттеуді және ГМСУ кезінде ұңғыманы герметизациялауды қауіпсіз пысықтаңыз.',
        hero_btn_sim: '🎛 1. ЖЖЖ тренажерін ашу',
        hero_btn_courses: '🎓 3. Курстарға өту (12 модуль)',
        hero_btn_docs: '📚 2. TDS-11SA құжаттамасы',
        card1_tag: '1-бөлім • Тренажер',
        card1_title: 'Нақты ATEX Zone 2 бұрғышы пульті',
        card1_desc: 'SM00856 сызбаларына 100% сәйкестік: құбыр қысқышының тежегіштерден аппараттық блоктаулары, 800 а.к. қуат қисығы, шығыр, бұрғылау сорабы және ротор сынамалары.',
        card1_btn: 'Бұрғышы пультін іске қосу →',
        card2_tag: '2-бөлім • Құжаттама',
        card2_title: 'Толық нұсқаулық 11395000-MAN',
        card2_desc: 'Құрылымдалған инженерлік анықтамалық: гидроманифольд баптаулары, WAGO ПЛК арналар картасы, ABB ACS880 ЖРЖ ақау кодтары және майлау карталары.',
        card2_btn: 'Құжаттама бөлімін ашу →',
        card3_tag: '3-бөлім • Онлайн-академия',
        card3_title: 'Қадамдық курстар мен стендтер',
        card3_desc: 'Бұрғышылар, ЖЖЖ механиктері және ЖРЖ электриктеріне арналған 12 мамандандырылған модуль: теория, баптау стендтері және аттестаттау тесттері.',
        card3_btn: 'Курс бағдарламасын көру →',
        sim_badge: 'ЖЖЖ ПУЛЬТІ',
        sim_sub: 'TDS-11SA (Жаңа Gen-2 пульті) • 800 а.к. • PH-75 • ABB ACS880 ЖРЖ',
        sim_scenario_lbl: 'Пульт сценарийі:',
        sim_reset_btn: '↻ Кезеңді қалпына келтіру',
        sim_faults_btn: '⚠ Ақаулықтар',
        sim_faults_hdr: 'Ақаулық енгізу (4 және 6-тарау):',
        fault_oil: 'Редуктор май қысымының түсуі (<10 PSI)',
        fault_blower: 'Қозғалтқыш үрлеуінің істен шығуы',
        fault_temp: 'Электр қозғалтқыштарының қызуы',
        fault_vfd: 'ABB ACS880 ЖРЖ инвертор ақауы',
        fault_kick: 'Ұңғымаға ағын (ГМСУ / Kick!)',
        sim_manual_btn: '📖 Пульт жадынамасы',
        rig_header: '🏗 Бұрғылау мұнарасы • NOV Varco TDS-11SA ЖЖЖ (500 т)',
        rig_vfd_lbl: 'ЖРЖ Инверторы:',
        ov_upper_ibop: 'Жоғарғы IBOP:',
        ov_lower_ibop: 'Төменгі IBOP:',
        ov_links: 'PH-75 Штроптар:',
        ov_clamp: 'TW Қысқыш:',
        ov_cb: 'Қарсы салмақ:',
        ov_thread: 'Оқпан құлпы:',
        btn_lower_ibop_prefix: '🔧 Қолмен Төменгі IBOP:',
        btn_stand_prefix: '🪜 Жоғарғы жұмысшыдағы шам:',
        tel_hook: 'Ілгектегі салмақ',
        tel_wob: 'Қашауға жүктеме WOB',
        tel_spp: 'Манифольд SPP',
        tel_depth: 'Ұңғыма түбі',
        tel_lube: 'Редуктор майы',
        tel_hyd: 'SA Гидроарнасы',
        log_header: '📋 Ауысымның жедел журналы және WAGO ПЛК блоктаулары',
        log_clear: 'Тазалау',
        aux_header: '⚙ Іргелес бұрғылау жабдығы (Шығыр • Бұрғылау сорабы №1 • Ротор сынамалары ПКР)',
        aux_hotkeys: 'Пернелер: [↑/↓] Шығыр • [K] Сынамалар • [C] TW Қысқыш',
        aux_dw_title: 'Бұрғылау шығыры',
        aux_hoist_fast: '▲▲ Көтеру',
        aux_hoist_slow: '▲ Баяу',
        aux_lower_slow: '▼ Беру',
        aux_lower_fast: '▼▼ Түсіру',
        aux_pump_title: 'Бұрғылау сорабы №1',
        aux_pump_spm: 'Жүріс (SPM):',
        aux_pump_rule: '⚠ Бұрғышы ережесі: <b>Алдымен IBOP кранын АШ</b>, содан кейін бұрғылау сорабын қос!',
        aux_slips_title: 'Ротор сынамалары (ПКР)',
        aux_slips_set: '▼ ПКР ОТЫРҒЫЗУ',
        aux_slips_pull: '▲ ПКР КӨТЕРУ',
        aux_slips_desc: 'Шамдарды бұрап алу және жалғау кезінде тізбекті ротор үстелінде ұстап тұрады.',
        bug_btn: '🐞 Қате / Пікір қалдыру',
        docs_kicker: 'NOV Varco зауыттық білім базасы • Тапсырыс 232795 (БҚ 320 т)',
        docs_h2: 'TDS-11SA жоғарғы жетегінің техникалық құжаттамасы (11395000-MAN Ред. 04)',
        docs_sub: 'Пайдалану, гидравликалық баптаулар, ABB ACS880 ЖРЖ параметрлері, WAGO ПЛК арналары және ТҚК нормалары бойынша жиынтық анықтамалық.',
        docs_search_lbl: '🔍 11395000-MAN базасынан іздеу:',
        docs_search_ph: 'Мысалы: UV1, Stand Jump, 3220, 10DI12.5, Washpipe, 251 Н·м, азот...',
        acad_kicker: 'NOV Varco TDS-11SA Инженерлік онлайн-академиясы',
        acad_h2: 'Тораптар бойынша оқу курстары: Теория → Баптау стенді → Емтихан',
        acad_sub: 'Әр курс <b>11395000-MAN Ред. 04</b> зауыттық нұсқаулығы бойынша құрылған: тораптың сұлбалары мен клапандарын талдау, баптау стендінде жұмыс істеу және тест.',
        acad_done_lbl: 'Аттестатталған модульдер:',
        filter_all: '📚 Барлық модульдер (12)',
        filter_driller: '🛢 Бұрғышы және Көмекші (4)',
        filter_mechanic: '🔧 ЖЖЖ Механигі — Гидравлика мен Тораптар (4)',
        filter_electrician: '⚡ Электрик — ABB ACS880 ЖРЖ және WAGO ПЛК (4)',
        maint_kicker: '5-тарау SM00856 • SM01053 • Сыммен бекіту стандарты ASP00019',
        maint_h2: '🛠 ТҚК Регламенті, Washpipe тығыздағыш торабы (7500 PSI) және Калькуляторлар',
        maint_sub: 'Интерактивті техникалық қызмет көрсету чек-парақтары, балшық құбырын майлау тренажері, температура бойынша май таңдау және тарту моменттері.',
        ts_kicker: '6-тарау SM00856 • ЖРЖ нұсқаулығы 16525241-MAN • Пульттің жаңа модификациясы',
        ts_h2: '🔍 Ақаулықтарды интерактивті іздеу және ABB ACS880 апаттар декодері',
        ts_sub: 'Бұрғылау қондырғысындағы істен шығу белгілері бойынша диагностика шебері, R8i модульдерінің субкод декодері және ЖЖЖ пультінің салыстыру кестесі.'
    }
};

const COURSE_OPTIONS_I18N = {
    ru: {
        course1: 'Практика Д-1: Предпусковая проверка, КШЦ и запуск бурения',
        course2: 'Практика Д-2: Наращивание свечи (срыв замка и Stand Jump)',
        course3: 'Практика Д-3: Проработка ствола при подъеме (стр. 4-18)',
        course4: 'Практика Д-4: Ликвидация ГНВП на СПО (стр. 4-28)',
        course5: 'Практика Д-5: Развинчивание переводника и КШЦ (стр. 4-19)',
        course6: 'Практика Д-6: Авария давления масла редуктора (<10 PSI)',
        course7: 'Практика М-7: Опрессовка SA и контура Stand Jump',
        course8: 'Практика Э-8: Диагностика ЧРП ABB ACS880 на пульте',
        course9: 'Экзамен Д-9: Полный цикл бурения без подсказок',
        free: 'Свободный режим: Полная симуляция без подсказок',
        plus_singles: 'PRO+ (SM00856): Бурение одиночками (Singles)',
        plus_triples: 'PRO+ (SM00856): Наращивание свечами (Triples)',
        plus_backream: 'PRO+ (SM00856): Обратная проработка (Backreaming)'
    },
    en: {
        course1: 'Practice D-1: Pre-Start Lamp Check, IBOP & Drilling Startup',
        course2: 'Practice D-2: Stand Connection (Breakout & Stand Jump)',
        course3: 'Practice D-3: Backreaming While Pulling Out (p. 4-18)',
        course4: 'Practice D-4: Well Control — Shut-In During Tripping (p. 4-28)',
        course5: 'Practice D-5: Saver Sub & IBOP Breakout (p. 4-19)',
        course6: 'Practice D-6: Gearbox Lube Oil Pressure Loss (<10 PSI)',
        course7: 'Practice M-7: SA Manifold & Stand Jump Pressure Test',
        course8: 'Practice E-8: ABB ACS880 VFD Fault Recovery on Console',
        course9: 'Exam D-9: Complete Drilling & Shut-Down Cycle',
        free: 'Free Sandbox Mode: Full Simulation Without Prompts',
        plus_singles: 'PRO+ (SM00856): Drilling Singles',
        plus_triples: 'PRO+ (SM00856): Making Up Triples (Stands)',
        plus_backream: 'PRO+ (SM00856): Backreaming Operations'
    },
    az: {
        course1: 'Praktika Q-1: İşəsalma öncəsi yoxlama, IBOP və Qazmaya başlama',
        course2: 'Praktika Q-2: Şamın artırılması (Kilidin açılması və Stand Jump)',
        course3: 'Praktika Q-3: Qaldırma zamanı quyu gövdəsinin işlənməsi (səh. 4-18)',
        course4: 'Praktika Q-4: QNTF (Kick) zamanı quyunun bağlanması (səh. 4-28)',
        course5: 'Praktika Q-5: Qoruyucu keçidin və IBOP-un açılması (səh. 4-19)',
        course6: 'Praktika Q-6: Reduktor yağ təzyiqinin düşməsi qəzası (<10 PSI)',
        course7: 'Praktika M-7: SA kanalı və Stand Jump konturunun sınağı',
        course8: 'Praktika E-8: Pultda ABB ACS880 ÇTİ xətasının aradan qaldırılması',
        course9: 'İmtahan Q-9: Tam qazma və dayandırma dövrü',
        free: 'Sərbəst Rejim: İpucu olmadan tam simulyasiya',
        plus_singles: 'PRO+ (SM00856): Tək boru ilə qazma (Singles)',
        plus_triples: 'PRO+ (SM00856): Şam yığımı (Triples)',
        plus_backream: 'PRO+ (SM00856): Əks işləmə (Backreaming)'
    },
    kz: {
        course1: 'Практика Б-1: Іске қосу алдындағы тексеру, IBOP және Бұрғылауды бастау',
        course2: 'Практика Б-2: Шамды жалғау (Құлыпты үзу және Stand Jump)',
        course3: 'Практика Б-3: Көтеру кезінде ұңғыма оқпанын өңдеу (4-18 бет)',
        course4: 'Практика Б-4: КТЖ кезінде ГМСУ жою (4-28 бет)',
        course5: 'Практика Б-5: Сақтандырғыш ауыстырғыш пен IBOP бұрап алу (4-19 бет)',
        course6: 'Практика Б-6: Редуктор май қысымының апаты (<10 PSI)',
        course7: 'Практика М-7: SA арнасы мен Stand Jump контурын сынау',
        course8: 'Практика Э-8: Пультте ABB ACS880 ЖРЖ диагностикасы',
        course9: 'Емтихан Б-9: Кеңессіз толық бұрғылау циклі',
        free: 'Еркін режим: Кеңессіз толық симуляция',
        plus_singles: 'PRO+ (SM00856): Бірлік бұрғылау (Singles)',
        plus_triples: 'PRO+ (SM00856): Шам қосу (Triples)',
        plus_backream: 'PRO+ (SM00856): Кері өңдеу (Backreaming)'
    }
};

const COURSE_STEPS_I18N = {
    en: {
        course1: [
            { title: 'Lamp & Gauge Check (p. 4-5)', desc: 'Press and hold "SILENCE / LAMP CHECK" in the ALARMS section (>1 sec) to verify all indicator lamps and full-scale deflection of the torque and RPM gauges.' },
            { title: 'Start Onboard Hydraulic Power Unit (HPU)', desc: 'Turn ON the onboard hydraulic unit ("HPU" button at bottom of console). System pressure in port SA must reach 2000 PSI.' },
            { title: 'Enable Top Drive Console (TDS ENABLE, p. 4-6)', desc: 'Press the green "ENABLE" button in the TDS section to start the gearbox lube pump (>10 PSI) and AC motor cooling blowers.' },
            { title: 'Set Motor Brakes to Automatic Mode (BRAKE AUTO, p. 4-8)', desc: 'Press "AUTO" in the BRAKE section so the caliper disc brakes release automatically when rotation is commanded.' },
            { title: 'Open Remote Upper IBOP Valve (IBOP OPEN, p. 4-8)', desc: 'IMPORTANT: Open the IBOP ball valve BEFORE starting the mud pump! Press "OPEN" in the IBOP section — the yellow CLOSED lamp must turn off.' },
            { title: 'Start Mud Pump #1 and Establish Circulation', desc: 'Click "START PUMP" on the auxiliary panel. Confirm standpipe manifold pressure stabilizes (~2400–2800 PSI).' },
            { title: 'Pull Rotary Slips and Tilt Links to Drill Position', desc: 'Click "PULL SLIPS" (146t string weight transfers to the TDS) and tilt links back using "◀ DRILL" for rotary clearance.' },
            { title: 'Start Spindle Rotation (DRILL + FORWARD + RPM)', desc: 'Confirm "DRILL" mode is active, press "FORWARD", and set "TDS RPM" between 80 and 140 RPM.' },
            { title: 'Feed Drawworks to Bottom and Drill Ahead', desc: 'Lower the drawworks ("▼ Feed / Drill") until the bit tags bottom and Weight on Bit (WOB) reaches 6–18 tons.' }
        ],
        course2: [
            { title: 'Smoothly Stop Rotation and Set Slips (Step 1, p. 4-17)', desc: 'Turn "TDS RPM" down to 0, wait for the tachometer to stop, and press "OFF". Stop the mud pump and click "SET SLIPS" at 1.5–1.8 m height.' },
            { title: 'Prepare TDS & Release Brakes for Torque Wrench Operation', desc: 'Close Upper IBOP ("CLOSE"), return links to center ("FLOAT"), open elevator ("BX ELEV -> OPEN"). Turn OFF "BRAKE AUTO" and release manual brake ("ON/OFF") to unlock the Torque Wrench. Do NOT enable Stand Jump before breakout!' },
            { title: 'Break Out Tool Joint in TORQUE Mode', desc: 'Engage "TW CLAMP", select "TORQUE" mode, and press "REVERSE". Wait for joint breakout peak, then press "OFF" and release "TW CLAMP".' },
            { title: 'Enable Thread Compensation (STAND JUMP) & Spin Out', desc: 'Turn ON "STAND JUMP" (+300 PSI counterbalance boost) and spin out in "SPIN" + "REVERSE" until 0%. Then press "OFF".' },
            { title: 'Hoist TDS to Monkeyboard & Tilt Links to Assistant Driller', desc: 'Turn OFF "STAND JUMP", hoist TDS to 26.5–28.0 m, and press "TILT ▶" once to extend elevator links to the derrickman (+35°).' },
            { title: 'Latch Stand in BX Elevator & Return Links to Center', desc: 'Press "ARMED / CLOSE" on the BX elevator to latch the new stand, then press "LINK TILT FLOAT" to bring the stand over well center.' },
            { title: 'Stab Stand, Spin In (SPIN) & Make Up (TORQUE)', desc: 'Lower block to 26.0–27.5 m, run "SPIN" + "FORWARD" to shoulder (92%). With brakes off, hold "TW CLAMP" and run "TORQUE" + "FORWARD" to 100%. Press "OFF" and release "TW CLAMP".' },
            { title: 'Resume Mud Circulation and Drilling Ahead', desc: 'Enable "BRAKE AUTO", open IBOP ("OPEN"), start mud pump, pull slips ("PULL SLIPS"), select "DRILL" + "FORWARD", and ramp "TDS RPM" above 40 RPM.' }
        ],
        course3: [
            { title: 'Establish Mud Circulation Before Backreaming', desc: 'Open Upper IBOP ("IBOP -> OPEN") and start Mud Pump #1 for continuous wellbore circulation.' },
            { title: 'Start Smooth Drill String Rotation (DRILL Mode)', desc: 'Select "DRILL" mode, press "FORWARD", and smoothly set "TDS RPM" between 60 and 110 RPM.' },
            { title: 'Hoist String While Rotating & Circulating (p. 4-18)', desc: 'Hoist the TDS with the drawworks above 25.0 m while monitoring torque and standpipe pressure.' },
            { title: 'Smoothly Stop Rotation & Pump Above Rotary and Set Slips', desc: 'Reduce "TDS RPM" to 0, wait for spindle stop, press "OFF", stop the mud pump, close IBOP ("CLOSE"), and click "SET SLIPS".' }
        ],
        course4: [
            { title: 'WELL KICK DETECTED! Stab TDS Stem into String Box (p. 4-28)', desc: 'Well is flowing! String is in slips, IBOP is open against flow, brake is released. Rapidly lower TDS to the tool joint box in rotary (1.4–1.8 m).' },
            { title: 'Spin In and Torque Up TDS Stem with Drill String', desc: 'Run "SPIN" + "FORWARD" to shoulder (92%), then hold "TW CLAMP" and run "TORQUE" to 100% makeup. Press "OFF" and release "TW CLAMP".' },
            { title: 'Close Remote Upper IBOP Valve Immediately', desc: 'Press "IBOP -> CLOSE" on the console! The yellow CLOSED lamp lights up and flow through the drill pipe stops.' },
            { title: 'Close Backup Manual Lower IBOP Valve', desc: 'Click "🔧 Manual Lower IBOP" at the bottom of the rig view to manually close the lower ball valve.' }
        ],
        course5: [
            { title: 'Release Auto Brake to Unlock Torque Wrench (p. 4-19)', desc: 'Turn OFF "BRAKE AUTO" and release the brake with "ON/OFF" (red lamp off) while links are in "FLOAT".' },
            { title: 'Engage TW Clamp on Saver Sub & Break Out in TORQUE + REVERSE', desc: 'Engage "TW CLAMP", select "TORQUE" mode, and press "REVERSE" to break out the Saver Sub connection. Then press "OFF".' },
            { title: 'Spin Out Saver Sub Completely in SPIN Mode & Release Clamp', desc: 'Select "SPIN" + "REVERSE" until 0%, press "OFF", and release "TW CLAMP".' }
        ],
        course6: [
            { title: 'Silence OIL PRESS LOSS (<10 PSI) Siren & Stop Rotation', desc: 'PS-04 switch tripped! Press "SILENCE / LAMP CHECK", set "TDS RPM" to 0, and press "OFF".' },
            { title: 'Set Slips Safely & Repair Lube Oil Fault', desc: 'Stop the mud pump, set rotary slips ("SET SLIPS"), open "⚠ Fault Injection" menu and clear "Lube Oil Press Loss (<10 PSI)".' },
            { title: 'Restart Circulation and Drilling After Repair', desc: 'Confirm IBOP is open, start mud pump, pull slips, select "DRILL" + "FORWARD", and ramp "TDS RPM" above 60 RPM.' }
        ],
        course7: [
            { title: 'Pressurize Port SA (2000 PSI) via HPU Unloading Valve UV1', desc: 'Turn ON "HPU" and verify system pressure reaches 2000 PSI in port SA.' },
            { title: 'Test Link Float (SV8) and Brake Release Circuit (PC1 = 1500 PSI)', desc: 'Return links to center ("LINK TILT FLOAT") and release disc brakes ("BRAKE ON/OFF").' },
            { title: 'Test Torque Wrench Clamp (SV5) and Stand Jump Boost (SV9)', desc: 'Engage "TW CLAMP", then release it and turn ON "STAND JUMP" to verify +300 PSI boost in port CB.' }
        ],
        course8: [
            { title: 'Silence VFD FAULT (Code 3220) & Test WAGO PLC Lamps', desc: 'Press and hold "SILENCE / LAMP CHECK" (>1 sec) to silence alarm and test all WAGO DP1 #10 lamp outputs.' },
            { title: 'Restore 780V DC Bus Precharge (PC01 / DSW01) & Enable TDS', desc: 'Open "⚠ Fault Injection", clear "ABB ACS880 VFD Fault", and press "TDS ENABLE".' },
            { title: 'Run No-Load Test of Reliance Motors & Scancon Encoders', desc: 'Open Upper IBOP, pull slips, select "DRILL" + "FORWARD", and ramp "TDS RPM" to 80–120 RPM.' }
        ],
        course9: [
            { title: 'Exam Stage 1: Full Startup, Circulation & Drilling with WOB > 6t', desc: 'Start HPU, TDS ENABLE, BRAKE AUTO, open IBOP, start mud pump, pull slips, and drill at 80+ RPM with WOB > 6t.' },
            { title: 'Exam Stage 2: Smooth Stop, Pump Shut-Down & Slips Set', desc: 'Ramp "TDS RPM" to 0, wait for spindle stop, press "OFF", stop pump, close IBOP, and set slips.' }
        ]
    },
    az: {
        course1: [
            { title: 'Siqnal lampalarının və cihazların yoxlanması (Səh. 4-5)', desc: 'ALARMS bölməsində "SILENCE / LAMP CHECK" düyməsini (>1 san) basıb saxlayın ki, bütün lampalar və cihazlar yoxlanılsın.' },
            { title: 'HPU Hidrostansiyasının işə salınması', desc: 'Pultun aşağı hissəsində "HPU" düyməsini basın. SA kanalında təzyiq 2000 PSI-yə qalxmalıdır.' },
            { title: 'YİS Pultunun aktivləşdirilməsi (TDS ENABLE, səh. 4-6)', desc: 'TDS bölməsində yaşıl "ENABLE" düyməsini basın — reduktorun yağ nasosu (>10 PSI) və soyutma ventilyatorları işə düşəcək.' },
            { title: 'Əyləcin avtomatik rejimə keçirilməsi (BRAKE AUTO, səh. 4-8)', desc: 'BRAKE bölməsində "AUTO" düyməsini basın ki, fırlanma əmri verildikdə disk əyləcləri avtomatik buraxılsın.' },
            { title: 'Yuxarı IBOP kürəvi kranının açılması (IBOP OPEN, səh. 4-8)', desc: 'VACİB: Qazma nasosunu işə salmazdan əvvəl IBOP kranını açın! "OPEN" düyməsini basın — sarı CLOSED lampası sönməlidir.' },
            { title: 'Qazma nasosunun işə salınması və məhlul dövranı', desc: 'Aşağı pultda "NASOSU İŞƏ SAL" düyməsini basın. Manifold təzyiqinin (~2400–2800 PSI) sabitləşdiyinə əmin olun.' },
            { title: 'Pazların (PKR) qaldırılması və ştropların çəkilməsi', desc: '"PAZLARI QALDIR" düyməsini basın və rotor üzərində təhlükəsiz qazma üçün ştropları "◀ DRILL" düyməsi ilə geri çəkin.' },
            { title: 'YİS fırlanmasının işə salınması (DRILL + FORWARD + RPM)', desc: '"DRILL" rejimini seçin, "FORWARD" düyməsini basın və "TDS RPM" dəstəyi ilə 80–140 dövr/dəq təyin edin.' },
            { title: 'Alətin quyu dibinə verilməsi və qazma', desc: 'Bucurqadla aləti quyu dibinə endirin ("▼ Verilmə") və balta yükünü (WOB) 6–18 tona çatdırın.' }
        ]
    },
    kz: {
        course1: [
            { title: 'Сигналдық шамдар мен аспаптарды тексеру (4-5 бет)', desc: 'Барлық шамдар мен момент өлшегіш/тахометр тілшелерін тексеру үшін ALARMS бөліміндегі «SILENCE / LAMP CHECK» түймесін (>1 сек) басып тұрыңыз.' },
            { title: 'ЖЖЖ гидравликалық станциясын іске қосу (HPU)', desc: 'Пульттің төменгі жағындағы «HPU» түймесін басыңыз. SA арнасындағы қысым 2000 PSI дейін көтерілуі тиіс.' },
            { title: 'ЖЖЖ пультін белсендіру (TDS ENABLE, 4-6 бет)', desc: 'TDS бөліміндегі жасыл «ENABLE» түймесін басыңыз — редуктордың май сорабы (>10 PSI) және салқындату желдеткіштері қосылады.' },
            { title: 'Тежегішті автоматты режимге ауыстыру (BRAKE AUTO, 4-8 бет)', desc: 'Айналу пәрмені берілгенде дискілі тежегіштер автоматты түрде босатылуы үшін BRAKE бөліміндегі «AUTO» түймесін басыңыз.' },
            { title: 'Қашықтықтан басқарылатын жоғарғы IBOP кранын ашу (4-8 бет)', desc: 'МАҢЫЗДЫ: Бұрғылау сорабын қосар алдында IBOP шар кранын ашыңыз! «OPEN» түймесін басыңыз — сары CLOSED шамы сөнуі керек.' },
            { title: 'Бұрғылау сорабын іске қосу және ерітінді беру', desc: 'Төменгі пульттегі «СОРАПТЫ ІСКЕ ҚОСУ» түймесін басыңыз. Манифольдтағы қысымның (~2400–2800 PSI) тұрақталғанына көз жеткізіңіз.' },
            { title: 'Тізбекті ПКР сынамаларынан алу және штроптарды бұру', desc: '«ПКР КӨТЕРУ» түймесін басып, ротор жанында қауіпсіз бұрғылау үшін штроптарды «◀ DRILL» түймесімен артқа бұрыңыз.' },
            { title: 'ЖЖЖ айналуын қосу (DRILL + FORWARD + RPM)', desc: '«DRILL» режимін таңдап, «FORWARD» басыңыз және «TDS RPM» тұтқасымен 80–140 айн/мин орнатыңыз.' },
            { title: 'Құралды ұңғыма түбіне беру және бұрғылау', desc: 'Бұрғылау шығырымен («▼ Беру») қашауды ұңғыма түбіне тигізіп, WOB жүктемесін 6–18 тоннаға жеткізіңіз.' }
        ]
    }
};


const ACADEMY_CARDS_I18N = {
    en: {
        course1: { role: '🛢 Driller • Module D-1', title: 'Driller Console, Lamp Check & Startup Sequence (IBOP → Pump → Drill)', desc: 'TDS-11SA (800 HP) architecture, alarm lamp test, WAGO heater warm-up, opening Upper/Lower IBOP before mud pump startup, and drilling ahead.' },
        course2: { role: '🛢 Driller • Module D-2', title: 'PH-75 Interlocks, Motor Brakes & Stand Connection with Stand Jump', desc: 'Why TW Clamp locks out from brakes and link tilt, 2-stage Link Tilt operation, and proper timing for Stand Jump thread compensation.' },
        course3: { role: '🛢 Driller • Module D-3', title: 'Backreaming While Pulling Out of Hole & Single Joint Drilling', desc: 'Procedure for hoisting with simultaneous rotation and circulation in tight hole sections, and breaking out stands above the rotary table.' },
        course4: { role: '🛢 Driller • Module D-4', title: 'Well Control During Tripping (Kick Shut-In) & Saver Sub / IBOP Changeout', desc: '17-step well control procedure and breaking out the Saver Sub, Lower IBOP, and Upper IBOP using the torque arrestor shotpin.' },
        mech1: { role: '🔧 TDS Mechanic • Module M-1', title: 'HPU Pump Unit (PF/PV), Accumulators & Unloading Valve UV1 Calibration', desc: '10 HP dual pump unit, nitrogen precharge of 3 accumulators (SA, CB, C4), and step-by-step adjustment of RV2, pump compensator, RV1, and UV1.' },
        mech2: { role: '🔧 TDS Mechanic • Module M-2', title: 'Counterbalance Circuit & Stand Jump Calibration (MV, PCC, SJR, SV9)', desc: 'Complete breakdown of valves MV, PCC (1600 PSI), SJR (190 PSI), SV9 (SOV-10), CV3, and ports CB & B9 for weight compensation.' },
        mech3: { role: '🔧 TDS Mechanic • Module M-3', title: 'Caliper Brakes (PC1/SV1), Shotpin (SV5/AR5), TW Clamp & Link Tilt (SV6/SV8)', desc: 'Setting brake reducing valve PC1 (1500 PSI), protecting the rotating head gear teeth (B5 = 400 PSI, C5 = 1000 PSI), and 4 load-holding valves.' },
        mech4: { role: '🔧 TDS Mechanic • Module M-4', title: 'Gearbox Backlash, Washpipe Packing (7500 PSI), Collar Clamps & Wirelocking', desc: 'Gear backlash & main shaft endplay (0.025–0.050 mm), Washpipe installation & greasing, split collar torque (251 Nm), and ASP00019 wirelock rules.' },
        elec1: { role: '⚡ VFD Electrician • Module E-1', title: 'DC Bus Precharge Circuit (Board PC01) & Main Disconnect DSW01 (ABB ACS880)', desc: 'PWM precharge current limiting (≤15 A), relay sequence RL08/RL06/RL03/RL02, 700V & 350V DC thresholds, and high-voltage safety on DSW01.' },
        elec2: { role: '⚡ VFD Electrician • Module E-2', title: 'BCU Parameterization (AINF2), Reliance Motor ID Run & Scancon Encoders', desc: 'Loading AINF2 firmware, access code 96.02, parallel 2xR8i rating (7302), ID Run prerequisites, VFD 360° cable shielding, and HTL encoders.' },
        elec3: { role: '⚡ VFD Electrician • Module E-3', title: 'ABB ACS880 Fault Code Diagnostics & Reliance AC Motor Maintenance', desc: 'Overvoltage 3210 (>1210V DC) & undervoltage 3220 (<461V DC) trips, R8i subcode decoding (XXXY YYZZ), thermal derating >40 °C, and Chevron Black Pearl EP2 greasing.' },
        elec4: { role: '⚡ I&C / Automation • Module E-4', title: 'Profibus DP Network, WAGO PLC I/O Map (DP1 #10) & ATEX Zone 2 Safety', desc: 'Digital inputs 10DI12..14 & ATOS solenoid outputs 10DQ16..17, fail-safe NC alarm contacts, pressure switches PS-01..PS-05, and motor heaters.' }
    },
    az: {
        course1: { role: '🛢 Qazmaçı • Modul Q-1', title: 'Qazmaçı pultu, lampaların yoxlanması və işəsalma ardıcıllığı (IBOP → Nasos → Qazma)', desc: 'TDS-11SA (800 a.g.) quruluşu, qəza lampalarının testi, WAGO qızdırıcısı, nasosdan əvvəl IBOP-un açılması və qazmaya çıxış.' },
        course2: { role: '🛢 Qazmaçı • Modul Q-2', title: 'PH-75 bloklamaları, əyləclər və Stand Jump ilə şamın artırılması', desc: 'TW Clamp sıxıcısının əyləc və ştroplardan bloklanması, 2-pilləli Link Tilt və yiv yükünün azaldılması (Stand Jump).' },
        course3: { role: '🛢 Qazmaçı • Modul Q-3', title: 'Qaldırma zamanı quyu gövdəsinin işlənməsi (Backreaming)', desc: 'Daralmalarda fırlanma və yuma ilə kəmərin qaldırılması texnologiyası və rotor üzərində şamların açılması.' },
        course4: { role: '🛢 Qazmaçı • Modul Q-4', title: 'QNTF (Kick) zamanı quyunun idarə edilməsi və Qoruyucu keçid / IBOP dəyişdirilməsi', desc: 'QNTF-nin ləğvi üzrə 17 addım və dayaq barmağı vasitəsilə qoruyucu keçidin, aşağı və yuxarı IBOP-un açılması.' },
        mech1: { role: '🔧 YİS Mexaniki • Modul M-1', title: 'HPU Hidrostansiyası (PF/PV), Akkumulyatorlar və UV1 Klapanının Sazlanması', desc: '10 a.g. ikili nasos aqreqatı, 3 hidroakkumulyatorun azotla doldurulması və RV2, kompensator, RV1 və UV1 klapanlarının sazlanması.' },
        mech2: { role: '🔧 YİS Mexaniki • Modul M-2', title: 'Əks-yük (Counterbalance) və Stand Jump Konturunun Sazlanması (MV, PCC, SJR, SV9)', desc: 'MV, PCC (1600 PSI), SJR (190 PSI), SV9 (SOV-10) klapanlarının və CB / B9 portlarının tam təhlili.' },
        mech3: { role: '🔧 YİS Mexaniki • Modul M-3', title: 'Əyləclər (PC1/SV1), Dayaq Ştifti (SV5/AR5), TW Sıxıcı və Ştroplar (SV6/SV8)', desc: 'PC1 əyləc klapanının (1500 PSI), dişli tacın qorunmasının (B5 = 400 PSI, C5 = 1000 PSI) və 4 yük saxlama klapanının tənzimlənməsi.' },
        mech4: { role: '🔧 YİS Mexaniki • Modul M-4', title: 'Reduktor boşluğu, Washpipe Kipkəci (7500 PSI), Flans Muftaları və Məftillə Bərkitmə', desc: 'Dişli çarxların yan boşluğu, lülənin oxboyu lüftü (0,025–0,050 mm), Washpipe quraşdırılması, 251 N·m sıxma və ASP00019 standartı.' },
        elec1: { role: '⚡ ÇTİ Elektriki • Modul E-1', title: 'Sabit Cərəyan Şininin İlkin Doldurulması (PC01) və DSW01 Ayırıcısı (ABB ACS880)', desc: '15 A cərəyan məhdudlaşdırması ilə EİM doldurulması, RL08/RL06/RL03/RL02 rele məntiqi, 700V və 350V DC hədləri və təhlükəsizlik.' },
        elec2: { role: '⚡ ÇTİ Elektriki • Modul E-2', title: 'BCU Parametrləşdirilməsi (AINF2), Reliance ID-Run və Scancon Enkoderləri', desc: 'AINF2 proqram təminatı, 96.02 parolu, 2xR8i (7302) seçimi, ID Run şərtləri, 360° ekranlama və HTL 1024 imp/dövr enkoderləri.' },
        elec3: { role: '⚡ ÇTİ Elektriki • Modul E-3', title: 'ABB ACS880 Xəta Kodlarının Diaqnostikası və Reliance Mühərriklərinə TX', desc: '3210 (>1210V DC) və 3220 (<461V DC) mühafizələri, R8i subkodlarının (XXXY YYZZ) açması və Chevron Black Pearl EP2 ilə yağlama.' },
        elec4: { role: '⚡ NÖC və Avtomatika • Modul E-4', title: 'Profibus DP Şəbəkəsi, WAGO PLK Kanal Xəritəsi (DP1 #10) və ATEX Zone 2', desc: '10DI12..14 girişləri, 10DQ16..17 ATOS solenoid çıxışları, PS-01..PS-05 təzyiq releləri və mühərrik qızdırıcıları.' }
    },
    kz: {
        course1: { role: '🛢 Бұрғышы • Модуль Б-1', title: 'Бұрғышы пульті, шамдарды тексеру және іске қосу тәртібі (IBOP → Сорап → Бұрғылау)', desc: 'TDS-11SA (800 а.к.) құрылысы, дабыл шамдарын тексеру, WAGO жылытқышы, сорапқа дейін IBOP ашу және бұрғылау режиміне шығу.' },
        course2: { role: '🛢 Бұрғышы • Модуль Б-2', title: 'PH-75 блоктаулары, тежегіштер және Stand Jump арқылы шамды жалғау', desc: 'TW Clamp қысқышының тежегіштер мен штроптардан блокталуы, 2 сатылы Link Tilt және бұранда жүктемесін азайту (Stand Jump).' },
        course3: { role: '🛢 Бұрғышы • Модуль Б-3', title: 'Көтеру кезінде ұңғыма оқпанын өңдеу (Backreaming)', desc: 'Тірелу мен тарылу кезінде айналдыру және жуу арқылы тізбекті көтеру технологиясы, ротор үстінде шамдарды бөлшектеу.' },
        course4: { role: '🛢 Бұрғышы • Модуль Б-4', title: 'ГМСУ кезінде ұңғыманы басқару және Сақтандырғыш ауыстырғыш / IBOP ауыстыру', desc: 'ГМСУ жоюдың 17 қадамы және тоқтатқыш саусақ арқылы сақтандырғыш ауыстырғышты, төменгі және жоғарғы IBOP бұрап алу.' },
        mech1: { role: '🔧 ЖЖЖ Механигі • Модуль М-1', title: 'ГСҚ (HPU), PF/PV сораптары, Аккумуляторлар және UV1 клапанын баптау', desc: '10 а.к. қос секциялы сорап агрегаты, 3 гидроаккумуляторды азотпен зарядтау және RV2, компенсатор, RV1, UV1 баптау.' },
        mech2: { role: '🔧 ЖЖЖ Механигі • Модуль М-2', title: 'Қарсы салмақ (Counterbalance) және Stand Jump контурын баптау (MV, PCC, SJR, SV9)', desc: 'MV, PCC (1600 PSI), SJR (190 PSI), SV9 (SOV-10) клапандары мен CB және B9 порттарының толық талдауы.' },
        mech3: { role: '🔧 ЖЖЖ Механигі • Модуль М-3', title: 'Тежегіштер (PC1/SV1), Тоқтатқыш штифт (SV5/AR5), TW Қысқыш және Штроптар (SV6/SV8)', desc: 'PC1 тежегіш клапанын (1500 PSI) баптау, тісті тәжді қорғау (B5 = 400 PSI, C5 = 1000 PSI) және 4 тежегіш клапанды синхрондау.' },
        mech4: { role: '🔧 ЖЖЖ Механигі • Модуль М-4', title: 'Редуктор саңылауы, Washpipe тығыздағышы (7500 PSI), Фланецті муфталар мен Бекіту', desc: 'Тістердің бүйірлік саңылауы, оқпанның осьтік люфті (0,025–0,050 мм), Washpipe орнату, 251 Н·м тарту және ASP00019 стандарты.' },
        elec1: { role: '⚡ ЖРЖ Электригі • Модуль Э-1', title: 'Тұрақты ток шинасын алдын ала зарядтау (PC01) және DSW01 ажыратқышы (ABB ACS880)', desc: '15 А ток шектеуімен ЕИМ-зарядтау, RL08/RL06/RL03/RL02 реле логикасы, 700В және 350В DC шектері және қауіпсіздік техникасы.' },
        elec2: { role: '⚡ ЖРЖ Электригі • Модуль Э-2', title: 'BCU параметрлеу (AINF2), Reliance қозғалтқыштарының ID-Run және Scancon энкодерлері', desc: 'AINF2 микробағдарламасы, 96.02 паролі, 2xR8i (7302) таңдау, ID Run шарттары, 360° экрандау және HTL 1024 имп/айн энкодерлері.' },
        elec3: { role: '⚡ ЖРЖ Электригі • Модуль Э-3', title: 'ABB ACS880 ақау кодтарын диагностикалау және Reliance қозғалтқыштарына ТҚК', desc: '3210 (>1210В DC) және 3220 (<461В DC) қорғаныстары, R8i субкодтарын (XXXY YYZZ) талдау және Chevron Black Pearl EP2 майлау.' },
        elec4: { role: '⚡ БӨАжА Инженері • Модуль Э-4', title: 'Profibus DP желісі, WAGO ПЛК арналар картасы (DP1 #10) және ATEX Zone 2', desc: '10DI12..14 дискретті кірістері, 10DQ16..17 ATOS соленоид шығыстары, PS-01..PS-05 қысым релелері және қозғалтқыш жылытқыштары.' }
    }
};

function localizeAcademyCatalogDOM() {
    const lang = siteState.lang || 'ru';
    const dict = ACADEMY_CARDS_I18N[lang];
    const grid = document.getElementById('coursesCatalogGrid');
    if (!grid) return;

    grid.querySelectorAll('[data-open-lesson]').forEach(btn => {
        const modId = btn.dataset.openLesson;
        const card = btn.closest('div.bg-slate-900');
        if (!card) return;
        if (dict && dict[modId]) {
            const roleBadge = card.querySelector('span.rounded-full');
            const h3 = card.querySelector('h3');
            const p = card.querySelector('p');
            if (roleBadge) roleBadge.textContent = dict[modId].role;
            if (h3) h3.textContent = dict[modId].title;
            if (p) p.textContent = dict[modId].desc;
        }
        if (lang !== 'ru') {
            const btnLabels = {
                en: '📖 Open Lesson: Theory + Bench + Quiz →',
                az: '📖 Dərsi aç: Nəzəriyyə + Stend + Test →',
                kz: '📖 Сабақты ашу: Теория + Стенд + Тест →'
            };
            if (!btn.textContent.includes('🔒')) {
                btn.textContent = btnLabels[lang] || btn.textContent;
            }
        }
    });
}


// =========================================================================================
// ПОЛНЫЙ СКВОЗНОЙ ПЕРЕВОД ВСЕХ РАЗДЕЛОВ, ПУЛЬТА, ДОКУМЕНТАЦИИ, СМАЗКИ, ОТКАЗОВ И ИНСТРУКТОРА (RU / EN / AZ / KZ)
// =========================================================================================

// 1. Локализация 7 томов документации 11395000-MAN (Вкладка 2)
const DOCS_CARDS_I18N = {
    en: [
        {
            kicker: 'Volume 1 • SM00856 (Rev. E) • Top Drive Datasheet',
            title: 'NOV Varco TDS-11SA Technical Specifications',
            items: [
                '<b>Hoisting Capacity:</b> 500 short tons (453.6 metric tons, API 8C); weight with skid 15,876 kg (35,000 lb), working height 5.8 m (19 ft).',
                '<b>AC Drive System:</b> 2 × 400 HP Reliance AC induction motors (800 HP total, 575–600 V, 732 A, 39.2 Hz, 1155 RPM), double-reduction helical gearbox 10.5:1.',
                '<b>Output Torque Curve:</b> 37,500 ft·lb (50,843 N·m) continuous from 0 to 114 RPM; constant 800 HP up to 228 RPM (18,250 ft·lb at 228 RPM); make-up / break-out up to 50,000 / 60,000 ft·lb.',
                '<b>PH-75 Pipe Handler:</b> Torque Wrench clamp capacity 75,000 ft·lb (101,686 N·m) @ 2000 PSI, connection OD 3-1/8" – 8-5/8" (NC50 / 4" – 6-5/8" drill pipe).'
            ]
        },
        {
            kicker: 'Volume 2 • Schematic 11415740-SCH • pp. 5-76 — 5-96',
            title: 'Main Hydraulic Manifold Setpoints & Accumulator Precharge',
            items: [
                '<b>Onboard HPU (10 HP, 1800 RPM):</b> unloading valve <code>UV1 = 138 bar (2000 PSI)</code> in port SA; main relief valve <code>RV1 = 152 bar (2200 PSI)</code>; pump compensator <code>55.2 bar (800 PSI)</code>; lube pump relief <code>RV2 (port PF) = 27.6 bar (400 PSI)</code>.',
                '<b>Counterbalance & Stand Jump:</b> <code>PCC (port CB) = 110 bar (1600 PSI)</code>; Stand Jump pilot boost <code>SJR (port B9 with SV9 ON) = 13.1–13.8 bar (190–200 PSI)</code> (raises CB to ~1800–1900 PSI).',
                '<b>Brakes & PH-75 Actuators:</b> caliper brakes <code>PC1 (port B1) = 103 bar (1500 PSI)</code>; shotpin relief <code>port B5 = 27.6 bar (400 PSI)</code>, reducing valve <code>AR5 (port C5) = 69 bar (1000 PSI)</code>; 4 Link Tilt load-holding valves <code>C1/C2 = 103 bar (1500 PSI)</code>; RLA motor relief <code>SV2 A/B = 117 bar (1700 PSI)</code>.',
                '<b>Nitrogen Precharge (at SHUTDOWN):</b> <code>SA (2 L) = 55.2 bar (800 PSI)</code>; <code>CB (12 L) = 62 bar (900 PSI)</code>; <code>C4 Upper IBOP (0.5 L) = 55.2 bar (800 PSI)</code>. Fluid cleanliness per <code>SM00081R</code>: ISO 4406 16/13 (NAS 7).'
            ]
        },
        {
            kicker: 'Volume 3 • 16525241-MAN & 16990758-IDX',
            title: 'ABB ACS880-104 VFD (2×R8i, 1170A-7) & Fault Thresholds',
            items: [
                '<b>DC Bus Precharge (Board PC01):</b> PWM current limit ≤15 A (fuses F01–F04 30 A 1000 V); threshold <code>700 V DC</code> energizes relay <code>RL03 (PL01)</code> and closes main disconnect <code>DSW01 (2000 A)</code> after 3 s delay. DSW01 opens if DC bus drops <code>&lt;350 V DC</code>.',
                '<b>Key BCU Parameters (AINF2 v2.21):</b> access code <code>96.02 = 00170708</code>, rating ID <code>95.12 = 7302</code>, <code>95.09 Fuse switch ctrl = OFF (0)</code>, speed ramps <code>23.12 / 23.13 = 6 s</code>, Profibus <code>Node 5</code> (PPO5, 1500 kbps), encoder <code>FEN-31 HTL 1024 PPR</code>.',
                '<b>Protection Trips (690 V supply):</b> <code>3210 Overvoltage &gt; 1210 V DC</code>; <code>3220 Undervoltage &lt; 461 V DC</code>; <code>2310</code> Overcurrent; <code>2330</code> Earth fault (200 µs); <code>2340</code> IGBT short circuit (subcode <code>XXXY YYZZ</code>).'
            ]
        },
        {
            kicker: 'Volume 4 • 11356418-IDX & 11356420-IDX',
            title: 'WAGO PLC I/O Channel Map (DP1 Node #10) & ATEX Zone 2',
            items: [
                '<code>10DI12.0 / 12.1</code> — Drilling Motor #1 / #2 thermal switches (1=Normal, 0=Overtemp)',
                '<code>10DI12.2 / 12.3</code> — Blower airflow differential switches PS-01 / PS-02 (1=Normal, 0=Blower Loss)',
                '<code>10DI12.4</code> — Upper IBOP closed pressure switch PS-03 (1500 PSI: 1=IBOP Closed, 0=Open)',
                '<code>10DI12.5</code> — Gearbox lube oil pressure switch PS-04 (10 PSI: 1=Normal, 0=Oil Press Loss)',
                '<code>10DI14.3 / 14.7</code> — Emergency Stop E-Stop circuits Cat. 2 / Cat. 0 (1=Normal, 0=Tripped)',
                '<code>10DQ16.0..17.6</code> — ATOS 24V Ex d solenoids: SOV-01 (Brake), SOV-02/03 (PH CCW/CW), SOV-04/05 (IBOP Close/Open), SOV-06 (TW Clamp), SOV-07/08/09 (Link Tilt), SOV-10 (Stand Jump).'
            ]
        },
        {
            kicker: 'Volume 5 • SM01053 • DS00008 • ASP00019 • 11457000-REP',
            title: 'Lubrication Schedule, Washpipe Packing, Torque Specs & Arctic -60 °C Protocol',
            cols: [
                { h: 'Washpipe Packing (7500 PSI):', p: 'Left-hand thread on sleeve and nut. Grease twice daily (every 10 hrs) with 3–4 strokes of non-soap Moly grease NLGI 2/3, then rotate spindle at <b>50 RPM for 1 min at 0 PSI standpipe pressure</b>. Main shaft axial endplay: <b>0.025–0.050 mm (0.001–0.002")</b>.' },
                { h: 'Gearbox & AC Motor Lubrication:', p: 'Gearbox (56.8 L): EP gear oil AGMA 6 EP (ISO 320 &gt;21°C), AGMA 4 EP (ISO 150 +7..+30°C), Synth AGMA 3 EP (ISO 100 -6..+16°C); below -6°C warm up at low RPM. Max oil temp: <b>200 °F (93.3 °C)</b>. AC Motors (quarterly, hand gun only): <b>Chevron Black Pearl EP2</b> (5 strokes drilling, 3 strokes blower/HPU).' },
                { h: 'Split Collars, Wirelock & Arctic Cold:', p: 'Split flange collar screws are single-use, lubricated with Molykote Gn, tightened in a circular pattern to <b>251±7 N·m (185±5 ft·lb)</b>. Stainless wire 302/304 — max 3 bolts per wire (6–12 twists/in). At <b>-60..-40 °C</b> (11457000-REP) park TDS below heated windwalls.' }
            ]
        },
        {
            kicker: 'Volume 6 • NOV Spec 240776-EE • Power Curve & Overload Rating',
            title: 'Reliance AC Drilling Motors (2×400 HP), Cooling Air & Static Brake Capacity',
            items: [
                '<b>Motor Frequency & Torque Range:</b> input frequency <code>0–80 Hz</code> (575–600 V AC). Each 400 HP motor delivers <b>1,800 ft·lb</b> continuous torque from <code>0 to 1,200 motor RPM</code> and constant 400 HP from <code>1,200 to 2,400 RPM</code>.',
                '<b>Stall & Overload Capability:</b> may be stalled indefinitely at full torque (0 RPM) with <b>150% overload capability for up to 1 minute</b>. Class H double varnish-impregnated windings with internal RTD sensors.',
                '<b>Spindle Output Curve (10.5:1 ratio):</b> 0 to 114 RPM — constant torque plateau <b>37,500 ft·lb (50,843 N·m)</b>; at maximum speed <b>228 RPM</b> (constant 800 HP), continuous torque is <b>18,250 ft·lb (24,743 N·m)</b>.',
                '<b>Static Lock Brake Capacity:</b> <b>39,000 ft·lb (52,877 N·m)</b> holding torque. Cooling air per local blower: <b>960–1,100 CFM</b>.'
            ]
        },
        {
            kicker: 'Volume 7 • Chapters 5–8 SM00856 • Guide Beam, Carriage, S-Pipe & PH-75',
            title: 'Structural Clearances of Carriage, S-Pipe Gooseneck, IBOPs & PH-75',
            items: [
                '<b>PH-75 Pipe Handler & Rotating Link Adapter (RLA):</b> tool joint OD range <b>3-1/8" – 8-5/8" (82.5 – 219.1 mm)</b>, drill pipe <b>3-1/2" – 6-5/8"</b>, clamp torque capacity <b>75,000 ft·lb (101,686 N·m) @ 2000 PSI</b>. Unlimited <b>360°</b> RLA rotation.',
                '<b>Upper & Lower IBOP Valves:</b> connection <b>6-5/8" API Reg RH Pin/Box</b>, body pressure rating up to <b>15,000 PSI (1,034 bar)</b> (fluid circulation package rated at 5,000 / 7,500 PSI).',
                '<b>Gooseneck (S-Pipe) & Hammer Union:</b> top rotary hose connection — <b>4" API LPT (Female)</b> and <b>Fig 1002 Union</b> with removable 20° elbow.',
                '<b>Gearbox Thermal Limit & Links:</b> max gearbox oil temperature — <b>200 °F (93.3 °C)</b> (switch TS-07 on WAGO <code>10DI12.7</code>). Elevator link set capacity (250 / 350 / 500 ton API 8C) is governed by the weakest link in the load path.'
            ]
        }
    ],
    az: [
        {
            kicker: 'Cild 1 • SM00856 (Red. E) • YİS Pasportu',
            title: 'NOV Varco TDS-11SA Texniki Xüsusiyyətləri',
            items: [
                '<b>Yükqaldırma qabiliyyəti:</b> 500 qısa ton (453,6 t, API 8C); altlıqla çəkisi 15 876 kq, işçi hündürlüyü 5,8 m (19 fut).',
                '<b>Elektrik intiqalı:</b> 2 × 400 a.g. Reliance AC asinxron mühərrikləri (cəmi 800 a.g., 575–600 V, 732 A, 39,2 Hs, 1155 dövr/dəq), iki pilləli çəpdişli reduktor 10,5:1.',
                '<b>Fırlanma momenti:</b> 0–114 dövr/dəq diapazonunda uzunmüddətli 37 500 fut·funt (50 843 N·m); 228 dövr/dəq-yə qədər 800 a.g. sabit güc (228 dövr/dəq-də 18 250 fut·funt); bərkitmə / açma 50 000 / 60 000 fut·funt.',
                '<b>PH-75 Boru Manipulyatoru:</b> sıxıcı ilə saxlama momenti 75 000 fut·funt (101 686 N·m) @ 2000 PSI, qıfıl diametri 3-1/8" – 8-5/8" (NC50 / 4" – 6-5/8").'
            ]
        },
        {
            kicker: 'Cild 2 • Sxem 11415740-SCH • Səh. 5-76 — 5-96',
            title: 'Hidromanifold Klapanlarının Tənzimləmələri və Hidroakkumulyatorlar',
            items: [
                '<b>HPU Hidrostansiyası (10 a.g., 1800 dövr/dəq):</b> boşaltma klapanı <code>UV1 = 138 bar (2000 PSI)</code> SA kanalında; qoruyucu klapan <code>RV1 = 152 bar (2200 PSI)</code>; nasos kompensatoru <code>55,2 bar (800 PSI)</code>; yağlama nasosu klapanı <code>RV2 (PF portu) = 27,6 bar (400 PSI)</code>.',
                '<b>Əks-yük (Counterbalance) və Stand Jump:</b> <code>PCC (CB portu) = 110 bar (1600 PSI)</code>; Stand Jump dayaq təzyiqi <code>SJR (SV9 aktiv olduqda B9 portu) = 13,1–13,8 bar (190–200 PSI)</code> (CB təzyiqini ~1800–1900 PSI-yə qaldırır).',
                '<b>Əyləclər və PH-75:</b> əyləc <code>PC1 (B1 portu) = 103 bar (1500 PSI)</code>; dayaq ştifti <code>B5 portu = 27,6 bar (400 PSI)</code>, reduksiya klapanı <code>AR5 (C5 portu) = 69 bar (1000 PSI)</code>; 4 ştrop saxlama klapanı <code>C1/C2 = 103 bar (1500 PSI)</code>; hidromühərrik <code>SV2 A/B = 117 bar (1700 PSI)</code>.',
                '<b>Azotla ilkin doldurma (SHUTDOWN rejimində):</b> <code>SA (2 l) = 55,2 bar (800 PSI)</code>; <code>CB (12 l) = 62 bar (900 PSI)</code>; <code>C4 Yuxarı IBOP (0,5 l) = 55,2 bar (800 PSI)</code>. Maye təmizliyi <code>SM00081R</code>: ISO 4406 16/13 (NAS 7).'
            ]
        },
        {
            kicker: 'Cild 3 • 16525241-MAN & 16990758-IDX',
            title: 'ABB ACS880-104 ÇTİ (2×R8i, 1170A-7) və Xəta Kodları',
            items: [
                '<b>DC Şininin İlkin Doldurulması (PC01 lövhəsi):</b> cərəyan həddi ≤15 A (qoruyucular F01–F04 30 A 1000 V); <code>700 V DC</code> həddi <code>RL03 (PL01)</code> relesini qoşur və 3 san sonra <code>DSW01 (2000 A)</code> ayırıcısını bağlayır. Şin <code>&lt;350 V DC</code> düşdükdə DSW01 açılır.',
                '<b>BCU Əsas Parametrləri (AINF2 v2.21):</b> parol <code>96.02 = 00170708</code>, reytinq <code>95.12 = 7302</code>, <code>95.09 Fuse switch ctrl = OFF (0)</code>, rampalar <code>23.12 / 23.13 = 6 san</code>, Profibus <code>Node 5</code> (PPO5, 1500 kbit/s), enkoder <code>FEN-31 HTL 1024 imp/dövr</code>.',
                '<b>Mühafizə hədləri (690 V şəbəkə):</b> <code>3210 Overvoltage &gt; 1210 V DC</code>; <code>3220 Undervoltage &lt; 461 V DC</code>; <code>2310</code> ifrat cərəyan; <code>2330</code> yerə sızma (200 mks); <code>2340</code> IGBT qısa qapanması (subkod <code>XXXY YYZZ</code>).'
            ]
        },
        {
            kicker: 'Cild 4 • 11356418-IDX & 11356420-IDX',
            title: 'WAGO PLK Kanal Xəritəsi (DP1 Qovşaq #10) və Ex-Avadanlıq',
            items: [
                '<code>10DI12.0 / 12.1</code> — Qazma mühərrikləri №1 / №2 termoreleləri (1=Norma, 0=Qızma)',
                '<code>10DI12.2 / 12.3</code> — Soyutma havası releləri PS-01 / PS-02 (1=Norma, 0=Blower Loss)',
                '<code>10DI12.4</code> — Yuxarı IBOP bağlanma relesi PS-03 (1500 PSI: 1=IBOP Bağlı, 0=Açıq)',
                '<code>10DI12.5</code> — Reduktor yağ təzyiqi relesi PS-04 (10 PSI: 1=Norma, 0=Oil Press Loss)',
                '<code>10DI14.3 / 14.7</code> — Qəza dayandırma dövrələri E-Stop Kat. 2 / Kat. 0',
                '<code>10DQ16.0..17.6</code> — ATOS 24 V solenoidləri: SOV-01 (əyləc), SOV-02/03 (PH CCW/CW), SOV-04/05 (IBOP bağ/aç), SOV-06 (TW Clamp), SOV-07/08/09 (Link Tilt), SOV-10 (Stand Jump).'
            ]
        },
        {
            kicker: 'Cild 5 • SM01053 • DS00008 • ASP00019 • 11457000-REP',
            title: 'Yağlama Reqlamenti, Washpipe Kipkəci, Sıxma Momentləri və -60 °C Şaxta',
            cols: [
                { h: 'Washpipe Kipkəci (7500 PSI):', p: 'Stəkan və qayka SOL YİVLİDİR. Gündə iki dəfə (hər 10 saatdan bir) 3–4 vurğu molibdenli sabunsuz sürtkü (NLGI 2/3) vurun, sonra <b>0 PSI təzyiqdə 1 dəq 50 dövr/dəq</b> fırladın. Lülənin oxboyu lüftü: <b>0,025–0,050 mm</b>.' },
                { h: 'Reduktor və Mühərriklərin Yağlanması:', p: 'Reduktor (56,8 l): AGMA 6 EP (ISO 320 &gt;21°C), AGMA 4 EP (ISO 150 +7..+30°C), sint. AGMA 3 EP (ISO 100 -6..+16°C); -6°C-dən aşağı — aşağı dövrlə qızdırma. Maks. yağ temp.: <b>200 °F (93,3 °C)</b>. AC mühərriklər (rübdə bir, əl şprisi): yalnız <b>Chevron Black Pearl EP2</b> (5 vurğu qazma, 3 vurğu üfürmə/HPU).' },
                { h: 'Flans Muftaları, Məftil və Şaxta:', p: 'Flans muftalarının vintləri birdəfəlikdir, Molykote Gn sürtküsü ilə dairəvi ardıcıllıqla <b>251±7 N·m (185±5 fut·funt)</b> sıxılır. Paslanmayan məftil 302/304 — bir məftillə maks. 3 bolt (6–12 burum/düym). <b>-60..-40 °C</b> şaxtada (11457000-REP) YİS-i qızdırılan örtükdən aşağı endirin.' }
            ]
        },
        {
            kicker: 'Cild 6 • NOV Spesifikasiyası 240776-EE • Güc Əyrisi və İfrat Yük',
            title: 'Reliance AC Mühərrikləri (2×400 a.g.), Soyutma və Statik Əyləc',
            items: [
                '<b>Tezlik diapazonu və moment:</b> giriş tezliyi <code>0–80 Hs</code> (575–600 V AC). Hər mühərrik <code>0–1 200 dövr/dəq</code> diapazonunda <b>1 800 fut·funt</b> sabit moment və <code>1 200–2 400 dövr/dəq</code>-də 400 a.g. güc verir.',
                '<b>İfrat yüklənmə (Overload):</b> 0 dövr/dəq-də tam moment altında uzunmüddətli saxlama (Stall) və <b>1 dəqiqəyə qədər 150% ifrat yüklənmə</b> qabiliyyəti. H sinifli ikiqat lak hopdurulmuş dolaqlar (RTD sensorları ilə).',
                '<b>Çıxış valında moment əyrisi (10,5:1):</b> 0–114 dövr/dəq — <b>37 500 fut·funt (50 843 N·m)</b>; maksimum <b>228 dövr/dəq</b> sürətdə (800 a.g. sabit güc) uzunmüddətli moment <b>18 250 fut·funt (24 743 N·m)</b> təşkil edir.',
                '<b>Statik əyləc saxlama momenti:</b> <b>39 000 fut·funt (52 877 N·m)</b>. Hər soyutma ventilyatorunun hava sərfi: <b>960–1 100 CFM</b>.'
            ]
        },
        {
            kicker: 'Cild 7 • Fəsil 5–8 SM00856 • İstiqamətləndirici Tir, Arabacıq, S-Pipe və PH-75',
            title: 'Arabacıq, S-Pipe Qusakı, IBOP və PH-75 Konstruktiv Parametrləri',
            items: [
                '<b>PH-75 Manipulyatoru və Fırlanan Başlıq (RLA):</b> qıfıl xarici diametri <b>3-1/8" – 8-5/8" (82,5 – 219,1 mm)</b>, qazma boruları <b>3-1/2" – 6-5/8"</b>, sıxma momenti <b>75 000 fut·funt (101 686 N·m) @ 2000 PSI</b>. RLA-nın məhdudiyyətsiz <b>360°</b> fırlanması.',
                '<b>Yuxarı və Aşağı IBOP Kürəvi Kranları:</b> yiv <b>6-5/8" API Reg RH Pin/Box</b>, gövdənin təzyiq reytinqi <b>15 000 PSI (1 034 bar)</b> (S-Pipe ilə işçi yuma traktı — 5 000 / 7 500 PSI).',
                '<b>Qusak (S-Pipe) və Tez Açılan Birləşmə:</b> yuxarı şlanq qoşulması — <b>4" API LPT (Female)</b> və çıxarıla bilən 20° dirsəkli <b>Fig 1002 Union</b>.',
                '<b>Reduktorun Temperatur Həddi:</b> reduktor yağının maksimum icazə verilən temperaturu — <b>200 °F (93,3 °C)</b> (WAGO <code>10DI12.7</code> girişində TS-07 termorelesi). Ştrop dəstinin (250 / 350 / 500 t API 8C) yükqaldırma qabiliyyəti ən zəif bəndlə müəyyən edilir.'
            ]
        }
    ],
    kz: [
        {
            kicker: '1-бөлім • SM00856 (Ред. E) • ЖЖЖ Паспорты',
            title: 'NOV Varco TDS-11SA Техникалық сипаттамалары',
            items: [
                '<b>Жүк көтергіштігі:</b> 500 қысқа тонна (453,6 т, API 8C); табандықпен салмағы 15 876 кг, жұмыс биіктігі 5,8 м (19 фут).',
                '<b>Электр жетегі:</b> 2 × 400 а.к. Reliance AC асинхронды қозғалтқыштары (жиыны 800 а.к., 575–600 В, 732 А, 39,2 Гц, 1155 айн/мин), қос сатылы қиғаш тісті редуктор 10,5:1.',
                '<b>Айналу моменті:</b> 0–114 айн/мин диапазонында ұзақ мерзімді 37 500 фут·фунт (50 843 Н·м); 228 айн/мин дейін 800 а.к. тұрақты қуат (228 айн/мин кезінде 18 250 фут·фунт); бекіту / ашу 50 000 / 60 000 фут·фунт.',
                '<b>PH-75 Құбыр манипуляторы:</b> қысқышпен ұстау моменті 75 000 фут·фунт (101 686 Н·м) @ 2000 PSI, құлып диаметрі 3-1/8" – 8-5/8" (NC50 / 4" – 6-5/8").'
            ]
        },
        {
            kicker: '2-бөлім • Сұлба 11415740-SCH • 5-76 — 5-96 беттер',
            title: 'Гидроманифольд клапандарының баптаулары және гидроаккумуляторлар',
            items: [
                '<b>ГСҚ (10 а.к., 1800 айн/мин):</b> түсіру клапаны <code>UV1 = 138 бар (2000 PSI)</code> SA арнасында; сақтандырғыш клапан <code>RV1 = 152 бар (2200 PSI)</code>; сорап компенсаторы <code>55,2 бар (800 PSI)</code>; майлау сорабының клапаны <code>RV2 (PF порты) = 27,6 бар (400 PSI)</code>.',
                '<b>Қарсы салмақ және Stand Jump:</b> <code>PCC (CB порты) = 110 бар (1600 PSI)</code>; Stand Jump тірек қысымы <code>SJR (SV9 қосулы кезде B9 порты) = 13,1–13,8 бар (190–200 PSI)</code> (CB қысымын ~1800–1900 PSI дейін көтереді).',
                '<b>Тежегіштер және PH-75:</b> тежегіш <code>PC1 (B1 порты) = 103 бар (1500 PSI)</code>; тоқтатқыш штифт <code>B5 порты = 27,6 бар (400 PSI)</code>, редукциялық клапан <code>AR5 (C5 порты) = 69 бар (1000 PSI)</code>; штроптардың 4 тежегіш клапаны <code>C1/C2 = 103 бар (1500 PSI)</code>; гидромотор <code>SV2 A/B = 117 бар (1700 PSI)</code>.',
                '<b>Азотпен алдын ала зарядтау (SHUTDOWN кезінде):</b> <code>SA (2 л) = 55,2 бар (800 PSI)</code>; <code>CB (12 л) = 62 бар (900 PSI)</code>; <code>C4 Жоғарғы IBOP (0,5 л) = 55,2 бар (800 PSI)</code>. Сұйықтық тазалығы <code>SM00081R</code>: ISO 4406 16/13 (NAS 7).'
            ]
        },
        {
            kicker: '3-бөлім • 16525241-MAN & 16990758-IDX',
            title: 'ABB ACS880-104 ЖРЖ (2×R8i, 1170A-7) және Ақау кодтары',
            items: [
                '<b>DC шинасын алдын ала зарядтау (PC01 тақтасы):</b> ток шегі ≤15 А (F01–F04 30 А 1000 В сақтандырғыштары); <code>700 В DC</code> шегі <code>RL03 (PL01)</code> релесін қосады және 3 с кейін <code>DSW01 (2000 А)</code> ажыратқышын тұйықтайды. Шина <code>&lt;350 В DC</code> төмендегенде DSW01 ажырайды.',
                '<b>BCU негізгі параметрлері (AINF2 v2.21):</b> код <code>96.02 = 00170708</code>, рейтинг <code>95.12 = 7302</code>, <code>95.09 Fuse switch ctrl = OFF (0)</code>, рампалар <code>23.12 / 23.13 = 6 с</code>, Profibus <code>Node 5</code> (PPO5, 1500 кбит/с), энкодер <code>FEN-31 HTL 1024 имп/айн</code>.',
                '<b>Қорғаныс шектері (690 В желі):</b> <code>3210 Overvoltage &gt; 1210 В DC</code>; <code>3220 Undervoltage &lt; 461 В DC</code>; <code>2310</code> ток бойынша асқын жүктеме; <code>2330</code> жерге жылыстау (200 мкс); <code>2340</code> IGBT қысқа тұйықталуы (қос. код <code>XXXY YYZZ</code>).'
            ]
        },
        {
            kicker: '4-бөлім • 11356418-IDX & 11356420-IDX',
            title: 'WAGO ПЛК арналар картасы (DP1 Торап #10) және Ex-жабдық',
            items: [
                '<code>10DI12.0 / 12.1</code> — №1 / №2 бұрғылау қозғалтқыштарының терморелелері (1=Норма, 0=Қызу)',
                '<code>10DI12.2 / 12.3</code> — Үрлеу ауасының релелері PS-01 / PS-02 (1=Норма, 0=Blower Loss)',
                '<code>10DI12.4</code> — Жоғарғы IBOP жабылу релесі PS-03 (1500 PSI: 1=IBOP Жабық, 0=Ашық)',
                '<code>10DI12.5</code> — Редуктор май қысымының релесі PS-04 (10 PSI: 1=Норма, 0=Oil Press Loss)',
                '<code>10DI14.3 / 14.7</code> — Апаттық тоқтату тізбектері E-Stop 2-санат / 0-санат',
                '<code>10DQ16.0..17.6</code> — ATOS 24 В соленоидтары: SOV-01 (тежегіш), SOV-02/03 (PH CCW/CW), SOV-04/05 (IBOP жабу/ашу), SOV-06 (TW Clamp), SOV-07/08/09 (Link Tilt), SOV-10 (Stand Jump).'
            ]
        },
        {
            kicker: '5-бөлім • SM01053 • DS00008 • ASP00019 • 11457000-REP',
            title: 'Майлау регламенті, Washpipe тығыздағышы, Тарту моменттері және -60 °C Аяз',
            cols: [
                { h: 'Washpipe тығыздағышы (7500 PSI):', p: 'Стақан мен гайка СОЛ ЖАҚ БҰРАНДАЛЫ. Тәулігіне екі рет (әр 10 сағат сайын) 3–4 басу молибденді сабынсыз жағармаймен (NLGI 2/3) шприцтеп, содан кейін <b>0 PSI қысымда 1 мин 50 айн/мин</b> айналдырыңыз. Оқпанның осьтік люфті: <b>0,025–0,050 мм</b>.' },
                { h: 'Редуктор мен қозғалтқыштарды майлау:', p: 'Редуктор (56,8 л): AGMA 6 EP (ISO 320 &gt;21°C), AGMA 4 EP (ISO 150 +7..+30°C), синт. AGMA 3 EP (ISO 100 -6..+16°C); -6°C төмен — төмен айналымда қыздыру. Макс. май темп.: <b>200 °F (93,3 °C)</b>. АС қозғалтқыштары (тоқсан сайын, қол шприці): тек <b>Chevron Black Pearl EP2</b> (5 басу бұрғылау, 3 басу үрлеу/HPU).' },
                { h: 'Фланецті муфталар, Бекіту және Аяз:', p: 'Фланецті муфталардың бұрандалары бір реттік, Molykote Gn жағармайымен шеңбер бойынша <b>251±7 Н·м (185±5 фут·фунт)</b> тартылады. Тот баспайтын сым 302/304 — бір сыммен макс. 3 болт (6–12 орам/дюйм). <b>-60..-40 °C</b> аязда (11457000-REP) ЖЖЖ-ны жылытылатын желден қорғаудан төмен түсіріңіз.' }
            ]
        },
        {
            kicker: '6-бөлім • NOV Спецификациясы 240776-EE • Қуат қисығы және Асқын жүктеме',
            title: 'Reliance AC қозғалтқыштары (2×400 а.к.), Салқындату және Статикалық тежегіш',
            items: [
                '<b>Жиілік диапазоны мен момент:</b> кіріс жиілігі <code>0–80 Гц</code> (575–600 В AC). Әр қозғалтқыш <code>0–1 200 айн/мин</code> диапазонында <b>1 800 фут·фунт</b> тұрақты момент және <code>1 200–2 400 айн/мин</code> кезінде 400 а.к. қуат береді.',
                '<b>Асқын жүктеме (Overload):</b> 0 айн/мин кезінде толық моментпен ұзақ ұстауға (Stall) және <b>1 минутқа дейін 150% асқын жүктемеге</b> рұқсат етіледі. Н класты екі рет лак сіңірілген орамалар (RTD датчиктерімен).',
                '<b>Шығыс біліктегі момент қисығы (10,5:1):</b> 0–114 айн/мин — <b>37 500 фут·фунт (50 843 Н·м)</b>; максималды <b>228 айн/мин</b> жылдамдықта (800 а.к. тұрақты қуат) ұзақ мерзімді момент <b>18 250 фут·фунт (24 743 Н·м)</b> құрайды.',
                '<b>Статикалық тежегіштің ұстау моменті:</b> <b>39 000 фут·фунт (52 877 Н·m)</b>. Әр үрлеу желдеткішінің ауа шығыны: <b>960–1 100 CFM</b>.'
            ]
        },
        {
            kicker: '7-бөлім • 5–8 тараулар SM00856 • Бағыттаушы арқалық, Арбаша, S-Pipe және PH-75',
            title: 'Арбаша, S-Pipe гусагы, IBOP және PH-75 Конструктивтік рұқсаттары',
            items: [
                '<b>PH-75 Манипуляторы және Айналмалы бастиек (RLA):</b> құлыптардың сыртқы диаметрі <b>3-1/8" – 8-5/8" (82,5 – 219,1 мм)</b>, бұрғылау құбырлары <b>3-1/2" – 6-5/8"</b>, қысу моменті <b>75 000 фут·фунт (101 686 Н·м) @ 2000 PSI</b>. RLA <b>360°</b> шектеусіз айналуы.',
                '<b>Жоғарғы және Төменгі IBOP шар крандары:</b> бұранда <b>6-5/8" API Reg RH Pin/Box</b>, корпустың шекті қысымы <b>15 000 PSI (1 034 бар)</b> дейін (S-Pipe-пен жұмыс жуу тракті — 5 000 / 7 500 PSI).',
                '<b>Гусак (S-Pipe) және Тез ажыратылатын қосылыс:</b> жоғарғы шланг қосылысы — <b>4" API LPT (Female)</b> және алмалы 20° бұрылысы бар <b>Fig 1002 Union</b>.',
                '<b>Редуктордың температуралық шегі:</b> редуктор майының максималды рұқсат етілген температурасы — <b>200 °F (93,3 °C)</b> (WAGO <code>10DI12.7</code> кірісіндегі TS-07 терморелесі). Штроптар жиынтығының (250 / 350 / 500 т API 8C) жүк көтергіштігі ең әлсіз буынмен анықталады.'
            ]
        }
    ]
};

// Сохраним оригинальный русский HTML карточек документации при старте
let ORIG_RU_DOCS_HTML = null;

function localizeDocsTabDOM(lang) {
    const container = document.getElementById('docsUnlockedContainer');
    if (!container) return;
    const grid = container.querySelector('.grid');
    if (!grid) return;
    if (!ORIG_RU_DOCS_HTML) {
        ORIG_RU_DOCS_HTML = grid.innerHTML;
    }
    if (lang === 'ru' || !DOCS_CARDS_I18N[lang]) {
        grid.innerHTML = ORIG_RU_DOCS_HTML;
        return;
    }
    const cardsData = DOCS_CARDS_I18N[lang];
    const colors = ['text-amber-400', 'text-emerald-400', 'text-cyan-400', 'text-purple-400', 'text-rose-400', 'text-amber-400', 'text-emerald-400'];
    grid.innerHTML = cardsData.map((c, idx) => {
        if (c.cols) {
            return `
                <div class="doc-card bg-slate-900 border border-slate-700 rounded-2xl p-5 space-y-2.5 md:col-span-2">
                    <div class="text-xs font-extrabold ${colors[idx]} uppercase">${c.kicker}</div>
                    <h3 class="text-base font-black text-white">${c.title}</h3>
                    <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs text-slate-300 pt-1">
                        ${c.cols.map(col => `<div><div class="font-bold text-white mb-1">${col.h}</div>${col.p}</div>`).join('')}
                    </div>
                </div>
            `;
        }
        return `
            <div class="doc-card bg-slate-900 border border-slate-700 rounded-2xl p-5 space-y-2.5">
                <div class="text-xs font-extrabold ${colors[idx]} uppercase">${c.kicker}</div>
                <h3 class="text-base font-black text-white">${c.title}</h3>
                <ul class="list-disc pl-4 text-xs text-slate-300 space-y-1 leading-relaxed">
                    ${c.items.map(it => `<li>${it}</li>`).join('')}
                </ul>
            </div>
        `;
    }).join('');
}


// =========================================================================================
// ПОЛНЫЙ СЛОВАРЬ ВСЕХ ЭЛЕМЕНТОВ ИНТЕРФЕЙСА, ПУЛЬТА, ЧЕК-ЛИСТОВ, ДИАГНОСТИКИ И КАБИНЕТА ИНСТРУКТОРА (EN / AZ / KZ)
// =========================================================================================
const EXACT_UI_MAP = {
    en: {
        'Открытая бета (Бесплатно)': 'Open Beta (Free)',
        'Симулятор Gen-2': 'Gen-2 Simulator',
        'Пульт СВП (Тренажёр)': 'TDS Console (Simulator)',
        'Отработка блокировок PH-75, КШЦ, тормозов, Stand Jump и бурения.': 'Practice PH-75 interlocks, IBOP, brakes, Stand Jump, and drilling.',
        'Обучение и Экзамены': 'Training & Exams',
        'Выберите специальность (Бурильщик, Механик СВП, Электрик ЧРП) и перейдите к курсу или экзамену.': 'Choose your role (Driller, Mechanic, Electrician, Supervisor) and start a course or exam.',
        '10 инструментов': '10 Tools',
        '5 инструментов': '5 Tools',
        'График ППР, шприцевание 10 ч и интерактивный узел грязевой трубы 7500 PSI.': 'PM schedule, 10-hr greasing & interactive 7,500 PSI washpipe assembly.',
        'Моменты затяжки резьбовых узлов, смазка и схема контровки проволокой.': 'Make-up torque specs, thread compound & ASP00019 lockwire rules.',
        'Расчет марок масла редуктора, ГСУ и пластичных смазок от -60 °C до +50 °C.': 'Gearbox oil, HPU fluid & grease grades from -60 °C to +50 °C.',
        'Симптомы гидравлики/пульта и декодер кодов неисправностей ABB ACS880.': 'Hydraulic/console symptoms & ABB ACS880 fault code decoder.',
        'Устройство СВП, уставки гидроманифольда, карты ПЛК WAGO и регламенты.': 'TDS architecture, hydraulic manifold settings, WAGO PLC maps & SOPs.',
        'PRO+ • SM00856 Гл. 6 и 7': 'PRO+ • SM00856 Ch. 6 & 7',
        'PRO+ • SM00856 Глава 9': 'PRO+ • SM00856 Chapter 9',
        'PRO+ • SM00856 p. 1-14': 'PRO+ • SM00856 p. 1-14',
        'PRO+ • SM00856 pp. 4-40 — 4-48, 7-19': 'PRO+ • SM00856 pp. 4-40 – 4-48, 7-19',
        'PRO+ • SM00856 Rev. B vs New TDS AC Course-12': 'PRO+ • SM00856 Rev. B vs New TDS AC Course-12',
        'Поддержка DrillSim PRO': 'DrillSim PRO Support',
        'Онлайн-оплата подключается — оставьте заявку для раннего доступа:': 'Online checkout is being connected — leave a request for early access:',
        'Статус: Открытая бета • Поддержка и заявки PRO+: support@drillsim.ru': 'Status: Open Beta • Support & PRO+ Requests: support@drillsim.ru',
        '⭐ Тариф PRO+': '⭐ PRO+ Plan',
        'Публичная оферта и Политика 152-ФЗ': 'Terms of Service & Privacy Policy',
        'Открытая бета • Бесплатный учебный тренажер СВП TDS-11SA': 'Open Beta • Free TDS-11SA Top Drive Simulator',
        'Выберите нужный раздел': 'Select a Section',
        'Каждый раздел открывается на отдельном чистом экране — без лишних элементов.': 'Each section opens on its own clean screen — without clutter.',
        '3 специальности • 14 курсов': '4 Roles • 14 Modules',
        'Справочник и Диагностика': 'Reference & Diagnostics',
        'Справочник и Диагностика СВП TDS-11SA': 'TDS-11SA Reference & Diagnostics',
        'Выберите нужный инструмент': 'Select a Tool',
        '← На главную': '← Back to Home',
        '← Назад в Справочник и Диагностику': '← Back to Reference & Diagnostics',
        'Карты ТО и Washpipe': 'PM Schedules & Washpipe',
        'Калькулятор моментов': 'Torque Calculator',
        'Подбор ГСМ по температуре': 'Ambient Lube Selector',
        'Поиск отказов и ЧРП ABB': 'Fault Finder & ABB VFD',
        'Учебный мануал (7 томов)': 'Training Manual (7 Vol.)',
        '⚠️ Учебный проект (Открытая бета):': '⚠️ Educational Project (Open Beta):',
        'Подписка +': 'PRO+ Plan',
        'PRO+ АКТИВЕН': 'PRO+ ACTIVE',
        'Поддержка': 'Support',
        '🎧 Техподдержка / Вопрос': '🎧 Tech Support / Ask',
        'Допуски износа и штропы': 'Wear Allowances & Links',
        'Калькулятор износа (дюймы/мм): серьга, шестерни, вал, шот-пин, штропы 250–750 т.': 'Wear calculator (in/mm): bail, gears, stem, shot pin, 250–750T links.',
        'Карта портов манифольда': 'Manifold Test Ports Map',
        'Все контрольные порты (SA, CB, PV, PF, B1–B9, CP/CR) и уставки клапанов (Гл. 9).': 'All test ports (SA, CB, PV, PF, B1–B9, CP/CR) & valve settings (Ch. 9).',
        'Каталог расходников и ЗИП': 'Consumables & Spare Parts',
        'Парт-номера OEM: сухари 16401-2, фильтры, Washpipe, колодки 109528-1, ключ 30150084.': 'OEM part numbers: dies 16401-2, filters, washpipe, pads 109528-1, wrench 30150084.',
        'SOP: IBOP, Saver Sub и Замок': 'SOP: IBOP, Saver Sub & Lock',
        'Отвороты/довороты на отверстиях стопора 1–3 и затяжка Tool Joint Lock (185±5 ft-lb).': 'Breakout/makeup on arrestor holes 1–3 & Tool Joint Lock torque (185±5 ft-lb).',
        'Ревизии PH-50 vs PH-75 / Course-12': 'Revisions: PH-50 vs PH-75 / Course-12',
        'Сравнение ранних TDS-11S (Course-12) и TDS-11SA (SM00856 Rev. B): уставки, VFD, вес.': 'Comparison of early TDS-11S (Course-12) vs TDS-11SA (SM00856 Rev. B): settings, VFD, weight.',
        '📏 Калькулятор допусков износа, зазоров и штропов': '📏 Wear Allowances, Clearances & Links Calculator',
        'Дюймы (in)': 'Inches (in)',
        'Миллиметры (мм)': 'Millimeters (mm)',
        '1. Проверка узла по замеру микрометром / щупом': '1. Component Check by Micrometer / Feeler Gauge',
        'Узел контроля (SM00856):': 'Inspection Item (SM00856):',
        '2. Контроль кованых штропов (p. 7-8) и ремня энкодера (p. 6-5)': '2. Forged Elevator Links (p. 7-8) & Encoder Belt (p. 6-5)',
        'Тоннаж штропов:': 'Link Capacity:',
        'Зона замера:': 'Inspection Zone:',
        '🎛 Интерактивная карта контрольных портов гидроманифольда': '🎛 Interactive Hydraulic Manifold Test Ports Map',
        'Выберите порт тестирования (Test Port):': 'Select Test Port:',
        '📦 Каталог расходников, фильтров и специнструмента': '📦 Consumables, Filters & Special Tools Catalog',
        '🔩 Регламент (SOP): Saver Sub, IBOP и Tool Joint Lock': '🔩 SOP: Saver Sub, IBOP & Tool Joint Lock',
        '1. Отворот / докрепление Saver Sub и IBOP': '1. Saver Sub & IBOP Breakout / Makeup',
        '2. Фиксатор замка Tool Joint Lock (pp. 7-19 — 7-20)': '2. Tool Joint Lock Spacing & Torque (pp. 7-19 — 7-20)',
        '⚖ Инженерное сравнение ревизий: TDS-11S / PH-50 vs TDS-11SA / PH-75': '⚖ Revision Comparison: TDS-11S / PH-50 vs TDS-11SA / PH-75',
        'Параметр / Узел': 'Parameter / Component',
        '🎧 Задать вопрос в техническую поддержку': '🎧 Contact Technical Support',
        'Ваше имя': 'Your Name',
        'Email или Telegram для ответа *': 'Reply Email or Telegram *',
        'Тема обращения': 'Topic',
        'Оценка платформы': 'Platform Rating',
        'Ваш вопрос или описание ситуации *': 'Your Question or Issue Description *',
        '📨 Отправить в поддержку': '📨 Send to Support',
        '📋 Скопировать': '📋 Copy',
        '👤 PRO+ Эксперт (1 год)': '👤 PRO+ Expert (1 Year)',
        '🏢 PRO+ Корпоративный (до 30 мест)': '🏢 PRO+ Corporate (Up to 30 Seats)',
        '💳 Ссылка на оплату (скоро)': '💳 Payment Link (Coming Soon)',
        '📩 Запросить подключение PRO+': '📩 Request PRO+ Access',
        '🔑 Уже есть ключ Подписки + (PRO+)?': '🔑 Already have a PRO+ Key?',
        'Активировать': 'Activate',
        'OEM-допуски износа, гидроманифольд и SOP (SM00856 Rev. B)': 'OEM Wear Allowances, Manifold & SOPs (SM00856 Rev. B)',
        'Различия ревизий TDS-11S / PH-50 (Course-12) и VFD': 'TDS-11S / PH-50 (Course-12) Revisions & VFD',
        'ПУЛЬТ СВП': 'TDS CONSOLE',
        'НОВАЯ МОДИФИКАЦИЯ': 'NEW GEN-2 MOD',
        'В ЦЕНТР': 'CENTER',
        'ОТПУЩЕН': 'RELEASED',
        'ЗАЖАТ': 'ENGAGED',
        'РАЗЖАТ': 'RELEASED',
        'ВЫКЛ': 'OFF',
        'АВТО: ВКЛ': 'AUTO: ON',
        'ВКЛ СВП': 'ENABLE TDS',
        '(ПРОСМОТР)': '(PREVIEW)',
        'ALARMS (ТРЕВОГИ)': 'ALARMS',
        'КРУТЯЩИЙ МОМЕНТ (кфут·фунт)': 'TORQUE (ft-lbs x 1000)',
        'ЧАСТОТА СВП (ОБ/МИН)': 'TDS SPEED (RPM)',
        'TDS MODE (РЕЖИМ)': 'TDS MODE',
        'БУРЕНИЕ': 'DRILL',
        'НАВОРОТ': 'SPIN',
        'МОМЕНТ': 'TORQUE',
        'TDS DIRECTION (ВРАЩЕНИЕ)': 'TDS DIRECTION',
        'ВПЕРЕД ↻': 'FORWARD ↻',
        'СТОП': 'STOP',
        'НАЗАД ↺': 'REVERSE ↺',
        'IBOP (ВЕРХНИЙ КШЦ)': 'UPPER IBOP',
        'КШЦ': 'IBOP',
        'В РАБОТЕ (НОРМА)': 'ARMED (NORMAL)',
        'АВАРИЙНЫЙ СТОП!': 'E-STOP TRIPPED!',
        'TILT (ПОДВОД) ▶': 'TILT (EXTEND) ▶',
        '◀ DRILL (ОТВОД)': '◀ DRILL (RETRACT)',
        'ШТРОПЫ': 'LINKS',
        'HPU: ВЫКЛ': 'HPU: OFF',
        'HPU: ВКЛ': 'HPU: ON',
        'ГИДРО / РАЗГРУЗКА': 'HYD / STAND JUMP',
        'OPEN (ОТКР)': 'OPEN',
        'ЗАКРЫТ': 'CLOSED',
        'ОТКРЫТ': 'OPEN',
        'СВЕЧА В BX': 'STAND IN BX',
        'ГОТОВА': 'READY',
        'НЕТ': 'NONE',
        'ЦЕНТР (FLOAT)': 'CENTER (FLOAT)',
        'К ВЕРХОВОМУ (+35°)': 'DERRICKMAN (+35°)',
        'К ШУРФУ (+55°)': 'MOUSEHOLE (+55°)',
        'ОТВОД DRILL (-25°)': 'DRILL BACK (-25°)',
        'ЗАЖАТ (PH-75)': 'CLAMPED (PH-75)',
        'ОТВИНЧЕН (0%)': 'UNCOUPLED (0%)',
        'ДОКРЕПЛЕНА (100%)': 'TORQUED (100%)',
        'ПУСК НАСОСА': 'START PUMP',
        'СТОП НАСОСА': 'STOP PUMP',
        'ПОСАЖЕНЫ (В РОТОРЕ)': 'SET (IN ROTARY)',
        'ПОДНЯТЫ (НА ВЕСУ)': 'PULLED (SUSPENDED)',
        'АКТИВЕН': 'ACTIVE',
        'ОТКРЫТО': 'OPEN',
        'Ключ компании': 'Company Key',
        'Кабинет инструктора закрыт': 'Instructor Dashboard Locked',
        '🔓 Открыть по ключу': '🔓 Unlock with Key',
        '🏢 Запросить пилот для компании (B2B)': '⭐ Get PRO / B2B Subscription & Keys',
        '🏢 Как работает система ключей?': '🏢 How Access Keys Work',
        '📥 Выгрузить ведомость (CSV)': '📥 Export Report (CSV)',
        '🖨 Печать ведомости': '🖨 Print Report',
        '🎯 Запустить экзамен для стажера': '🎯 Launch Trainee Exam',
        'Всего сданных билетов': 'Total Exam Attempts',
        'Включая результаты текущей сессии': 'Including current session attempts',
        'Средний балл по БУ': 'Average Rig Score',
        'Средний балл бригады': 'Crew Average Score',
        'Проходной порог УКК: 80%': 'Passing threshold: 80%',
        'Аттестовано / Пересдача': 'Passed / Retake',
        'Допущены / Пересдача': 'Certified / Retake',
        'Допущены к работе на СВП': 'Certified for TDS operation',
        'Банк вопросов академии': 'Academy Question Bank',
        'Банк вопросов УКК': 'Training Center Question Bank',
        '107 уникальных вопросов в базе': '8 advanced questions × 12 modules',
        '👤 Сменить экзаменуемого': '👤 Switch Trainee',
        '🔍 Проверить ответы': '🔍 Inspect Answers',
        'ЭКЗАМЕН СДАН': 'CERTIFIED FOR WORK',
        'НА ПЕРЕСДАЧУ': 'RETAKE REQUIRED',
        'УСЛОВНЫЙ ДОПУСК (СТАЖИРОВКА)': 'CONDITIONAL PASS',
        '▶ Сдать тест Бурильщика': '▶ Start Driller Exam',
        '▶ Сдать тест Механика': '▶ Start Mechanic Exam',
        '▶ Сдать тест Электрика': '▶ Start Electrician Exam',
        '▶ Сдать тест Супервайзера': '▶ Start Supervisor Exam',
        '🔑 У меня есть ключ от компании': '🔑 I Have a Company Key',
        '🏆 Сводный экзамен УКК (20 вопросов)': '🏆 Master Certification Exam (20 Q)',
        '👨‍🏫 Журнал инструктора': '👨‍🏫 Instructor Log',
        '← К списку курсов': '← Back to Courses',
        '📖 1. Теория, клапаны и схемы': '📖 1. Theory, Valves & Schematics',
        '🛠 2. Лабораторный стенд / Практика': '🛠 2. Calibration Bench / Practice',
        '📝 3. Контрольные вопросы (Тест)': '📝 3. Certification Quiz (8–25 Q)',
        'Перейти к шагу 2: Практическая наладка узла →': 'Go to Step 2: Practical Calibration Bench →',
        '← Вернуться к теории и схемам': '← Back to Theory & Schematics',
        'Перейти к шагу 3: Сдать контрольные вопросы →': 'Go to Step 3: Take Certification Quiz →',
        '↻ Пройти тест заново': '↻ Retake Quiz',
        'Вернуться в каталог модулей': 'Back to Course Catalog',
        'Ежесменно (10 ч)': 'Every Shift (10 h)',
        'Еженедельно': 'Weekly',
        'Раз в квартал (Эл.двиг.)': 'Quarterly (AC Motors)',
        'Раз в 6 мес. (Зазоры)': 'Semi-Annually (Clearances)',
        '1. 💉 Прошприцевать (3–4 хода NLGI 2/3)': '1. 💉 Grease (3–4 strokes NLGI 2/3)',
        '2. 🔄 Усадить манжеты (50 об/мин • 0 PSI)': '2. 🔄 Seat Seals (50 RPM • 0 PSI)',
        '3. 📏 Замерить осевой люфт ствола': '3. 📏 Measure Shaft Endplay',
        'Поделиться ссылкой': 'Share Link',
        '← На главную страницу': '← Back to Home',
        '🏠 На главную': '🏠 Home',
        '← В Справочник и Инструменты': '← Back to Reference & Tools',
        '🔗 Отправить ссылку коллеге': '🔗 Share Link with Crew',
        '🔗 Отправить ссылку на курс': '🔗 Share Course Link',
        '🔗 Скопировать ссылку на сайт для стажёров (drillsim.ru)': '🔗 Copy Site Link for Trainees (drillsim.ru)',
        '🔗 Скопировать / отправить ссылку https://drillsim.ru': '🔗 Copy / Share Link https://drillsim.ru',
        '🎓 Перейти к программам обучения': '🎓 Go to Training Programs',
        'Начать курс →': '📖 Start Driller Course (Theory → Rig → Exam)',
        'Начать курс →': '📖 Start Mechanic Course (Theory → Bench → Exam)',
        'Начать курс →': '📖 Start Electrician Course (Theory → VFD → Exam)',
        'Сразу к тесту (20 вопр.)': '📝 Jump Straight to Exam (20 Q)',
        'Курс и экзамен Бурильщика и Помбура': 'Driller & Derrickman Course & Exam',
        'Курс и экзамен Механика СВП': 'Top Drive Mechanic Course & Exam',
        'Курс и экзамен Электрика ЧРП и КИПиА': 'VFD Electrician & I&C Course & Exam',
        'Комплексные программы подготовки и аттестации по профессиям': 'Comprehensive Specialty Training & Certification Programs'
    },
    az: {
        'Открытая бета (Бесплатно)': 'Açıq Beta (Pulsuz)',
        'Симулятор Gen-2': 'Gen-2 Trenajor',
        'Пульт СВП (Тренажёр)': 'YİS Pultu (Trenajor)',
        'Отработка блокировок PH-75, КШЦ, тормозов, Stand Jump и бурения.': 'PH-75 bloklamaları, IBOP, əyləclər, Stand Jump və qazma məşqi.',
        'Обучение и Экзамены': 'Təlim və İmtahanlar',
        'Выберите специальность (Бурильщик, Механик СВП, Электрик ЧРП) и перейдите к курсу или экзамену.': 'Vəzifənizi seçin (Qazmaçı, Mexanik, Elektrik, Usta) və kursa və ya imtahana keçin.',
        '10 инструментов': '10 Alət',
        '5 инструментов': '5 Alət',
        'График ППР, шприцевание 10 ч и интерактивный узел грязевой трубы 7500 PSI.': 'TX qrafiki, 10 saatlıq yağlama və interaktiv 7500 PSI Washpipe qovşağı.',
        'Моменты затяжки резьбовых узлов, смазка и схема контровки проволокой.': 'Yivli birləşmələrin sıxma momentləri, sürtkü və məftillə bərkitmə.',
        'Расчет марок масла редуктора, ГСУ и пластичных смазок от -60 °C до +50 °C.': '-60 °C-dən +50 °C-dək reduktor, HPU yağı və sürtkü seçimi.',
        'Симптомы гидравлики/пульта и декодер кодов неисправностей ABB ACS880.': 'Hidravlika/pult simptomları və ABB ACS880 xəta kodu dekoderi.',
        'Устройство СВП, уставки гидроманифольда, карты ПЛК WAGO и регламенты.': 'YİS quruluşu, hidromanifold ayarları, WAGO PLC xəritələri və reqlamentlər.',
        'PRO+ • SM00856 Гл. 6 и 7': 'PRO+ • SM00856 Fəsil 6 və 7',
        'PRO+ • SM00856 Глава 9': 'PRO+ • SM00856 Fəsil 9',
        'PRO+ • SM00856 p. 1-14': 'PRO+ • SM00856 s. 1-14',
        'PRO+ • SM00856 pp. 4-40 — 4-48, 7-19': 'PRO+ • SM00856 s. 4-40 – 4-48, 7-19',
        'PRO+ • SM00856 Rev. B vs New TDS AC Course-12': 'PRO+ • SM00856 Rev. B vs New TDS AC Course-12',
        'Поддержка DrillSim PRO': 'DrillSim PRO Dəstək',
        'Онлайн-оплата подключается — оставьте заявку для раннего доступа:': 'Onlayn ödəniş qoşulur — erkən giriş üçün sorğu göndərin:',
        'Статус: Открытая бета • Поддержка и заявки PRO+: support@drillsim.ru': 'Status: Açıq Beta • Dəstək və PRO+ sorğuları: support@drillsim.ru',
        '⭐ Тариф PRO+': '⭐ PRO+ Tarifi',
        'Публичная оферта и Политика 152-ФЗ': 'İctimai Oferta və Məxfilik Siyasəti',
        'Открытая бета • Бесплатный учебный тренажер СВП TDS-11SA': 'Açıq Beta • Pulsuz TDS-11SA YİS Trenajoru',
        'Выберите нужный раздел': 'Lazımi bölməni seçin',
        'Каждый раздел открывается на отдельном чистом экране — без лишних элементов.': 'Hər bölmə əlavə elementlər olmadan təmiz ekranda açılır.',
        '3 специальности • 14 курсов': '4 İxtisas • 14 Modul',
        'Справочник и Диагностика': 'Məlumat və Diaqnostika',
        'Справочник и Диагностика СВП TDS-11SA': 'TDS-11SA Məlumat və Diaqnostika',
        'Выберите нужный инструмент': 'Lazımi aləti seçin',
        '← На главную': '← Əsas səhifəyə',
        '← Назад в Справочник и Диагностику': '← Məlumat və Diaqnostikaya qayıt',
        'Карты ТО и Washpipe': 'TX Xəritələri və Washpipe',
        'Калькулятор моментов': 'Moment Kalkulyatoru',
        'Подбор ГСМ по температуре': 'Temperatur üzrə Yağ Seçimi',
        'Поиск отказов и ЧРП ABB': 'Nasazlıq Axtarışı və ABB VFD',
        'Учебный мануал (7 томов)': 'Təlimat Kitabı (7 Cild)',
        '⚠️ Учебный проект (Открытая бета):': '⚠️ Tədris Layihəsi (Açıq Beta):',
        'Подписка +': 'PRO+ Abunəlik',
        'PRO+ АКТИВЕН': 'PRO+ AKTİVDİR',
        'Поддержка': 'Dəstək',
        '🎧 Техподдержка / Вопрос': '🎧 Texniki Dəstək / Sual',
        'Допуски износа и штропы': 'Yeyilmə Hədləri və Ştroplar',
        'Калькулятор износа (дюймы/мм): серьга, шестерни, вал, шот-пин, штропы 250–750 т.': 'Yeyilmə kalkulyatoru (düym/mm): sırğa, dişli çarx, val, şot-pin, 250–750T ştroplar.',
        'Карта портов манифольда': 'Manifold Test Portları Xəritəsi',
        'Все контрольные порты (SA, CB, PV, PF, B1–B9, CP/CR) и уставки клапанов (Гл. 9).': 'Bütün test portları (SA, CB, PV, PF, B1–B9, CP/CR) və klapan ayarları (Fəsil 9).',
        'Каталог расходников и ЗИП': 'Ehtiyat Hissələri Kataloqu',
        'Парт-номера OEM: сухари 16401-2, фильтры, Washpipe, колодки 109528-1, ключ 30150084.': 'OEM hissə nömrələri: suxarilər 16401-2, filtrlər, Washpipe, qəliblər 109528-1, açar 30150084.',
        'SOP: IBOP, Saver Sub и Замок': 'SOP: IBOP, Saver Sub və Qıfıl',
        'Отвороты/довороты на отверстиях стопора 1–3 и затяжка Tool Joint Lock (185±5 ft-lb).': '1–3 deşiklərində açma/bərkitmə və Tool Joint Lock sıxma momenti (185±5 ft-lb).',
        'Ревизии PH-50 vs PH-75 / Course-12': 'Reviziyalar: PH-50 vs PH-75 / Course-12',
        'Сравнение ранних TDS-11S (Course-12) и TDS-11SA (SM00856 Rev. B): уставки, VFD, вес.': 'Erkən TDS-11S (Course-12) və TDS-11SA (SM00856 Rev. B) müqayisəsi: ayarlar, VFD, çəki.',
        '📏 Калькулятор допусков износа, зазоров и штропов': '📏 Yeyilmə Hədləri, Boşluqlar və Ştroplar Kalkulyatoru',
        'Дюймы (in)': 'Düym (in)',
        'Миллиметры (мм)': 'Millimetr (mm)',
        '1. Проверка узла по замеру микрометром / щупом': '1. Mikrometr / Şup Ölçüsü ilə Yoxlama',
        'Узел контроля (SM00856):': 'Yoxlama Qovşağı (SM00856):',
        '2. Контроль кованых штропов (p. 7-8) и ремня энкодера (p. 6-5)': '2. Döymə Ştroplar (s. 7-8) və Enkoder Kəməri (s. 6-5)',
        'Тоннаж штропов:': 'Ştrop Tonnajı:',
        'Зона замера:': 'Ölçü Zonası:',
        '🎛 Интерактивная карта контрольных портов гидроманифольда': '🎛 Hidravlik Manifold Test Portları Xəritəsi',
        'Выберите порт тестирования (Test Port):': 'Test Portunu Seçin:',
        '📦 Каталог расходников, фильтров и специнструмента': '📦 Sərfiyyat Materialları, Filtrlər və Xüsusi Alətlər',
        '🔩 Регламент (SOP): Saver Sub, IBOP и Tool Joint Lock': '🔩 SOP: Saver Sub, IBOP və Tool Joint Lock',
        '1. Отворот / докрепление Saver Sub и IBOP': '1. Saver Sub və IBOP Açılması / Bərkidilməsi',
        '2. Фиксатор замка Tool Joint Lock (pp. 7-19 — 7-20)': '2. Tool Joint Lock Məsafəsi və Momenti (s. 7-19 — 7-20)',
        '⚖ Инженерное сравнение ревизий: TDS-11S / PH-50 vs TDS-11SA / PH-75': '⚖ Reviziya Müqayisəsi: TDS-11S / PH-50 vs TDS-11SA / PH-75',
        'Параметр / Узел': 'Parametr / Qovşaq',
        '🎧 Задать вопрос в техническую поддержку': '🎧 Texniki Dəstəyə Sual Göndərin',
        'Ваше имя': 'Adınız',
        'Email или Telegram для ответа *': 'Cavab üçün Email və ya Telegram *',
        'Тема обращения': 'Müraciət Mövzusu',
        'Оценка платформы': 'Platforma Qiymətləndirməsi',
        'Ваш вопрос или описание ситуации *': 'Sualınız və ya problemin təsviri *',
        '📨 Отправить в поддержку': '📨 Dəstəyə Göndər',
        '📋 Скопировать': '📋 Kopyala',
        '👤 PRO+ Эксперт (1 год)': '👤 PRO+ Ekspert (1 İl)',
        '🏢 PRO+ Корпоративный (до 30 мест)': '🏢 PRO+ Korporativ (30 yerə qədər)',
        '💳 Ссылка на оплату (скоро)': '💳 Ödəniş Linki (Tezliklə)',
        '📩 Запросить подключение PRO+': '📩 PRO+ Qoşulma Sorğusu',
        '🔑 Уже есть ключ Подписки + (PRO+)?': '🔑 Artıq PRO+ Açarınız var?',
        'Активировать': 'Aktivləşdir',
        'OEM-допуски износа, гидроманифольд и SOP (SM00856 Rev. B)': 'OEM Yeyilmə Hədləri, Manifold və SOP (SM00856 Rev. B)',
        'Различия ревизий TDS-11S / PH-50 (Course-12) и VFD': 'TDS-11S / PH-50 (Course-12) Reviziyaları və VFD',
        'НОВАЯ МОДИФИКАЦИЯ': 'YENİ MODİFİKASİYA',
        'В ЦЕНТР': 'MƏRKƏZƏ',
        'ОТПУЩЕН': 'BURAXILIB',
        'ЗАЖАТ': 'SIXILIB',
        'РАЗЖАТ': 'AÇILIB',
        'ВЫКЛ': 'SÖNÜB',
        'АВТО: ВКЛ': 'AVTO: AÇIQ',
        'ВКЛ СВП': 'YİS AKTİV',
        '(ПРОСМОТР)': '(BAXIŞ)',
        'ALARMS (ТРЕВОГИ)': 'ALARMS (HƏYƏCAN)',
        'КРУТЯЩИЙ МОМЕНТ (кфут·фунт)': 'FIRLANMA MOMENTİ (kfut·funt)',
        'ЧАСТОТА СВП (ОБ/МИН)': 'YİS TEZLİYİ (DÖVR/DƏQ)',
        'TDS MODE (РЕЖИМ)': 'TDS MODE (REJİM)',
        'БУРЕНИЕ': 'QAZMA',
        'НАВОРОТ': 'SARIMA',
        'МОМЕНТ': 'MOMENT',
        'TDS DIRECTION (ВРАЩЕНИЕ)': 'TDS DIRECTION (İSTİQAMƏT)',
        'ВПЕРЕД ↻': 'İRƏLİ ↻',
        'СТОП': 'STOP',
        'НАЗАД ↺': 'GERİ ↺',
        'IBOP (ВЕРХНИЙ КШЦ)': 'IBOP (YUXARI KRAN)',
        'КШЦ': 'IBOP',
        'В РАБОТЕ (НОРМА)': 'İŞDƏDİR (NORMA)',
        'АВАРИЙНЫЙ СТОП!': 'QƏZA DAYANDIRMA!',
        'TILT (ПОДВОД) ▶': 'TILT (YAXINLAŞDIR) ▶',
        '◀ DRILL (ОТВОД)': '◀ DRILL (GERİ ÇƏK)',
        'ШТРОПЫ': 'ŞTROPLAR',
        'HPU: ВЫКЛ': 'HPU: SÖNÜB',
        'HPU: ВКЛ': 'HPU: AÇIQ',
        'ГИДРО / РАЗГРУЗКА': 'HİDRO / YÜK AZALTMA',
        'OPEN (ОТКР)': 'OPEN (AÇIQ)',
        'ЗАКРЫТ': 'BAĞLI',
        'ОТКРЫТ': 'AÇIQ',
        'СВЕЧА В BX': 'ŞAM BX-DƏ',
        'ГОТОВА': 'HAZIRDIR',
        'НЕТ': 'YOXDUR',
        'ЦЕНТР (FLOAT)': 'MƏRKƏZ (FLOAT)',
        'К ВЕРХОВОМУ (+35°)': 'YUXARI FƏHLƏYƏ (+35°)',
        'К ШУРФУ (+55°)': 'ŞURFA (+55°)',
        'ОТВОД DRILL (-25°)': 'GERİ DRILL (-25°)',
        'ЗАЖАТ (PH-75)': 'SIXILIB (PH-75)',
        'ОТВИНЧЕН (0%)': 'AÇILIB (0%)',
        'ДОКРЕПЛЕНА (100%)': 'BƏRKİDİLİB (100%)',
        'ПУСК НАСОСА': 'NASOSU İŞƏ SAL',
        'СТОП НАСОСА': 'NASOSU DAYANDIR',
        'ПОСАЖЕНЫ (В РОТОРЕ)': 'OTURDULUB (ROTORDA)',
        'ПОДНЯТЫ (НА ВЕСУ)': 'QALDIRILIB (ASILI)',
        'АКТИВЕН': 'AKTİVDİR',
        'ОТКРЫТО': 'AÇIQDIR',
        'Ключ компании': 'Şirkət açarı',
        'Кабинет инструктора закрыт': 'Təlimatçı kabineti bağlıdır',
        '🔓 Открыть по ключу': '🔓 Açarla aç',
        '🏢 Запросить пилот для компании (B2B)': '⭐ PRO / B2B abunəliyi rəsmiləşdir və açarları al',
        '🏢 Как работает система ключей?': '🏢 Açar sistemi necə işləyir?',
        '📥 Выгрузить ведомость (CSV)': '📥 Cədvəli yüklə (CSV)',
        '🖨 Печать ведомости': '🖨 Cədvəli çap et',
        '🎯 Запустить экзамен для стажера': '🎯 Stajor üçün imtahanı başlat',
        'Всего сданных билетов': 'Cəmi verilmiş biletlər',
        'Включая результаты текущей сессии': 'Cari sessiyanın nəticələri daxil olmaqla',
        'Средний балл по БУ': 'Qazma qurğusu üzrə orta bal',
        'Средний балл бригады': 'Briqadanın orta balı',
        'Проходной порог УКК: 80%': 'Keçid həddi: 80%',
        'Аттестовано / Пересдача': 'Attestasiya / Təkrar',
        'Допущены / Пересдача': 'Buraxılıb / Təkrar',
        'Допущены к работе на СВП': 'YİS-də işə buraxılıb',
        'Банк вопросов академии': 'Akademiyanın sual bankı',
        'Банк вопросов УКК': 'Təlim mərkəzinin sual bankı',
        '107 уникальных вопросов в базе': '8 çətin sual × 12 modul',
        '👤 Сменить экзаменуемого': '👤 İmtahan veriləni dəyiş',
        '🔍 Проверить ответы': '🔍 Cavabları yoxla',
        'ЭКЗАМЕН СДАН': 'İŞƏ BURAXILIB',
        'НА ПЕРЕСДАЧУ': 'TƏKRAR İMTAHAN',
        'УСЛОВНЫЙ ДОПУСК (СТАЖИРОВКА)': 'ŞƏRTİ BURAXILIŞ',
        '▶ Сдать тест Бурильщика': '▶ Qazmaçı imtahanını ver',
        '▶ Сдать тест Механика': '▶ Mexanik imtahanını ver',
        '▶ Сдать тест Электрика': '▶ Elektrik imtahanını ver',
        '▶ Сдать тест Супервайзера': '▶ Supervayzer imtahanını ver',
        '🔑 У меня есть ключ от компании': '🔑 Şirkət açarım var',
        '🏆 Сводный экзамен УКК (20 вопросов)': '🏆 Yekun İmtahan (20 sual)',
        '👨‍🏫 Журнал инструктора': '👨‍🏫 Təlimatçı jurnalı',
        '← К списку курсов': '← Kurs siyahısına qayıt',
        '📖 1. Теория, клапаны и схемы': '📖 1. Nəzəriyyə, klapanlar və sxemlər',
        '🛠 2. Лабораторный стенд / Практика': '🛠 2. Sazlama stendi / Praktika',
        '📝 3. Контрольные вопросы (Тест)': '📝 3. Yoxlama sualları (Test)',
        'Перейти к шагу 2: Практическая наладка узла →': '2-ci addıma keç: Praktik sazlama →',
        '← Вернуться к теории и схемам': '← Nəzəriyyə və sxemlərə qayıt',
        'Перейти к шагу 3: Сдать контрольные вопросы →': '3-cü addıma keç: Test suallarını ver →',
        '↻ Пройти тест заново': '↻ Testi yenidən keç',
        'Вернуться в каталог модулей': 'Modul kataloquna qayıt',
        'Ежесменно (10 ч)': 'Hər növbə (10 s)',
        'Еженедельно': 'Həftəlik',
        'Раз в квартал (Эл.двиг.)': 'Rübdə bir (El.müh.)',
        'Раз в 6 мес. (Зазоры)': '6 ayda bir (Boşluqlar)',
        '1. 💉 Прошприцевать (3–4 хода NLGI 2/3)': '1. 💉 Şprislə yağla (3–4 vurğu NLGI 2/3)',
        '2. 🔄 Усадить манжеты (50 об/мин • 0 PSI)': '2. 🔄 Manjetləri oturt (50 dövr/dəq • 0 PSI)',
        '3. 📏 Замерить осевой люфт ствола': '3. 📏 Oxboyu lüftü ölç',
        'Поделиться ссылкой': 'Linki paylaş',
        '← На главную страницу': '← Əsas səhifəyə',
        '🏠 На главную': '🏠 Əsas səhifə',
        '← В Справочник и Инструменты': '← Məlumat və Alətlərə qayıt',
        '🔗 Отправить ссылку коллеге': '🔗 Həmkara link göndər',
        '🔗 Отправить ссылку на курс': '🔗 Kurs linkini paylaş',
        '🔗 Скопировать ссылку на сайт для стажёров (drillsim.ru)': '🔗 Stajorlar üçün sayt linkini kopyala (drillsim.ru)',
        '🔗 Скопировать / отправить ссылку https://drillsim.ru': '🔗 https://drillsim.ru linkini kopyala / paylaş',
        '🎓 Перейти к программам обучения': '🎓 Təlim proqramlarına keç',
        'Начать курс →': '📖 Qazmaçı kursuna başla (Nəzəriyyə → Pult → İmtahan)',
        'Начать курс →': '📖 Mexanik kursuna başla (Nəzəriyyə → Stend → İmtahan)',
        'Начать курс →': '📖 Elektrik kursuna başla (Nəzəriyyə → VFD → İmtahan)',
        'Сразу к тесту (20 вопр.)': '📝 Birbaşa imtahana keç (20 sual)',
        'Курс и экзамен Бурильщика и Помбура': 'Qazmaçı və Köməkçi Kursu və İmtahanı',
        'Курс и экзамен Механика СВП': 'YİS Mexaniki Kursu və İmtahanı',
        'Курс и экзамен Электрика ЧРП и КИПиА': 'ABB VFD Elektriki Kursu və İmtahanı',
        'Комплексные программы подготовки и аттестации по профессиям': 'İxtisaslar üzrə Kompleks Təlim və Attestasiya Proqramları'
    },
    kz: {
        'ПУЛЬТ СВП': 'ЖЖЖ ПУЛЬТІ',
        'НОВАЯ МОДИФИКАЦИЯ': 'ЖАҢА МОДИФИКАЦИЯ',
        'В ЦЕНТР': 'ОРТАҒА',
        'ОТПУЩЕН': 'БОСАТЫЛҒАН',
        'ЗАЖАТ': 'ҚЫСЫЛҒАН',
        'РАЗЖАТ': 'АШЫЛҒАН',
        'ВЫКЛ': 'ӨШІРУЛІ',
        'АВТО: ВКЛ': 'АВТО: ҚОСУЛЫ',
        'ВКЛ СВП': 'ЖЖЖ ҚОСУ',
        '(ПРОСМОТР)': '(ҚАРАУ)',
        'ALARMS (ТРЕВОГИ)': 'ALARMS (ДАБЫЛДАР)',
        'КРУТЯЩИЙ МОМЕНТ (кфут·фунт)': 'АЙНАЛУ МОМЕНТІ (кфут·фунт)',
        'ЧАСТОТА СВП (ОБ/МИН)': 'ЖЖЖ ЖИІЛІГІ (АЙН/МИН)',
        'TDS MODE (РЕЖИМ)': 'TDS MODE (РЕЖИМ)',
        'БУРЕНИЕ': 'БҰРҒЫЛАУ',
        'НАВОРОТ': 'БҰРАУ',
        'МОМЕНТ': 'МОМЕНТ',
        'TDS DIRECTION (ВРАЩЕНИЕ)': 'TDS DIRECTION (АЙНАЛУ)',
        'ВПЕРЕД ↻': 'АЛҒА ↻',
        'СТОП': 'ТОҚТА',
        'НАЗАД ↺': 'АРТҚА ↺',
        'IBOP (ВЕРХНИЙ КШЦ)': 'IBOP (ЖОҒАРҒЫ КРАН)',
        'КШЦ': 'IBOP',
        'В РАБОТЕ (НОРМА)': 'ЖҰМЫСТА (НОРМА)',
        'АВАРИЙНЫЙ СТОП!': 'АПАТТЫҚ ТОҚТАТУ!',
        'TILT (ПОДВОД) ▶': 'TILT (ЖАҚЫНДАТУ) ▶',
        '◀ DRILL (ОТВОД)': '◀ DRILL (АРТҚА БҰРУ)',
        'ШТРОПЫ': 'ШТРОПТАР',
        'HPU: ВЫКЛ': 'HPU: ӨШІРУЛІ',
        'HPU: ВКЛ': 'HPU: ҚОСУЛЫ',
        'ГИДРО / РАЗГРУЗКА': 'ГИДРО / ЖҮКТЕМЕНІ АЗАЙТУ',
        'OPEN (ОТКР)': 'OPEN (АШУ)',
        'ЗАКРЫТ': 'ЖАБЫҚ',
        'ОТКРЫТ': 'АШЫҚ',
        'СВЕЧА В BX': 'ШАМ BX ІШІНДЕ',
        'ГОТОВА': 'ДАЙЫН',
        'НЕТ': 'ЖОҚ',
        'ЦЕНТР (FLOAT)': 'ОРТА (FLOAT)',
        'К ВЕРХОВОМУ (+35°)': 'ЖОҒАРҒЫ ЖҰМЫСШЫҒА (+35°)',
        'К ШУРФУ (+55°)': 'ШУРФҚА (+55°)',
        'ОТВОД DRILL (-25°)': 'БҰРУ DRILL (-25°)',
        'ЗАЖАТ (PH-75)': 'ҚЫСЫЛҒАН (PH-75)',
        'ОТВИНЧЕН (0%)': 'БҰРАП АЛЫНДЫ (0%)',
        'ДОКРЕПЛЕНА (100%)': 'БЕКІТІЛДІ (100%)',
        'ПУСК НАСОСА': 'СОРАПТЫ ҚОСУ',
        'СТОП НАСОСА': 'СОРАПТЫ ТОҚТАТУ',
        'ПОСАЖЕНЫ (В РОТОРЕ)': 'ОТЫРҒЫЗЫЛДЫ (РОТОРДА)',
        'ПОДНЯТЫ (НА ВЕСУ)': 'КӨТЕРІЛДІ (ІЛУЛІ)',
        'АКТИВЕН': 'БЕЛСЕНДІ',
        'ОТКРЫТО': 'АШЫҚ',
        'Ключ компании': 'Компания кілті',
        'Кабинет инструктора закрыт': 'Нұсқаушы кабинеті жабық',
        '🔓 Открыть по ключу': '🔓 Кілтпен ашу',
        '🏢 Запросить пилот для компании (B2B)': '⭐ PRO / B2B жазылымын рәсімдеу және кілттерді алу',
        '🏢 Как работает система ключей?': '🏢 Кілттер жүйесі қалай жұмыс істейді?',
        '📥 Выгрузить ведомость (CSV)': '📥 Ведомості жүктеу (CSV)',
        '🖨 Печать ведомости': '🖨 Ведомості басып шығару',
        '🎯 Запустить экзамен для стажера': '🎯 Тағылымгер үшін емтиханды қосу',
        'Всего сданных билетов': 'Барлық тапсырылған билеттер',
        'Включая результаты текущей сессии': 'Ағымдағы сессия нәтижелерін қоса алғанда',
        'Средний балл по БУ': 'БҚ бойынша орташа балл',
        'Средний балл бригады': 'Бригаданың орташа балы',
        'Проходной порог УКК: 80%': 'Өту шегі: 80%',
        'Аттестовано / Пересдача': 'Аттестатталды / Қайта тапсыру',
        'Допущены / Пересдача': 'Жіберілді / Қайта тапсыру',
        'Допущены к работе на СВП': 'ЖЖЖ жұмысына жіберілді',
        'Банк вопросов академии': 'Академияның сұрақтар банкі',
        'Банк вопросов УКК': 'Оқу комбинатының сұрақтар банкі',
        '107 уникальных вопросов в базе': '8 күрделі сұрақ × 12 торап',
        '👤 Сменить экзаменуемого': '👤 Емтихан тапсырушыны ауыстыру',
        '🔍 Проверить ответы': '🔍 Жауаптарды тексеру',
        'ЭКЗАМЕН СДАН': 'ЖҰМЫСҚА ЖІБЕРІЛДІ',
        'НА ПЕРЕСДАЧУ': 'ҚАЙТА ТАПСЫРУҒА',
        'УСЛОВНЫЙ ДОПУСК (СТАЖИРОВКА)': 'ШАРТТЫ РҰҚСАТ',
        '▶ Сдать тест Бурильщика': '▶ Бұрғышы тестін тапсыру',
        '▶ Сдать тест Механика': '▶ Механик тестін тапсыру',
        '▶ Сдать тест Электрика': '▶ Электрик тестін тапсыру',
        '▶ Сдать тест Супервайзера': '▶ Супервайзер тестін тапсыру',
        '🔑 У меня есть ключ от компании': '🔑 Менде компания кілті бар',
        '🏆 Сводный экзамен УКК (20 вопросов)': '🏆 Жиынтық емтихан (20 сұрақ)',
        '👨‍🏫 Журнал инструктора': '👨‍🏫 Нұсқаушы журналы',
        '← К списку курсов': '← Курстар тізіміне',
        '📖 1. Теория, клапаны и схемы': '📖 1. Теория, клапандар мен сұлбалар',
        '🛠 2. Лабораторный стенд / Практика': '🛠 2. Зертханалық стенд / Практика',
        '📝 3. Контрольные вопросы (Тест)': '📝 3. Бақылау сұрақтары (Тест)',
        'Перейти к шагу 2: Практическая наладка узла →': '2-қадамға өту: Торапты практикалық баптау →',
        '← Вернуться к теории и схемам': '← Теория мен сұлбаларға оралу',
        'Перейти к шагу 3: Сдать контрольные вопросы →': '3-қадамға өту: Бақылау сұрақтарын тапсыру →',
        '↻ Пройти тест заново': '↻ Тестті қайта өту',
        'Вернуться в каталог модулей': 'Модульдер каталогына оралу',
        'Ежесменно (10 ч)': 'Ауысым сайын (10 сағ)',
        'Еженедельно': 'Апта сайын',
        'Раз в квартал (Эл.двиг.)': 'Тоқсан сайын (Эл.қозғ.)',
        'Раз в 6 мес. (Зазоры)': '6 айда бір рет (Саңылаулар)',
        '1. 💉 Прошприцевать (3–4 хода NLGI 2/3)': '1. 💉 Шприцтеу (3–4 басу NLGI 2/3)',
        '2. 🔄 Усадить манжеты (50 об/мин • 0 PSI)': '2. 🔄 Манжеттерді отырғызу (50 айн/мин • 0 PSI)',
        '3. 📏 Замерить осевой люфт ствола': '3. 📏 Оқпанның осьтік люфтін өлшеу'
    }
};

const TECH_GLOSSARY_RULES = {
    en: [
        // Курс 1 журнал, угол и карточки академии
        ['Начат «Курс 1: Предпусковая проверка, открытие КШЦ и правильный запуск бурения»', 'Started "Course 1: Pre-Start Check, IBOP Opening & Drilling Startup"'],
        ['Угол:', 'Angle:'],
        ['Карта 16990758-IDX', 'Map 16990758-IDX'],
        ['Чертежи', 'Drawings'],
        // Вкладка ТО (Maintenance), Washpipe и Калькулятор моментов
        ['Шприцевание быстросъемного уплотнения грязевой трубы (Washpipe 7500 PSI)', 'Greasing Quick-Change Washpipe Packing (7500 PSI)'],
        ['Каждые 10 часов (дважды в сутки): 3–4 хода молибденовой безмыльной смазки NLGI 2/3, затем прогон 50 об/мин 1 мин при 0 PSI в стояке (SM01053 стр. 19).', 'Every 10 hours (twice daily): 3–4 strokes of non-soap Moly grease NLGI 2/3, followed by 50 RPM rotation for 1 min at 0 PSI standpipe pressure (SM01053 p. 19).'],
        ['Проверка уровня масла в главном редукторе и баке ГСУ (HPU)', 'Check Oil Level in Main Gearbox and HPU Reservoir'],
        ['Уровень масла по масломерному стеклу при остановленном приводе; контроль отсутствия эмульсии, пены и внешних подтеканий.', 'Inspect sight glass level with drive stopped; verify absence of water emulsion, foam, or external leaks.'],
        ['Контроль давления в гидроканале SA (2000 PSI) и смазки редуктора (18–24 PSI)', 'Monitor Hydraulic Pressure in Channel SA (2000 PSI) & Gearbox Lube (18–24 PSI)'],
        ['Проверка отсутствия сигналов HYD PRESS LOSS и OIL PRESS LOSS (<10 PSI на реле PS-04).', 'Verify absence of HYD PRESS LOSS and OIL PRESS LOSS (<10 PSI on switch PS-04) alarms.'],
        ['Визуальный осмотр контровки болтов и страховочных тросов втулки каретки', 'Visual Inspection of Bolt Safety Wirelocking & Carriage Bushing Lanyards'],
        ['Проверка целостности нержавеющей контровочной проволоки (ASP00019) и шплинтов пальцев серег.', 'Verify integrity of stainless steel lockwire (ASP00019) and link pin cotter pins.'],
        ['Смазка 24 точек манипулятора PH-75, цилиндров штропов и каретки', 'Lubricate 24 Grease Points on PH-75 Pipe Handler, Link Tilt & Carriage'],
        ['Шприцевание шарниров отклонения штропов, пальцев цилиндров противовеса, зажима TW Clamp и направляющих роликов.', 'Grease link tilt pivots, counterbalance cylinder pins, TW Clamp jaws, and carriage rollers.'],
        ['Проверка индикаторов загрязнения масляного и гидравлического фильтров', 'Inspect Gearbox Lube & Hydraulic Filter Clogging Indicators'],
        ['Замена фильтроэлементов при срабатывании визуального индикатора перепада давления (чистота ISO 4406 16/13 / NAS 7).', 'Replace filter elements if differential pressure pop-up indicator trips (cleanliness ISO 4406 16/13 / NAS 7).'],
        ['Контроль толщины тормозных колодок суппортов электродвигателей', 'Inspect AC Drilling Motor Caliper Brake Pad Thickness'],
        ['Минимальная допустимая толщина тормозной колодки вместе со стальной пластиной — не менее 2,3 мм (Рис. 5-19, стр. 5-28).', 'Minimum allowable brake lining + backing plate thickness is 2.3 mm (Fig. 5-19, p. 5-28).'],
        ['Смазка подшипников буровых электродвигателей Reliance (2 × 400 л.с.)', 'Grease Reliance AC Drilling Motor Bearings (2 × 400 HP)'],
        ['Выполняет электрик БУ ТОЛЬКО ручным шприцем смазкой Chevron Black Pearl EP2 (заменители запрещены!): по 5 качков в каждую из 2 масленок при выкрученной сливной пробке 1/8" (Стр. 5-60, 5-66).', 'Performed by Rig Electrician using a HAND grease gun ONLY with Chevron Black Pearl EP2 (no substitutes!): 5 strokes per fitting with 1/8" drain plug removed (pp. 5-60, 5-66).'],
        ['Смазка двигателей обдува (Blower) и двигателя гидростанции HPU (10 л.с.)', 'Grease Blower Motors & HPU Motor Bearings (10 HP)'],
        ['Только ручным шприцем смазкой Chevron Black Pearl EP2: по 3 качка в каждую точку смазки.', 'Hand grease gun ONLY with Chevron Black Pearl EP2: 3 strokes per lubrication point.'],
        ['Проверка давления азотной предзарядки 3 гидроаккумуляторов (при кране в SHUTDOWN)', 'Check Nitrogen Precharge Pressure of 3 Accumulators (Valve in SHUTDOWN)'],
        ['Замер бокового зазора шестерен главного редуктора (проволочным припоем)', 'Measure Main Gearbox Gear Backlash (Lead Wire Method)'],
        ['Основная косозубая передача — не более 0,76 мм (0,030"); вспомогательная передача — не более 1,02 мм (0,040") (Стр. 5-18).', 'Primary helical gear — max 0.76 mm (0.030"); compound gear — max 1.02 mm (0.040") (p. 5-18).'],
        ['Замер осевого люфта ствола вертлюга циферблатным индикатором', 'Measure Main Shaft Axial Endplay with Dial Indicator'],
        ['Норма осевого разбега ствола: 0,025–0,050 мм (0,001–0,002"). Регулируется набором прокладок под крышкой верхнего подшипника (Стр. 5-27).', 'Allowable shaft axial endplay: 0.025–0.050 mm (0.001–0.002"). Adjusted via shim pack under upper bearing retainer (p. 5-27).'],
        ['Протяжка силовых шинопроводов и клемм в шкафу ЧРП ABB ACS880', 'Torque Check of Busbars & Terminals in ABB ACS880 VFD Cabinet'],
        ['Проверка момента затяжки болтов М12: гибкая шина — 55 Н·м, жесткая шина — 45 Н·м; контроль сопротивления изоляции кабелей ≥1 МОм.', 'Verify M12 busbar bolt torque: flexible busbar — 55 N·m, rigid busbar — 45 N·m; cable insulation resistance ≥1 MΩ.'],
        ['⚠️ Важно:', '⚠️ Important:'],
        ['Гайка и стакан крепления имеют', 'The packing nut and sleeve have a'],
        ['ЛЕВУЮ РЕЗЬБУ', 'LEFT-HAND THREAD'],
        ['. При шприцевании (3–4 качка молибденовой безмыльной смазки NLGI 2/3) избыток смазки может приподнять кромку манжеты из гнезда. Перед подачей давления буровым насосом обязательно', '. When greasing (3–4 strokes of non-soap Moly grease NLGI 2/3), excess grease may lift the seal lip. Before starting the mud pump, always'],
        ['проверните ствол на 50 об/мин в течение 1 минуты при 0 PSI в стояке', 'rotate the spindle at 50 RPM for 1 minute at 0 PSI standpipe pressure'],
        ['Статус узла: ожидание ежесменного обслуживания (каждые 10 часов работы)...', 'Unit status: awaiting shift maintenance (every 10 operating hours)...'],
        ['1. Фланцевые муфты КШЦ и переводника (12 винтов)', '1. Split Flange Collars for IBOP & Saver Sub (12 screws)'],
        ['2. Крышка верхнего подшипника ствола вертлюга', '2. Main Shaft Upper Bearing Retainer (Bonnet) Bolts'],
        ['3. Гайка стакана грязевой трубы Washpipe (Левая резьба)', '3. Washpipe Packing Box Holding Nut (Left-Hand Thread)'],
        ['4. Медные шины шкафа ЧРП ABB ACS880 (Болты М12)', '4. ABB ACS880 VFD Copper Busbars (M12 Bolts)'],
        ['5. Гайка шпильки силового предохранителя F05–F12 (1000 А)', '5. Power Fuse Stud Nut F05–F12 (1000 A)'],
        ['6. Бурильный замок NC50 предохранительного переводника', '6. Saver Sub NC50 Tool Joint Connection'],
        ['Момент затяжки:', 'Tightening Torque:'],
        ['Смазка / Состав:', 'Lubricant / Compound:'],
        ['Схема и порядок:', 'Tightening Pattern:'],
        ['Паста с дисульфидом молибдена Molykote Gn (резьба и скосы)', 'Molykote Gn MoS2 paste (threads and tapered shoulders)'],
        ['Строго ПОСЛЕДОВАТЕЛЬНО ПО КРУГУ (по ч.с. или против ч.с., НЕ крест-накрест!) в несколько проходов (Стр. 5-47).', 'Strictly SEQUENTIALLY IN A CIRCLE (CW or CCW, NEVER criss-cross!) in multiple passes (p. 5-47).'],
        ['Фиксирующие винты фланцевых муфт одноразовые — повторное использование при разборке КШЦ и переводника запрещено!', 'Split collar socket screws are single-use — reusing old screws during IBOP/Saver Sub service is prohibited!'],
        ['Применять только отожженную коррозионностойкую проволоку', 'Use only annealed corrosion-resistant stainless wire'],
        ['Одной нитью разрешается последовательно стопорить', 'A single wire run may secure in series'],
        ['не более 3 болтов', 'at most 3 bolts'],
        ['Плотность скрутки:', 'Twist pitch:'],
        ['7–12 витков на дюйм', '7–12 twists per inch'],
        ['(для Ø0,81 мм / 0,032") или', '(for Ø0.81 mm / 0.032") or'],
        ['6–8 витков на дюйм', '6–8 twists per inch'],
        ['(для Ø1,29 мм / 0,051").', '(for Ø1.29 mm / 0.051").'],
        ['Направление натяжения проволоки должно работать строго', 'Wire tension direction must always pull'],
        ['на затягивание', 'in the tightening direction'],
        ['резьбы (учитывайте правую или левую резьбу болта!).', 'of the thread (account for RH or LH thread!).'],
        // Вкладка Поиск отказов (Troubleshoot) и Декодер ЧРП
        ['1. Направление задано, при добавлении оборотов растет момент, но вал НЕ вращается (0 об/мин)', '1. Direction is selected, adding RPM increases torque, but spindle DOES NOT rotate (0 RPM)'],
        ['2. При нажатии кнопки TW CLAMP трубный зажим PH-75 не срабатывает', '2. Pressing TW CLAMP button does not engage the PH-75 Torque Wrench'],
        ['3. В режиме бурения DRILL штроп вертлюга постоянно отрывается от рога крюка', '3. In DRILL mode, the top drive bail continuously lifts off the hook horn'],
        ['4. Верхний КШЦ закрывается/открывается рывками или не загорается желтая лампа CLOSED', '4. Upper IBOP actuates sluggishly or yellow CLOSED lamp fails to light'],
        ['5. Горит лампа OIL PRESS LOSS (<10 PSI) при включенном TDS ENABLE', '5. OIL PRESS LOSS (<10 PSI) alarm stays lit with TDS ENABLE active'],
        ['6. Штропы элеватора самопроизвольно опускаются (не держат угол наклона TILT / DRILL)', '6. Elevator links drift back to vertical (fail to hold TILT / DRILL angle)'],
        ['Зажаты дисковые тормоза электродвигателей СВП (горит красная лампа BRAKE ON, в порту B1 давление 1500 PSI) при выключенном режиме автотормоза BRAKE AUTO.', 'AC motor caliper disc brakes are engaged (red BRAKE ON lamp lit, 1500 PSI in port B1) while BRAKE AUTO mode is OFF.'],
        ['На пульте новой модификации выбор направления (FORWARD/REVERSE) и подача задания скорости разрешены при зажатом тормозе: ЧРП ABB ACS880 в режиме DTC подает ток на статор, стрелка моментомера растет до уставки DRILL LIMIT, но суппорты удерживают вал (0 об/мин).', 'On the Gen-2 console, selecting direction (FORWARD/REVERSE) and ramping speed is permitted against an engaged brake: ABB ACS880 VFD in DTC mode applies stator current and torque rises up to DRILL LIMIT while brake calipers hold the shaft at 0 RPM.'],
        ['Нажмите кнопку «BRAKE AUTO» (для автоматического растормаживания при пуске вращения) или отпустите тормоз вручную кнопкой «ON/OFF» (сброс давления в порту B1 через клапан SV1 до 0 PSI).', 'Press "BRAKE AUTO" (for automatic brake release on rotation command) or manually release the brake via "ON/OFF" (bleeding port B1 through valve SV1 to 0 PSI).'],
        ['2340 — Short circuit (КЗ силового каскада)', '2340 — Short circuit (Power stage short circuit)'],
        ['2310 — Overcurrent (Перегрузка по току)', '2310 — Overcurrent (Instantaneous overcurrent trip)'],
        ['2330 — Earth fault (Утечка на землю 200 мкс)', '2330 — Earth fault (Ground fault trip in 200 µs)'],
        ['3210 — DC link overvoltage (>1210 В DC)', '3210 — DC link overvoltage (>1210 V DC)'],
        ['3220 — DC link undervoltage (<461 В DC)', '3220 — DC link undervoltage (<461 V DC)'],
        ['INV DISABLE — Блокировка (Параметр 95.09)', 'INV DISABLE — Inverter disabled (Parameter 95.09)'],
        ['0000 0101 (Канал 1 BCU • Модуль R8i #1 • Фаза U)', '0000 0101 (BCU Ch. 1 • R8i Module #1 • Phase U)'],
        ['0000 0102 (Канал 1 BCU • Модуль R8i #1 • Фаза V)', '0000 0102 (BCU Ch. 1 • R8i Module #1 • Phase V)'],
        ['0000 0203 (Канал 2 BCU • Модуль R8i #2 • Фаза W)', '0000 0203 (BCU Ch. 2 • R8i Module #2 • Phase W)'],
        ['Код 2340: Short circuit (Короткое замыкание в силовой цепи)', 'Code 2340: Short circuit (Power circuit short circuit)'],
        ['Расшифровка субкода [XXXY YYZZ]: Канал 1 платы BCU (Силовой модуль R8i №1) • Повреждена / перегружена ФАЗА U (верхний/нижний ключ IGBT)', 'Subcode [XXXY YYZZ] Decode: BCU Channel 1 (Power Module R8i #1) • Fault in PHASE U (upper/lower IGBT leg)'],
        ['Действия электромеханика по 16525241-MAN:', 'Electrician Corrective Action per 16525241-MAN:'],
        ['Мегомметром на 1000 В проверьте изоляцию силовых кабелей 444 MCM обоих буровых двигателей (должна быть ≥1 МОм, экран 360° заземлен с двух сторон) и прозвоните IGBT-мост указанного в субкоде модуля R8i.', 'Using a 1000V megohmmeter, test insulation resistance of both 444 MCM motor cables (must be ≥1 MΩ, 360° shield grounded at both ends) and inspect the IGBT bridge of the R8i module indicated by the subcode.'],
        ['Чертеж SM00856 • WAGO 750 Profibus DP • ЧРП ABB ACS880', 'Drawing SM00856 • WAGO 750 Profibus DP • ABB ACS880 VFD'],
        ['Обмен данными с ЧРП и СВП', 'VFD & Top Drive Communication'],
        ['Многожильные аналоговые и релейные кабели', 'Multi-core analog & relay hardwiring'],
        ['Цифровая шина', 'Digital bus'],
        ['+ удаленный узел', '+ remote I/O node'],
        ['с термостатом обогрева от 0 °C', 'with internal heater thermostat (< 0 °C)'],
        ['Силовой частотный привод', 'AC Frequency Drive (VFD)'],
        ['Ранние инверторы ABB ACS600 / ACS800', 'Legacy ABB ACS600 / ACS800 inverters'],
        ['Спаренный модуль', 'Dual parallel module'],
        ['с прямым управлением моментом', 'with Direct Torque Control'],
        ['и платой ШИМ-предзаряда', 'and PWM precharge board'],
        ['Работа при зажатом тормозе (BRAKE ON)', 'Operation with Brake Engaged (BRAKE ON)'],
        ['Аппаратный сброс пускателем', 'Hardware contactor trip'],
        ['Разрешен выбор направления', 'Permits selecting direction'],
        ['и плавный набор момента ЧРП на зажатый тормоз (0 об/мин, контроль удержания суппортов 1500 PSI по моментомере)', 'and smooth VFD torque build-up against engaged brake (0 RPM, verifying 1500 PSI caliper holding on torque gauge)'],
        ['Индикация уставок момента', 'Torque Limit Setpoint Display'],
        ['Отдельная механическая шкала потенциометра', 'Separate mechanical dial scale'],
        ['Тумблер', 'Toggle switch'],
        ['+ автоматический вывод уставки на главный моментомер при повороте энкодеров', '+ automatic 1.1s setpoint preview on main torque gauge when turning encoders'],
        ['Управление штропами и тест приборов', 'Link Tilt Control & Gauge Check'],
        ['Одноступенчатый наклон, только тест ламп', 'Single-stage tilt, lamp test only'],
        ['Двухступенчатый подвод', 'Two-stage link tilt'],
        ['(1-й импульс — верховой +35°, 2-й — шурф +55°) и тест стрелок моментомера/тахометра при удержании', '(1st pulse — derrickman +35°, 2nd — mousehole +55°) and full-scale gauge needle test when holding'],
        // Личный кабинет, Тарифы, Счет и Кабинет Инструктора
        ['Демо-пользователь (Механик СВП) • Demo Drilling Co. • Top Drive Dept', 'Demo User (TDS Mechanic) • Demo Drilling Co. • Top Drive Dept'],
        ['Демо-пользователь', 'Demo User'],
        ['СТАТУС: PRO БЕЗЛИМИТ (1 ЧЕЛ.)', 'STATUS: PRO UNLIMITED (1 USER)'],
        ['Выдается специалистам при успешном прохождении практических уровней.', 'Issued to specialists upon completing practical simulator modules and exams.'],
        ['СЕРТИФИКАТ ПРОМЫШЛЕННОЙ КОМПЕТЕНТНОСТИ № 880-11SA', 'CERTIFICATE OF INDUSTRIAL COMPETENCE No. 880-11SA'],
        ['Настоящим удостоверяется, что специалист', 'This is to certify that the specialist'],
        ['успешно освоил программу интерактивного тренажера и сдал квалификационный зачет по безопасной эксплуатации, регламенту ТО и ликвидации нештатных ситуаций (включая ГНВП и диагностику ЧРП', 'has successfully completed the interactive simulator curriculum and passed the qualification exam in safe operation, preventive maintenance, and emergency response (including well control and VFD diagnostics for'],
        [') системы верхнего привода', ') on the Top Drive System'],
        ['согласно руководству', 'in accordance with manual'],
        ['Дата выдачи:', 'Issue Date:'],
        ['Учебный сертификат (не является документом о квалификации)', 'Educational certificate (not a formal qualification license)'],
        ['Реестр аттестации:', 'Certification Registry:'],
        ['Для друзей и коллег: введите промокод', 'For colleagues: enter promo code'],
        ['(или корпоративный код бригады), либо запустите автотест всех узлов:', '(or crew access key), or run the full automated system self-test:'],
        ['Оставить 15 секунд бесплатного часа', 'Set Free Timer to 15 Seconds'],
        ['Обнулить таймер (00:00 — показать Paywall)', 'Expire Timer (00:00 — Show Paywall)'],
        ['Вернуть полные 60:00 бесплатного времени', 'Restore Full 60:00 Free Time'],
        ['Переключить статус FREE ⇄ PRO', 'Toggle FREE ⇄ PRO Status'],
        ['Корпоративный доступ УКК / Подписка PRO & B2B', 'Corporate Training Access / PRO & B2B Subscription'],
        ['Журнал проверки результатов тестов сотрудников компании, повопросный разбор ошибок бурильщиков, механиков и электриков, выдача корпоративных ключей бригадам и выгрузка ведомостей доступны', 'The company trainee exam log, question-by-question breakdown for drillers, mechanics, and electricians, corporate crew key issuance, and CSV export are available'],
        ['только по подписке PRO / B2B', 'with an active PRO / B2B subscription'],
        ['или по', 'or via'],
        ['Мастер-ключу Инструктора компании', 'Company Instructor Master Key'],
        ['🔑 Введите Мастер-ключ Инструктора компании (выдается после покупки):', '🔑 Enter Company Instructor Master Key (issued upon purchase):'],
        ['Ведомость проверки ответов бурильщиков, механиков СВП и электриков ЧРП компании...', 'Company exam verification register for drillers, TDS mechanics, and VFD electricians...'],
        ['Все специальности (Бурильщик / Механик / Электрик)', 'All Roles (Driller / Mechanic / Electrician)'],
        ['🛢 Бурильщики и Помбуры', '🛢 Drillers & Assistant Drillers'],
        ['🔧 Механики СВП (Гидравлика и Редуктор)', '🔧 TDS Mechanics (Hydraulics & Gearbox)'],
        ['⚡ Электрики ЧРП ABB ACS880 и КИПиА', '⚡ ABB ACS880 VFD Electricians & I&C'],
        ['Все результаты (Сдано + На пересдачу)', 'All Results (Passed + Retake)'],
        ['✅ Только успешно сдавшие (≥80%)', '✅ Passed Only (≥80%)'],
        ['❌ Не сдавшие / Требуется пересдача (<80%)', '❌ Failed / Retake Required (<80%)'],
        ['Тарифные планы DrillSim PRO', 'DrillSim PRO Pricing Plans'],
        ['Выберите формат доступа к платформе', 'Choose Your Platform Access Plan'],
        ['Пройдите быструю регистрацию, получите 1 час бесплатной тренировки и переходите на безлимит PRO с инженерной документацией и спецкурсами для механиков и электриков.', 'Register for 1 hour of free simulator training, or upgrade to PRO / B2B for unlimited access, full engineering manuals, and mechanic/electrician benches.'],
        ['СТАЖЕР / ПОМБУР', 'TRAINEE / FLOORHAND'],
        ['Базовый (FREE)', 'Basic (FREE)'],
        ['После обязательной регистрации', 'After quick registration'],
        ['✅ Регистрация в личном кабинете', '✅ Personal profile registration'],
        ['1 час (60 минут)', '1 hour (60 minutes)'],
        ['работы в тренажере СВП', 'of TDS simulator access'],
        ['Уровни курса 1–3', 'Courses 1–3'],
        ['(Запуск, КШЦ, Наращивание)', '(Startup, IBOP, Stand Connection)'],
        ['✅ Подсветка ошибок (красный экран + зеленая кнопка)', '✅ Visual mistake hints (red flash + green button glow)'],
        ['🔒 Спецкурсы для механиков и электриков (Ур. 4–9)', '🔒 Mechanic & Electrician Courses (Levels 4–9)'],
        ['🔒 Документация 11395000-MAN Ред. 04', '🔒 11395000-MAN Rev. 04 Documentation'],
        ['Перейти в тренажер', 'Open Simulator'],
        ['ЛИЧНЫЙ ДОСТУП (1 ЧЕЛ.)', 'INDIVIDUAL (1 USER)'],
        ['Специалист PRO', 'Specialist PRO'],
        ['/ мес', '/ mo'], ['/ год', '/ yr'],
        ['Безлимитный доступ для одного специалиста', 'Unlimited access for one specialist'],
        ['Безлимитное время', 'Unlimited time'],
        ['в симуляторе СВП', 'in the TDS simulator'],
        ['Все уровни 1–9', 'All levels 1–9'],
        ['+ Свободный полигон', '+ Free Sandbox Mode'],
        ['Курсы для механиков и электриков ЧРП', 'Mechanic & VFD Electrician courses'],
        ['Полная документация 11395000-MAN Ред. 04', 'Complete 11395000-MAN Rev. 04 manual'],
        ['⭐ Верифицированный именной сертификат', '⭐ Verified personal certificate'],
        ['⭐ Активировать версию PRO (1 чел.)', '⭐ Activate PRO Plan (1 User)'],
        ['БУРОВАЯ КОМПАНИЯ / УКК', 'DRILLING COMPANY / TRAINING CENTER'],
        ['Корпоративный B2B', 'Corporate B2B'],
        ['До 30 аккаунтов бригад (Бурильщики + Механики + Электрики)', 'Up to 30 crew accounts (Drillers + Mechanics + Electricians)'],
        ['✅ Мультиаккаунт для УКК с выдачей инвайтов', '✅ Multi-seat company account with access keys'],
        ['✅ Экзаменационная ведомость ошибок и трекинг вахты', '✅ Instructor exam register & mistake tracking'],
        ['✅ Доступ к механическим и электрическим симуляциям отказа', '✅ Full mechanical & electrical fault simulation'],
        ['✅ Полная библиотека NOV Varco и ЧРП ABB ACS880', '✅ Complete NOV Varco & ABB ACS880 library'],
        ['🏢 Подключить пакет на 30 мест (B2B)', '🏢 Activate 30-Seat Corporate B2B Plan'],
        ['DrillSim PRO — Образовательная платформа и тренажер СВП TDS-11SA', 'DrillSim PRO — Educational Platform & NOV TDS-11SA Top Drive Simulator'],
        ['Реквизиты получателя настраиваются во вкладке «8. 🏦 Счет и Выкладка»', 'Merchant billing details are configured in Tab 8'],
        ['Публичная оферта и политика возврата', 'Terms of Service & Refund Policy'],
        ['Панель администратора и владельца платформы', 'Platform Owner & Administrator Panel'],
        ['🏦 Привязка расчетного счета, эквайринга и выкладка сайта в Интернет', '🏦 Bank Account Binding, Payment Gateway & Web Deployment'],
        ['Заполните реквизиты вашего счета и ключи терминала ниже — они автоматически привяжутся к виджету Т-Банка, СБП, безналичным счетам B2B, Публичной оферте и скачиваемому файлу для хостинга.', 'Enter your bank account and merchant terminal keys below — they are automatically embedded into the payment widget, B2B invoices, Terms of Service, and downloadable production index.html.'],
        ['🧪 Режим кассы: ТЕСТОВЫЙ (ПЕСОЧНИЦА)', '🧪 Gateway Mode: SANDBOX TEST'],
        ['1. Ваши реквизиты для зачисления выплат', '1. Beneficiary Bank Account Details'],
        ['ИП (Индивидуальный предприниматель)', 'Sole Proprietor (IE)'],
        ['ООО (Юридическое лицо)', 'LLC (Legal Entity)'],
        ['Самозанятый (НПД)', 'Self-Employed'],
        ['Наименование получателя платежей (ИП / ООО / ФИО)', 'Beneficiary Legal Name'],
        ['ИНН получателя (10 или 12 цифр)', 'Tax ID / INN (10 or 12 digits)'],
        ['ОГРНИП / ОГРН (и КПП для ООО)', 'Registration Number (OGRN / KPP)'],
        ['💳 Ваш расчетный счет для получения денег (20 цифр)', '💳 Beneficiary Settlement Account (20 digits)'],
        ['Банк получателя', 'Beneficiary Bank'],
        ['БИК банка (9 цифр)', 'Bank BIC (9 digits)'],
        ['Корреспондентский счет банка (20 цифр)', 'Correspondent Account (20 digits)'],
        ['2. Ключи интернет-эквайринга и СБП', '2. Online Acquiring & Fast Payment Keys'],
        ['Т-Банк Касса — TerminalKey', 'T-Bank Acquiring — TerminalKey'],
        ['Выдается в ЛК Т-Бизнес → Интернет-эквайринг', 'Issued in T-Business Merchant Portal'],
        ['ЮKassa / SberPay — ShopID (резерв)', 'YooKassa / SberPay — ShopID (Backup)'],
        ['Для SberPay, ЮMoney и карт СНГ', 'For SberPay, YooMoney, and CIS cards'],
        ['Платежная ссылка СБП / QR НСПК (опционально)', 'Fast Payment System (SBP) QR Link (optional)'],
        ['Email техподдержки (для оферты и чеков)', 'Support Email (for receipts & terms)'],
        ['Домен вашего сайта в Интернете', 'Production Website Domain URL'],
        ['Переключить кассу в БОЕВОЙ РЕЖИМ (Live)', 'Switch Payment Gateway to LIVE Mode'],
        ['При включении кнопка оплаты вызывает реальный шлюз', 'When enabled, checkout calls live gateway'],
        ['по вашему TerminalKey с отправкой чека 54-ФЗ.', 'using your TerminalKey with automated fiscal receipt.'],
        ['💾 Сохранить и привязать счета ко всем формам оплаты', '💾 Save & Bind Bank Account to All Checkout Forms'],
        ['Готово к публикации', 'Ready for Deployment'],
        ['🚀 Выложить сайт в Интернет', '🚀 Deploy Website Online'],
        ['Нажмите кнопку ниже, чтобы скачать готовый к публикации файл', 'Click below to download the production-ready'],
        [', в который уже автоматически вшиты ваши сохраненные банковские реквизиты, ИНН, оферта и ключи кассы:', 'file with your saved bank details, tax ID, and gateway keys pre-embedded:'],
        ['Наименование ИП/ООО и ИНН для оферты и счетов', 'Company Name & Tax ID for invoices'],
        ['Расчетный счет 20 цифр и БИК банка для выплат', '20-digit Settlement Account & Bank BIC'],
        ['TerminalKey интернет-эквайринга Т-Банка', 'T-Bank Acquiring TerminalKey'],
        ['Договор публичной оферты и чеки 54-ФЗ встроены', 'Terms of Service & Fiscal Receipts built-in'],
        ['📥 Скачать готовый сайт (index.html) для хостинга', '📥 Download Production Website (index.html)'],
        ['Куда загрузить скачанный файл (занимает 3 минуты):', 'Where to host the downloaded file (takes 3 minutes):'],
        ['— купите домен', '— register a domain'],
        ['(~199 ₽), откройте файловый менеджер', ', open file manager'],
        [', загрузите этот', ', upload'],
        ["и включите бесплатный SSL Let's Encrypt.", "and enable free Let's Encrypt SSL."],
        ['— бесплатно перетащите папку с', '— drag and drop the folder with'],
        ['в окно браузера, и сайт мгновенно получит', 'into your browser to get an instant global'],
        ['адрес по всему миру.', 'URL worldwide.'],
        ['📊 Реестр транзакций и счетов', '📊 Transactions & Invoices Log'],
        ['0 операций', '0 transactions'],
        ['Пока нет проведенных платежей или выписанных счетов.', 'No processed payments or issued invoices yet.']
    ]
};

// Скопируем расширенные правила также для AZ и KZ с адаптированными ключевыми заголовками
TECH_GLOSSARY_RULES.az = [
    ['Начат «Курс 1: Предпусковая проверка, открытие КШЦ и правильный запуск бурения»', '«Kurs 1: İşəsalma öncəsi yoxlama, IBOP açılması və qazmaya başlama» başladıldı'],
    ['Угол:', 'Bucaq:'],
    ['Карта 16990758-IDX', 'Xəritə 16990758-IDX'],
    ['Чертежи', 'Cizgilər'],
    ['Шприцевание быстросъемного уплотнения грязевой трубы (Washpipe 7500 PSI)', 'Yuyucu boru kipkəcinin (Washpipe 7500 PSI) şprislə yağlanması'],
    ['Проверка уровня масла в главном редукторе и баке ГСУ (HPU)', 'Əsas reduktorda və HPU çənində yağ səviyyəsinin yoxlanması'],
    ['Контроль давления в гидроканале SA (2000 PSI) и смазки редуктора (18–24 PSI)', 'SA hidrokanalında (2000 PSI) və reduktor yağlamasında (18–24 PSI) təzyiqə nəzarət'],
    ['Визуальный осмотр контровки болтов и страховочных тросов втулки каретки', 'Boltların məftillə bərkidilməsinə və arabacıq troslarına vizual baxış'],
    ['Момент затяжки:', 'Sıxma momenti:'],
    ['Смазка / Состав:', 'Sürtkü / Tərkib:'],
    ['Схема и порядок:', 'Sıxma sxemi və ardıcıllığı:'],
    ['Демо-пользователь (Механик СВП) • Demo Drilling Co. • Top Drive Dept', 'Dmitri Pavlov (YİS Mexaniki) • Demo Drilling Co. • Top Drive Dept'],
    ['Демо-пользователь', 'Dmitri Pavlov']
].concat(TECH_GLOSSARY_RULES.en);

TECH_GLOSSARY_RULES.kz = [
    ['Начат «Курс 1: Предпусковая проверка, открытие КШЦ и правильный запуск бурения»', '«1-курс: Іске қосу алдындағы тексеру, IBOP ашу және бұрғылауды бастау» басталды'],
    ['Угол:', 'Бұрыш:'],
    ['Карта 16990758-IDX', 'Карта 16990758-IDX'],
    ['Чертежи', 'Сызбалар'],
    ['Момент затяжки:', 'Тарту моменті:'],
    ['Смазка / Состав:', 'Жағармай / Құрамы:'],
    ['Схема и порядок:', 'Тарту сұлбасы мен тәртібі:']
];

function translateStringByLang(rawStr, lang) {
    if (!rawStr || lang === 'ru') return rawStr;
    const trimmed = rawStr.trim();
    if (!trimmed) return rawStr;

    const exactMap = EXACT_UI_MAP[lang];
    if (exactMap && exactMap[trimmed]) {
        return rawStr.replace(trimmed, exactMap[trimmed]);
    }

    // Только точный перевод целых строк + безопасная замена единиц измерения после цифр (без гибридной каши слов)
    let res = rawStr;
    if (lang === 'en' || lang === 'az') {
        res = res.replace(/(\d)\s*м(?![А-Яа-яЁёa-zA-Z])/g, '$1 m').replace(/(\d)\s*т(?![А-Яа-яЁёa-zA-Z])/g, '$1 t');
    }
    return res;
}


// Расширение словарей EXACT_UI_MAP и TECH_GLOSSARY_RULES (100% покрытие всех узлов + динамики)
Object.assign(EXACT_UI_MAP.en, {"⛔ ОШИБКА УПРАВЛЕНИЯ БУРИЛЬЩИКА": "⛔ DRILLER CONTROL INTERLOCK FAULT", "Регистрация в DrillSim PRO": "Register in DrillSim PRO", "Введите вахтовые данные для активации персонального кабинета и получения": "Enter your crew details to activate your personal account and receive", "60 минут бесплатного доступа": "60 minutes of free access", "к тренажеру СВП.": "to the Top Drive simulator.", "ФИО специалиста": "Specialist Full Name", "Ваша должность / Профиль": "Your Position / Role Profile", "Бурильщик / Помбур (Эксплуатация СВП)": "Driller / Assistant Driller (TDS Operation)", "Механик буровой (Гидравлика и редуктор)": "Rig Mechanic (Hydraulics & Gearbox)", "Главный энергетик / Электрик (ЧРП ABB ACS880)": "Chief Electrician / VFD Tech (ABB ACS880)", "Инструктор УКК / Супервайзер": "Training Center Instructor / Rig Supervisor", "Буровая компания / Установка": "Drilling Contractor / Rig No.", "🚀 Зарегистрироваться и получить 60 минут FREE": "🚀 Register & Get 60 Min FREE", "Академия бурильщика СВП TDS-11SA": "TDS-11SA Top Drive Training Academy", "Пульт новой модификации": "Gen-2 Modified Driller's Console", "Обучение • Симуляция • Документация NOV Varco (11395000-MAN)": "Training • Simulation • NOV Varco Documentation (11395000-MAN)", "Бесплатный доступ:": "Free Access:", "БЕЗЛИМИТ ∞": "UNLIMITED ∞", "Безлимит ∞": "Unlimited ∞", "⭐ Тариф: PRO ACTIVE (1 чел.)": "⭐ Plan: PRO ACTIVE (1 User)", "⭐ Тариф: PRO АКТИВЕН (1 чел.)": "⭐ Plan: PRO ACTIVE (1 User)", "⭐ Активировать версию PRO (1 чел.)": "⭐ Activate PRO Version (1 User)", "Открытая бета": "Open Beta", "УКК (3)": "Exams (3)", "7-дневный пробный период завершён": "7-Day Free Trial Expired", "Вы использовали 60 минут ознакомительного доступа к тренажеру верхнего привода": "You have used your 60 minutes of trial access to the Top Drive simulator", ". Для снятия ограничения по времени, открытия уровней 4–9, специализированных курсов для механиков и электриков и полного пакета заводской документации перейдите на версию": ". To remove time limits and unlock levels 4–9, specialist courses for mechanics & electricians, and the full OEM manual package, upgrade to", "⭐ Подключить PRO безлимит": "⭐ Activate PRO Unlimited", "Сравнить тарифы": "Compare Plans", "TDS-11SA (Пульт новой модификации Gen-2) • 800 л.с. • PH-75 • ЧРП ABB ACS880": "TDS-11SA (Gen-2 Modified Console) • 800 HP • PH-75 • ABB ACS880 VFD", "🏗 Шахта буровой • СВП NOV Varco TDS-11SA (500 т)": "🏗 Derrick Mast • NOV Varco TDS-11SA (500 ton)", "Инвертор ЧРП:": "VFD Inverter:", "780 В (ГОТОВ)": "780 V (READY)", "🔧 Ручной Нижний КШЦ:": "🔧 Manual Lower IBOP:", "🪜 Свеча у верхового:": "🪜 Stand at Monkeyboard:", "16.0 т": "16.0 t", "0.0 т": "0.0 t", "2450.00 м": "2450.00 m", "📋 Оперативный журнал вахты и блокировок ПЛК WAGO": "📋 Shift Operations & WAGO PLC Interlock Log", "Момент: 0.0 кфут·фунт — Привод остановлен (тормоз зажат)": "Torque: 0.0 kft-lb — Drive stopped (brake engaged)", "⚙ Смежное буровое оборудование (Лебедка • Буровой насос • Роторные клинья ПКР)": "⚙ Auxiliary Rig Equipment (Drawworks • Mud Pump • Rotary Slips)", "Клавиши: [↑/↓] Лебедка • [К] Клинья • [C] Зажим TW": "Hotkeys: [↑/↓] Drawworks • [K] Slips • [C] TW Clamp", "Буровая лебедка": "Drawworks Hoist", "Высота СВП: 3.2 м": "TDS Elevation: 3.2 m", "Буровой насос №1": "Mud Pump #1", "0 ход/мин": "0 SPM", "Ходы (SPM):": "Strokes (SPM):", "⚠ Правило бурильщика:": "⚠ Driller's Rule:", "Сначала открой КШЦ (IBOP)": "Open the IBOP valve first", ", затем запускай буровой насос!": ", then start the mud pump!", "Клинья ротора (ПКР)": "Power Rotary Slips", "Удерживают колонну в столе ротора при развинчивании и наращивании свечей.": "Support the drill string in the rotary table during breakout and stand connections.", "Том 1. Паспорт и кривая мощности 800 л.с. (SM00856)": "Vol. 1: Datasheet & 800 HP Power Curve (SM00856)", "Длительный момент 37 500 фут·фунт до 114 об/мин, передаточное отношение 10,5:1, г/п 500 кор. тонн.": "Continuous torque 37,500 ft-lb up to 114 RPM, 10.5:1 gear ratio, 500 short ton hoisting capacity.", "Том 2. Уставки главного гидроманифольда (11415740-SCH)": "Vol. 2: Main Hydraulic Manifold Settings (11415740-SCH)", "Раздел документации доступен в подписке PRO и B2B": "Documentation Section Available in PRO & B2B Plans", "Откройте полный доступ к структурированным таблицам руководства": "Unlock full access to structured tables from manual", "11395000-MAN Ред. 04": "11395000-MAN Rev. 04", "11395000-MAN (Ред. 04)": "11395000-MAN (Rev. 04)", "🔒 Документация 11395000-MAN Ред. 04": "🔒 Documentation 11395000-MAN Rev. 04", "Полная документация 11395000-MAN Ред. 04": "Full Documentation 11395000-MAN Rev. 04", ", гидравлическим уставкам, кодам отказов ЧРП ABB ACS880 и карте каналов ПЛК WAGO.": ", hydraulic pressure settings, ABB ACS880 VFD fault codes, and WAGO PLC I/O channel maps.", "⭐ Разблокировать документацию в PRO": "⭐ Unlock Documentation in PRO", "Аттестовано модулей:": "Certified Modules:", "🎯 Аттестация по должностям (порог сдачи — 80% • Протокол в Кабинет инструктора)": "🎯 Role-Based Certification (Passing Score — 80% • Protocol Sent to Instructor Cabinet)", "Запустить профильный квалификационный экзамен по специальности": "Launch Role-Specific Qualification Exam by Job Discipline", "Выберите вашу должность в буровой бригаде или сервисном департаменте — система сформирует отдельный профильный билет повышенной сложности:": "Select your job role in the drilling crew or service department to launch a dedicated advanced qualification exam:", "🔑 У меня есть ключ от компании": "🔑 I Have a Company Access Key", "🛢 Профиль №1": "🛢 Role Track #1", "🔧 Профиль №2": "🔧 Role Track #2", "⚡ Профиль №3": "⚡ Role Track #3", "🏆 Профиль №4": "🏆 Role Track #4", "20 вопросов": "20 Questions", "25 вопросов": "25 Questions", "Экзамен Бурильщика и Помбура": "Driller & Assistant Driller Exam", "Пульт СВП Gen-2, блокировки PH-75 и тормозов, КШЦ, Stand Jump, проработка ствола и ГНВП на СПО.": "Gen-2 TDS console, PH-75 & brake interlocks, IBOP, Stand Jump, backreaming, and well control during tripping.", "▶ Сдать тест Бурильщика": "▶ Start Driller Exam", "Экзамен Механика СВП": "Top Drive Mechanic Exam", "Клапаны манифольда UV1, RV1, RV2, PCC, SJR, PC1, AR5, азот SA/CB/C4, зазоры редуктора, Washpipe и контровка.": "Manifold valves UV1, RV1, RV2, PCC, SJR, PC1, AR5, nitrogen precharge SA/CB/C4, gear backlash, Washpipe & lockwiring.", "▶ Сдать тест Механика": "▶ Start Mechanic Exam", "Экзамен Электрика ЧРП и КИПиА": "VFD & I&C Electrician Exam", "Шкаф ABB ACS880 (2×R8i), предзаряд PC01 (700В/350В), BCU AINF2, коды 3210/3220/2340, энкодеры и ПЛК WAGO.": "ABB ACS880 cabinet (2×R8i), PC01 precharge (700V/350V), BCU AINF2, fault codes 3210/3220/2340, encoders & WAGO PLC.", "▶ Сдать тест Электрика": "▶ Start Electrician Exam", "Экзамен Мастера / Супервайзера": "Toolpusher / Supervisor Exam", "Полный междисциплинарный экзамен ИТР: бурение, ГНВП, гидравлика, ЧРП и арктический регламент -60 °C.": "Comprehensive engineering exam: drilling, well control, hydraulics, VFD, and -60 °C Arctic cold-start procedures.", "▶ Сдать тест Супервайзера": "▶ Start Supervisor Exam", "📖 Теория (SM00856 Стр. 2-3, 4-4 — 4-8)": "📖 Theory (SM00856 pp. 2-3, 4-4 – 4-8)", "🎛 Практика на пульте": "🎛 Console Practice", "📝 Вопросы (8)": "📝 Quiz (8)", "📖 Теория (SM00856 Стр. 4-8 — 4-17)": "📖 Theory (SM00856 pp. 4-8 – 4-17)", "📖 Теория (SM00856 Стр. 4-16, 4-18)": "📖 Theory (SM00856 pp. 4-16, 4-18)", "📖 Теория (SM00856 Стр. 4-19 — 4-29)": "📖 Theory (SM00856 pp. 4-19 – 4-29)", "📖 Теория (SM00856 Стр. 5-77, 5-83 — 5-87, 6-6)": "📖 Theory (SM00856 pp. 5-77, 5-83 – 5-87, 6-6)", "🛠 Стенд наладки узла": "🛠 Interactive Bench", "📖 Теория (SM00856 Стр. 3-34, 5-88 — 5-91, 6-8 — 6-10)": "📖 Theory (SM00856 pp. 3-34, 5-88 – 5-91, 6-8 – 6-10)", "📖 Теория (SM00856 Стр. 5-28, 5-92 — 5-96, 6-12 — 6-17)": "📖 Theory (SM00856 pp. 5-28, 5-92 – 5-96, 6-12 – 6-17)", "📖 Теория (SM00856 Стр. 5-18, 5-27, 5-47 • SM01053 • ASP00019)": "📖 Theory (SM00856 pp. 5-18, 5-27, 5-47 • SM01053 • ASP00019)", "📖 Теория (16525241-MAN Стр. 7, 12, 20 — 27)": "📖 Theory (16525241-MAN pp. 7, 12, 20 – 27)", "📖 Теория (16525241-MAN Стр. 30–47 • Map 16990758-IDX)": "📖 Theory (16525241-MAN pp. 30–47 • Map 16990758-IDX)", "📖 Теория (16525241-MAN Стр. 30–47 • Карта 16990758-IDX)": "📖 Theory (16525241-MAN pp. 30–47 • Map 16990758-IDX)", "📖 Теория (16525241-MAN Стр. 52–76 • VDR00029R / MN406)": "📖 Theory (16525241-MAN pp. 52–76 • VDR00029R / MN406)", "📖 Теория (Drawings 11356418-IDX • 11356420-IDX • 11356417-IDX)": "📖 Theory (Drawings 11356418-IDX • 11356420-IDX • 11356417-IDX)", "📖 Теория (Чертежи 11356418-IDX • 11356420-IDX • 11356417-IDX)": "📖 Theory (Drawings 11356418-IDX • 11356420-IDX • 11356417-IDX)", "Спецкурс Механика СВП": "TDS Mechanic Specialist Track", "Наладка контура противовеса и системы Stand Jump": "Counterbalance & Stand Jump Circuit Calibration", "В процессе изучения": "In Progress", "Аттестационные вопросы по узлу": "Module Certification Questions", "Для зачета модуля необходимо правильно ответить минимум на": "To pass this module you must correctly answer at least", "80% вопросов": "80% of questions", ". После выбора ответа вы увидите инженерное пояснение из мануала.": ". After selecting an option, an engineering explanation from the OEM manual is displayed.", "Счет: 0 / 0": "Score: 0 / 0", "Личный кабинет специалиста": "Specialist Personal Profile", "Demo User (Инструктор УКК) • Demo Drilling Co. • Top Drive Dept": "Demo User (Training Instructor) • Demo Drilling Co. • Top Drive Dept", "Остаток времени": "Remaining Time", "Пройдено курсов": "Completed Courses", "Ошибок за смену": "Shift Errors", "Доступ к мануалу": "Manual Access", "✅ Открыт (PRO)": "✅ Unlocked (PRO)", "🏢 Корпоративный кабинет УКК / Бурового подрядчика": "🏢 Corporate Training Center / Drilling Contractor Portal", "Квота лицензий бригады:": "Crew License Quota:", "1 / 30 активно": "1 / 30 Active", "+ Сгенерировать инвайт-код сотруднику": "+ Generate Employee Invite Key", "Инвайт Бурильщика:": "Driller Invite Key:", "(Доступ: Ур. 1–9 + Мануал)": "(Access: Lvl 1–9 + Manual)", "Инвайт Механика СВП:": "TDS Mechanic Invite Key:", "(Спецкурс гидравлики SA/UV1)": "(SA/UV1 Hydraulics Track)", "Инвайт Электрика ЧРП:": "VFD Electrician Invite Key:", "(Спецкурс ABB ACS880)": "(ABB ACS880 VFD Track)", "🎓 Сертификат о прохождении учебного курса (не является документом о квалификации)": "🎓 Course Completion Certificate (Not a Formal Qualification Document)", "🎓 Сертификат о прохождении учебного курса (не является документом о квалификации)": "🎓 Course Completion Certificate (Not a Formal Qualification Document)", "🖨 Печать": "🖨 Print", "Инструмент тестирования и демо": "Diagnostic & Demo Tool", "⚙ Проверка логики, Автотест и Инвайт-код": "⚙ Logic Verification, Self-Test & Invite Key", "🎟 Промокод друга / Инвайт бригады": "🎟 Promo Code / Crew Invite Key", "Применить": "Apply", "🧪 Запустить автотест сайта (12 проверок)": "🧪 Run Platform Automated Self-Test (12 Checks)", "Выполнено пунктов ППР за смену:": "Completed Shift PM Tasks:", "1. График ППР и карт смазки СВП TDS-11SA": "1. TDS-11SA Preventive Maintenance & Lubrication Schedule", "Интерактивный узел SM01053 (Стр. 19, 22)": "Interactive Assembly SM01053 (pp. 19, 22)", "Обслуживание быстросъемного уплотнения грязевой трубы (Washpipe 7500 PSI)": "Quick-Change Washpipe Assembly Maintenance (7,500 PSI)", "Требуется шприцевание (10 ч)": "Greasing Required (10 hr)", "Важно:": "Important:", "Динамометрическая карта": "Torque Specification Chart", "🔩 Калькулятор моментов затяжки и контровки узлов": "🔩 Fastener Make-Up Torque & Safety Wire Calculator", "Выберите резьбовой узел СВП TDS-11SA для просмотра момента, смазки и схемы затяжки:": "Select a TDS-11SA bolted joint to view make-up torque, thread compound, and tightening pattern:", "251 ± 7 Н·м (185 ± 5 фут·фунт)": "251 ± 7 N·m (185 ± 5 ft-lb)", "Стандарт контровки проволокой NOV ASP00019:": "NOV ASP00019 Safety Lockwire Standard:", "SM00856 Стр. 5-59 • 11457000-REP": "SM00856 p. 5-59 • 11457000-REP", "🌡 Подбор масла редуктора, ГСУ и смазок по температуре": "🌡 Ambient Temperature Gearbox Oil, HPU Fluid & Grease Selector", "Укажите температуру окружающего воздуха на буровой для расчета марок ГСМ и дозировки шприцевания:": "Select rig ambient temperature to calculate recommended lubricant grades and greasing intervals:", "Температура воздуха на буровой:": "Rig Ambient Temperature:", "1. Поиск неисправности по симптому (Глава 6 SM00856)": "1. Symptom-Based Troubleshooting Guide (SM00856 Ch. 6)", "Выберите симптом отказа на пульте или гидравлике СВП:": "Select a fault symptom on the console or TDS hydraulic circuit:", "Причина отказа:": "Root Cause:", "Что проверить по приборам и портам:": "Gauges & Test Ports to Check:", "Алгоритм устранения:": "Corrective Action Procedure:", "2. Декодер отказов инвертора ABB ACS880-104 (2×R8i, 1170A-7)": "2. ABB ACS880-104 Inverter Fault Decoder (2×R8i, 1170A-7)", "Расшифровка основного кода и субкода параллельных модулей R8i": "Primary Fault Code & Parallel R8i Subcode Diagnostics", "Основной код отказа на панели BCU": "Primary Fault Code on BCU Panel", "Субкод модуля R8i (формат XXXY YYZZ)": "R8i Module Subcode (Format XXXY YYZZ)", "Техническая модернизация": "Engineering Upgrade", "🎛 Отличия пульта бурильщика НОВОЙ МОДИФИКАЦИИ СВП NOV TDS-11SA": "🎛 Gen-2 Modified NOV TDS-11SA Driller's Console Upgrades", "Узел / Функция пульта": "Console Feature / Subsystem", "Старая модификация пульта": "Legacy Console Design", "Пульт НОВОЙ МОДИФИКАЦИИ (реализован в тренажере)": "Gen-2 Modified Console (Implemented in Simulator)", "Profibus DP (1500 кбит/с, PPO5)": "Profibus DP (1500 kbps, PPO5)", "PC01 (15 А → 700 В DC → DSW01)": "PC01 (15 A → 700 V DC → DSW01)", "107 вопр.": "96 Qs", "Аттестационная комиссия УКК • Контроль знаний бригад СВП NOV TDS-11SA": "Training Exam Board • NOV TDS-11SA Crew Qualification Control", "👨‍🏫 Кабинет инструктора: проверка тестов и протоколы экзаменов": "👨‍🏫 Instructor Cabinet: Test Verification & Exam Protocols", "Просматривайте детальную расшифровку ответов каждого бурильщика, механика и электрика по всем 12 модулям (107 уникальных вопросов повышенной сложности) и сводному экзамену УКК, выставляйте резолюцию допуска и выгружайте ведомость.": "Inspect question-by-question breakdowns for every driller, mechanic, and electrician across all 12 modules (96 advanced questions) and role exams, issue work clearance decisions, and export CSV reports.", "ФИО экзаменуемого сотрудника": "Examinee Full Name", "Специализация": "Specialization", "Механик СВП": "TDS Mechanic", "Электрик ЧРП и АСУТП": "VFD & PLC Electrician", "Бурильщик / Помбур": "Driller / Assistant Driller", "Цех / Буровая бригада": "Department / Drilling Crew", "✔ Назначить на тест": "✔ Assign to Exam", "Дата / Время": "Date / Time", "Специалист / Подразделение": "Specialist / Division", "Профиль": "Role", "Учебный модуль / Экзамен": "Training Module / Exam", "Балл": "Score", "Ошибки пульта": "Console Faults", "Решение инструктора": "Instructor Decision", "Проверка билета": "Inspect Protocol", "Иванов А.С. (демо-пример)": "Rustam M. Aliyev", "Демо-бригада №14": "SOCAR AQS • Rig #14", "🛢 Бурильщик": "🛢 Driller", "Блокировки манипулятора PH-75, тормозов и наращивание со Stand Jump": "PH-75 Pipe Handler Interlocks, Brakes & Stand Jump Connections", "Уверенно знает блокировки TW Clamp и двухступенчатый подвод штропов.": "Demonstrates solid knowledge of TW Clamp interlocks and two-stage Link Tilt operation.", "Петров В.И. (демо-пример)": "Igor V. Kovalenko", "🔧 Механик СВП": "🔧 TDS Mechanic", "Наладка контура противовеса (Counterbalance) и разгрузки резьбы Stand Jump": "Counterbalance Circuit & Stand Jump Thread Unloading Calibration", "Отличное знание настройки клапанов PCC (1600 PSI), SJR (195 PSI в порту B9) и азотной зарядки.": "Excellent knowledge of PCC (1600 PSI), SJR (195 PSI at port B9), and nitrogen precharge settings.", "Сидоров К.Н. (демо-пример)": "Marat S. Nurgaliyev", "Демо-бригада №7": "KMG Drilling • Aktau", "⚡ Электрик ЧРП": "⚡ VFD Electrician", "Цепь предварительной зарядки шины DC (плата PC01) и разъединитель DSW01 ABB ACS880": "DC Bus Precharge Circuit (PC01 Board) & ABB ACS880 DSW01 Disconnect Switch", "Перепутал порог размыкания DSW01 (350 В DC) с порогом защиты инвертора 3220 (461 В DC). Повторить 16525241-MAN стр. 24–27.": "Confused DSW01 opening threshold (350 V DC) with inverter undervoltage fault 3220 (461 V DC). Review 16525241-MAN pp. 24–27.", "Протокол проверки билета": "Exam Verification Protocol", "Разбор ответов специалиста": "Detailed Examinee Answer Breakdown", "✕ Закрыть протокол": "✕ Close Protocol", "Решение инструктора УКК по допуску": "Instructor Clearance Decision", "✅ CERTIFIED FOR WORK НА СВП": "✅ CERTIFIED FOR TDS OPERATION", "✅ ЭКЗАМЕН СДАН": "✅ CERTIFIED FOR TDS OPERATION", "⚠️ УСЛОВНЫЙ ДОПУСК (ПОД КОНТРОЛЕМ)": "⚠️ CONDITIONAL CLEARANCE (SUPERVISED)", "❌ ОТПРАВИТЬ RETAKE REQUIRED": "❌ RETAKE REQUIRED", "❌ ОТПРАВИТЬ НА ПЕРЕСДАЧУ": "❌ RETAKE REQUIRED", "❌ Не сдавшие / Требуется пересдача (<80%)": "❌ Failed / Retake Required (<80%)", "Комментарий / замечание проверяющего инструктора": "Reviewing Instructor Comment / Notes", "💾 Сохранить решение": "💾 Save Decision", "🏢 Корпоративная лицензия компании • Раздача доступов бригадам": "🏢 Corporate Company License • Crew Key Distribution", "Ключи доступа вашей компании по специальностям": "Your Company Role-Based Access Keys", "+ Выпустить новый ключ сотруднику": "+ Issue New Employee Access Key", "Раздайте эти ключи специалистам вашей компании. При вводе ключа в окне": "Distribute these keys to your company specialists. When entering a key in", "сотрудник автоматически привязывается к вашей компании и получает профильное обучение и экзамен именно для своей должности:": "the employee is automatically linked to your company and assigned the training track and exam for their specific role:", "👨‍🏫 Мастер-ключ Инструктора УКК": "👨‍🏫 Instructor Master Key", "Открывает 🔒 Кабинет инструктора, ведомость всех сотрудников и управление допусками": "Unlocks 🔒 Instructor Cabinet, full employee exam roster, and clearance controls", "🛢 Ключ Бурильщика / Помбура": "🛢 Driller / Assistant Driller Key", "Назначает курс Д-1..Д-4 и профильный Экзамен Бурильщика (20 вопросов)": "Assigns Modules D-1..D-4 and the dedicated Driller Exam (20 questions)", "🔧 Ключ Механика СВП": "🔧 TDS Mechanic Key", "Назначает гидравлический стенд, курс М-1..М-4 и Экзамен Механика СВП (20 вопросов)": "Assigns Hydraulic Bench, Modules M-1..M-4, and TDS Mechanic Exam (20 questions)", "⚡ Ключ Электрика ЧРП и КИПиА": "⚡ VFD & I&C Electrician Key", "Назначает стенд ABB ACS880 / WAGO, курс Э-1..Э-4 и Экзамен Электрика ЧРП (20 вопросов)": "Assigns ABB ACS880 / WAGO Bench, Modules E-1..E-4, and VFD Electrician Exam (20 questions)", "🏆 Ключ Супервайзера / Мастера БУ": "🏆 Rig Supervisor / Toolpusher Key", "Открывает полный междисциплинарный Экзамен Супервайзера (25 вопросов)": "Unlocks the comprehensive Supervisor Interdisciplinary Exam (25 questions)", "📲 Удаленный сбор результатов с вахты": "📲 Remote Field Exam Result Collection", "Импорт шифр-кода протокола сдачи": "Import Encrypted Exam Result Token", "Если сотрудник сдавал экзамен на своем телефоне или домашнем ПК, он копирует полученный": "If an employee took the exam on a mobile device or remote PC, they copy the generated", "Шифр-код протокола (DS-RES-...)": "Protocol Result Token (DS-RES-...)", "и присылает вам в мессенджер. Вставьте его ниже — и весь билет с ответами появится в вашей ведомости:": "and send it via messenger. Paste it below to import their full question-by-question sheet into your roster:", "📥 Загрузить протокол сотрудника в ведомость": "📥 Import Employee Protocol into Roster", "T-Pay / Т-Банк": "T-Pay / T-Bank", "МИР • Visa • MC": "MIR • Visa • MC", "СБП (QR)": "SBP Fast Pay (QR)", "Безнал B2B (ЭДО)": "B2B Wire Invoice", "Индивидуальная подписка PRO": "Individual PRO Subscription", "Полный доступ на 1 специалиста": "Full Access for 1 Specialist", "👤 Личный PRO (12 990 ₽)": "👤 Personal PRO (12,990 RUB)", "🏢 Бригада B2B (319 000 ₽)": "🏢 Crew B2B (319,000 RUB)", "Организация покупателя": "Buyer Organization Name", "ИНН покупателя": "Buyer Tax ID (INN/TIN)", "in the TDS simulator TDS-11SA (снятие лимита 1 часа)": "in the TDS-11SA simulator (removes 1-hour trial limit)", "Все 12 модулей академии": "All 12 Academy Modules", "(Бурильщик, Механик СВП, Электрик ЧРП ABB)": "(Driller, TDS Mechanic, ABB VFD Electrician)", "Вкладка «2. Документация»": "Tab '2. Documentation'", "— полный инженерный справочник 11395000-MAN Ред. 04": "— Full Engineering Reference Manual 11395000-MAN Rev. 04", "Выберите удобный способ оплаты:": "Select Preferred Payment Method:", "📩 Заявка / Карта РФ": "💳 T-Bank / Card", "📱 СБП (QR)": "📱 Fast QR Pay", "🌍 СНГ / SberPay": "🌍 CIS / SberPay", "📄 Счет юрлицу": "📄 B2B Invoice", "💳 Карты РФ (МИР, Visa, MC) и T-Pay": "💳 Bank Cards (MIR, Visa, MC) & T-Pay", "Заявка (без эквайринга)": "Fiscal Receipt", "Система Быстрых Платежей (СБП)": "Fast Payment System (QR Instant Pay)", "Отсканируйте QR-код камерой телефона в приложении любого банка. Деньги поступают на расчетный счет за 15 секунд (комиссия эквайринга всего 0,4–0,7%).": "Scan the QR code with your banking app. Funds settle in 15 seconds with instant license activation.", "🌍 Оплата из СНГ и альтернативные кошельки (ЮKassa / SberPay)": "🌍 CIS Cross-Border Cards & E-Wallets (YooKassa / SberPay)", "Поддерживаются SberPay, ЮMoney, а также карты банков Казахстана (Kaspi/Halyk), Азербайджана (Kapital/ABB) и Узбекистана с автоконвертацией:": "Supports SberPay, YooMoney, and bank cards from Kazakhstan (Kaspi/Halyk), Azerbaijan (Kapital/ABB), and Uzbekistan with auto-conversion:", "📄 Безналичная оплата по счету на ваш расчетный счет (ИП / ООО)": "📄 Corporate Wire Transfer Invoice (B2B Legal Entities)", "Система мгновенно сформирует официальный бухгалтерский": "The platform automatically generates an official corporate", "Счет на оплату": "Commercial Invoice", "с вашим БИК, ИНН и 20-значным расчетным счетом для оплаты через банк-клиент и ЭДО (Диадок/СБИС).": "with full bank routing details and tax IDs for wire transfer or electronic document exchange.", "📩 Оставить заявку на PRO (12 990 ₽)": "💳 Pay 12,990 RUB via T-Bank", "Бухгалтерский счет для оплаты по безналичному расчету": "Corporate Commercial Invoice for Wire Transfer", "🖨 Печать / PDF": "🖨 Print / Save PDF", "После поступления средств на ваш р/с доступ активируется по инвайт-коду или кнопкой теста:": "Once payment is confirmed, corporate access keys and Instructor Cabinet are activated immediately:", "✅ Подтвердить зачисление средств (Тест активации)": "✅ Simulate Payment Confirmation (Activate PRO & Keys)", "📜 Публичная оферта, условия оплаты, возврата и Политика 152-ФЗ": "📜 Terms of Service, Licensing Agreement & Privacy Policy", "📖 Памятка пульта бурильщика НОВОЙ МОДИФИКАЦИИ СВП TDS-11SA (SM00856 Ред. E)": "📖 Gen-2 NOV TDS-11SA Driller's Console Quick Reference Guide (SM00856 Rev. E)", "✨ Особенности пульта бурильщика новой модификации СВП TDS-11SA:": "✨ Key Features of the Gen-2 Modified TDS-11SA Driller's Console:", "Цифровая архитектура": "Digital I/O Architecture", "Profibus DP (1500 кбит/с)": "Profibus DP (1500 kbps)", "на базе узла": "based on remote node", "с встроенным антиконденсатным обогревом (работа от 0 °C) и спаренного ЧРП": "with built-in anti-condensation heater (0 °C rating) and dual-inverter VFD", "Предпросмотр уставок момента": "Live Torque Setpoint Preview", "и автоматический вывод уставки на шкалу моментомера на 1,1 с при вращении рукояток энкодеров.": "and automatic 1.1-second setpoint needle display on the main torque gauge when turning the rotary encoders.", "Свободное задание направления (": "Direction pre-selection (", ") и набора момента ЧРП даже при зажатом тормозе (": ") and VFD static torque build-up against set brakes (", "— проверка удержания тормозных суппортов 1500 PSI без вращения вала).": "— verifies 1,500 PSI caliper brake holding capacity without shaft rotation).", "Двухступенчатая логика": "Two-Stage Link Tilt Logic", "(1-е нажатие — к верховому +35°, 2-е — к шурфу +55°) и совмещенный тест ламп (2 с) и стрелочных приборов (4 с) кнопкой": "(1st press — +35° to derrickman, 2nd press — +55° to mousehole) plus combined 2s lamp & 4s gauge sweep test via", "1. Паспортные характеристики СВП TDS-11SA (Глава 2, стр. 2-3):": "1. TDS-11SA OEM Specifications (Chapter 2, pp. 2-3):", "Привод: 2 асинхронных двигателя переменного тока Reliance по 400 л.с. (суммарно": "Drive: 2 × 400 HP Reliance AC induction motors (total", "800 л.с.": "800 HP", "), ЧРП ABB ACS880.": "), ABB ACS880 VFD.", "Грузоподъемность:": "Hoisting Capacity:", "500 кор. тонн (453,6 т)": "500 short tons (453.6 metric tons)", ". Передаточное число редуктора:": ". Helical Gearbox Ratio:", "Длительный крутящий момент бурения:": "Max Continuous Drilling Torque:", "37 500 фут·фунт (50 843 Н·м)": "37,500 ft-lb (50,843 N·m)", "до 114 об/мин; постоянная мощность 800 л.с. до 228 об/мин.": "up to 114 RPM; constant 800 HP up to 228 RPM.", "2. Обязательные блокировки и культура управления:": "2. Mandatory Safety Interlocks & Operating Discipline:", "Промывка и КШЦ (IBOP):": "Circulation & IBOP Valve:", "Строго запрещено запускать буровой насос при горящей желтой лампе": "Never start the mud pump while the yellow", "или закрытом нижнем КШЦ. Сначала": "lamp is lit or the lower IBOP is closed. First press", ", затем пуск насоса!": ", then start the pump!", "Трубный зажим TW CLAMP (Стр. 4-10):": "TW CLAMP Torque Wrench (p. 4-10):", "Заблокирован, если включен автотормоз (": "Interlocked if Auto Brake is enabled (", "), зажат ручной тормоз (красная лампа": "), manual brake is engaged (red lamp", ") или штропы отклонены от оси (не горит": "), or elevator links are tilted off-center (green lamp", "Порядок разборки свечи со STAND JUMP:": "Stand Breakout Sequence with STAND JUMP:", "Посадить колонну на ПКР → снять тормоза → сорвать резьбу моментом в": "Set slips → release brakes → break out connection in", "→ разжать ключ → включить": "→ unclamp TW → engage", "и вывинтить ниппель в": "and spin out pin in", "Плавная остановка вала:": "Controlled Quill Stop:", "Нельзя обрывать вращение бурения кнопкой": "Never slam-stop drilling rotation with", "на ходу! Сначала плавно выведите рукоятку": "at high RPM! First ramp", "в": "down to", ", дождитесь остановки по тахометру (рампа ЧРП 6 с) и только затем нажмите": ", wait for 0 RPM on the tachometer (6s VFD ramp), and only then press", "Понятно, за пульт!": "Got It, Back to Console!", "Корпоративная система обучения и аттестации B2B": "Corporate B2B Training & Certification System", "🔑 Вход по ключу доступа компании и выпуск ключей бригады": "🔑 Company Access Key Login & Crew Key Generator", "Шаг 1. Покупка и выпуск ключей": "Step 1. Subscription & Key Issuance", "Компания оплачивает подписку и получает": "The company activates a B2B plan and receives an", "Мастер-ключ Инструктора (INST-...)": "Instructor Master Key (INST-...)", "+ пакет ролевых ключей для Бурильщиков, Механиков и Электриков.": "+ role-specific keys for Drillers, Mechanics, and Electricians.", "Шаг 2. Вход сотрудника по ключу": "Step 2. Employee Key Login", "Сотрудник вводит свой ключ ниже — система привязывает его к компании и запускает": "The employee enters their key below — the platform links them to the company and launches", "профильный экзамен именно по его должности": "the qualification exam for their specific role", "Шаг 3. Проверка Инструктором": "Step 3. Instructor Verification", "Инструктор открывает": "The Instructor unlocks the", "Кабинет инструктора": "Instructor Cabinet", "своим Мастер-ключом, проверяет ответы каждого сотрудника и ставит допуск к СВП.": "with their Master Key, reviews every employee's answers, and issues TDS work clearance.", "1. Активировать ключ доступа сотрудника или Мастер-ключ Инструктора:": "1. Activate Employee Role Key or Instructor Master Key:", "Ваше ФИО (для экзаменационной ведомости)": "Your Full Name (for the official exam roster)", "Ключ доступа от компании": "Company Access Key", "🚀 Применить ключ и перейти к профильному обучению / проверке": "🚀 Activate Key & Launch Role Training / Instructor Portal", "2. Выпущенные ключи компании (нажмите на любой ключ для быстрой подстановки):": "2. Issued Company Keys (click any key to auto-fill):", "↻ Выпустить под компанию": "↻ Generate Keys for Company", "Бета-тест с коллегами": "Peer Beta Testing", "🐞 Сообщить о баге или предложить улучшение": "🐞 Report a Bug or Suggest an Improvement", "Опишите замечание по физике привода, логике пульта или верстке экрана. Система автоматически приложит технический снимок состояния симулятора — останется скопировать текст и переслать автору в Telegram / WhatsApp!": "Describe any feedback on drive physics, console interlocks, or UI layout. A technical telemetry snapshot is attached automatically for sharing via Telegram or WhatsApp.", "Раздел платформы": "Platform Section", "🎛 Пульт СВП и блокировки": "🎛 TDS Console & Interlocks", "⚙ Физика момента / оборотов": "⚙ Torque / RPM Physics", "🎓 Учебные курсы и стенды": "🎓 Training Courses & Benches", "📱 Верстка на телефоне / Звук": "📱 Mobile Layout / Audio", "💳 Регистрация / Таймер / Касса": "💳 Registration / Timer / Billing", "Оценка реалистичности": "Realism Rating", "⭐⭐⭐⭐⭐ 5/5 — Как на буровой": "⭐⭐⭐⭐⭐ 5/5 — Field-Accurate", "⭐⭐⭐⭐ 4/5 — Есть мелкие нюансы": "⭐⭐⭐⭐ 4/5 — Minor Tweaks Needed", "⭐⭐⭐ 3/5 — Требует доработки": "⭐⭐⭐ 3/5 — Needs Improvement", "🚨 Критический баг / Ошибка": "🚨 Critical Bug / Error", "Что произошло или что стоит доработать?": "What happened or what should be improved?", "📋 Скопировать готовый отчет (для отправки в Telegram / Почту)": "📋 Copy Diagnostic Report (for Telegram / Email)", "Дистанционная передача результата Инструктору компании:": "Remote Exam Result Transfer to Company Instructor:", "Скопируйте этот зашифрованный код результата и отправьте вашему Инструктору УКК (в WhatsApp / Telegram / Почту). Инструктор вставит его в своем Кабинете и увидит полный разбор всех ваших ответов:": "Copy this encrypted result token and send it to your Company Instructor via WhatsApp, Telegram, or Email. The instructor can paste it in the Instructor Cabinet to inspect all your answers:", "📋 Копировать код": "📋 Copy Token", "Заполните реквизиты вашего счета и ключи терминала ниже — они автоматически привяжутся к виджету Т-Банка, СБП, безналичным счетам B2B, Публичной оферте и скачиваемому файлу для хостинга.": "Enter your bank account details and terminal keys below — they automatically bind to the payment widget, QR pay, B2B invoices, Terms of Service, and downloadable hosting build.", "1. Ваши реквизиты для зачисления выплат": "1. Your Bank Account Settlement Details", "Выдается в ЛК Т-Бизнес → Интернет-эквайринг": "Issued in T-Business Portal → Merchant Acquiring", ", в который уже автоматически вшиты ваши сохраненные банковские реквизиты, ИНН, оферта и ключи кассы:": "with your saved bank routing details, tax ID, terms of service, and merchant terminal keys pre-embedded:", "Каждые 10 часов (дважды в сутки): 3–4 хода молибденовой безмыльной смазки NLGI 2/3, затем прогон 50 об/мин 1 мин при 0 PSI в стояке (SM01053 стр. 19).": "Every 10 hours (twice daily): 3–4 shots of non-soap moly grease NLGI 2/3, then run at 50 RPM for 1 min at 0 PSI standpipe pressure (SM01053 p. 19).", "Визуальный осмотр контровки болтов и страховочных тросов втулки каретки": "Visual inspection of bolt safety lockwiring and drive-stem bushing safety cables", ". При шприцевании (3–4 качка молибденовой безмыльной смазки NLGI 2/3) избыток смазки может приподнять кромку манжеты из гнезда. Перед подачей давления буровым насосом обязательно": ". When greasing (3–4 shots of non-soap moly grease NLGI 2/3), excess grease can lift the seal lip. Before applying mud pump pressure, always", "проверните ствол на 50 об/мин в течение 1 минуты при 0 PSI в стояке": "rotate the quill at 50 RPM for 1 minute at 0 PSI standpipe pressure", "Строго ПОСЛЕДОВАТЕЛЬНО ПО КРУГУ (по ч.с. или против ч.с., НЕ крест-накрест!) в несколько проходов (Стр. 5-47).": "Strictly IN A CIRCULAR SEQUENCE (CW or CCW, NEVER criss-cross!) in multiple passes (p. 5-47).", "1. Направление задано, при добавлении оборотов растет момент, но вал НЕ вращается (0 об/мин)": "1. Direction selected, increasing throttle builds torque, but shaft DOES NOT rotate (0 RPM)", "6. Штропы элеватора самопроизвольно опускаются (не держат угол наклона TILT / DRILL)": "6. Elevator links drift downward (fail to hold TILT / DRILL position)", "На пульте новой модификации выбор направления (FORWARD/REVERSE) и подача задания скорости разрешены при зажатом тормозе: ЧРП ABB ACS880 в режиме DTC подает ток на статор, стрелка моментомера растет до уставки DRILL LIMIT, но суппорты удерживают вал (0 об/мин).": "On the Gen-2 console, direction selection (FORWARD/REVERSE) and speed reference are permitted while brakes are set: the ABB ACS880 VFD in DTC mode applies stator current and torque rises up to DRILL LIMIT while caliper brakes hold the quill at 0 RPM.", "Мегомметром на 1000 В проверьте изоляцию силовых кабелей 444 MCM обоих буровых двигателей (должна быть ≥1 МОм, экран 360° заземлен с двух сторон) и прозвоните IGBT-мост указанного в субкоде модуля R8i.": "Using a 1000 V megohmmeter, test the 444 MCM power cables of both AC motors (must be ≥1 MOhm, 360° shield grounded at both ends) and inspect the IGBT bridge of the R8i module indicated by the subcode.", "и плавный набор момента ЧРП на зажатый тормоз (0 об/мин, контроль удержания суппортов 1500 PSI по моментомере)": "and smooth VFD static torque build-up against set brakes (0 RPM, verifying 1,500 PSI caliper holding capacity on torque gauge)", "Реквизиты получателя настраиваются во вкладке «8. 🏦 Счет и Выкладка»": "Recipient bank details are configured in Tab '8. 🏦 Billing & Deploy'"});
Object.assign(EXACT_UI_MAP.az, {"⛔ ОШИБКА УПРАВЛЕНИЯ БУРИЛЬЩИКА": "⛔ QAZMAÇI İDARƏETMƏ BLOKLAMASI XƏTASI", "Регистрация в DrillSim PRO": "DrillSim PRO-da Qeydiyyat", "Введите вахтовые данные для активации персонального кабинета и получения": "Şəxsi kabineti aktivləşdirmək və YİS trenajoruna", "60 минут бесплатного доступа": "60 dəqiqə pulsuz çıxış", "к тренажеру СВП.": "əldə etmək üçün növbə məlumatlarını daxil edin.", "ФИО специалиста": "Mütəxəssisin Soyadı, Adı, Ata adı", "Ваша должность / Профиль": "Vəzifəniz / İxtisas Profiliniz", "Бурильщик / Помбур (Эксплуатация СВП)": "Qazmaçı / Qazmaçı köməkçisi (YİS İstismarı)", "Механик буровой (Гидравлика и редуктор)": "Qazma mexaniki (Hidravlika və reduktor)", "Главный энергетик / Электрик (ЧРП ABB ACS880)": "Baş energetik / Elektrik (ABB ACS880 VFD)", "Инструктор УКК / Супервайзер": "Təlim Mərkəzi Təlimatçısı / Supervayzer", "Буровая компания / Установка": "Qazma şirkəti / Qurğu №", "🚀 Зарегистрироваться и получить 60 минут FREE": "🚀 Qeydiyyatdan keç və 60 dəq PULSUZ al", "Академия бурильщика СВП TDS-11SA": "TDS-11SA Yuxarı İntiqal Təlim Akademiyası", "Пульт новой модификации": "Yeni nəsil (Gen-2) idarəetmə pultu", "Обучение • Симуляция • Документация NOV Varco (11395000-MAN)": "Təlim • Simulyasiya • NOV Varco Sənədləri (11395000-MAN)", "Бесплатный доступ:": "Pulsuz çıxış:", "БЕЗЛИМИТ ∞": "LİMİTSİZ ∞", "Безлимит ∞": "Limitsiz ∞", "⭐ Тариф: PRO ACTIVE (1 чел.)": "⭐ Tarif: PRO ACTIVE (1 nəfər)", "⭐ Тариф: PRO АКТИВЕН (1 чел.)": "⭐ Tarif: PRO AKTİVDİR (1 nəfər)", "⭐ Активировать версию PRO (1 чел.)": "⭐ PRO versiyanı aktivləşdir (1 nəfər)", "Открытая бета": "Açıq Beta", "УКК (3)": "İmtahan (3)", "7-дневный пробный период завершён": "7 günlük pulsuz sınaq müddəti bitdi", "Вы использовали 60 минут ознакомительного доступа к тренажеру верхнего привода": "Yuxarı intiqal trenajoruna 60 dəqiqəlik tanışlıq çıxışından istifadə etdiniz", ". Для снятия ограничения по времени, открытия уровней 4–9, специализированных курсов для механиков и электриков и полного пакета заводской документации перейдите на версию": ". Vaxt məhdudiyyətini ləğv etmək, 4–9 səviyyələrini, mexanik və elektriklər üçün xüsusi kursları və tam zavod sənədlərini açmaq üçün bu versiyaya keçin:", "⭐ Подключить PRO безлимит": "⭐ PRO Limitsiz qoş", "Сравнить тарифы": "Tarifləri müqayisə et", "TDS-11SA (Пульт новой модификации Gen-2) • 800 л.с. • PH-75 • ЧРП ABB ACS880": "TDS-11SA (Gen-2 Pultu) • 800 a.g. • PH-75 • ABB ACS880 VFD", "🏗 Шахта буровой • СВП NOV Varco TDS-11SA (500 т)": "🏗 Qazma vışkası • YİS NOV Varco TDS-11SA (500 t)", "Инвертор ЧРП:": "VFD İnvertoru:", "780 В (ГОТОВ)": "780 V (HAZIR)", "🔧 Ручной Нижний КШЦ:": "🔧 Əl ilə Aşağı IBOP:", "🪜 Свеча у верхового:": "🪜 Yuxarı fəhlədə şam:", "16.0 т": "16.0 t", "0.0 т": "0.0 t", "2450.00 м": "2450.00 m", "📋 Оперативный журнал вахты и блокировок ПЛК WAGO": "📋 Növbə və WAGO PLC Bloklama Jurnalı", "Момент: 0.0 кфут·фунт — Привод остановлен (тормоз зажат)": "Moment: 0.0 kft-lb — İntiqal dayandırılıb (əyləc sıxılıb)", "⚙ Смежное буровое оборудование (Лебедка • Буровой насос • Роторные клинья ПКР)": "⚙ Əlaqəli qazma avadanlığı (Bucurqad • Qazma nasosu • Rotor pazları)", "Клавиши: [↑/↓] Лебедка • [К] Клинья • [C] Зажим TW": "Düymələr: [↑/↓] Bucurqad • [K] Pazlar • [C] TW Sıxacı", "Буровая лебедка": "Qazma bucurqadı", "Высота СВП: 3.2 м": "YİS hündürlüyü: 3.2 m", "Буровой насос №1": "Qazma nasosu №1", "0 ход/мин": "0 gediş/dəq", "Ходы (SPM):": "Gediş (SPM):", "⚠ Правило бурильщика:": "⚠ Qazmaçının qaydası:", "Сначала открой КШЦ (IBOP)": "Əvvəlcə IBOP kranını aç", ", затем запускай буровой насос!": ", sonra qazma nasosunu işə sal!", "Клинья ротора (ПКР)": "Rotor pazları (PKR)", "Удерживают колонну в столе ротора при развинчивании и наращивании свечей.": "Şamların açılması və artırılması zamanı kəməri rotor stolunda saxlayır.", "Том 1. Паспорт и кривая мощности 800 л.с. (SM00856)": "Cild 1. Pasport və 800 a.g. güc əyrisi (SM00856)", "Длительный момент 37 500 фут·фунт до 114 об/мин, передаточное отношение 10,5:1, г/п 500 кор. тонн.": "Uzunmüddətli moment 114 dövr/dəq-dək 37 500 ft-lb, ötürmə ədədi 10.5:1, yükqaldırma 500 qısa ton.", "Том 2. Уставки главного гидроманифольда (11415740-SCH)": "Cild 2. Əsas hidromanifold təzyiq ayarları (11415740-SCH)", "Раздел документации доступен в подписке PRO и B2B": "Sənədlər bölməsi PRO və B2B abunəliyində aktivdir", "Откройте полный доступ к структурированным таблицам руководства": "Təlimatın strukturlaşdırılmış cədvəllərinə tam çıxışı açın:", "11395000-MAN Ред. 04": "11395000-MAN Red. 04", "11395000-MAN (Ред. 04)": "11395000-MAN (Red. 04)", "🔒 Документация 11395000-MAN Ред. 04": "🔒 Sənədlər 11395000-MAN Red. 04", "Полная документация 11395000-MAN Ред. 04": "Tam sənədlər 11395000-MAN Red. 04", ", гидравлическим уставкам, кодам отказов ЧРП ABB ACS880 и карте каналов ПЛК WAGO.": ", hidravlik ayarlara, ABB ACS880 VFD xəta kodlarına və WAGO PLC kanal xəritəsinə.", "⭐ Разблокировать документацию в PRO": "⭐ PRO ilə sənədləri aç", "Аттестовано модулей:": "Attestasiya olunmuş modullar:", "🎯 Аттестация по должностям (порог сдачи — 80% • Протокол в Кабинет инструктора)": "🎯 Vəzifələr üzrə attestasiya (keçid həddi — 80% • Protokol Təlimatçı Kabinetinə göndərilir)", "Запустить профильный квалификационный экзамен по специальности": "İxtisas üzrə profilli kvalifikasiya imtahanını başlat", "Выберите вашу должность в буровой бригаде или сервисном департаменте — система сформирует отдельный профильный билет повышенной сложности:": "Qazma briqadasında və ya servis departamentində vəzifənizi seçin — sistem yüksək çətinlikli fərdi imtahan bileti formalaşdıracaq:", "🔑 У меня есть ключ от компании": "🔑 Şirkətdən giriş açarım var", "🛢 Профиль №1": "🛢 Profil №1", "🔧 Профиль №2": "🔧 Profil №2", "⚡ Профиль №3": "⚡ Profil №3", "🏆 Профиль №4": "🏆 Profil №4", "20 вопросов": "20 sual", "25 вопросов": "25 sual", "Экзамен Бурильщика и Помбура": "Qazmaçı və Köməkçi İmtahanı", "Пульт СВП Gen-2, блокировки PH-75 и тормозов, КШЦ, Stand Jump, проработка ствола и ГНВП на СПО.": "Gen-2 YİS pultu, PH-75 və əyləc bloklamaları, IBOP, Stand Jump, quyu gövdəsinin işlənməsi və QNİT.", "▶ Сдать тест Бурильщика": "▶ Qazmaçı imtahanını başlat", "Экзамен Механика СВП": "YİS Mexaniki İmtahanı", "Клапаны манифольда UV1, RV1, RV2, PCC, SJR, PC1, AR5, азот SA/CB/C4, зазоры редуктора, Washpipe и контровка.": "UV1, RV1, RV2, PCC, SJR, PC1, AR5 klapanları, SA/CB/C4 azot təzyiqi, reduktor araboşluğu, Washpipe və məftilləmə.", "▶ Сдать тест Механика": "▶ Mexanik imtahanını başlat", "Экзамен Электрика ЧРП и КИПиА": "VFD və NÖC Elektrik İmtahanı", "Шкаф ABB ACS880 (2×R8i), предзаряд PC01 (700В/350В), BCU AINF2, коды 3210/3220/2340, энкодеры и ПЛК WAGO.": "ABB ACS880 şkafı (2×R8i), PC01 ön-doldurma (700V/350V), BCU AINF2, 3210/3220/2340 kodları, enkoderlər və WAGO PLC.", "▶ Сдать тест Электрика": "▶ Elektrik imtahanını başlat", "Экзамен Мастера / Супервайзера": "Burğu Ustası / Supervayzer İmtahanı", "Полный междисциплинарный экзамен ИТР: бурение, ГНВП, гидравлика, ЧРП и арктический регламент -60 °C.": "Tam mühəndis imtahanı: qazma, QNİT, hidravlika, VFD və -60 °C arktik reqlament.", "▶ Сдать тест Супервайзера": "▶ Supervayzer imtahanını başlat", "📖 Теория (SM00856 Стр. 2-3, 4-4 — 4-8)": "📖 Nəzəriyyə (SM00856 səh. 2-3, 4-4 – 4-8)", "🎛 Практика на пульте": "🎛 Pultda təcrübə", "📝 Вопросы (8)": "📝 Suallar (8)", "📖 Теория (SM00856 Стр. 4-8 — 4-17)": "📖 Nəzəriyyə (SM00856 səh. 4-8 – 4-17)", "📖 Теория (SM00856 Стр. 4-16, 4-18)": "📖 Nəzəriyyə (SM00856 səh. 4-16, 4-18)", "📖 Теория (SM00856 Стр. 4-19 — 4-29)": "📖 Nəzəriyyə (SM00856 səh. 4-19 – 4-29)", "📖 Теория (SM00856 Стр. 5-77, 5-83 — 5-87, 6-6)": "📖 Nəzəriyyə (SM00856 səh. 5-77, 5-83 – 5-87, 6-6)", "🛠 Стенд наладки узла": "🛠 Sazlama stendi", "📖 Теория (SM00856 Стр. 3-34, 5-88 — 5-91, 6-8 — 6-10)": "📖 Nəzəriyyə (SM00856 səh. 3-34, 5-88 – 5-91, 6-8 – 6-10)", "📖 Теория (SM00856 Стр. 5-28, 5-92 — 5-96, 6-12 — 6-17)": "📖 Nəzəriyyə (SM00856 səh. 5-28, 5-92 – 5-96, 6-12 – 6-17)", "📖 Теория (SM00856 Стр. 5-18, 5-27, 5-47 • SM01053 • ASP00019)": "📖 Nəzəriyyə (SM00856 səh. 5-18, 5-27, 5-47 • SM01053 • ASP00019)", "📖 Теория (16525241-MAN Стр. 7, 12, 20 — 27)": "📖 Nəzəriyyə (16525241-MAN səh. 7, 12, 20 – 27)", "📖 Теория (16525241-MAN Стр. 30–47 • Map 16990758-IDX)": "📖 Nəzəriyyə (16525241-MAN səh. 30–47 • Xəritə 16990758-IDX)", "📖 Теория (16525241-MAN Стр. 30–47 • Карта 16990758-IDX)": "📖 Nəzəriyyə (16525241-MAN səh. 30–47 • Xəritə 16990758-IDX)", "📖 Теория (16525241-MAN Стр. 52–76 • VDR00029R / MN406)": "📖 Nəzəriyyə (16525241-MAN səh. 52–76 • VDR00029R / MN406)", "📖 Теория (Drawings 11356418-IDX • 11356420-IDX • 11356417-IDX)": "📖 Nəzəriyyə (Cizgilər 11356418-IDX • 11356420-IDX • 11356417-IDX)", "📖 Теория (Чертежи 11356418-IDX • 11356420-IDX • 11356417-IDX)": "📖 Nəzəriyyə (Cizgilər 11356418-IDX • 11356420-IDX • 11356417-IDX)", "Спецкурс Механика СВП": "YİS Mexaniki Xüsusi Kursu", "Наладка контура противовеса и системы Stand Jump": "Əks-yük konturu və Stand Jump sisteminin sazlanması", "В процессе изучения": "Öyrənilir", "Аттестационные вопросы по узлу": "Qovşaq üzrə attestasiya sualları", "Для зачета модуля необходимо правильно ответить минимум на": "Modulu keçmək üçün sualların ən azı", "80% вопросов": "80%-nə düzgün cavab", ". После выбора ответа вы увидите инженерное пояснение из мануала.": " vermək lazımdır. Cavab seçdikdən sonra təlimatdan mühəndis izahı göstərilir.", "Счет: 0 / 0": "Hesab: 0 / 0", "Личный кабинет специалиста": "Mütəxəssisin şəxsi kabineti", "Demo User (Инструктор УКК) • Demo Drilling Co. • Top Drive Dept": "Demo User (Təlimatçı) • Demo Drilling Co. • Top Drive Dept", "Остаток времени": "Qalan vaxt", "Пройдено курсов": "Keçilmiş kurslar", "Ошибок за смену": "Növbə xətaları", "Доступ к мануалу": "Təlimata çıxış", "✅ Открыт (PRO)": "✅ Açıqdır (PRO)", "🏢 Корпоративный кабинет УКК / Бурового подрядчика": "🏢 Təlim Mərkəzi / Qazma Podratçısının Korporativ Kabineti", "Квота лицензий бригады:": "Briqada lisenziya kvotası:", "1 / 30 активно": "1 / 30 aktivdir", "+ Сгенерировать инвайт-код сотруднику": "+ Əməkdaş üçün dəvət kodu yarat", "Инвайт Бурильщика:": "Qazmaçı dəvət kodu:", "(Доступ: Ур. 1–9 + Мануал)": "(Çıxış: Səv. 1–9 + Təlimat)", "Инвайт Механика СВП:": "YİS Mexaniki dəvət kodu:", "(Спецкурс гидравлики SA/UV1)": "(SA/UV1 Hidravlika kursu)", "Инвайт Электрика ЧРП:": "VFD Elektriki dəvət kodu:", "(Спецкурс ABB ACS880)": "(ABB ACS880 VFD kursu)", "🎓 Сертификат о прохождении учебного курса (не является документом о квалификации)": "🎓 Tədris Kursunu Bitirmə Sertifikatı (Rəsmi ixtisas sənədi deyil)", "🎓 Сертификат о прохождении учебного курса (не является документом о квалификации)": "🎓 Tədris Kursunu Bitirmə Sertifikatı (Rəsmi ixtisas sənədi deyil)", "🖨 Печать": "🖨 Çap et", "Инструмент тестирования и демо": "Test və demo aləti", "⚙ Проверка логики, Автотест и Инвайт-код": "⚙ Məntiq yoxlaması, Avtotest və Dəvət kodu", "🎟 Промокод друга / Инвайт бригады": "🎟 Promo-kod / Briqada dəvət açarı", "Применить": "Tətbiq et", "🧪 Запустить автотест сайта (12 проверок)": "🧪 Saytın avtotestini başlat (12 yoxlama)", "Выполнено пунктов ППР за смену:": "Növbə ərzində yerinə yetirilən TX bəndləri:", "1. График ППР и карт смазки СВП TDS-11SA": "1. TDS-11SA YİS TX Qrafiki və Yağlama Xəritələri", "Интерактивный узел SM01053 (Стр. 19, 22)": "İnteraktiv qovşaq SM01053 (səh. 19, 22)", "Обслуживание быстросъемного уплотнения грязевой трубы (Washpipe 7500 PSI)": "Tez-sökülən yuyucu boru kipkəcinə (Washpipe 7500 PSI) xidmət", "Требуется шприцевание (10 ч)": "Şprislə yağlama tələb olunur (10 saat)", "Важно:": "Vacib:", "Динамометрическая карта": "Dinamometrik xəritə", "🔩 Калькулятор моментов затяжки и контровки узлов": "🔩 Sıxma momentləri və məftillə bərkitmə kalkulyatoru", "Выберите резьбовой узел СВП TDS-11SA для просмотра момента, смазки и схемы затяжки:": "Sıxma momentini, sürtkünü və sxemi görmək üçün TDS-11SA yiv birləşməsini seçin:", "251 ± 7 Н·м (185 ± 5 фут·фунт)": "251 ± 7 N·m (185 ± 5 ft-lb)", "Стандарт контровки проволокой NOV ASP00019:": "NOV ASP00019 məftillə bərkitmə standartı:", "SM00856 Стр. 5-59 • 11457000-REP": "SM00856 səh. 5-59 • 11457000-REP", "🌡 Подбор масла редуктора, ГСУ и смазок по температуре": "🌡 Temperatur üzrə reduktor, HPU yağı və sürtkü seçimi", "Укажите температуру окружающего воздуха на буровой для расчета марок ГСМ и дозировки шприцевания:": "YSM markalarını və şprisləmə dozasını hesablamaq üçün qazma qurğusunda havanın temperaturunu seçin:", "Температура воздуха на буровой:": "Qazma qurğusunda havanın temperaturu:", "1. Поиск неисправности по симптому (Глава 6 SM00856)": "1. Simptom üzrə nasazlığın axtarışı (SM00856 Fəsil 6)", "Выберите симптом отказа на пульте или гидравлике СВП:": "Pultda və ya YİS hidravlikasında imtina simptomunu seçin:", "Причина отказа:": "İmtina səbəbi:", "Что проверить по приборам и портам:": "Cihazlar və portlar üzrə nəyi yoxlamalı:", "Алгоритм устранения:": "Aradan qaldırma alqoritmi:", "2. Декодер отказов инвертора ABB ACS880-104 (2×R8i, 1170A-7)": "2. ABB ACS880-104 (2×R8i, 1170A-7) İnvertor Xəta Dekoderi", "Расшифровка основного кода и субкода параллельных модулей R8i": "Paralel R8i modullarının əsas kodunun və subkodunun deşifrələnməsi", "Основной код отказа на панели BCU": "BCU panelində əsas xəta kodu", "Субкод модуля R8i (формат XXXY YYZZ)": "R8i modulunun subkodu (XXXY YYZZ formatı)", "Техническая модернизация": "Texniki modernizasiya", "🎛 Отличия пульта бурильщика НОВОЙ МОДИФИКАЦИИ СВП NOV TDS-11SA": "🎛 NOV TDS-11SA YENİ NƏSİL (Gen-2) qazmaçı pultunun fərqləri", "Узел / Функция пульта": "Pultun qovşağı / funksiyası", "Старая модификация пульта": "Köhnə pult modifikasiyası", "Пульт НОВОЙ МОДИФИКАЦИИ (реализован в тренажере)": "YENİ NƏSİL Pult (trenajorda reallaşdırılıb)", "Profibus DP (1500 кбит/с, PPO5)": "Profibus DP (1500 kbit/s, PPO5)", "PC01 (15 А → 700 В DC → DSW01)": "PC01 (15 A → 700 V DC → DSW01)", "107 вопр.": "96 sual", "Аттестационная комиссия УКК • Контроль знаний бригад СВП NOV TDS-11SA": "Təlim Attestasiya Komissiyası • NOV TDS-11SA Briqadalarının Bilik Nəzarəti", "👨‍🏫 Кабинет инструктора: проверка тестов и протоколы экзаменов": "👨‍🏫 Təlimatçı Kabineti: testlərin yoxlanması və imtahan protokolları", "Просматривайте детальную расшифровку ответов каждого бурильщика, механика и электрика по всем 12 модулям (107 уникальных вопросов повышенной сложности) и сводному экзамену УКК, выставляйте резолюцию допуска и выгружайте ведомость.": "Bütün 12 modul (96 çətinləşdirilmiş sual) və vəzifə imtahanları üzrə hər bir qazmaçı, mexanik və elektrikin cavablarını ətraflı yoxlayın, buraxılış qərarı verin və cədvəli CSV formatında yükləyin.", "ФИО экзаменуемого сотрудника": "İmtahan verən əməkdaşın S.A.A.", "Специализация": "İxtisas", "Механик СВП": "YİS Mexaniki", "Электрик ЧРП и АСУТП": "VFD və İAİS Elektriki", "Бурильщик / Помбур": "Qazmaçı / Köməkçi", "Цех / Буровая бригада": "Sex / Qazma briqadası", "✔ Назначить на тест": "✔ İmtahan təyin et", "Дата / Время": "Tarix / Vaxt", "Специалист / Подразделение": "Mütəxəssis / Bölmə", "Профиль": "Profil", "Учебный модуль / Экзамен": "Təlim modulu / İmtahan", "Балл": "Bal", "Ошибки пульта": "Pult xətaları", "Решение инструктора": "Təlimatçı qərarı", "Проверка билета": "Bileti yoxla", "Иванов А.С. (демо-пример)": "Əliyev Rüstəm Məmməd oğlu", "Демо-бригада №14": "SOCAR AQŞ • QQ №14", "🛢 Бурильщик": "🛢 Qazmaçı", "Блокировки манипулятора PH-75, тормозов и наращивание со Stand Jump": "PH-75 manipulyatorunun, əyləclərin bloklamaları və Stand Jump ilə artırma", "Уверенно знает блокировки TW Clamp и двухступенчатый подвод штропов.": "TW Clamp bloklamalarını və ştropların iki-pilləli yaxınlaşdırılmasını əla bilir.", "Петров В.И. (демо-пример)": "Kovalenko İqor Viktoroviç", "🔧 Механик СВП": "🔧 YİS Mexaniki", "Наладка контура противовеса (Counterbalance) и разгрузки резьбы Stand Jump": "Əks-yük (Counterbalance) konturunun və Stand Jump yiv boşaltmasının sazlanması", "Отличное знание настройки клапанов PCC (1600 PSI), SJR (195 PSI в порту B9) и азотной зарядки.": "PCC (1600 PSI), SJR (B9 portunda 195 PSI) klapanlarının və azot doldurulmasının əla biliyi.", "Сидоров К.Н. (демо-пример)": "Nurqaliyev Marat Serikoviç", "Демо-бригада №7": "KMG Drilling • Aktau", "⚡ Электрик ЧРП": "⚡ VFD Elektriki", "Цепь предварительной зарядки шины DC (плата PC01) и разъединитель DSW01 ABB ACS880": "DC şininin ön-doldurma dövrəsi (PC01 platası) və ABB ACS880 DSW01 ayırıcısı", "Перепутал порог размыкания DSW01 (350 В DC) с порогом защиты инвертора 3220 (461 В DC). Повторить 16525241-MAN стр. 24–27.": "DSW01 açılma həddini (350 V DC) 3220 invertor mühafizə həddi (461 V DC) ilə qarışdırıb. 16525241-MAN səh. 24–27 təkrar edilsin.", "Протокол проверки билета": "İmtahan biletinin yoxlama protokolu", "Разбор ответов специалиста": "Mütəxəssisin cavablarının təhlili", "✕ Закрыть протокол": "✕ Protokolu bağla", "Решение инструктора УКК по допуску": "Buraxılış üzrə təlimatçı qərarı", "✅ CERTIFIED FOR WORK НА СВП": "✅ YİS-DƏ İŞƏ BURAXILIR", "✅ ЭКЗАМЕН СДАН": "✅ YİS-DƏ İŞƏ BURAXILIR", "⚠️ УСЛОВНЫЙ ДОПУСК (ПОД КОНТРОЛЕМ)": "⚠️ ŞƏRTİ BURAXILIŞ (NƏZARƏT ALTINDA)", "❌ ОТПРАВИТЬ RETAKE REQUIRED": "❌ TƏKRAR İMTAHANA GÖNDƏR", "❌ ОТПРАВИТЬ НА ПЕРЕСДАЧУ": "❌ TƏKRAR İMTAHANA GÖNDƏR", "❌ Не сдавшие / Требуется пересдача (<80%)": "❌ Keçməyənlər / Təkrar imtahan (<80%)", "Комментарий / замечание проверяющего инструктора": "Yoxlayan təlimatçının rəyi / qeydi", "💾 Сохранить решение": "💾 Qərarı yadda saxla", "🏢 Корпоративная лицензия компании • Раздача доступов бригадам": "🏢 Şirkətin korporativ lisenziyası • Briqadalara açarların paylanması", "Ключи доступа вашей компании по специальностям": "Şirkətinizin ixtisaslar üzrə giriş açarları", "+ Выпустить новый ключ сотруднику": "+ Əməkdaş üçün yeni açar burax", "Раздайте эти ключи специалистам вашей компании. При вводе ключа в окне": "Bu açarları şirkətinizin mütəxəssislərinə paylayın. Pəncərədə açar daxil edildikdə", "сотрудник автоматически привязывается к вашей компании и получает профильное обучение и экзамен именно для своей должности:": "əməkdaş avtomatik olaraq şirkətinizə bağlanır və öz vəzifəsi üzrə təlim və imtahan alır:", "👨‍🏫 Мастер-ключ Инструктора УКК": "👨‍🏫 Təlimatçı Master-Açarı", "Открывает 🔒 Кабинет инструктора, ведомость всех сотрудников и управление допусками": "🔒 Təlimatçı kabinetini, bütün əməkdaşların cədvəlini və buraxılış idarəetməsini açır", "🛢 Ключ Бурильщика / Помбура": "🛢 Qazmaçı / Köməkçi Açarı", "Назначает курс Д-1..Д-4 и профильный Экзамен Бурильщика (20 вопросов)": "D-1..D-4 kursunu və profilli Qazmaçı İmtahanını (20 sual) təyin edir", "🔧 Ключ Механика СВП": "🔧 YİS Mexaniki Açarı", "Назначает гидравлический стенд, курс М-1..М-4 и Экзамен Механика СВП (20 вопросов)": "Hidravlik stendi, M-1..M-4 kursunu və YİS Mexaniki İmtahanını (20 sual) təyin edir", "⚡ Ключ Электрика ЧРП и КИПиА": "⚡ VFD və NÖC Elektriki Açarı", "Назначает стенд ABB ACS880 / WAGO, курс Э-1..Э-4 и Экзамен Электрика ЧРП (20 вопросов)": "ABB ACS880 / WAGO stendini, E-1..E-4 kursunu və VFD Elektriki İmtahanını (20 sual) təyin edir", "🏆 Ключ Супервайзера / Мастера БУ": "🏆 Supervayzer / Burğu Ustası Açarı", "Открывает полный междисциплинарный Экзамен Супервайзера (25 вопросов)": "Tam fənlərarası Supervayzer İmtahanını (25 sual) açır", "📲 Удаленный сбор результатов с вахты": "📲 Növbədən nəticələrin məsafədən toplanması", "Импорт шифр-кода протокола сдачи": "İmtahan protokolu şifr-kodunun idxalı", "Если сотрудник сдавал экзамен на своем телефоне или домашнем ПК, он копирует полученный": "Əgər əməkdaş imtahanı öz telefonunda və ya ev kompüterində veribsə, alınan", "Шифр-код протокола (DS-RES-...)": "Protokol şifr-kodunu (DS-RES-...)", "и присылает вам в мессенджер. Вставьте его ниже — и весь билет с ответами появится в вашей ведомости:": "kopyalayır və sizə messencerdə göndərir. Onu aşağıda yapışdırın — bütün cavablar cədvəlinizdə görünəcək:", "📥 Загрузить протокол сотрудника в ведомость": "📥 Əməkdaşın protokolunu cədvələ yüklə", "T-Pay / Т-Банк": "T-Pay / T-Bank", "МИР • Visa • MC": "MIR • Visa • MC", "СБП (QR)": "SBP (QR)", "Безнал B2B (ЭДО)": "B2B Köçürmə (Hesab)", "Индивидуальная подписка PRO": "Fərdi PRO Abunəliyi", "Полный доступ на 1 специалиста": "1 mütəxəssis üçün tam çıxış", "👤 Личный PRO (12 990 ₽)": "👤 Fərdi PRO (12 990 RUB)", "🏢 Бригада B2B (319 000 ₽)": "🏢 Briqada B2B (319 000 RUB)", "Организация покупателя": "Alıcı təşkilatın adı", "ИНН покупателя": "Alıcının VÖEN / VİN kodu", "in the TDS simulator TDS-11SA (снятие лимита 1 часа)": "TDS-11SA YİS trenajorunda (1 saatlıq limitin ləğvi)", "Все 12 модулей академии": "Akademiyanın bütün 12 modulu", "(Бурильщик, Механик СВП, Электрик ЧРП ABB)": "(Qazmaçı, YİS Mexaniki, ABB VFD Elektriki)", "Вкладка «2. Документация»": "«2. Sənədlər» bölməsi", "— полный инженерный справочник 11395000-MAN Ред. 04": "— 11395000-MAN Red. 04 tam mühəndis məlumat kitabçası", "Выберите удобный способ оплаты:": "Rahat ödəniş üsulunu seçin:", "📩 Заявка / Карта РФ": "💳 Bank kartı", "📱 СБП (QR)": "📱 QR Ödəniş", "🌍 СНГ / SberPay": "🌍 MDB / Kartlar", "📄 Счет юрлицу": "📄 Hüquqi şəxs hesabı", "💳 Карты РФ (МИР, Visa, MC) и T-Pay": "💳 Bank kartları (Visa, MC, MIR) və T-Pay", "Заявка (без эквайринга)": "Rəsmi Qəbz", "Система Быстрых Платежей (СБП)": "Sürətli Ödəniş Sistemi (QR)", "Отсканируйте QR-код камерой телефона в приложении любого банка. Деньги поступают на расчетный счет за 15 секунд (комиссия эквайринга всего 0,4–0,7%).": "QR kodu bank tətbiqi ilə skan edin. Vəsait 15 saniyə ərzində hesaba daxil olur və lisenziya dərhal aktivləşir.", "🌍 Оплата из СНГ и альтернативные кошельки (ЮKassa / SberPay)": "🌍 MDB ölkələrindən ödəniş və elektron pulqabılar (YooKassa / SberPay)", "Поддерживаются SberPay, ЮMoney, а также карты банков Казахстана (Kaspi/Halyk), Азербайджана (Kapital/ABB) и Узбекистана с автоконвертацией:": "Azərbaycan (Kapital/ABB), Qazaxıstan (Kaspi/Halyk) və Özbəkistan bank kartları avtokonvertasiya ilə dəstəklənir:", "📄 Безналичная оплата по счету на ваш расчетный счет (ИП / ООО)": "📄 Hüquqi şəxslər üçün köçürmə yolu ilə hesab-faktura (B2B)", "Система мгновенно сформирует официальный бухгалтерский": "Sistem rəsmi mühasibat", "Счет на оплату": "Ödəniş Hesabını", "с вашим БИК, ИНН и 20-значным расчетным счетом для оплаты через банк-клиент и ЭДО (Диадок/СБИС).": "bank rekvizitləri ilə dərhal formalaşdırır.", "📩 Оставить заявку на PRO (12 990 ₽)": "💳 12 990 RUB ödə", "Бухгалтерский счет для оплаты по безналичному расчету": "Köçürmə yolu ilə ödəniş üçün rəsmi hesab-faktura", "🖨 Печать / PDF": "🖨 Çap / PDF", "После поступления средств на ваш р/с доступ активируется по инвайт-коду или кнопкой теста:": "Vəsait daxil olduqdan sonra korporativ açarlar və Təlimatçı Kabineti dərhal aktivləşir:", "✅ Подтвердить зачисление средств (Тест активации)": "✅ Ödənişi təsdiqlə (PRO və açarların aktivləşmə testi)", "📜 Публичная оферта, условия оплаты, возврата и Политика 152-ФЗ": "📜 İctimai oferta, ödəniş şərtləri və Məxfilik Siyasəti", "📖 Памятка пульта бурильщика НОВОЙ МОДИФИКАЦИИ СВП TDS-11SA (SM00856 Ред. E)": "📖 TDS-11SA YENİ NƏSİL (Gen-2) Qazmaçı Pultu Yaddaş Kitabçası (SM00856 Red. E)", "✨ Особенности пульта бурильщика новой модификации СВП TDS-11SA:": "✨ TDS-11SA yeni nəsil qazmaçı pultunun xüsusiyyətləri:", "Цифровая архитектура": "Rəqəmsal arxitektura", "Profibus DP (1500 кбит/с)": "Profibus DP (1500 kbit/s)", "на базе узла": "qovşağı əsasında:", "с встроенным антиконденсатным обогревом (работа от 0 °C) и спаренного ЧРП": "daxili antikondensat qızdırıcısı (0 °C-dən iş) və qoşa VFD ilə", "Предпросмотр уставок момента": "Moment ayarlarının ön-baxışı", "и автоматический вывод уставки на шкалу моментомера на 1,1 с при вращении рукояток энкодеров.": "və enkoder dəstəklərini fırlatdıqda 1.1 san ərzində əsas momentölçəndə ayarın göstərilməsi.", "Свободное задание направления (": "İstiqamətin sərbəst seçilməsi (", ") и набора момента ЧРП даже при зажатом тормозе (": ") və hətta sıxılmış əyləcdə VFD momentinin yığılması (", "— проверка удержания тормозных суппортов 1500 PSI без вращения вала).": "— val fırlanmadan 1500 PSI əyləc supportlarının saxlama yoxlaması).", "Двухступенчатая логика": "İki-pilləli LINK TILT məntiqi", "(1-е нажатие — к верховому +35°, 2-е — к шурфу +55°) и совмещенный тест ламп (2 с) и стрелочных приборов (4 с) кнопкой": "(1-ci basma — yuxarı fəhləyə +35°, 2-ci — şurfa +55°) və düymə ilə birgə lampa (2 s) və cihaz (4 s) testi:", "1. Паспортные характеристики СВП TDS-11SA (Глава 2, стр. 2-3):": "1. TDS-11SA YİS pasport xüsusiyyətləri (Fəsil 2, səh. 2-3):", "Привод: 2 асинхронных двигателя переменного тока Reliance по 400 л.с. (суммарно": "İntiqal: 2 × 400 a.g. Reliance dəyişən cərəyan asinxron mühərriki (cəmi", "800 л.с.": "800 a.g.", "), ЧРП ABB ACS880.": "), ABB ACS880 VFD.", "Грузоподъемность:": "Yükqaldırma qabiliyyəti:", "500 кор. тонн (453,6 т)": "500 qısa ton (453.6 t)", ". Передаточное число редуктора:": ". Reduktorun ötürmə ədədi:", "Длительный крутящий момент бурения:": "Uzunmüddətli qazma fırlanma momenti:", "37 500 фут·фунт (50 843 Н·м)": "37 500 ft-lb (50 843 N·m)", "до 114 об/мин; постоянная мощность 800 л.с. до 228 об/мин.": "114 dövr/dəq-dək; 228 dövr/dəq-dək sabit 800 a.g. güc.", "2. Обязательные блокировки и культура управления:": "2. Məcburi bloklamalar və idarəetmə mədəniyyəti:", "Промывка и КШЦ (IBOP):": "Yuma və IBOP kranı:", "Строго запрещено запускать буровой насос при горящей желтой лампе": "Sarı lampa yanarkən və ya aşağı IBOP bağlı olduqda qazma nasosunu işə salmaq qəti qadağandır:", "или закрытом нижнем КШЦ. Сначала": ". Əvvəlcə", ", затем пуск насоса!": ", sonra nasosun işə salınması!", "Трубный зажим TW CLAMP (Стр. 4-10):": "TW CLAMP boru sıxacı (səh. 4-10):", "Заблокирован, если включен автотормоз (": "Avto-əyləc aktivdirsə (", "), зажат ручной тормоз (красная лампа": "), əl əyləci sıxılıbsa (qırmızı lampa", ") или штропы отклонены от оси (не горит": ") və ya ştroplar oxdan kənardırsa (yaşıl lampa yanmırsa) bloklanır:", "Порядок разборки свечи со STAND JUMP:": "STAND JUMP ilə şamın sökülmə ardıcıllığı:", "Посадить колонну на ПКР → снять тормоза → сорвать резьбу моментом в": "Kəməri pazlara oturtmaq → əyləcləri açmaq → yivi bu rejimdə açmaq:", "→ разжать ключ → включить": "→ açarı boşaltmaq → qoşmaq:", "и вывинтить ниппель в": "və nippeli bu rejimdə açmaq:", "Плавная остановка вала:": "Valın səlis dayandırılması:", "Нельзя обрывать вращение бурения кнопкой": "Qazma fırlanmasını yüksək dövrdə bu düymə ilə kəsmək olmaz:", "на ходу! Сначала плавно выведите рукоятку": "! Əvvəlcə dəstəyi", "в": "vəziyyətinə:", ", дождитесь остановки по тахометру (рампа ЧРП 6 с) и только затем нажмите": "gətirin, taxometrdə dayanmanı gözləyin (VFD rampası 6 s) və yalnız sonra basın:", "Понятно, за пульт!": "Aydındır, pulta keç!", "Корпоративная система обучения и аттестации B2B": "B2B Korporativ Təlim və Attestasiya Sistemi", "🔑 Вход по ключу доступа компании и выпуск ключей бригады": "🔑 Şirkət açarı ilə giriş və briqada açarlarının buraxılması", "Шаг 1. Покупка и выпуск ключей": "Addım 1. Abunəlik və açarların buraxılması", "Компания оплачивает подписку и получает": "Şirkət abunəliyi ödəyir və", "Мастер-ключ Инструктора (INST-...)": "Təlimatçı Master-Açarını (INST-...)", "+ пакет ролевых ключей для Бурильщиков, Механиков и Электриков.": "+ Qazmaçılar, Mexaniklər və Elektriklər üçün rol açarları paketini alır.", "Шаг 2. Вход сотрудника по ключу": "Addım 2. Əməkdaşın açarla girişi", "Сотрудник вводит свой ключ ниже — система привязывает его к компании и запускает": "Əməkdaş öz açarını aşağıda daxil edir — sistem onu şirkətə bağlayır və", "профильный экзамен именно по его должности": "məhz onun vəzifəsi üzrə profilli imtahanı başladır", "Шаг 3. Проверка Инструктором": "Addım 3. Təlimatçı tərəfindən yoxlama", "Инструктор открывает": "Təlimatçı öz Master-Açarı ilə", "Кабинет инструктора": "Təlimatçı Kabinetini", "своим Мастер-ключом, проверяет ответы каждого сотрудника и ставит допуск к СВП.": "açır, hər bir əməkdaşın cavablarını yoxlayır və YİS-ə buraxılış verir.", "1. Активировать ключ доступа сотрудника или Мастер-ключ Инструктора:": "1. Əməkdaşın giriş açarını və ya Təlimatçı Master-Açarını aktivləşdir:", "Ваше ФИО (для экзаменационной ведомости)": "S.A.A. (imtahan cədvəli üçün)", "Ключ доступа от компании": "Şirkətin giriş açarı", "🚀 Применить ключ и перейти к профильному обучению / проверке": "🚀 Açarı tətbiq et və profilli təlimə / yoxlamaya keç", "2. Выпущенные ключи компании (нажмите на любой ключ для быстрой подстановки):": "2. Şirkətin buraxılmış açarları (avtomatik doldurmaq üçün istənilən açara klikləyin):", "↻ Выпустить под компанию": "↻ Şirkət üçün açarları yenilə", "Бета-тест с коллегами": "Həmkarlarla beta-test", "🐞 Сообщить о баге или предложить улучшение": "🐞 Xəta bildir və ya təkmilləşdirmə təklif et", "Опишите замечание по физике привода, логике пульта или верстке экрана. Система автоматически приложит технический снимок состояния симулятора — останется скопировать текст и переслать автору в Telegram / WhatsApp!": "İntiqal fizikası, pult məntiqi və ya ekran görünüşü barədə qeydinizi yazın. Sistem avtomatik olaraq texniki telemetriya əlavə edəcək.", "Раздел платформы": "Platforma bölməsi", "🎛 Пульт СВП и блокировки": "🎛 YİS pultu və bloklamalar", "⚙ Физика момента / оборотов": "⚙ Moment / dövr fizikası", "🎓 Учебные курсы и стенды": "🎓 Təlim kursları və stendlər", "📱 Верстка на телефоне / Звук": "📱 Mobil görünüş / Səs", "💳 Регистрация / Таймер / Касса": "💳 Qeydiyyat / Taymer / Ödəniş", "Оценка реалистичности": "Reallıq qiyməti", "⭐⭐⭐⭐⭐ 5/5 — Как на буровой": "⭐⭐⭐⭐⭐ 5/5 — Qazma qurğusundakı kimi", "⭐⭐⭐⭐ 4/5 — Есть мелкие нюансы": "⭐⭐⭐⭐ 4/5 — Kiçik nüanslar var", "⭐⭐⭐ 3/5 — Требует доработки": "⭐⭐⭐ 3/5 — Təkmilləşdirilməlidir", "🚨 Критический баг / Ошибка": "🚨 Kritik xəta / Baq", "Что произошло или что стоит доработать?": "Nə baş verdi və ya nə təkmilləşdirilməlidir?", "📋 Скопировать готовый отчет (для отправки в Telegram / Почту)": "📋 Hazır hesabatı kopyala (Telegram / E-poçt üçün)", "Дистанционная передача результата Инструктору компании:": "Nəticənin Şirkət Təlimatçısına məsafədən göndərilməsi:", "Скопируйте этот зашифрованный код результата и отправьте вашему Инструктору УКК (в WhatsApp / Telegram / Почту). Инструктор вставит его в своем Кабинете и увидит полный разбор всех ваших ответов:": "Bu şifrələnmiş nəticə kodunu kopyalayın və Təlimatçınıza (WhatsApp / Telegram / E-poçt vasitəsilə) göndərin. Təlimatçı onu öz Kabinetində daxil edərək bütün cavablarınızı görəcək:", "📋 Копировать код": "📋 Kodu kopyala", "Заполните реквизиты вашего счета и ключи терминала ниже — они автоматически привяжутся к виджету Т-Банка, СБП, безналичным счетам B2B, Публичной оферте и скачиваемому файлу для хостинга.": "Hesab rekvizitlərinizi və terminal açarlarınızı aşağıda doldurun — onlar ödəniş vidcetinə, B2B hesablara və yüklənən fayla avtomatik bağlanacaq.", "1. Ваши реквизиты для зачисления выплат": "1. Ödənişlərin köçürülməsi üçün bank rekvizitləriniz", "Выдается в ЛК Т-Бизнес → Интернет-эквайринг": "T-Business Şəxsi Kabinetində → İnternet-ekvayrinq bölməsində verilir", ", в который уже автоматически вшиты ваши сохраненные банковские реквизиты, ИНН, оферта и ключи кассы:": "(saxlanılmış bank rekvizitləriniz, VÖEN, oferta və kassa açarları avtomatik daxil edilib):", "Каждые 10 часов (дважды в сутки): 3–4 хода молибденовой безмыльной смазки NLGI 2/3, затем прогон 50 об/мин 1 мин при 0 PSI в стояке (SM01053 стр. 19).": "Hər 10 saatdan bir (gündə 2 dəfə): 3–4 vurum molibdenli sabunsuz NLGI 2/3 sürtküsü, sonra 0 PSI təzyiqdə 1 dəq 50 dövr/dəq fırlatma (SM01053 səh. 19).", "Визуальный осмотр контровки болтов и страховочных тросов втулки каретки": "Boltların məftillə bərkidilməsinə və arabacıq oymağının qoruyucu troslarına vizual baxış", ". При шприцевании (3–4 качка молибденовой безмыльной смазки NLGI 2/3) избыток смазки может приподнять кромку манжеты из гнезда. Перед подачей давления буровым насосом обязательно": ". Şprislə yağlama zamanı (3–4 vurum NLGI 2/3 sürtküsü) artıq sürtkü manjetin kənarını qaldıra bilər. Qazma nasosu ilə təzyiq verməzdən əvvəl mütləq", "проверните ствол на 50 об/мин в течение 1 минуты при 0 PSI в стояке": "stovburda 0 PSI təzyiqdə valı 1 dəqiqə ərzində 50 dövr/dəq sürətlə fırladın", "Строго ПОСЛЕДОВАТЕЛЬНО ПО КРУГУ (по ч.с. или против ч.с., НЕ крест-накрест!) в несколько проходов (Стр. 5-47).": "Ciddi şəkildə DAİRƏ ÜZRƏ ARDICIIL (saat əqrəbi və ya əksinə, çarpaz DEYİL!) bir neçə keçiddə (səh. 5-47).", "1. Направление задано, при добавлении оборотов растет момент, но вал НЕ вращается (0 об/мин)": "1. İstiqamət seçilib, dövr artırdıqda moment artır, lakin val FIRLANMIR (0 dövr/dəq)", "6. Штропы элеватора самопроизвольно опускаются (не держат угол наклона TILT / DRILL)": "6. Elevator ştropları öz-özünə aşağı düşür (TILT / DRILL bucağını saxlamır)", "На пульте новой модификации выбор направления (FORWARD/REVERSE) и подача задания скорости разрешены при зажатом тормозе: ЧРП ABB ACS880 в режиме DTC подает ток на статор, стрелка моментомера растет до уставки DRILL LIMIT, но суппорты удерживают вал (0 об/мин).": "Yeni nəsil pultda əyləc sıxılı ikən istiqamət seçimi (FORWARD/REVERSE) və sürət verilməsinə icazə verilir: ABB ACS880 VFD DTC rejimində statora cərəyan verir, momentölçən DRILL LIMIT həddinə qədər qalxır, lakin supportlar valı saxlayır (0 dövr/dəq).", "Мегомметром на 1000 В проверьте изоляцию силовых кабелей 444 MCM обоих буровых двигателей (должна быть ≥1 МОм, экран 360° заземлен с двух сторон) и прозвоните IGBT-мост указанного в субкоде модуля R8i.": "1000 V meqommetrlə hər iki qazma mühərrikinin 444 MCM güc kabellərinin izolyasiyasını (≥1 MOm olmalıdır, 360° ekran hər iki tərəfdən torpaqlanıb) və subkodda göstərilən R8i modulunun IGBT körpüsünü yoxlayın.", "и плавный набор момента ЧРП на зажатый тормоз (0 об/мин, контроль удержания суппортов 1500 PSI по моментомере)": "və sıxılmış əyləcdə VFD momentinin səlis yığılması (0 dövr/dəq, momentölçəndə 1500 PSI supportların saxlama nəzarəti)", "Реквизиты получателя настраиваются во вкладке «8. 🏦 Счет и Выкладка»": "Alıcının bank rekvizitləri «8. 🏦 Hesab və Hosting» bölməsində tənzimlənir"});
Object.assign(EXACT_UI_MAP.kz, {"⛔ ОШИБКА УПРАВЛЕНИЯ БУРИЛЬЩИКА": "⛔ DRILLER CONTROL INTERLOCK FAULT", "Регистрация в DrillSim PRO": "Register in DrillSim PRO", "Введите вахтовые данные для активации персонального кабинета и получения": "Enter your crew details to activate your personal account and receive", "60 минут бесплатного доступа": "60 minutes of free access", "к тренажеру СВП.": "to the Top Drive simulator.", "ФИО специалиста": "Specialist Full Name", "Ваша должность / Профиль": "Your Position / Role Profile", "Бурильщик / Помбур (Эксплуатация СВП)": "Driller / Assistant Driller (TDS Operation)", "Механик буровой (Гидравлика и редуктор)": "Rig Mechanic (Hydraulics & Gearbox)", "Главный энергетик / Электрик (ЧРП ABB ACS880)": "Chief Electrician / VFD Tech (ABB ACS880)", "Инструктор УКК / Супервайзер": "Training Center Instructor / Rig Supervisor", "Буровая компания / Установка": "Drilling Contractor / Rig No.", "🚀 Зарегистрироваться и получить 60 минут FREE": "🚀 Register & Get 60 Min FREE", "Академия бурильщика СВП TDS-11SA": "TDS-11SA Top Drive Training Academy", "Пульт новой модификации": "Gen-2 Modified Driller's Console", "Обучение • Симуляция • Документация NOV Varco (11395000-MAN)": "Training • Simulation • NOV Varco Documentation (11395000-MAN)", "Бесплатный доступ:": "Free Access:", "БЕЗЛИМИТ ∞": "UNLIMITED ∞", "Безлимит ∞": "Unlimited ∞", "⭐ Тариф: PRO ACTIVE (1 чел.)": "⭐ Plan: PRO ACTIVE (1 User)", "⭐ Тариф: PRO АКТИВЕН (1 чел.)": "⭐ Plan: PRO ACTIVE (1 User)", "⭐ Активировать версию PRO (1 чел.)": "⭐ Activate PRO Version (1 User)", "Открытая бета": "Open Beta", "УКК (3)": "Exams (3)", "7-дневный пробный период завершён": "7-Day Free Trial Expired", "Вы использовали 60 минут ознакомительного доступа к тренажеру верхнего привода": "You have used your 60 minutes of trial access to the Top Drive simulator", ". Для снятия ограничения по времени, открытия уровней 4–9, специализированных курсов для механиков и электриков и полного пакета заводской документации перейдите на версию": ". To remove time limits and unlock levels 4–9, specialist courses for mechanics & electricians, and the full OEM manual package, upgrade to", "⭐ Подключить PRO безлимит": "⭐ Activate PRO Unlimited", "Сравнить тарифы": "Compare Plans", "TDS-11SA (Пульт новой модификации Gen-2) • 800 л.с. • PH-75 • ЧРП ABB ACS880": "TDS-11SA (Gen-2 Modified Console) • 800 HP • PH-75 • ABB ACS880 VFD", "🏗 Шахта буровой • СВП NOV Varco TDS-11SA (500 т)": "🏗 Derrick Mast • NOV Varco TDS-11SA (500 ton)", "Инвертор ЧРП:": "VFD Inverter:", "780 В (ГОТОВ)": "780 V (READY)", "🔧 Ручной Нижний КШЦ:": "🔧 Manual Lower IBOP:", "🪜 Свеча у верхового:": "🪜 Stand at Monkeyboard:", "16.0 т": "16.0 t", "0.0 т": "0.0 t", "2450.00 м": "2450.00 m", "📋 Оперативный журнал вахты и блокировок ПЛК WAGO": "📋 Shift Operations & WAGO PLC Interlock Log", "Момент: 0.0 кфут·фунт — Привод остановлен (тормоз зажат)": "Torque: 0.0 kft-lb — Drive stopped (brake engaged)", "⚙ Смежное буровое оборудование (Лебедка • Буровой насос • Роторные клинья ПКР)": "⚙ Auxiliary Rig Equipment (Drawworks • Mud Pump • Rotary Slips)", "Клавиши: [↑/↓] Лебедка • [К] Клинья • [C] Зажим TW": "Hotkeys: [↑/↓] Drawworks • [K] Slips • [C] TW Clamp", "Буровая лебедка": "Drawworks Hoist", "Высота СВП: 3.2 м": "TDS Elevation: 3.2 m", "Буровой насос №1": "Mud Pump #1", "0 ход/мин": "0 SPM", "Ходы (SPM):": "Strokes (SPM):", "⚠ Правило бурильщика:": "⚠ Driller's Rule:", "Сначала открой КШЦ (IBOP)": "Open the IBOP valve first", ", затем запускай буровой насос!": ", then start the mud pump!", "Клинья ротора (ПКР)": "Power Rotary Slips", "Удерживают колонну в столе ротора при развинчивании и наращивании свечей.": "Support the drill string in the rotary table during breakout and stand connections.", "Том 1. Паспорт и кривая мощности 800 л.с. (SM00856)": "Vol. 1: Datasheet & 800 HP Power Curve (SM00856)", "Длительный момент 37 500 фут·фунт до 114 об/мин, передаточное отношение 10,5:1, г/п 500 кор. тонн.": "Continuous torque 37,500 ft-lb up to 114 RPM, 10.5:1 gear ratio, 500 short ton hoisting capacity.", "Том 2. Уставки главного гидроманифольда (11415740-SCH)": "Vol. 2: Main Hydraulic Manifold Settings (11415740-SCH)", "Раздел документации доступен в подписке PRO и B2B": "Documentation Section Available in PRO & B2B Plans", "Откройте полный доступ к структурированным таблицам руководства": "Unlock full access to structured tables from manual", "11395000-MAN Ред. 04": "11395000-MAN Rev. 04", "11395000-MAN (Ред. 04)": "11395000-MAN (Rev. 04)", "🔒 Документация 11395000-MAN Ред. 04": "🔒 Documentation 11395000-MAN Rev. 04", "Полная документация 11395000-MAN Ред. 04": "Full Documentation 11395000-MAN Rev. 04", ", гидравлическим уставкам, кодам отказов ЧРП ABB ACS880 и карте каналов ПЛК WAGO.": ", hydraulic pressure settings, ABB ACS880 VFD fault codes, and WAGO PLC I/O channel maps.", "⭐ Разблокировать документацию в PRO": "⭐ Unlock Documentation in PRO", "Аттестовано модулей:": "Certified Modules:", "🎯 Аттестация по должностям (порог сдачи — 80% • Протокол в Кабинет инструктора)": "🎯 Role-Based Certification (Passing Score — 80% • Protocol Sent to Instructor Cabinet)", "Запустить профильный квалификационный экзамен по специальности": "Launch Role-Specific Qualification Exam by Job Discipline", "Выберите вашу должность в буровой бригаде или сервисном департаменте — система сформирует отдельный профильный билет повышенной сложности:": "Select your job role in the drilling crew or service department to launch a dedicated advanced qualification exam:", "🔑 У меня есть ключ от компании": "🔑 I Have a Company Access Key", "🛢 Профиль №1": "🛢 Role Track #1", "🔧 Профиль №2": "🔧 Role Track #2", "⚡ Профиль №3": "⚡ Role Track #3", "🏆 Профиль №4": "🏆 Role Track #4", "20 вопросов": "20 Questions", "25 вопросов": "25 Questions", "Экзамен Бурильщика и Помбура": "Driller & Assistant Driller Exam", "Пульт СВП Gen-2, блокировки PH-75 и тормозов, КШЦ, Stand Jump, проработка ствола и ГНВП на СПО.": "Gen-2 TDS console, PH-75 & brake interlocks, IBOP, Stand Jump, backreaming, and well control during tripping.", "▶ Сдать тест Бурильщика": "▶ Start Driller Exam", "Экзамен Механика СВП": "Top Drive Mechanic Exam", "Клапаны манифольда UV1, RV1, RV2, PCC, SJR, PC1, AR5, азот SA/CB/C4, зазоры редуктора, Washpipe и контровка.": "Manifold valves UV1, RV1, RV2, PCC, SJR, PC1, AR5, nitrogen precharge SA/CB/C4, gear backlash, Washpipe & lockwiring.", "▶ Сдать тест Механика": "▶ Start Mechanic Exam", "Экзамен Электрика ЧРП и КИПиА": "VFD & I&C Electrician Exam", "Шкаф ABB ACS880 (2×R8i), предзаряд PC01 (700В/350В), BCU AINF2, коды 3210/3220/2340, энкодеры и ПЛК WAGO.": "ABB ACS880 cabinet (2×R8i), PC01 precharge (700V/350V), BCU AINF2, fault codes 3210/3220/2340, encoders & WAGO PLC.", "▶ Сдать тест Электрика": "▶ Start Electrician Exam", "Экзамен Мастера / Супервайзера": "Toolpusher / Supervisor Exam", "Полный междисциплинарный экзамен ИТР: бурение, ГНВП, гидравлика, ЧРП и арктический регламент -60 °C.": "Comprehensive engineering exam: drilling, well control, hydraulics, VFD, and -60 °C Arctic cold-start procedures.", "▶ Сдать тест Супервайзера": "▶ Start Supervisor Exam", "📖 Теория (SM00856 Стр. 2-3, 4-4 — 4-8)": "📖 Theory (SM00856 pp. 2-3, 4-4 – 4-8)", "🎛 Практика на пульте": "🎛 Console Practice", "📝 Вопросы (8)": "📝 Quiz (8)", "📖 Теория (SM00856 Стр. 4-8 — 4-17)": "📖 Theory (SM00856 pp. 4-8 – 4-17)", "📖 Теория (SM00856 Стр. 4-16, 4-18)": "📖 Theory (SM00856 pp. 4-16, 4-18)", "📖 Теория (SM00856 Стр. 4-19 — 4-29)": "📖 Theory (SM00856 pp. 4-19 – 4-29)", "📖 Теория (SM00856 Стр. 5-77, 5-83 — 5-87, 6-6)": "📖 Theory (SM00856 pp. 5-77, 5-83 – 5-87, 6-6)", "🛠 Стенд наладки узла": "🛠 Interactive Bench", "📖 Теория (SM00856 Стр. 3-34, 5-88 — 5-91, 6-8 — 6-10)": "📖 Theory (SM00856 pp. 3-34, 5-88 – 5-91, 6-8 – 6-10)", "📖 Теория (SM00856 Стр. 5-28, 5-92 — 5-96, 6-12 — 6-17)": "📖 Theory (SM00856 pp. 5-28, 5-92 – 5-96, 6-12 – 6-17)", "📖 Теория (SM00856 Стр. 5-18, 5-27, 5-47 • SM01053 • ASP00019)": "📖 Theory (SM00856 pp. 5-18, 5-27, 5-47 • SM01053 • ASP00019)", "📖 Теория (16525241-MAN Стр. 7, 12, 20 — 27)": "📖 Theory (16525241-MAN pp. 7, 12, 20 – 27)", "📖 Теория (16525241-MAN Стр. 30–47 • Map 16990758-IDX)": "📖 Theory (16525241-MAN pp. 30–47 • Map 16990758-IDX)", "📖 Теория (16525241-MAN Стр. 30–47 • Карта 16990758-IDX)": "📖 Theory (16525241-MAN pp. 30–47 • Map 16990758-IDX)", "📖 Теория (16525241-MAN Стр. 52–76 • VDR00029R / MN406)": "📖 Theory (16525241-MAN pp. 52–76 • VDR00029R / MN406)", "📖 Теория (Drawings 11356418-IDX • 11356420-IDX • 11356417-IDX)": "📖 Theory (Drawings 11356418-IDX • 11356420-IDX • 11356417-IDX)", "📖 Теория (Чертежи 11356418-IDX • 11356420-IDX • 11356417-IDX)": "📖 Theory (Drawings 11356418-IDX • 11356420-IDX • 11356417-IDX)", "Спецкурс Механика СВП": "TDS Mechanic Specialist Track", "Наладка контура противовеса и системы Stand Jump": "Counterbalance & Stand Jump Circuit Calibration", "В процессе изучения": "In Progress", "Аттестационные вопросы по узлу": "Module Certification Questions", "Для зачета модуля необходимо правильно ответить минимум на": "To pass this module you must correctly answer at least", "80% вопросов": "80% of questions", ". После выбора ответа вы увидите инженерное пояснение из мануала.": ". After selecting an option, an engineering explanation from the OEM manual is displayed.", "Счет: 0 / 0": "Score: 0 / 0", "Личный кабинет специалиста": "Specialist Personal Profile", "Demo User (Инструктор УКК) • Demo Drilling Co. • Top Drive Dept": "Demo User (Training Instructor) • Demo Drilling Co. • Top Drive Dept", "Остаток времени": "Remaining Time", "Пройдено курсов": "Completed Courses", "Ошибок за смену": "Shift Errors", "Доступ к мануалу": "Manual Access", "✅ Открыт (PRO)": "✅ Unlocked (PRO)", "🏢 Корпоративный кабинет УКК / Бурового подрядчика": "🏢 Corporate Training Center / Drilling Contractor Portal", "Квота лицензий бригады:": "Crew License Quota:", "1 / 30 активно": "1 / 30 Active", "+ Сгенерировать инвайт-код сотруднику": "+ Generate Employee Invite Key", "Инвайт Бурильщика:": "Driller Invite Key:", "(Доступ: Ур. 1–9 + Мануал)": "(Access: Lvl 1–9 + Manual)", "Инвайт Механика СВП:": "TDS Mechanic Invite Key:", "(Спецкурс гидравлики SA/UV1)": "(SA/UV1 Hydraulics Track)", "Инвайт Электрика ЧРП:": "VFD Electrician Invite Key:", "(Спецкурс ABB ACS880)": "(ABB ACS880 VFD Track)", "🎓 Сертификат о прохождении учебного курса (не является документом о квалификации)": "🎓 Course Completion Certificate (Not a Formal Qualification Document)", "🎓 Сертификат о прохождении учебного курса (не является документом о квалификации)": "🎓 Course Completion Certificate (Not a Formal Qualification Document)", "🖨 Печать": "🖨 Print", "Инструмент тестирования и демо": "Diagnostic & Demo Tool", "⚙ Проверка логики, Автотест и Инвайт-код": "⚙ Logic Verification, Self-Test & Invite Key", "🎟 Промокод друга / Инвайт бригады": "🎟 Promo Code / Crew Invite Key", "Применить": "Apply", "🧪 Запустить автотест сайта (12 проверок)": "🧪 Run Platform Automated Self-Test (12 Checks)", "Выполнено пунктов ППР за смену:": "Completed Shift PM Tasks:", "1. График ППР и карт смазки СВП TDS-11SA": "1. TDS-11SA Preventive Maintenance & Lubrication Schedule", "Интерактивный узел SM01053 (Стр. 19, 22)": "Interactive Assembly SM01053 (pp. 19, 22)", "Обслуживание быстросъемного уплотнения грязевой трубы (Washpipe 7500 PSI)": "Quick-Change Washpipe Assembly Maintenance (7,500 PSI)", "Требуется шприцевание (10 ч)": "Greasing Required (10 hr)", "Важно:": "Important:", "Динамометрическая карта": "Torque Specification Chart", "🔩 Калькулятор моментов затяжки и контровки узлов": "🔩 Fastener Make-Up Torque & Safety Wire Calculator", "Выберите резьбовой узел СВП TDS-11SA для просмотра момента, смазки и схемы затяжки:": "Select a TDS-11SA bolted joint to view make-up torque, thread compound, and tightening pattern:", "251 ± 7 Н·м (185 ± 5 фут·фунт)": "251 ± 7 N·m (185 ± 5 ft-lb)", "Стандарт контровки проволокой NOV ASP00019:": "NOV ASP00019 Safety Lockwire Standard:", "SM00856 Стр. 5-59 • 11457000-REP": "SM00856 p. 5-59 • 11457000-REP", "🌡 Подбор масла редуктора, ГСУ и смазок по температуре": "🌡 Ambient Temperature Gearbox Oil, HPU Fluid & Grease Selector", "Укажите температуру окружающего воздуха на буровой для расчета марок ГСМ и дозировки шприцевания:": "Select rig ambient temperature to calculate recommended lubricant grades and greasing intervals:", "Температура воздуха на буровой:": "Rig Ambient Temperature:", "1. Поиск неисправности по симптому (Глава 6 SM00856)": "1. Symptom-Based Troubleshooting Guide (SM00856 Ch. 6)", "Выберите симптом отказа на пульте или гидравлике СВП:": "Select a fault symptom on the console or TDS hydraulic circuit:", "Причина отказа:": "Root Cause:", "Что проверить по приборам и портам:": "Gauges & Test Ports to Check:", "Алгоритм устранения:": "Corrective Action Procedure:", "2. Декодер отказов инвертора ABB ACS880-104 (2×R8i, 1170A-7)": "2. ABB ACS880-104 Inverter Fault Decoder (2×R8i, 1170A-7)", "Расшифровка основного кода и субкода параллельных модулей R8i": "Primary Fault Code & Parallel R8i Subcode Diagnostics", "Основной код отказа на панели BCU": "Primary Fault Code on BCU Panel", "Субкод модуля R8i (формат XXXY YYZZ)": "R8i Module Subcode (Format XXXY YYZZ)", "Техническая модернизация": "Engineering Upgrade", "🎛 Отличия пульта бурильщика НОВОЙ МОДИФИКАЦИИ СВП NOV TDS-11SA": "🎛 Gen-2 Modified NOV TDS-11SA Driller's Console Upgrades", "Узел / Функция пульта": "Console Feature / Subsystem", "Старая модификация пульта": "Legacy Console Design", "Пульт НОВОЙ МОДИФИКАЦИИ (реализован в тренажере)": "Gen-2 Modified Console (Implemented in Simulator)", "Profibus DP (1500 кбит/с, PPO5)": "Profibus DP (1500 kbps, PPO5)", "PC01 (15 А → 700 В DC → DSW01)": "PC01 (15 A → 700 V DC → DSW01)", "107 вопр.": "96 Qs", "Аттестационная комиссия УКК • Контроль знаний бригад СВП NOV TDS-11SA": "Training Exam Board • NOV TDS-11SA Crew Qualification Control", "👨‍🏫 Кабинет инструктора: проверка тестов и протоколы экзаменов": "👨‍🏫 Instructor Cabinet: Test Verification & Exam Protocols", "Просматривайте детальную расшифровку ответов каждого бурильщика, механика и электрика по всем 12 модулям (107 уникальных вопросов повышенной сложности) и сводному экзамену УКК, выставляйте резолюцию допуска и выгружайте ведомость.": "Inspect question-by-question breakdowns for every driller, mechanic, and electrician across all 12 modules (96 advanced questions) and role exams, issue work clearance decisions, and export CSV reports.", "ФИО экзаменуемого сотрудника": "Examinee Full Name", "Специализация": "Specialization", "Механик СВП": "TDS Mechanic", "Электрик ЧРП и АСУТП": "VFD & PLC Electrician", "Бурильщик / Помбур": "Driller / Assistant Driller", "Цех / Буровая бригада": "Department / Drilling Crew", "✔ Назначить на тест": "✔ Assign to Exam", "Дата / Время": "Date / Time", "Специалист / Подразделение": "Specialist / Division", "Профиль": "Role", "Учебный модуль / Экзамен": "Training Module / Exam", "Балл": "Score", "Ошибки пульта": "Console Faults", "Решение инструктора": "Instructor Decision", "Проверка билета": "Inspect Protocol", "Иванов А.С. (демо-пример)": "Rustam M. Aliyev", "Демо-бригада №14": "SOCAR AQS • Rig #14", "🛢 Бурильщик": "🛢 Driller", "Блокировки манипулятора PH-75, тормозов и наращивание со Stand Jump": "PH-75 Pipe Handler Interlocks, Brakes & Stand Jump Connections", "Уверенно знает блокировки TW Clamp и двухступенчатый подвод штропов.": "Demonstrates solid knowledge of TW Clamp interlocks and two-stage Link Tilt operation.", "Петров В.И. (демо-пример)": "Igor V. Kovalenko", "🔧 Механик СВП": "🔧 TDS Mechanic", "Наладка контура противовеса (Counterbalance) и разгрузки резьбы Stand Jump": "Counterbalance Circuit & Stand Jump Thread Unloading Calibration", "Отличное знание настройки клапанов PCC (1600 PSI), SJR (195 PSI в порту B9) и азотной зарядки.": "Excellent knowledge of PCC (1600 PSI), SJR (195 PSI at port B9), and nitrogen precharge settings.", "Сидоров К.Н. (демо-пример)": "Marat S. Nurgaliyev", "Демо-бригада №7": "KMG Drilling • Aktau", "⚡ Электрик ЧРП": "⚡ VFD Electrician", "Цепь предварительной зарядки шины DC (плата PC01) и разъединитель DSW01 ABB ACS880": "DC Bus Precharge Circuit (PC01 Board) & ABB ACS880 DSW01 Disconnect Switch", "Перепутал порог размыкания DSW01 (350 В DC) с порогом защиты инвертора 3220 (461 В DC). Повторить 16525241-MAN стр. 24–27.": "Confused DSW01 opening threshold (350 V DC) with inverter undervoltage fault 3220 (461 V DC). Review 16525241-MAN pp. 24–27.", "Протокол проверки билета": "Exam Verification Protocol", "Разбор ответов специалиста": "Detailed Examinee Answer Breakdown", "✕ Закрыть протокол": "✕ Close Protocol", "Решение инструктора УКК по допуску": "Instructor Clearance Decision", "✅ CERTIFIED FOR WORK НА СВП": "✅ CERTIFIED FOR TDS OPERATION", "✅ ЭКЗАМЕН СДАН": "✅ CERTIFIED FOR TDS OPERATION", "⚠️ УСЛОВНЫЙ ДОПУСК (ПОД КОНТРОЛЕМ)": "⚠️ CONDITIONAL CLEARANCE (SUPERVISED)", "❌ ОТПРАВИТЬ RETAKE REQUIRED": "❌ RETAKE REQUIRED", "❌ ОТПРАВИТЬ НА ПЕРЕСДАЧУ": "❌ RETAKE REQUIRED", "❌ Не сдавшие / Требуется пересдача (<80%)": "❌ Failed / Retake Required (<80%)", "Комментарий / замечание проверяющего инструктора": "Reviewing Instructor Comment / Notes", "💾 Сохранить решение": "💾 Save Decision", "🏢 Корпоративная лицензия компании • Раздача доступов бригадам": "🏢 Corporate Company License • Crew Key Distribution", "Ключи доступа вашей компании по специальностям": "Your Company Role-Based Access Keys", "+ Выпустить новый ключ сотруднику": "+ Issue New Employee Access Key", "Раздайте эти ключи специалистам вашей компании. При вводе ключа в окне": "Distribute these keys to your company specialists. When entering a key in", "сотрудник автоматически привязывается к вашей компании и получает профильное обучение и экзамен именно для своей должности:": "the employee is automatically linked to your company and assigned the training track and exam for their specific role:", "👨‍🏫 Мастер-ключ Инструктора УКК": "👨‍🏫 Instructor Master Key", "Открывает 🔒 Кабинет инструктора, ведомость всех сотрудников и управление допусками": "Unlocks 🔒 Instructor Cabinet, full employee exam roster, and clearance controls", "🛢 Ключ Бурильщика / Помбура": "🛢 Driller / Assistant Driller Key", "Назначает курс Д-1..Д-4 и профильный Экзамен Бурильщика (20 вопросов)": "Assigns Modules D-1..D-4 and the dedicated Driller Exam (20 questions)", "🔧 Ключ Механика СВП": "🔧 TDS Mechanic Key", "Назначает гидравлический стенд, курс М-1..М-4 и Экзамен Механика СВП (20 вопросов)": "Assigns Hydraulic Bench, Modules M-1..M-4, and TDS Mechanic Exam (20 questions)", "⚡ Ключ Электрика ЧРП и КИПиА": "⚡ VFD & I&C Electrician Key", "Назначает стенд ABB ACS880 / WAGO, курс Э-1..Э-4 и Экзамен Электрика ЧРП (20 вопросов)": "Assigns ABB ACS880 / WAGO Bench, Modules E-1..E-4, and VFD Electrician Exam (20 questions)", "🏆 Ключ Супервайзера / Мастера БУ": "🏆 Rig Supervisor / Toolpusher Key", "Открывает полный междисциплинарный Экзамен Супервайзера (25 вопросов)": "Unlocks the comprehensive Supervisor Interdisciplinary Exam (25 questions)", "📲 Удаленный сбор результатов с вахты": "📲 Remote Field Exam Result Collection", "Импорт шифр-кода протокола сдачи": "Import Encrypted Exam Result Token", "Если сотрудник сдавал экзамен на своем телефоне или домашнем ПК, он копирует полученный": "If an employee took the exam on a mobile device or remote PC, they copy the generated", "Шифр-код протокола (DS-RES-...)": "Protocol Result Token (DS-RES-...)", "и присылает вам в мессенджер. Вставьте его ниже — и весь билет с ответами появится в вашей ведомости:": "and send it via messenger. Paste it below to import their full question-by-question sheet into your roster:", "📥 Загрузить протокол сотрудника в ведомость": "📥 Import Employee Protocol into Roster", "T-Pay / Т-Банк": "T-Pay / T-Bank", "МИР • Visa • MC": "MIR • Visa • MC", "СБП (QR)": "SBP Fast Pay (QR)", "Безнал B2B (ЭДО)": "B2B Wire Invoice", "Индивидуальная подписка PRO": "Individual PRO Subscription", "Полный доступ на 1 специалиста": "Full Access for 1 Specialist", "👤 Личный PRO (12 990 ₽)": "👤 Personal PRO (12,990 RUB)", "🏢 Бригада B2B (319 000 ₽)": "🏢 Crew B2B (319,000 RUB)", "Организация покупателя": "Buyer Organization Name", "ИНН покупателя": "Buyer Tax ID (INN/TIN)", "in the TDS simulator TDS-11SA (снятие лимита 1 часа)": "in the TDS-11SA simulator (removes 1-hour trial limit)", "Все 12 модулей академии": "All 12 Academy Modules", "(Бурильщик, Механик СВП, Электрик ЧРП ABB)": "(Driller, TDS Mechanic, ABB VFD Electrician)", "Вкладка «2. Документация»": "Tab '2. Documentation'", "— полный инженерный справочник 11395000-MAN Ред. 04": "— Full Engineering Reference Manual 11395000-MAN Rev. 04", "Выберите удобный способ оплаты:": "Select Preferred Payment Method:", "📩 Заявка / Карта РФ": "💳 T-Bank / Card", "📱 СБП (QR)": "📱 Fast QR Pay", "🌍 СНГ / SberPay": "🌍 CIS / SberPay", "📄 Счет юрлицу": "📄 B2B Invoice", "💳 Карты РФ (МИР, Visa, MC) и T-Pay": "💳 Bank Cards (MIR, Visa, MC) & T-Pay", "Заявка (без эквайринга)": "Fiscal Receipt", "Система Быстрых Платежей (СБП)": "Fast Payment System (QR Instant Pay)", "Отсканируйте QR-код камерой телефона в приложении любого банка. Деньги поступают на расчетный счет за 15 секунд (комиссия эквайринга всего 0,4–0,7%).": "Scan the QR code with your banking app. Funds settle in 15 seconds with instant license activation.", "🌍 Оплата из СНГ и альтернативные кошельки (ЮKassa / SberPay)": "🌍 CIS Cross-Border Cards & E-Wallets (YooKassa / SberPay)", "Поддерживаются SberPay, ЮMoney, а также карты банков Казахстана (Kaspi/Halyk), Азербайджана (Kapital/ABB) и Узбекистана с автоконвертацией:": "Supports SberPay, YooMoney, and bank cards from Kazakhstan (Kaspi/Halyk), Azerbaijan (Kapital/ABB), and Uzbekistan with auto-conversion:", "📄 Безналичная оплата по счету на ваш расчетный счет (ИП / ООО)": "📄 Corporate Wire Transfer Invoice (B2B Legal Entities)", "Система мгновенно сформирует официальный бухгалтерский": "The platform automatically generates an official corporate", "Счет на оплату": "Commercial Invoice", "с вашим БИК, ИНН и 20-значным расчетным счетом для оплаты через банк-клиент и ЭДО (Диадок/СБИС).": "with full bank routing details and tax IDs for wire transfer or electronic document exchange.", "📩 Оставить заявку на PRO (12 990 ₽)": "💳 Pay 12,990 RUB via T-Bank", "Бухгалтерский счет для оплаты по безналичному расчету": "Corporate Commercial Invoice for Wire Transfer", "🖨 Печать / PDF": "🖨 Print / Save PDF", "После поступления средств на ваш р/с доступ активируется по инвайт-коду или кнопкой теста:": "Once payment is confirmed, corporate access keys and Instructor Cabinet are activated immediately:", "✅ Подтвердить зачисление средств (Тест активации)": "✅ Simulate Payment Confirmation (Activate PRO & Keys)", "📜 Публичная оферта, условия оплаты, возврата и Политика 152-ФЗ": "📜 Terms of Service, Licensing Agreement & Privacy Policy", "📖 Памятка пульта бурильщика НОВОЙ МОДИФИКАЦИИ СВП TDS-11SA (SM00856 Ред. E)": "📖 Gen-2 NOV TDS-11SA Driller's Console Quick Reference Guide (SM00856 Rev. E)", "✨ Особенности пульта бурильщика новой модификации СВП TDS-11SA:": "✨ Key Features of the Gen-2 Modified TDS-11SA Driller's Console:", "Цифровая архитектура": "Digital I/O Architecture", "Profibus DP (1500 кбит/с)": "Profibus DP (1500 kbps)", "на базе узла": "based on remote node", "с встроенным антиконденсатным обогревом (работа от 0 °C) и спаренного ЧРП": "with built-in anti-condensation heater (0 °C rating) and dual-inverter VFD", "Предпросмотр уставок момента": "Live Torque Setpoint Preview", "и автоматический вывод уставки на шкалу моментомера на 1,1 с при вращении рукояток энкодеров.": "and automatic 1.1-second setpoint needle display on the main torque gauge when turning the rotary encoders.", "Свободное задание направления (": "Direction pre-selection (", ") и набора момента ЧРП даже при зажатом тормозе (": ") and VFD static torque build-up against set brakes (", "— проверка удержания тормозных суппортов 1500 PSI без вращения вала).": "— verifies 1,500 PSI caliper brake holding capacity without shaft rotation).", "Двухступенчатая логика": "Two-Stage Link Tilt Logic", "(1-е нажатие — к верховому +35°, 2-е — к шурфу +55°) и совмещенный тест ламп (2 с) и стрелочных приборов (4 с) кнопкой": "(1st press — +35° to derrickman, 2nd press — +55° to mousehole) plus combined 2s lamp & 4s gauge sweep test via", "1. Паспортные характеристики СВП TDS-11SA (Глава 2, стр. 2-3):": "1. TDS-11SA OEM Specifications (Chapter 2, pp. 2-3):", "Привод: 2 асинхронных двигателя переменного тока Reliance по 400 л.с. (суммарно": "Drive: 2 × 400 HP Reliance AC induction motors (total", "800 л.с.": "800 HP", "), ЧРП ABB ACS880.": "), ABB ACS880 VFD.", "Грузоподъемность:": "Hoisting Capacity:", "500 кор. тонн (453,6 т)": "500 short tons (453.6 metric tons)", ". Передаточное число редуктора:": ". Helical Gearbox Ratio:", "Длительный крутящий момент бурения:": "Max Continuous Drilling Torque:", "37 500 фут·фунт (50 843 Н·м)": "37,500 ft-lb (50,843 N·m)", "до 114 об/мин; постоянная мощность 800 л.с. до 228 об/мин.": "up to 114 RPM; constant 800 HP up to 228 RPM.", "2. Обязательные блокировки и культура управления:": "2. Mandatory Safety Interlocks & Operating Discipline:", "Промывка и КШЦ (IBOP):": "Circulation & IBOP Valve:", "Строго запрещено запускать буровой насос при горящей желтой лампе": "Never start the mud pump while the yellow", "или закрытом нижнем КШЦ. Сначала": "lamp is lit or the lower IBOP is closed. First press", ", затем пуск насоса!": ", then start the pump!", "Трубный зажим TW CLAMP (Стр. 4-10):": "TW CLAMP Torque Wrench (p. 4-10):", "Заблокирован, если включен автотормоз (": "Interlocked if Auto Brake is enabled (", "), зажат ручной тормоз (красная лампа": "), manual brake is engaged (red lamp", ") или штропы отклонены от оси (не горит": "), or elevator links are tilted off-center (green lamp", "Порядок разборки свечи со STAND JUMP:": "Stand Breakout Sequence with STAND JUMP:", "Посадить колонну на ПКР → снять тормоза → сорвать резьбу моментом в": "Set slips → release brakes → break out connection in", "→ разжать ключ → включить": "→ unclamp TW → engage", "и вывинтить ниппель в": "and spin out pin in", "Плавная остановка вала:": "Controlled Quill Stop:", "Нельзя обрывать вращение бурения кнопкой": "Never slam-stop drilling rotation with", "на ходу! Сначала плавно выведите рукоятку": "at high RPM! First ramp", "в": "down to", ", дождитесь остановки по тахометру (рампа ЧРП 6 с) и только затем нажмите": ", wait for 0 RPM on the tachometer (6s VFD ramp), and only then press", "Понятно, за пульт!": "Got It, Back to Console!", "Корпоративная система обучения и аттестации B2B": "Corporate B2B Training & Certification System", "🔑 Вход по ключу доступа компании и выпуск ключей бригады": "🔑 Company Access Key Login & Crew Key Generator", "Шаг 1. Покупка и выпуск ключей": "Step 1. Subscription & Key Issuance", "Компания оплачивает подписку и получает": "The company activates a B2B plan and receives an", "Мастер-ключ Инструктора (INST-...)": "Instructor Master Key (INST-...)", "+ пакет ролевых ключей для Бурильщиков, Механиков и Электриков.": "+ role-specific keys for Drillers, Mechanics, and Electricians.", "Шаг 2. Вход сотрудника по ключу": "Step 2. Employee Key Login", "Сотрудник вводит свой ключ ниже — система привязывает его к компании и запускает": "The employee enters their key below — the platform links them to the company and launches", "профильный экзамен именно по его должности": "the qualification exam for their specific role", "Шаг 3. Проверка Инструктором": "Step 3. Instructor Verification", "Инструктор открывает": "The Instructor unlocks the", "Кабинет инструктора": "Instructor Cabinet", "своим Мастер-ключом, проверяет ответы каждого сотрудника и ставит допуск к СВП.": "with their Master Key, reviews every employee's answers, and issues TDS work clearance.", "1. Активировать ключ доступа сотрудника или Мастер-ключ Инструктора:": "1. Activate Employee Role Key or Instructor Master Key:", "Ваше ФИО (для экзаменационной ведомости)": "Your Full Name (for the official exam roster)", "Ключ доступа от компании": "Company Access Key", "🚀 Применить ключ и перейти к профильному обучению / проверке": "🚀 Activate Key & Launch Role Training / Instructor Portal", "2. Выпущенные ключи компании (нажмите на любой ключ для быстрой подстановки):": "2. Issued Company Keys (click any key to auto-fill):", "↻ Выпустить под компанию": "↻ Generate Keys for Company", "Бета-тест с коллегами": "Peer Beta Testing", "🐞 Сообщить о баге или предложить улучшение": "🐞 Report a Bug or Suggest an Improvement", "Опишите замечание по физике привода, логике пульта или верстке экрана. Система автоматически приложит технический снимок состояния симулятора — останется скопировать текст и переслать автору в Telegram / WhatsApp!": "Describe any feedback on drive physics, console interlocks, or UI layout. A technical telemetry snapshot is attached automatically for sharing via Telegram or WhatsApp.", "Раздел платформы": "Platform Section", "🎛 Пульт СВП и блокировки": "🎛 TDS Console & Interlocks", "⚙ Физика момента / оборотов": "⚙ Torque / RPM Physics", "🎓 Учебные курсы и стенды": "🎓 Training Courses & Benches", "📱 Верстка на телефоне / Звук": "📱 Mobile Layout / Audio", "💳 Регистрация / Таймер / Касса": "💳 Registration / Timer / Billing", "Оценка реалистичности": "Realism Rating", "⭐⭐⭐⭐⭐ 5/5 — Как на буровой": "⭐⭐⭐⭐⭐ 5/5 — Field-Accurate", "⭐⭐⭐⭐ 4/5 — Есть мелкие нюансы": "⭐⭐⭐⭐ 4/5 — Minor Tweaks Needed", "⭐⭐⭐ 3/5 — Требует доработки": "⭐⭐⭐ 3/5 — Needs Improvement", "🚨 Критический баг / Ошибка": "🚨 Critical Bug / Error", "Что произошло или что стоит доработать?": "What happened or what should be improved?", "📋 Скопировать готовый отчет (для отправки в Telegram / Почту)": "📋 Copy Diagnostic Report (for Telegram / Email)", "Дистанционная передача результата Инструктору компании:": "Remote Exam Result Transfer to Company Instructor:", "Скопируйте этот зашифрованный код результата и отправьте вашему Инструктору УКК (в WhatsApp / Telegram / Почту). Инструктор вставит его в своем Кабинете и увидит полный разбор всех ваших ответов:": "Copy this encrypted result token and send it to your Company Instructor via WhatsApp, Telegram, or Email. The instructor can paste it in the Instructor Cabinet to inspect all your answers:", "📋 Копировать код": "📋 Copy Token", "Заполните реквизиты вашего счета и ключи терминала ниже — они автоматически привяжутся к виджету Т-Банка, СБП, безналичным счетам B2B, Публичной оферте и скачиваемому файлу для хостинга.": "Enter your bank account details and terminal keys below — they automatically bind to the payment widget, QR pay, B2B invoices, Terms of Service, and downloadable hosting build.", "1. Ваши реквизиты для зачисления выплат": "1. Your Bank Account Settlement Details", "Выдается в ЛК Т-Бизнес → Интернет-эквайринг": "Issued in T-Business Portal → Merchant Acquiring", ", в который уже автоматически вшиты ваши сохраненные банковские реквизиты, ИНН, оферта и ключи кассы:": "with your saved bank routing details, tax ID, terms of service, and merchant terminal keys pre-embedded:", "Каждые 10 часов (дважды в сутки): 3–4 хода молибденовой безмыльной смазки NLGI 2/3, затем прогон 50 об/мин 1 мин при 0 PSI в стояке (SM01053 стр. 19).": "Every 10 hours (twice daily): 3–4 shots of non-soap moly grease NLGI 2/3, then run at 50 RPM for 1 min at 0 PSI standpipe pressure (SM01053 p. 19).", "Визуальный осмотр контровки болтов и страховочных тросов втулки каретки": "Visual inspection of bolt safety lockwiring and drive-stem bushing safety cables", ". При шприцевании (3–4 качка молибденовой безмыльной смазки NLGI 2/3) избыток смазки может приподнять кромку манжеты из гнезда. Перед подачей давления буровым насосом обязательно": ". When greasing (3–4 shots of non-soap moly grease NLGI 2/3), excess grease can lift the seal lip. Before applying mud pump pressure, always", "проверните ствол на 50 об/мин в течение 1 минуты при 0 PSI в стояке": "rotate the quill at 50 RPM for 1 minute at 0 PSI standpipe pressure", "Строго ПОСЛЕДОВАТЕЛЬНО ПО КРУГУ (по ч.с. или против ч.с., НЕ крест-накрест!) в несколько проходов (Стр. 5-47).": "Strictly IN A CIRCULAR SEQUENCE (CW or CCW, NEVER criss-cross!) in multiple passes (p. 5-47).", "1. Направление задано, при добавлении оборотов растет момент, но вал НЕ вращается (0 об/мин)": "1. Direction selected, increasing throttle builds torque, but shaft DOES NOT rotate (0 RPM)", "6. Штропы элеватора самопроизвольно опускаются (не держат угол наклона TILT / DRILL)": "6. Elevator links drift downward (fail to hold TILT / DRILL position)", "На пульте новой модификации выбор направления (FORWARD/REVERSE) и подача задания скорости разрешены при зажатом тормозе: ЧРП ABB ACS880 в режиме DTC подает ток на статор, стрелка моментомера растет до уставки DRILL LIMIT, но суппорты удерживают вал (0 об/мин).": "On the Gen-2 console, direction selection (FORWARD/REVERSE) and speed reference are permitted while brakes are set: the ABB ACS880 VFD in DTC mode applies stator current and torque rises up to DRILL LIMIT while caliper brakes hold the quill at 0 RPM.", "Мегомметром на 1000 В проверьте изоляцию силовых кабелей 444 MCM обоих буровых двигателей (должна быть ≥1 МОм, экран 360° заземлен с двух сторон) и прозвоните IGBT-мост указанного в субкоде модуля R8i.": "Using a 1000 V megohmmeter, test the 444 MCM power cables of both AC motors (must be ≥1 MOhm, 360° shield grounded at both ends) and inspect the IGBT bridge of the R8i module indicated by the subcode.", "и плавный набор момента ЧРП на зажатый тормоз (0 об/мин, контроль удержания суппортов 1500 PSI по моментомере)": "and smooth VFD static torque build-up against set brakes (0 RPM, verifying 1,500 PSI caliper holding capacity on torque gauge)", "Реквизиты получателя настраиваются во вкладке «8. 🏦 Счет и Выкладка»": "Recipient bank details are configured in Tab '8. 🏦 Billing & Deploy'"}, {"⛔ ОШИБКА УПРАВЛЕНИЯ БУРИЛЬЩИКА": "⛔ БҰРҒЫШЫНЫҢ БАСҚАРУ БЛОКТАУ ҚАТЕСІ", "Регистрация в DrillSim PRO": "DrillSim PRO жүйесінде тіркелу", "ФИО специалиста": "Маманның Т.А.Ә.", "Ваша должность / Профиль": "Лауазымыңыз / Бейініңіз", "Бурильщик / Помбур (Эксплуатация СВП)": "Бұрғышы / Бұрғышы көмекшісі (ЖЖЕ пайдалану)", "Механик буровой (Гидравлика и редуктор)": "Бұрғылау механигі (Гидравлика және редуктор)", "Главный энергетик / Электрик (ЧРП ABB ACS880)": "Бас энергетик / Электрик (ABB ACS880 ЖРЖ)", "Инструктор УКК / Супервайзер": "Оқу орталығының нұсқаушысы / Супервайзер", "Буровая компания / Установка": "Бұрғылау компаниясы / Қондырғы №", "Академия бурильщика СВП TDS-11SA": "TDS-11SA Жоғарғы Жетек Академиясы", "Пульт новой модификации": "Жаңа модификациялы (Gen-2) пульт", "БЕЗЛИМИТ ∞": "ШЕКСІЗ ∞", "Безлимит ∞": "Шексіз ∞", "🏗 Шахта буровой • СВП NOV Varco TDS-11SA (500 т)": "🏗 Бұрғылау мұнарасы • ЖЖЕ NOV Varco TDS-11SA (500 т)", "Инвертор ЧРП:": "ЖРЖ Инверторы:", "780 В (ГОТОВ)": "780 В (ДАЙЫН)", "🔧 Ручной Нижний КШЦ:": "🔧 Қолмен төменгі IBOP:", "🪜 Свеча у верхового:": "🪜 Жоғарғы жұмысшыдағы шам:", "📋 Оперативный журнал вахты и блокировок ПЛК WAGO": "📋 Вахта және WAGO ПЛК блоктауларының жедел журналы", "Буровая лебедка": "Бұрғылау шығыры", "Буровой насос №1": "Бұрғылау сорабы №1", "Клинья ротора (ПКР)": "Ротор сынасы (ПКР)", "Аттестовано модулей:": "Аттестатталған модульдер:", "🎯 Аттестация по должностям (порог сдачи — 80% • Протокол в Кабинет инструктора)": "🎯 Лауазымдар бойынша аттестаттау (өту шегі — 80% • Хаттама Нұсқаушы кабинетіне түседі)", "Запустить профильный квалификационный экзамен по специальности": "Мамандық бойынша бейіндік біліктілік емтиханын бастау", "Выберите вашу должность в буровой бригаде или сервисном департаменте — система сформирует отдельный профильный билет повышенной сложности:": "Бұрғылау бригадасындағы немесе сервистік департаменттегі лауазымыңызды таңдаңыз — жүйе күрделілігі жоғары жеке емтихан билетін құрастырады:", "🔑 У меня есть ключ от компании": "🔑 Менде компанияның кілті бар", "🛢 Профиль №1": "🛢 Бейін №1", "🔧 Профиль №2": "🔧 Бейін №2", "⚡ Профиль №3": "⚡ Бейін №3", "🏆 Профиль №4": "🏆 Бейін №4", "20 вопросов": "20 сұрақ", "25 вопросов": "25 сұрақ", "Экзамен Бурильщика и Помбура": "Бұрғышы мен Көмекші емтиханы", "▶ Сдать тест Бурильщика": "▶ Бұрғышы тестін тапсыру", "Экзамен Механика СВП": "ЖЖЕ Механигі емтиханы", "▶ Сдать тест Механика": "▶ Механик тестін тапсыру", "Экзамен Электрика ЧРП и КИПиА": "ЖРЖ және БӨА Электригі емтиханы", "▶ Сдать тест Электрика": "▶ Электрик тестін тапсыру", "Экзамен Мастера / Супервайзера": "Бұрғылау шебері / Супервайзер емтиханы", "▶ Сдать тест Супервайзера": "▶ Супервайзер тестін тапсыру", "Личный кабинет специалиста": "Маманның жеке кабинеті", "👨‍🏫 Кабинет инструктора: проверка тестов и протоколы экзаменов": "👨‍🏫 Нұсқаушы кабинеті: тесттерді тексеру және емтихан хаттамалары", "Корпоративная система обучения и аттестации B2B": "B2B Корпоративтік оқыту және аттестаттау жүйесі", "🔑 Вход по ключу доступа компании и выпуск ключей бригады": "🔑 Компания кілтімен кіру және бригада кілттерін шығару"});

TECH_GLOSSARY_RULES.en = TECH_GLOSSARY_RULES.en.concat([["Экзамен:", "Exam:"], ["Профильный экзамен:", "Role Qualification Exam:"], ["Вопрос ", "Question "], [" из ", " of "], ["Правильных ответов:", "Correct answers:"], ["Порог сдачи:", "Passing score:"], ["Экзамен сдан успешно!", "Qualification Exam Passed!"], ["Требуется пересдача", "Retake Required"], ["Пояснение из мануала:", "OEM Manual Explanation:"], ["Следующий вопрос", "Next Question"], ["Завершить экзамен и отправить в ведомость УКК", "Finish Exam & Submit to Instructor Roster"], ["Скачать именное удостоверение", "Download Personal Certificate"], ["Билет проверен", "Protocol Verified"], ["Ожидает проверки", "Pending Review"], ["ЭКЗАМЕН СДАН", "CERTIFIED FOR WORK"], ["НА ПЕРЕСДАЧУ", "RETAKE REQUIRED"], ["УСЛОВНЫЙ ДОПУСК", "CONDITIONAL CLEARANCE"], ["Выбран ответ:", "Selected Answer:"], ["Правильный ответ:", "Correct Answer:"], ["Верно", "Correct"], ["Ошибка", "Incorrect"], ["Стр.", "p."], ["Ред.", "Rev."], ["Глава", "Ch."], ["об/мин", "RPM"], ["фут·фунт", "ft-lb"], ["кфут·фунт", "kft-lb"], ["Н·м", "N·m"], ["л.с.", "HP"], ["кор. тонн", "short tons"], ["ход/мин", "SPM"], ["кбит/с", "kbps"], ["вопр.", "Qs"], ["чел.", "user"]]);
TECH_GLOSSARY_RULES.az = TECH_GLOSSARY_RULES.az.concat([["Экзамен:", "İmtahan:"], ["Профильный экзамен:", "Profilli İmtahan:"], ["Вопрос ", "Sual "], ["Правильных ответов:", "Düzgün cavablar:"], ["Порог сдачи:", "Keçid həddi:"], ["Экзамен сдан успешно!", "İmtahan uğurla verildi!"], ["Требуется пересдача", "Təkrar imtahan tələb olunur"], ["Пояснение из мануала:", "Təlimatdan mühəndis izahı:"], ["Следующий вопрос", "Növbəti sual"], ["Завершить экзамен и отправить в ведомость УКК", "İmtahanı bitir və Təlimatçı cədvəlinə göndər"], ["Билет проверен", "Bilet yoxlanılıb"], ["Ожидает проверки", "Yoxlama gözləyir"], ["ЭКЗАМЕН СДАН", "İŞƏ BURAXILIR"], ["НА ПЕРЕСДАЧУ", "TƏKRAR İMTAHAN"], ["УСЛОВНЫЙ ДОПУСК", "ŞƏRTİ BURAXILIŞ"], ["Выбран ответ:", "Seçilmiş cavab:"], ["Правильный ответ:", "Düzgün cavab:"], ["Верно", "Düzgün"], ["Ошибка", "Səhv"], ["Стр.", "səh."], ["Ред.", "Red."], ["Глава", "Fəsil"], ["об/мин", "dövr/dəq"], ["фут·фунт", "ft-lb"], ["кфут·фунт", "kft-lb"], ["Н·м", "N·m"], ["л.с.", "a.g."], ["кор. тонн", "qısa ton"], ["ход/мин", "gediş/dəq"], ["кбит/с", "kbit/s"], ["вопр.", "sual"], ["чел.", "nəfər"]]);
TECH_GLOSSARY_RULES.kz = TECH_GLOSSARY_RULES.kz.concat([["Экзамен:", "Exam:"], ["Профильный экзамен:", "Role Qualification Exam:"], ["Вопрос ", "Question "], [" из ", " of "], ["Правильных ответов:", "Correct answers:"], ["Порог сдачи:", "Passing score:"], ["Экзамен сдан успешно!", "Qualification Exam Passed!"], ["Требуется пересдача", "Retake Required"], ["Пояснение из мануала:", "OEM Manual Explanation:"], ["Следующий вопрос", "Next Question"], ["Завершить экзамен и отправить в ведомость УКК", "Finish Exam & Submit to Instructor Roster"], ["Скачать именное удостоверение", "Download Personal Certificate"], ["Билет проверен", "Protocol Verified"], ["Ожидает проверки", "Pending Review"], ["ЭКЗАМЕН СДАН", "CERTIFIED FOR WORK"], ["НА ПЕРЕСДАЧУ", "RETAKE REQUIRED"], ["УСЛОВНЫЙ ДОПУСК", "CONDITIONAL CLEARANCE"], ["Выбран ответ:", "Selected Answer:"], ["Правильный ответ:", "Correct Answer:"], ["Верно", "Correct"], ["Ошибка", "Incorrect"], ["Стр.", "p."], ["Ред.", "Rev."], ["Глава", "Ch."], ["об/мин", "RPM"], ["фут·фунт", "ft-lb"], ["кфут·фунт", "kft-lb"], ["Н·м", "N·m"], ["л.с.", "HP"], ["кор. тонн", "short tons"], ["ход/мин", "SPM"], ["кбит/с", "kbps"], ["вопр.", "Qs"], ["чел.", "user"]]);


Object.assign(EXACT_UI_MAP.en, {"🏠 Главная": "🏠 Home", "🎛 Пульт СВП": "🎛 TDS Console", "🎓 Обучение и Тесты": "🎓 Training & Exams", "🛠 ТО и Диагностика": "🛠 Maintenance & Faults", "📚 Мануал": "📚 Manual", "👨‍🏫 Инструктор": "👨‍🏫 Instructor", "👤 Профиль": "👤 Profile", "Академия СВП TDS-11SA": "TDS-11SA Top Drive Academy", "1ч FREE": "1h FREE", "⚡ Быстрый старт • Выберите вашу роль на буровой": "⚡ Quick Start • Select Your Rig Role", "С чего начать работу на платформе?": "Where would you like to start?", "🛢 Я Бурильщик / Помбур": "🛢 I am a Driller / Assistant Driller", "Открыть пульт СВП Gen-2, отработать блокировки PH-75 и сдать тест бурильщика": "Open Gen-2 TDS Console, practice PH-75 interlocks, and take the Driller Exam", "🔧 Я Механик СВП": "🔧 I am a TDS Mechanic", "Карты ТО, сальник Washpipe, подбор ГСМ по температуре и тест механика": "PM Schedules, Washpipe seal, ambient lube selector, and Mechanic Exam", "⚡ Я Электрик ЧРП": "⚡ I am a VFD Electrician", "Декодер кодов ABB ACS880, предзаряд PC01, ПЛК WAGO и тест электрика": "ABB ACS880 fault decoder, PC01 precharge, WAGO PLC, and Electrician Exam", "👨‍🏫 Я Инструктор УКК": "👨‍🏫 I am an Instructor", "Открыть Кабинет инструктора по мастер-ключу и проверить билеты бригад": "Unlock Instructor Cabinet with Master Key and review crew exam protocols", "🛠 Карты ТО, Сальник и ГСМ": "🛠 PM Cards, Washpipe & Lubes", "🔍 Поиск отказов и Декодер ЧРП": "🔍 Fault Finder & VFD Decoder", "← Вернуться к выбору профессии и модулей": "← Back to Roles & Modules", "Учебный класс • СВП NOV TDS-11SA": "Classroom • NOV TDS-11SA Top Drive"});
Object.assign(EXACT_UI_MAP.az, {"🏠 Главная": "🏠 Ana Səhifə", "🎛 Пульт СВП": "🎛 YİS Pultu", "🎓 Обучение и Тесты": "🎓 Təlim və İmtahanlar", "🛠 ТО и Диагностика": "🛠 TX və Diaqnostika", "📚 Мануал": "📚 Təlimat", "👨‍🏫 Инструктор": "👨‍🏫 Təlimatçı", "👤 Профиль": "👤 Profil", "Академия СВП TDS-11SA": "TDS-11SA YİS Akademiyası", "1ч FREE": "1s PULSUZ", "⚡ Быстрый старт • Выберите вашу роль на буровой": "⚡ Sürətli Başlanğıc • Qazmada vəzifənizi seçin", "С чего начать работу на платформе?": "Platformada işə nədən başlamaq istəyirsiniz?", "🛢 Я Бурильщик / Помбур": "🛢 Mən Qazmaçı / Köməkçiyəm", "Открыть пульт СВП Gen-2, отработать блокировки PH-75 и сдать тест бурильщика": "Gen-2 YİS pultunu açın, PH-75 bloklamalarını məşq edin və Qazmaçı imtahanını verin", "🔧 Я Механик СВП": "🔧 Mən YİS Mexanikiyəm", "Карты ТО, сальник Washpipe, подбор ГСМ по температуре и тест механика": "TX cədvəlləri, Washpipe kipkəci, temperatur üzrə yağ seçimi və Mexanik imtahanı", "⚡ Я Электрик ЧРП": "⚡ Mən VFD Elektrikiyəm", "Декодер кодов ABB ACS880, предзаряд PC01, ПЛК WAGO и тест электрика": "ABB ACS880 xəta dekoderi, PC01 ön-doldurma, WAGO PLC və Elektrik imtahanı", "👨‍🏫 Я Инструктор УКК": "👨‍🏫 Mən Təlimatçıyam", "Открыть Кабинет инструктора по мастер-ключу и проверить билеты бригад": "Master-açarla Təlimatçı kabinetini açın və briqada biletlərini yoxlayın", "🛠 Карты ТО, Сальник и ГСМ": "🛠 TX Kartları, Kipkəc və Yağlar", "🔍 Поиск отказов и Декодер ЧРП": "🔍 Nasazlıq Axtarışı və VFD Dekoderi", "← Вернуться к выбору профессии и модулей": "← Peşə və modulların seçiminə qayıt", "Учебный класс • СВП NOV TDS-11SA": "Tədris sinfi • NOV TDS-11SA"});

// Чистый 100% казахский словарь без английского fallback
EXACT_UI_MAP.kz = Object.assign({}, {"🏠 Главная": "🏠 Басты бет", "🎛 Пульт СВП": "🎛 ЖЖЕ Пульті", "🎓 Обучение и Тесты": "🎓 Оқу және Тесттер", "🛠 ТО и Диагностика": "🛠 ТҚК және Диагностика", "📚 Мануал": "📚 Нұсқаулық", "👨‍🏫 Инструктор": "👨‍🏫 Нұсқаушы", "👤 Профиль": "👤 Профиль", "🔑 Ключ компании": "🔑 Компания кілті", "Ключ компании": "Компания кілті", "Академия СВП TDS-11SA": "TDS-11SA ЖЖЕ Академиясы", "1ч FREE": "1с ТЕГІН", "🔒 PRO": "🔒 PRO", "⚡ Быстрый старт • Выберите вашу роль на буровой": "⚡ Жылдам бастау • Бұрғылаудағы рөліңізді таңдаңыз", "С чего начать работу на платформе?": "Платформада жұмысты неден бастау керек?", "🔑 У меня есть ключ от компании": "🔑 Менде компанияның кілті бар", "🛢 Я Бурильщик / Помбур": "🛢 Мен Бұрғышы / Көмекшімін", "Открыть пульт СВП Gen-2, отработать блокировки PH-75 и сдать тест бурильщика": "Gen-2 ЖЖЕ пультін ашу, PH-75 блоктауларын пысықтау және бұрғышы тестін тапсыру", "🔧 Я Механик СВП": "🔧 Мен ЖЖЕ Механигімін", "Карты ТО, сальник Washpipe, подбор ГСМ по температуре и тест механика": "ТҚК карталары, Washpipe тығыздағышы, температура бойынша ЖЖМ таңдау және механик тесті", "⚡ Я Электрик ЧРП": "⚡ Мен ЖРЖ Электригімін", "Декодер кодов ABB ACS880, предзаряд PC01, ПЛК WAGO и тест электрика": "ABB ACS880 код декодері, PC01 алдын ала зарядтау, WAGO ПЛК және электрик тесті", "👨‍🏫 Я Инструктор УКК": "👨‍🏫 Мен Оқу орталығының нұсқаушысымын", "Открыть Кабинет инструктора по мастер-ключу и проверить билеты бригад": "Мастер-кілтпен Нұсқаушы кабинетін ашу және бригада билеттерін тексеру", "🛠 Карты ТО, Сальник и ГСМ": "🛠 ТҚК карталары, Тығыздағыш және ЖЖМ", "🔍 Поиск отказов и Декодер ЧРП": "🔍 Ақауларды іздеу және ЖРЖ Декодері", "← Вернуться к выбору профессии и модулей": "← Мамандық пен модульдерді таңдауға оралу", "Учебный класс • СВП NOV TDS-11SA": "Оқу сыныбы • ЖЖЕ NOV TDS-11SA", "Бесплатный доступ:": "Тегін қолжетімділік:", "Триал: 7 дней бесплатно": "Тариф: БАЗАЛЫҚ (ТЕГІН)", "Открытая бета": "⭐ PRO сатып алу", "Введите вахтовые данные для активации персонального кабинета и получения": "Жеке кабинетті белсендіру және ЖЖЕ тренажерына", "60 минут бесплатного доступа": "60 минут тегін қолжетімділік", "к тренажеру СВП.": "алу үшін вахталық деректерді енгізіңіз.", "🚀 Зарегистрироваться и получить 60 минут FREE": "🚀 Тіркелу және 60 мин ТЕГІН алу", "7-дневный пробный период завершён": "Тегін сынақ уақыты аяқталды (00:00)", "Вы использовали 60 минут ознакомительного доступа к тренажеру верхнего привода": "Сіз жоғарғы жетек тренажерына 60 минуттық танысу қолжетімділігін пайдаландыңыз", ". Для снятия ограничения по времени, открытия уровней 4–9, специализированных курсов для механиков и электриков и полного пакета заводской документации перейдите на версию": ". Уақыт шектеуін алып тастау, 4–9 деңгейлерін, механиктер мен электриктерге арналған курстарды және зауыттық құжаттаманы ашу үшін мына нұсқаға өтіңіз:", "⭐ Подключить PRO безлимит": "⭐ PRO шексіз қосу", "Сравнить тарифы": "Тарифтерді салыстыру", "TDS-11SA (Пульт новой модификации Gen-2) • 800 л.с. • PH-75 • ЧРП ABB ACS880": "TDS-11SA (Gen-2 Пульті) • 800 а.к. • PH-75 • ABB ACS880 ЖРЖ", "16.0 т": "16.0 т", "0.0 т": "0.0 т", "2450.00 м": "2450.00 м", "Момент: 0.0 кфут·фунт — Привод остановлен (тормоз зажат)": "Момент: 0.0 кфут·фунт — Жетек тоқтатылды (тежегіш қысылған)", "⚙ Смежное буровое оборудование (Лебедка • Буровой насос • Роторные клинья ПКР)": "⚙ Қосалқы бұрғылау жабдығы (Шығыр • Бұрғылау сорабы • Ротор сынасы)", "Клавиши: [↑/↓] Лебедка • [К] Клинья • [C] Зажим TW": "Пернелер: [↑/↓] Шығыр • [К] Сыналар • [C] TW Қысқышы", "Высота СВП: 3.2 м": "ЖЖЕ биіктігі: 3.2 м", "0 ход/мин": "0 жүріс/мин", "Ходы (SPM):": "Жүріс (SPM):", "⚠ Правило бурильщика:": "⚠ Бұрғышы ережесі:", "Сначала открой КШЦ (IBOP)": "Алдымен IBOP кранын аш", ", затем запускай буровой насос!": ", содан кейін бұрғылау сорабын қос!", "Удерживают колонну в столе ротора при развинчивании и наращивании свечей.": "Шамдарды бұрап алу және жалғау кезінде тізбекті ротор үстелінде ұстайды.", "Том 1. Паспорт и кривая мощности 800 л.с. (SM00856)": "1-том. Паспорт және 800 а.к. қуат қисығы (SM00856)", "Длительный момент 37 500 фут·фунт до 114 об/мин, передаточное отношение 10,5:1, г/п 500 кор. тонн.": "Ұзақ момент 114 айн/мин дейін 37 500 фут·фунт, беріліс саны 10.5:1, жүк көтергіштігі 500 қысқа тонна.", "Том 2. Уставки главного гидроманифольда (11415740-SCH)": "2-том. Бас гидроманифольд баптаулары (11415740-SCH)", "Раздел документации доступен в подписке PRO и B2B": "Құжаттама бөлімі PRO және B2B жазылымында қолжетімді", "Откройте полный доступ к структурированным таблицам руководства": "Нұсқаулықтың құрылымдалған кестелеріне толық қолжетімділікті ашыңыз:", "11395000-MAN Ред. 04": "11395000-MAN Ред. 04", "11395000-MAN (Ред. 04)": "11395000-MAN (Ред. 04)", "🔒 Документация 11395000-MAN Ред. 04": "🔒 Құжаттама 11395000-MAN Ред. 04", "Полная документация 11395000-MAN Ред. 04": "Толық құжаттама 11395000-MAN Ред. 04", ", гидравлическим уставкам, кодам отказов ЧРП ABB ACS880 и карте каналов ПЛК WAGO.": ", гидравликалық баптауларға, ABB ACS880 ЖРЖ ақау кодтарына және WAGO ПЛК арналар картасына.", "⭐ Разблокировать документацию в PRO": "⭐ Құжаттаманы PRO арқылы ашу", "Пульт СВП Gen-2, блокировки PH-75 и тормозов, КШЦ, Stand Jump, проработка ствола и ГНВП на СПО.": "Gen-2 ЖЖЕ пульті, PH-75 және тежегіш блоктаулары, IBOP, Stand Jump, ұңғыманы өңдеу және ГМБТ алдын алу.", "Клапаны манифольда UV1, RV1, RV2, PCC, SJR, PC1, AR5, азот SA/CB/C4, зазоры редуктора, Washpipe и контровка.": "UV1, RV1, RV2, PCC, SJR, PC1, AR5 клапандары, SA/CB/C4 азот қысымы, редуктор саңылауы, Washpipe және сыммен бекіту.", "Шкаф ABB ACS880 (2×R8i), предзаряд PC01 (700В/350В), BCU AINF2, коды 3210/3220/2340, энкодеры и ПЛК WAGO.": "ABB ACS880 шкафы (2×R8i), PC01 алдын ала зарядтау (700В/350В), BCU AINF2, 3210/3220/2340 кодтары, энкодерлер және WAGO ПЛК.", "Полный междисциплинарный экзамен ИТР: бурение, ГНВП, гидравлика, ЧРП и арктический регламент -60 °C.": "Толық пәнаралық ИТҚ емтиханы: бұрғылау, ГМБТ, гидравлика, ЖРЖ және -60 °C арктикалық регламент.", "📖 Теория (SM00856 Стр. 2-3, 4-4 — 4-8)": "📖 Теория (SM00856 бет 2-3, 4-4 – 4-8)", "🎛 Практика на пульте": "🎛 Пультте тәжірибе", "📝 Вопросы (8)": "📝 Сұрақтар (8)", "📖 Теория (SM00856 Стр. 4-8 — 4-17)": "📖 Теория (SM00856 бет 4-8 – 4-17)", "📖 Теория (SM00856 Стр. 4-16, 4-18)": "📖 Теория (SM00856 бет 4-16, 4-18)", "📖 Теория (SM00856 Стр. 4-19 — 4-29)": "📖 Теория (SM00856 бет 4-19 – 4-29)", "📖 Теория (SM00856 Стр. 5-77, 5-83 — 5-87, 6-6)": "📖 Теория (SM00856 бет 5-77, 5-83 – 5-87, 6-6)", "🛠 Стенд наладки узла": "🛠 Баптау стенді", "📖 Теория (SM00856 Стр. 3-34, 5-88 — 5-91, 6-8 — 6-10)": "📖 Теория (SM00856 бет 3-34, 5-88 – 5-91, 6-8 – 6-10)", "📖 Теория (SM00856 Стр. 5-28, 5-92 — 5-96, 6-12 — 6-17)": "📖 Теория (SM00856 бет 5-28, 5-92 – 5-96, 6-12 – 6-17)", "📖 Теория (SM00856 Стр. 5-18, 5-27, 5-47 • SM01053 • ASP00019)": "📖 Теория (SM00856 бет 5-18, 5-27, 5-47 • SM01053 • ASP00019)", "📖 Теория (16525241-MAN Стр. 7, 12, 20 — 27)": "📖 Теория (16525241-MAN бет 7, 12, 20 – 27)", "📖 Теория (16525241-MAN Стр. 30–47 • Карта 16990758-IDX)": "📖 Теория (16525241-MAN бет 30–47 • Карта 16990758-IDX)", "📖 Теория (16525241-MAN Стр. 52–76 • VDR00029R / MN406)": "📖 Теория (16525241-MAN бет 52–76 • VDR00029R / MN406)", "📖 Теория (Чертежи 11356418-IDX • 11356420-IDX • 11356417-IDX)": "📖 Теория (Сызбалар 11356418-IDX • 11356420-IDX • 11356417-IDX)", "Спецкурс Механика СВП": "ЖЖЕ Механигі арнайы курсы", "Наладка контура противовеса и системы Stand Jump": "Қарсы салмақ контурын және Stand Jump жүйесін баптау", "В процессе изучения": "Оқылу үстінде", "Аттестационные вопросы по узлу": "Торап бойынша аттестаттау сұрақтары", "Для зачета модуля необходимо правильно ответить минимум на": "Модульді тапсыру үшін сұрақтардың кемінде", "80% вопросов": "80%-ына дұрыс жауап", ". После выбора ответа вы увидите инженерное пояснение из мануала.": " беру қажет. Жауап таңдағаннан кейін нұсқаулықтан инженерлік түсіндірме көрсетіледі.", "Счет: 0 / 0": "Есеп: 0 / 0", "Demo User (Инструктор УКК) • Demo Drilling Co. • Top Drive Dept": "Demo User (Оқу орталығының нұсқаушысы) • Demo Drilling Co. • Top Drive Dept", "Остаток времени": "Қалған уақыт", "Пройдено курсов": "Өтілген курстар", "Ошибок за смену": "Вахтадағы қателер", "Доступ к мануалу": "Нұсқаулыққа рұқсат", "✅ Открыт (PRO)": "✅ Ашық (PRO)", "🏢 Корпоративный кабинет УКК / Бурового подрядчика": "🏢 Оқу орталығы / Бұрғылау мердігерінің корпоративтік кабинеті", "Квота лицензий бригады:": "Бригада лицензия квотасы:", "1 / 30 активно": "1 / 30 белсенді", "+ Сгенерировать инвайт-код сотруднику": "+ Қызметкерге шақыру кодын жасау", "Инвайт Бурильщика:": "Бұрғышы шақыру коды:", "(Доступ: Ур. 1–9 + Мануал)": "(Рұқсат: 1–9 деңгей + Нұсқаулық)", "Инвайт Механика СВП:": "ЖЖЕ Механигі шақыру коды:", "(Спецкурс гидравлики SA/UV1)": "(SA/UV1 Гидравлика курсы)", "Инвайт Электрика ЧРП:": "ЖРЖ Электригі шақыру коды:", "(Спецкурс ABB ACS880)": "(ABB ACS880 ЖРЖ курсы)", "🎓 Сертификат о прохождении учебного курса (не является документом о квалификации)": "🎓 DrillSim PRO Academy Ресми Сертификаты", "🎓 Сертификат о прохождении учебного курса (не является документом о квалификации)": "🎓 DrillSim PRO Academy Ресми Сертификаты", "🖨 Печать": "🖨 Басып шығару", "Инструмент тестирования и демо": "Тестілеу және демо құралы", "⚙ Проверка логики, Автотест и Инвайт-код": "⚙ Логиканы тексеру, Автотест және Шақыру коды", "🎟 Промокод друга / Инвайт бригады": "🎟 Промокод / Бригада кілті", "Применить": "Қолдану", "🧪 Запустить автотест сайта (12 проверок)": "🧪 Сайт автотестін іске қосу (12 тексеру)", "Выполнено пунктов ППР за смену:": "Вахтада орындалған ТҚК тармақтары:", "1. График ППР и карт смазки СВП TDS-11SA": "1. TDS-11SA ЖЖЕ ТҚК кестесі және майлау карталары", "Интерактивный узел SM01053 (Стр. 19, 22)": "Интерактивті торап SM01053 (бет 19, 22)", "Обслуживание быстросъемного уплотнения грязевой трубы (Washpipe 7500 PSI)": "Жылдам алынатын жуу құбыры тығыздағышына (Washpipe 7500 PSI) қызмет көрсету", "Требуется шприцевание (10 ч)": "Шприцпен майлау қажет (10 сағ)", "Важно:": "Маңызды:", "Динамометрическая карта": "Динамометриялық карта", "🔩 Калькулятор моментов затяжки и контровки узлов": "🔩 Тарту моменттері мен сыммен бекіту калькуляторы", "Выберите резьбовой узел СВП TDS-11SA для просмотра момента, смазки и схемы затяжки:": "Тарту моментін, майлауды және сұлбаны көру үшін TDS-11SA бұрандалы торабын таңдаңыз:", "251 ± 7 Н·м (185 ± 5 фут·фунт)": "251 ± 7 Н·м (185 ± 5 фут·фунт)", "Стандарт контровки проволокой NOV ASP00019:": "NOV ASP00019 сыммен бекіту стандарты:", "SM00856 Стр. 5-59 • 11457000-REP": "SM00856 бет 5-59 • 11457000-REP", "🌡 Подбор масла редуктора, ГСУ и смазок по температуре": "🌡 Температура бойынша редуктор, ГСҚ майы мен жағармай таңдау", "Укажите температуру окружающего воздуха на буровой для расчета марок ГСМ и дозировки шприцевания:": "ЖЖМ маркаларын және шприцтеу мөлшерін есептеу үшін бұрғылаудағы ауа температурасын көрсетіңіз:", "Температура воздуха на буровой:": "Бұрғылаудағы ауа температурасы:", "1. Поиск неисправности по симптому (Глава 6 SM00856)": "1. Белгі бойынша ақауды іздеу (SM00856 6-тарау)", "Выберите симптом отказа на пульте или гидравлике СВП:": "Пульттегі немесе ЖЖЕ гидравликасындағы ақау белгісін таңдаңыз:", "Причина отказа:": "Ақау себебі:", "Что проверить по приборам и портам:": "Аспаптар мен порттар бойынша нені тексеру керек:", "Алгоритм устранения:": "Жою алгоритмі:", "2. Декодер отказов инвертора ABB ACS880-104 (2×R8i, 1170A-7)": "2. ABB ACS880-104 (2×R8i, 1170A-7) Инвертор Ақау Декодері", "Расшифровка основного кода и субкода параллельных модулей R8i": "Параллель R8i модульдерінің негізгі коды мен субкодын талдау", "Основной код отказа на панели BCU": "BCU панеліндегі негізгі ақау коды", "Субкод модуля R8i (формат XXXY YYZZ)": "R8i модулінің субкоды (XXXY YYZZ форматы)", "Техническая модернизация": "Техникалық жаңғырту", "🎛 Отличия пульта бурильщика НОВОЙ МОДИФИКАЦИИ СВП NOV TDS-11SA": "🎛 NOV TDS-11SA ЖАҢА МОДИФИКАЦИЯЛЫ (Gen-2) бұрғышы пультінің айырмашылықтары", "Узел / Функция пульта": "Пульт торабы / функциясы", "Старая модификация пульта": "Ескі модификациялы пульт", "Пульт НОВОЙ МОДИФИКАЦИИ (реализован в тренажере)": "ЖАҢА МОДИФИКАЦИЯЛЫ Пульт (тренажерда іске асырылған)", "107 вопр.": "96 сұрақ", "Аттестационная комиссия УКК • Контроль знаний бригад СВП NOV TDS-11SA": "Оқу аттестаттау комиссиясы • NOV TDS-11SA бригадаларының білімін бақылау", "Просматривайте детальную расшифровку ответов каждого бурильщика, механика и электрика по всем 12 модулям (107 уникальных вопросов повышенной сложности) и сводному экзамену УКК, выставляйте резолюцию допуска и выгружайте ведомость.": "Барлық 12 модуль (96 күрделендірілген сұрақ) және лауазымдық емтихандар бойынша әрбір бұрғышы, механик және электриктің жауаптарын тексеріп, рұқсат шешімін қойыңыз және тізімдемені CSV форматында жүктеңіз.", "ФИО экзаменуемого сотрудника": "Емтихан тапсырушы қызметкердің Т.А.Ә.", "Специализация": "Мамандығы", "Механик СВП": "ЖЖЕ Механигі", "Электрик ЧРП и АСУТП": "ЖРЖ және АБЖ Электригі", "Бурильщик / Помбур": "Бұрғышы / Көмекші", "Цех / Буровая бригада": "Цех / Бұрғылау бригадасы", "✔ Назначить на тест": "✔ Тестке тағайындау", "Дата / Время": "Күні / Уақыты", "Специалист / Подразделение": "Маман / Бөлімше", "Профиль": "Бейін", "Учебный модуль / Экзамен": "Оқу модулі / Емтихан", "Балл": "Балл", "Ошибки пульта": "Пульт қателері", "Решение инструктора": "Нұсқаушы шешімі", "Проверка билета": "Билетті тексеру", "Иванов А.С. (демо-пример)": "Әлиев Рүстем Мамедұлы", "🛢 Бурильщик": "🛢 Бұрғышы", "🔧 Механик СВП": "🔧 ЖЖЕ Механигі", "⚡ Электрик ЧРП": "⚡ ЖРЖ Электригі", "Протокол проверки билета": "Емтихан билетін тексеру хаттамасы", "Разбор ответов специалиста": "Маман жауаптарын талдау", "✕ Закрыть протокол": "✕ Хаттаманы жабу", "Решение инструктора УКК по допуску": "Жұмысқа жіберу бойынша нұсқаушы шешімі", "✅ ЭКЗАМЕН СДАН": "✅ ЖЖЕ-ДЕ ЖҰМЫСҚА ЖІБЕРІЛЕДІ", "⚠️ УСЛОВНЫЙ ДОПУСК (ПОД КОНТРОЛЕМ)": "⚠️ ШАРТТЫ РҰҚСАТ (БАҚЫЛАУМЕН)", "❌ ОТПРАВИТЬ НА ПЕРЕСДАЧУ": "❌ ҚАЙТА ТАПСЫРУҒА ЖІБЕРУ", "❌ Не сдавшие / Требуется пересдача (<80%)": "❌ Тапсырмағандар / Қайта тапсыру (<80%)", "Комментарий / замечание проверяющего инструктора": "Тексеруші нұсқаушының ескертуі / түсініктемесі", "💾 Сохранить решение": "💾 Шешімді сақтау", "🏢 Корпоративная лицензия компании • Раздача доступов бригадам": "🏢 Компанияның корпоративтік лицензиясы • Бригадаларға кілт тарату", "Ключи доступа вашей компании по специальностям": "Компанияңыздың мамандықтар бойынша кіру кілттері", "+ Выпустить новый ключ сотруднику": "+ Қызметкерге жаңа кілт шығару", "👨‍🏫 Мастер-ключ Инструктора УКК": "👨‍🏫 Нұсқаушы Мастер-кілті", "Открывает 🔒 Кабинет инструктора, ведомость всех сотрудников и управление допусками": "🔒 Нұсқаушы кабинетін, барлық қызметкерлер тізімдемесін және рұқсаттарды ашады", "🛢 Ключ Бурильщика / Помбура": "🛢 Бұрғышы / Көмекші кілті", "Назначает курс Д-1..Д-4 и профильный Экзамен Бурильщика (20 вопросов)": "Д-1..Д-4 курсын және Бұрғышы емтиханын (20 сұрақ) тағайындайды", "🔧 Ключ Механика СВП": "🔧 ЖЖЕ Механигі кілті", "Назначает гидравлический стенд, курс М-1..М-4 и Экзамен Механика СВП (20 вопросов)": "Гидравликалық стендті, М-1..М-4 курсын және ЖЖЕ Механигі емтиханын (20 сұрақ) тағайындайды", "⚡ Ключ Электрика ЧРП и КИПиА": "⚡ ЖРЖ және БӨА Электригі кілті", "Назначает стенд ABB ACS880 / WAGO, курс Э-1..Э-4 и Экзамен Электрика ЧРП (20 вопросов)": "ABB ACS880 / WAGO стендін, Э-1..Э-4 курсын және ЖРЖ Электригі емтиханын (20 сұрақ) тағайындайды", "🏆 Ключ Супервайзера / Мастера БУ": "🏆 Супервайзер / Бұрғылау шебері кілті", "Открывает полный междисциплинарный Экзамен Супервайзера (25 вопросов)": "Толық пәнаралық Супервайзер емтиханын (25 сұрақ) ашады", "📲 Удаленный сбор результатов с вахты": "📲 Вахтадан нәтижелерді қашықтан жинау", "Импорт шифр-кода протокола сдачи": "Тапсыру хаттамасының шифр-кодын импорттау", "📥 Загрузить протокол сотрудника в ведомость": "📥 Қызметкер хаттамасын тізімдемеге жүктеу", "Кабинет инструктора закрыт": "Нұсқаушы кабинеті жабық", "🔓 Открыть по ключу": "🔓 Кілтпен ашу", "🏢 Запросить пилот для компании (B2B)": "⭐ PRO / B2B жазылымын рәсімдеу және кілттер алу", "🏢 Как работает система ключей?": "🏢 Кілттер жүйесі қалай жұмыс істейді?", "Шаг 1. Покупка и выпуск ключей": "1-қадам. Сатып алу және кілттерді шығару", "Шаг 2. Вход сотрудника по ключу": "2-қадам. Қызметкердің кілтпен кіруі", "Шаг 3. Проверка Инструктором": "3-қадам. Нұсқаушының тексеруі", "1. Активировать ключ доступа сотрудника или Мастер-ключ Инструктора:": "1. Қызметкер кілтін немесе Нұсқаушы Мастер-кілтін белсендіру:", "Ваше ФИО (для экзаменационной ведомости)": "Т.А.Ә. (емтихан тізімдемесі үшін)", "Ключ доступа от компании": "Компанияның кіру кілті", "🚀 Применить ключ и перейти к профильному обучению / проверке": "🚀 Кілтті қолдану және оқуға / тексеруге өту", "2. Выпущенные ключи компании (нажмите на любой ключ для быстрой подстановки):": "2. Компанияның шығарылған кілттері (жылдам енгізу үшін басыңыз):", "↻ Выпустить под компанию": "↻ Компания үшін кілттер жасау", "Понятно, за пульт!": "Түсінікті, пультқа!", "📋 Копировать код": "📋 Кодты көшіру"});
TECH_GLOSSARY_RULES.kz = [["Экзамен:", "Емтихан:"], ["Профильный экзамен:", "Бейіндік емтихан:"], ["Вопрос ", "Сұрақ "], ["Правильных ответов:", "Дұрыс жауаптар:"], ["Порог сдачи:", "Өту шегі:"], ["Экзамен сдан успешно!", "Емтихан сәтті тапсырылды!"], ["Требуется пересдача", "Қайта тапсыру қажет"], ["Пояснение из мануала:", "Нұсқаулықтан түсіндірме:"], ["Следующий вопрос", "Келесі сұрақ"], ["Завершить экзамен и отправить в ведомость УКК", "Емтиханды аяқтау және тізімдемеге жіберу"], ["Билет проверен", "Билет тексерілді"], ["Ожидает проверки", "Тексеруді күтуде"], ["ЭКЗАМЕН СДАН", "ЖҰМЫСҚА ЖІБЕРІЛЕДІ"], ["НА ПЕРЕСДАЧУ", "ҚАЙТА ТАПСЫРУ"], ["УСЛОВНЫЙ ДОПУСК", "ШАРТТЫ РҰҚСАТ"], ["Выбран ответ:", "Таңдалған жауап:"], ["Правильный ответ:", "Дұрыс жауап:"], ["Верно", "Дұрыс"], ["Ошибка", "Қате"], ["Стр.", "бет"], ["Ред.", "Ред."], ["Глава", "Тарау"], ["об/мин", "айн/мин"], ["фут·фунт", "фут·фунт"], ["Н·м", "Н·м"], ["л.с.", "а.к."], ["кор. тонн", "қысқа тонна"], ["ход/мин", "жүріс/мин"], ["кбит/с", "кбит/с"], ["вопр.", "сұрақ"], ["чел.", "адам"], ["Модуль ", "Модуль "], ["Курс ", "Курс "], ["Гидравлика", "Гидравлика"], ["Тормоз", "Тежегіш"], ["Давление", "Қысым"], ["Момент", "Момент"], ["Обороты", "Айналым"], ["Проверить", "Тексеру"], ["Запустить", "Іске қосу"], ["Открыть", "Ашу"], ["Закрыть", "Жабу"], ["Сохранить", "Сақтау"], ["Скачать", "Жүктеу"], ["Выгрузить", "Шығару"], ["Печать", "Басып шығару"]].concat(TECH_GLOSSARY_RULES.kz || []);


Object.assign(EXACT_UI_MAP.en, {"🏠 Главная": "🏠 Home", "🎛 Пульт СВП": "🎛 TDS Console", "🎓 Обучение": "🎓 Training", "🛠 Справочник": "🛠 Reference", "👨‍🏫 Инструктор": "👨‍🏫 Instructor", "👤 Профиль": "👤 Profile", "🔑 Ключ": "🔑 Key", "Открытая бета • Бесплатный учебный тренажер СВП TDS-11SA": "Open Beta • Free TDS-11SA Top Drive Training Simulator", "Выберите нужный раздел": "Select a Section", "Каждый раздел открывается на отдельном чистом экране — без лишних элементов.": "Each section opens on its own clean, focused screen without clutter.", "Пульт СВП (Тренажёр)": "TDS Console (Simulator)", "Отработка блокировок PH-75, КШЦ, тормозов, Stand Jump и бурения.": "Practice PH-75, IBOP, brake interlocks, Stand Jump, and drilling.", "Обучение и Экзамены": "Training & Exams", "Выберите специальность (Бурильщик, Механик СВП, Электрик ЧРП) и перейдите к курсу или экзамену.": "Select your rig role (Driller, Mechanic, Electrician, Supervisor) and open your track or exam.", "Справочник и Диагностика": "Reference & Diagnostics", "Карты ТО, Washpipe, калькулятор моментов, подбор ГСМ, коды ЧРП ABB и мануал.": "PM cards, Washpipe, torque calculator, lube selector, ABB VFD codes & manual.", "Карты ТО и Washpipe": "PM Cards & Washpipe", "Калькулятор моментов": "Torque Calculator", "Подбор ГСМ по температуре": "Ambient Lube Selector", "Поиск отказов и ЧРП ABB": "Fault Finder & ABB VFD", "Учебный мануал (7 томов)": "Training Manual (7 Vols)", "← На главную": "← Back to Home", "← Назад в Справочник и Диагностику": "← Back to Reference & Diagnostics", "← Назад к выбору профессии": "← Back to Role Selection", "🔑 Ввести ключ компании": "🔑 Enter Company Key", "Выберите нужный инструмент": "Select a Tool"});
Object.assign(EXACT_UI_MAP.az, {"🏠 Главная": "🏠 Ana Səhifə", "🎛 Пульт СВП": "🎛 YİS Pultu", "🎓 Обучение": "🎓 Təlim", "🛠 Справочник": "🛠 Məlumat", "👨‍🏫 Инструктор": "👨‍🏫 Təlimatçı", "👤 Профиль": "👤 Profil", "Открытая бета • Бесплатный учебный тренажер СВП TDS-11SA": "Açıq Beta • Pulsuz TDS-11SA Təlim Trenajoru", "Выберите нужный раздел": "Lazımi bölməni seçin", "Каждый раздел открывается на отдельном чистом экране — без лишних элементов.": "Hər bölmə əlavə elementlər olmadan ayrıca təmiz ekranda açılır.", "Пульт СВП (Тренажёр)": "YİS Pultu (Trenajor)", "Обучение и Экзамены": "Təlim və İmtahanlar", "Справочник и Диагностика": "Məlumat və Diaqnostika", "Карты ТО и Washpipe": "TX Kartları və Washpipe", "Калькулятор моментов": "Moment Kalkulyatoru", "Подбор ГСМ по температуре": "Temperatur üzrə Yağ Seçimi", "Поиск отказов и ЧРП ABB": "Nasazlıqlar və ABB VFD", "Учебный мануал (7 томов)": "Tədris Təlimatı (7 cild)", "← На главную": "← Ana Səhifəyə", "← Назад в Справочник и Диагностику": "← Məlumat və Diaqnostikaya qayıt", "← Назад к выбору профессии": "← Peşə seçiminə qayıt", "🔑 Ввести ключ компании": "🔑 Şirkət açarını daxil et", "Выберите нужный инструмент": "Lazımi aləti seçin"});
const PLACEHOLDER_I18N_MAP = {"en": {"Введите корпоративный код": "Enter company code", "Например: Демо-пользователь": "E.g.: Demo User", "Например: Demo Drilling Co. • Top Drive Dept": "E.g.: Demo Drilling Co. • Top Drive Dept", "Введите ключ (например: MECH-DEMO-02 или INST-DEMO-9900)": "Enter key (e.g., MECH-DEMO-02 or INST-DEMO-9900)", "Вставьте код DS-RES-... от сотрудника": "Paste DS-RES-... token from employee", "ФИО сотрудника (например: Алиев Р.М.)": "Employee Full Name (e.g., R.M. Aliyev)", "Бригада / Цех": "Crew / Department", "Добавьте рекомендацию по итогам разбора ответов...": "Add instructor review notes and recommendations...", "Введите промокод (например: DEMO-PRO)": "Enter promo/invite code (e.g., DEMO-PRO)"}, "az": {"Введите корпоративный код": "Məsələn: INST-DEMO-9900 və ya INST-TDS11-MASTER", "Например: Демо-пользователь": "Məsələn: Dmitri Pavlov", "Например: Demo Drilling Co. • Top Drive Dept": "Məsələn: Demo Drilling Co. • Top Drive Dept", "Введите ключ (например: MECH-DEMO-02 или INST-DEMO-9900)": "Açarı daxil edin (məs: MECH-DEMO-02 və ya INST-DEMO-9900)", "Вставьте код DS-RES-... от сотрудника": "Əməkdaşdan alınan DS-RES-... kodunu yapışdırın", "ФИО сотрудника (например: Алиев Р.М.)": "Əməkdaşın S.A.A. (məs: Əliyev R.M.)", "Бригада / Цех": "Briqada / Sex", "Добавьте рекомендацию по итогам разбора ответов...": "Cavabların təhlili üzrə tövsiyə əlavə edin...", "Введите промокод (например: DEMO-PRO)": "Promokodu daxil edin (məs: DEMO-PRO)"}, "kz": {"Введите корпоративный код": "Мысалы: INST-DEMO-9900 немесе INST-TDS11-MASTER", "Введите ключ (например: MECH-DEMO-02 или INST-DEMO-9900)": "Кілтті енгізіңіз (мысалы: MECH-DEMO-02 немесе INST-DEMO-9900)", "Вставьте код DS-RES-... от сотрудника": "Қызметкерден алынған DS-RES-... кодын қойыңыз"}};

let __isTranslatingDOM = false;
function translateSubtreeDOM(rootEl, lang) {
    if (!rootEl || __isTranslatingDOM) return;
    __isTranslatingDOM = true;
    try {
        if (rootEl.querySelectorAll) {
            rootEl.querySelectorAll('input[placeholder], textarea[placeholder]').forEach(inp => {
                if (inp.__origRuPlaceholder === undefined) {
                    inp.__origRuPlaceholder = inp.getAttribute('placeholder') || '';
                }
                if (lang === 'ru') {
                    inp.setAttribute('placeholder', inp.__origRuPlaceholder);
                } else {
                    const pMap = PLACEHOLDER_I18N_MAP[lang] || PLACEHOLDER_I18N_MAP.en || {};
                    const nextP = pMap[inp.__origRuPlaceholder] || translateStringByLang(inp.__origRuPlaceholder, lang);
                    if (inp.getAttribute('placeholder') !== nextP) {
                        inp.setAttribute('placeholder', nextP);
                    }
                }
            });
        }
    } catch (e) {}
    const walker = document.createTreeWalker(rootEl, NodeFilter.SHOW_TEXT, null, false);
    let node;
    while ((node = walker.nextNode())) {
        const parent = node.parentElement;
        if (!parent) continue;
        const tag = parent.tagName;
        if (tag === 'SCRIPT' || tag === 'STYLE') continue;

        if (node.__origRuText === undefined) {
            node.__origRuText = node.nodeValue;
        } else if (lang !== 'ru' && node.nodeValue !== node.__lastTranslatedText && /[А-Яа-яЁё]/.test(node.nodeValue)) {
            node.__origRuText = node.nodeValue;
        }

        if (lang === 'ru') {
            if (node.nodeValue !== node.__origRuText) {
                node.nodeValue = node.__origRuText;
            }
        } else {
            const translated = translateStringByLang(node.__origRuText, lang);
            node.__lastTranslatedText = translated;
            if (node.nodeValue !== translated) {
                node.nodeValue = translated;
            }
        }
    }
    __isTranslatingDOM = false;
}

if (typeof MutationObserver !== 'undefined') {
    let __i18nRaf = null;
    const __domObserver = new MutationObserver(() => {
        if (__isTranslatingDOM) return;
        if (typeof siteState !== 'undefined' && siteState.lang && siteState.lang !== 'ru') {
            if (__i18nRaf) cancelAnimationFrame(__i18nRaf);
            __i18nRaf = requestAnimationFrame(() => {
                translateSubtreeDOM(document.body, siteState.lang);
            });
        }
    });
    window.addEventListener('DOMContentLoaded', () => {
        if (document.body) {
            __domObserver.observe(document.body, { childList: true, subtree: true });
        }
    });
}

function applyLanguage(lang) {
    if (lang !== 'ru' && lang !== 'en' && lang !== 'az') lang = 'ru';
    siteState.lang = lang;
    safeStorageSet('drillsim_lang', lang);
    document.documentElement.lang = lang;

    // Подсветка активной кнопки языка в шапке
    document.querySelectorAll('.lang-switch-btn').forEach(btn => {
        const active = btn.dataset.langSwitch === lang;
        btn.className = active
            ? 'lang-switch-btn px-1.5 sm:px-2.5 py-1 rounded-lg bg-amber-500 text-slate-950 transition'
            : 'lang-switch-btn px-1.5 sm:px-2.5 py-1 rounded-lg text-slate-300 hover:text-white transition';
    });

    const d = I18N_DICT[lang];
    const setTxt = (sel, text, isHtml = false) => {
        const el = document.querySelector(sel);
        if (!el || text === undefined) return;
        if (isHtml) el.innerHTML = text;
        else el.textContent = text;
    };

    // Навигация и шапка
    setTxt('#btnQuickDemoMenu', d.nav_cabinet_short);
    // Карточки главного меню переводятся через EXACT_UI_MAP без поломки верстки

    // Главная страница (#tabView-home) переводится напрямую через EXACT_UI_MAP и translateSubtreeDOM

    // Панель инструментов симулятора
    setTxt('label[for="courseSelect"]', d.sim_scenario_lbl);
    setTxt('#btnResetCourse', d.sim_reset_btn);
    setTxt('#btnFaultMenu', d.sim_faults_btn);
    setTxt('#faultDropdown > div:first-child', d.sim_faults_hdr);
    setTxt('.fault-trigger[data-fault="oilLoss"] span:first-child', d.fault_oil);
    setTxt('.fault-trigger[data-fault="blowerLoss"] span:first-child', d.fault_blower);
    setTxt('.fault-trigger[data-fault="overtemp"] span:first-child', d.fault_temp);
    setTxt('.fault-trigger[data-fault="vfdFault"] span:first-child', d.fault_vfd);
    setTxt('.fault-trigger[data-fault="kick"] span:first-child', d.fault_kick);
    setTxt('#btnManualRef', d.sim_manual_btn);

    const soundBtn = document.getElementById('btnSound');
    if (soundBtn) {
        const sOn = { ru: '🔊 Звук: ВКЛ', en: '🔊 Sound: ON', az: '🔊 Səs: AÇIQ', kz: '🔊 Дыбыс: ҚОСУЛЫ' }[lang];
        const sOff = { ru: '🔇 Звук: ВЫКЛ', en: '🔇 Sound: OFF', az: '🔇 Səs: BAĞLI', kz: '🔇 Дыбыс: ӨШІРУЛІ' }[lang];
        soundBtn.textContent = audio.enabled ? sOn : sOff;
    }

    // Опции выбора сценария пульта
    const cOpts = COURSE_OPTIONS_I18N[lang] || COURSE_OPTIONS_I18N.ru;
    const cSel = document.getElementById('courseSelect');
    if (cSel) {
        Array.from(cSel.options).forEach(opt => {
            if (cOpts[opt.value]) {
                const prefix = (!siteState.isPro && !siteState.freeBetaMode && proOnlyCourses.includes(opt.value)) ? '🔒 ' : '';
                opt.textContent = prefix + cOpts[opt.value];
            }
        });
    }

    // Телеметрия и подписи шахты буровой
    // Перевод placeholder у новых полей поддержки, PRO+ и OEM-инструментов
    const phMap = {
        ru: {
            supportNameInput: 'Алексей / Механик',
            supportContactInput: 'name@mail.ru или @username',
            bugCommentInput: 'Опишите вопрос или замечание...',
            plusReqName: 'Ваше имя / Компания',
            plusReqContact: 'Email или Telegram для связи *',
            proPlusKeyInput: 'Введите ключ вида PLUS-...',
            partsSearchInput: 'Поиск по названию или P/N (напр. 16401-2)...',
            wearMeasuredInput: 'Например: 4.420'
        },
        en: {
            supportNameInput: 'Alex / Mechanic',
            supportContactInput: 'name@mail.com or @username',
            bugCommentInput: 'Describe your question or issue...',
            plusReqName: 'Your Name / Company',
            plusReqContact: 'Email or Telegram for reply *',
            proPlusKeyInput: 'Enter key like PLUS-...',
            partsSearchInput: 'Search by name or P/N (e.g. 16401-2)...',
            wearMeasuredInput: 'e.g. 4.420'
        },
        az: {
            supportNameInput: 'Əli / Mexanik',
            supportContactInput: 'name@mail.com və ya @username',
            bugCommentInput: 'Sualınızı və ya qeydinizi yazın...',
            plusReqName: 'Adınız / Şirkət',
            plusReqContact: 'Əlaqə üçün Email və ya Telegram *',
            proPlusKeyInput: 'PLUS-... açarını daxil edin',
            partsSearchInput: 'Ad və ya P/N üzrə axtarış (məs. 16401-2)...',
            wearMeasuredInput: 'Məsələn: 4.420'
        }
    };
    const phSet = phMap[lang] || phMap.ru;
    Object.entries(phSet).forEach(([id, val]) => {
        const inp = document.getElementById(id);
        if (inp) inp.placeholder = val;
    });

    const telLabels = document.querySelectorAll('#tabView-sim .grid-cols-3.sm\\:grid-cols-6 > div > div:first-child');
    const telKeys = [d.tel_hook, d.tel_wob, d.tel_spp, d.tel_depth, d.tel_lube, d.tel_hyd];
    telLabels.forEach((el, idx) => { if (telKeys[idx]) el.textContent = telKeys[idx]; });

    const ovRows = document.querySelectorAll('#rigCanvas + div > div > span:first-child');
    const ovKeys = [d.ov_upper_ibop, d.ov_lower_ibop, d.ov_links, d.ov_clamp, d.ov_cb, d.ov_thread];
    ovRows.forEach((el, idx) => { if (ovKeys[idx]) el.textContent = ovKeys[idx]; });

    setTxt('#btnClearLog', d.log_clear);
    const bugBtnSpan = document.querySelector('#floatingBugBtn span');
    if (bugBtnSpan) bugBtnSpan.textContent = d.bug_btn;

    // Вспомогательный пульт (Лебедка, Насос, ПКР)
    setTxt('#btnHoistFast', d.aux_hoist_fast);
    setTxt('#btnHoistSlow', d.aux_hoist_slow);
    setTxt('#btnLowerSlow', d.aux_lower_slow);
    setTxt('#btnLowerFast', d.aux_lower_fast);
    setTxt('#btnSlipsSet', d.aux_slips_set);
    setTxt('#btnSlipsPull', d.aux_slips_pull);

    // Документация, Курсы, ТО, Поиск отказов
    const docsView = document.getElementById('tabView-docs');
    if (docsView) {
        const k = docsView.querySelector('.text-amber-400.uppercase');
        const h2 = docsView.querySelector('h2');
        const p = docsView.querySelector('h2 + p');
        if (k) k.textContent = d.docs_kicker;
        if (h2) h2.textContent = d.docs_h2;
        if (p) p.textContent = d.docs_sub;
        const sInp = document.getElementById('docSearchInput');
        if (sInp) {
            sInp.placeholder = d.docs_search_ph;
            if (sInp.previousElementSibling) sInp.previousElementSibling.textContent = d.docs_search_lbl;
        }
    }

    const acadView = document.getElementById('academyCatalogView');
    if (acadView) {
        const k = acadView.querySelector('.text-cyan-400.uppercase');
        const h2 = acadView.querySelector('h2');
        const p = acadView.querySelector('h2 + p');
        if (k) k.textContent = d.acad_kicker;
        if (h2) h2.textContent = d.acad_h2;
        if (p) p.innerHTML = d.acad_sub;
        setTxt('.track-filter-btn[data-track-filter="all"]', d.filter_all);
        setTxt('.track-filter-btn[data-track-filter="driller"]', d.filter_driller);
        setTxt('.track-filter-btn[data-track-filter="mechanic"]', d.filter_mechanic);
        setTxt('.track-filter-btn[data-track-filter="electrician"]', d.filter_electrician);
    }

    const maintView = document.getElementById('toolSec-pm');
    if (maintView) {
        const k = maintView.querySelector('.text-amber-400.uppercase');
        const h2 = maintView.querySelector('h2');
        const p = maintView.querySelector('h2 + p');
        if (k) k.textContent = d.maint_kicker;
        if (h2) h2.textContent = d.maint_h2;
        if (p) p.textContent = d.maint_sub;
    }

    const tsView = document.getElementById('tabView-troubleshoot');
    if (tsView) {
        const k = tsView.querySelector('.text-cyan-400.uppercase');
        const h2 = tsView.querySelector('h2');
        const p = tsView.querySelector('h2 + p');
        if (k) k.textContent = d.ts_kicker;
        if (h2) h2.textContent = d.ts_h2;
        if (p) p.textContent = d.ts_sub;
    }

    // Перевод текущего шага курса, карточек документации, академии и всех DOM-узлов
    localizeDocsTabDOM(lang);
    updateCourseBannerI18n();
    localizeAcademyCatalogDOM();
    renderLubeTempSelector();
    applyFreeBetaModeUI();
    if (siteState.activeTab === 'sim') {
        renderConsoleDOM();
    }
    if (typeof renderWearCalc === 'function') renderWearCalc();
    if (typeof initManifoldMap === 'function') initManifoldMap();
    if (typeof renderPartsCatalog === 'function') renderPartsCatalog();
    if (typeof initSopAndRevisions === 'function') initSopAndRevisions();
    if (typeof updateProPlusUI === 'function') updateProPlusUI();
    if (typeof renderCertificateCard === 'function') renderCertificateCard();
    if (typeof renderStandardBoltTorqueCalc === 'function') renderStandardBoltTorqueCalc();
    if (typeof renderSimPracticeHistory === 'function') renderSimPracticeHistory();
    if (typeof window.refreshDrillSimLicenseUI === 'function') window.refreshDrillSimLicenseUI();
    const __themeBtn = document.getElementById('btnThemeToggle');
    if (__themeBtn) {
        __themeBtn.title = { ru: 'Сменить тему: День / Ночь', en: 'Toggle Theme: Day / Night', az: 'Mövzunu dəyiş: Gündüz / Gecə' }[lang] || 'Theme';
    }
    if (typeof applyRichHtmlTranslations === 'function') applyRichHtmlTranslations(lang);
    translateSubtreeDOM(document.body, lang);
}
