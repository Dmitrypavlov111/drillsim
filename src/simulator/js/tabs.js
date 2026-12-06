// =========================================================================
// tabs.js — реконструирован из index.html (строки 6671–6738)
// Переключение вкладок сайта (home / sim / academy / docs…) с синхронизацией hash-роутинга.
// =========================================================================
function switchSiteTab(tabName, updateHash = true) {
    closeMainDropdownMenu();
    const bc = document.getElementById('lblCurrentSectionBreadcrumb');
    if (bc) {
        const bcTitles = {
            home: '🏠 Главная страница',
            sim: '🎛 Пульт СВП TDS-11SA',
            courses: '🎓 Обучение и Экзамены',
            tools: '🛠 Справочник и Инструменты',
            maintenance: '🛠 Карты ТО, Моменты и ГСМ',
            troubleshoot: '🔍 Поиск отказов и ЧРП ABB',
            docs: '📚 Документация (7 томов)',
            profile: '👤 Личный кабинет и Сертификат',
            instructor: '👨‍🏫 Кабинет инструктора',
            s7studio: '💻 S7 TD Studio (ПЛК S7-300/400)',
            hydraulic: '🔧 Гидростенд TDS-11SA (11415740-SCH)'
        };
        bc.textContent = bcTitles[tabName] || '🏠 Главная страница';
    }

    siteState.activeTab = tabName;
    if (tabName === 'courses' && updateHash) { setCourseRoleView(null); }
    if (tabName === 'maintenance' && updateHash) { setToolSubView('pm'); }
    if (updateHash) { try { const rMap = { home: '#/home', sim: '#/sim', courses: '#/courses', tools: '#/tools', maintenance: '#/tools/pm', troubleshoot: '#/tools/faults', docs: '#/tools/manual', instructor: '#/instructor', profile: '#/profile', s7studio: '#/s7studio', hydraulic: '#/hydraulic' }; if (rMap[tabName] && window.location.hash !== rMap[tabName]) window.location.hash = rMap[tabName]; if (typeof window.ym === 'function') window.ym(114419214, 'hit', window.location.href); } catch (e) {} }

    document.querySelectorAll('.site-view').forEach(view => {
        view.classList.add('hidden');
        view.classList.remove('flex');
    });

    const targetView = document.getElementById(`tabView-${tabName}`);
    if (targetView) {
        targetView.classList.remove('hidden');
        if (tabName === 'sim') targetView.classList.add('flex');
    }

    document.querySelectorAll('.site-tab-btn').forEach(btn => {
        btn.classList.toggle('tab-active', btn.dataset.switchTab === tabName || ((tabName === 'maintenance' || tabName === 'troubleshoot' || tabName === 'docs') && btn.dataset.switchTab === 'tools'));
    });

    if (tabName === 'sim') {
        setTimeout(() => {
            resizeRigCanvas();
            renderConsoleDOM();
            drawRigScene(performance.now());
        }, 20);
    } else {
        audio.updateContinuous(false, 0, false, false);
    }

    if (tabName === 'merchant') {
        populateMerchantForm();
        renderMerchantDashboard();
    }
    if (tabName === 'instructor') {
        if (typeof updateInstructorLockUI === 'function') updateInstructorLockUI();
        if (typeof updateInstructorLockUI === 'function') updateInstructorLockUI();
    if (typeof renderInstructorDashboard === 'function') renderInstructorDashboard();
    }

    updateSiteAccessUI();
    if (siteState.lang && siteState.lang !== 'ru' && typeof translateSubtreeDOM === 'function') {
        translateSubtreeDOM(document.body, siteState.lang);
    }
}

let activeCheckoutMethod = 'tbank_card';
