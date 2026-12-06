// =========================================================================
// exams.js — реконструирован из index.html (строки 11616–12143)
// Запуск ролевых экзаменов, вид по роли, сабвью инструментов, корпоративные ключи B2B (генерация/применение), экзамен мастера УКК.
// =========================================================================
function shareSiteLink() {
    const shareUrl = 'https://drillsim.ru';
    const shareTitle = 'DrillSim PRO — Тренажер и Академия СВП NOV TDS-11SA';
    const shareText = 'Пройдите обучение (Теория → Лабораторный стенд → Экзамен) на тренажере верхнего привода СВП TDS-11SA: https://drillsim.ru';
    if (navigator.share) {
        navigator.share({ title: shareTitle, text: shareText, url: shareUrl }).catch(() => {});
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(shareUrl).catch(() => {});
    } else {
        const ta = document.createElement('textarea');
        ta.value = shareUrl;
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand('copy'); } catch (e) {}
        document.body.removeChild(ta);
    }
    let toast = document.getElementById('shareLinkToast');
    if (!toast) {
        toast = document.createElement('div');
        toast.id = 'shareLinkToast';
        toast.className = 'fixed bottom-5 right-5 z-50 bg-emerald-600 text-white font-black text-xs sm:text-sm px-4 py-3 rounded-2xl shadow-2xl border border-emerald-300 transition-all';
        document.body.appendChild(toast);
    }
    const lang = siteState.lang || 'ru';
    const msgMap = {
        ru: '✅ Ссылка https://drillsim.ru скопирована! Отправьте её коллегам в WhatsApp или Telegram.',
        en: '✅ Link https://drillsim.ru copied! Share it with your crew via WhatsApp or Telegram.',
        az: '✅ https://drillsim.ru keçidi kopyalandı! Həmkarlarınızla WhatsApp və ya Telegram-da paylaşın.'
    };
    toast.textContent = msgMap[lang] || msgMap.ru;
    toast.classList.remove('hidden');
    if (typeof audio !== 'undefined' && audio.playClick) audio.playClick(820, 0.08);
    clearTimeout(window._shareToastTimer);
    window._shareToastTimer = setTimeout(() => {
        toast.classList.add('hidden');
    }, 3800);
}
window.shareSiteLink = shareSiteLink;

function launchRoleSpecificExam(examId, startStep = 'theory') {
    const examMod = roleExamModules[examId] || masterExamModule;
    const existingIdx = academyModules.findIndex(m => m.id === examMod.id);
    if (existingIdx === -1) {
        academyModules.push(examMod);
    } else {
        academyModules[existingIdx] = examMod;
    }
    switchSiteTab('courses');
    openAcademyLesson(examMod.id);
    setLessonStep(startStep || 'theory');
    audio.playClick(780, 0.08);
}


document.getElementById('btnBackToCoursesTop')?.addEventListener('click', () => {
    closeLessonToCatalog();
});

// =========================================================================================
// ПОШАГОВЫЙ РОУТЕР СТРАНИЦ (#/home, #/sim, #/courses/<role>, #/tools/<tool>, #/instructor)
// =========================================================================================
let activeCourseRoleFilter = null; // null = экран выбора 4 профессий; 'driller'|'mechanic'|'electrician'|'supervisor'

function setCourseRoleView(roleId) {
    activeCourseRoleFilter = roleId;
    const roleBox = document.getElementById('roleExamsCenterBox');
    const catalogGrid = document.getElementById('coursesCatalogGrid');
    const roleBar = document.getElementById('coursesRoleHeaderBar');
    const lessonView = document.getElementById('academyLessonView');

    if (lessonView && !lessonView.classList.contains('hidden')) {
        return;
    }

    if (!roleId) {
        if (roleBox) roleBox.classList.remove('hidden');
        if (catalogGrid) catalogGrid.classList.remove('hidden');
        if (roleBar) roleBar.classList.add('hidden');
        document.querySelectorAll('#roleExamsCenterBox [data-launch-role-exam]').forEach(btn => {
            const card = btn.closest('.rounded-2xl');
            if (card) card.classList.remove('hidden');
        });
        return;
    }

    // Уровень 3: Показываем ТОЛЬКО выбранную профессию (её экзамен + её 4 модуля)
    if (roleBox) roleBox.classList.remove('hidden');
    if (catalogGrid) catalogGrid.classList.remove('hidden');
    if (roleBar) roleBar.classList.remove('hidden');

    const roleLabels = {
        driller: '🛢 Бурильщик / Помбур',
        mechanic: '🔧 Механик СВП',
        electrician: '⚡ Электрик ЧРП и КИПиА',
        supervisor: '🏆 Мастер / Супервайзер (все 12 модулей)'
    };
    const lblEl = document.getElementById('lblSelectedCourseRole');
    if (lblEl) lblEl.textContent = roleLabels[roleId] || roleId;

    // Показываем карточку экзамена только выбранной роли
    const examMap = { driller: 'exam_driller', mechanic: 'exam_mechanic', electrician: 'exam_electrician', supervisor: 'exam_supervisor' };
    document.querySelectorAll('#roleExamsCenterBox [data-launch-role-exam]').forEach(btn => {
        const card = btn.closest('.rounded-2xl');
        if (card) {
            card.classList.toggle('hidden', btn.dataset.launchRoleExam !== examMap[roleId]);
        }
    });

    // Фильтруем модули в coursesCatalogGrid по роли
    document.querySelectorAll('#coursesCatalogGrid > div[data-mod-role]').forEach(card => {
        const mRole = card.dataset.modRole;
        const show = roleId === 'supervisor' || mRole === roleId || (roleId === 'driller' && mRole === 'common');
        card.classList.toggle('hidden', !show);
    });
}

const proPlusToolKeys = ['wear', 'manifold', 'parts', 'sop', 'revisions'];

function setToolSubView(toolKey) {
    const allKeys = ['pm', 'torque', 'lube', ...proPlusToolKeys];
    allKeys.forEach(k => {
        const el = document.getElementById('toolSec-' + k);
        if (el) el.classList.toggle('hidden', toolKey !== k);
    });
    const lbl = document.getElementById('lblActiveToolTitle');
    const titles = {
        pm: 'Карты ТО и узел Washpipe',
        torque: 'Калькулятор моментов затяжки',
        lube: 'Подбор масла и смазок по температуре',
        wear: 'PRO+: Допуски износа и штропы',
        manifold: 'PRO+: Карта портов гидроманифольда',
        parts: 'PRO+: Каталог расходников и ЗИП',
        sop: 'PRO+: SOP IBOP / Saver Sub и Tool Joint Lock',
        revisions: 'PRO+: Сравнение ревизий PH-50 / PH-75'
    };
    if (lbl && titles[toolKey]) lbl.textContent = titles[toolKey];
}

function navigateToRoute(hashRoute, pushHash = true) {
    const clean = (hashRoute || '#/home').replace(/^#?\/?/, '');
    const parts = clean.split('/').filter(Boolean);
    const root = parts[0] || 'home';
    const sub = parts[1] || null;

    if (pushHash && window.location.hash !== '#/' + clean) {
        try { window.location.hash = '#/' + clean; } catch (e) {}
    }

    if (root === 'courses') {
        document.getElementById('academyCatalogView')?.classList.remove('hidden');
        document.getElementById('academyLessonView')?.classList.add('hidden');
        switchSiteTab('courses', false);
        setCourseRoleView(sub);
    } else if (root === 'tools') {
        if (!sub) {
            switchSiteTab('tools', false);
        } else if (sub === 'faults') {
            switchSiteTab('troubleshoot', false);
        } else if (sub === 'manual') {
            switchSiteTab('docs', false);
        } else if (sub === 'pm' || sub === 'torque' || sub === 'lube') {
            switchSiteTab('maintenance', false);
            setToolSubView(sub);
        } else if (proPlusToolKeys.includes(sub)) {
            if (!siteState.isProPlus) {
                switchSiteTab('tools', false);
                if (typeof openProPlusModal === 'function') openProPlusModal();
                return;
            }
            switchSiteTab('maintenance', false);
            setToolSubView(sub);
        } else {
            switchSiteTab('tools', false);
        }
    } else if (root === 'sim' || root === 'instructor' || root === 'profile' || root === 'home' || root === 'docs' || root === 's7studio' || root === 'hydraulic') {
        switchSiteTab(root, false);
    } else {
        switchSiteTab('home', false);
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
}

window.addEventListener('hashchange', () => {
    if (window.location.hash) {
        navigateToRoute(window.location.hash, false);
    }
});

document.querySelectorAll('[data-route]').forEach(el => {
    el.addEventListener('click', () => navigateToRoute(el.dataset.route, true));
});

document.querySelectorAll('[data-quick-role]').forEach(btn => {
    btn.addEventListener('click', () => {
        const role = btn.dataset.quickRole;
        if (role === 'driller') switchSiteTab('sim');
        else if (role === 'mechanic') switchSiteTab('maintenance');
        else if (role === 'electrician') switchSiteTab('troubleshoot');
        else if (role === 'instructor') switchSiteTab('instructor');
    });
});

document.querySelectorAll('[data-launch-role-exam]').forEach(btn => {
    btn.addEventListener('click', () => {
        // Progressive profiling: экзамен доступен гостю в демо-режиме; модалка
        // регистрации предлагается только при попытке СОХРАНИТЬ результат/сертификат.
        const examId = btn.dataset.launchRoleExam;
        launchRoleSpecificExam(examId, btn.dataset.startStep || 'theory');
    });
});

// =========================================================================================
// КОРПОРАТИВНАЯ СИСТЕМА КЛЮЧЕЙ ДОСТУПА КОМПАНИИ И РАЗБЛОКИРОВКИ КАБИНЕТА ИНСТРУКТОРА
// =========================================================================================
const defaultCompanyKeysList = [
    { key: 'INST-DEMO-9900', role: 'instructor', roleTitle: '👨‍🏫 Мастер-ключ Инструктора УКК', company: 'Demo Drilling Co. • Top Drive Dept', examId: 'exam_supervisor', desc: 'Открывает 🔒 Кабинет инструктора, ведомость всех сотрудников и управление допусками' },
    { key: 'DRL-DEMO-01', role: 'driller', roleTitle: '🛢 Ключ Бурильщика / Помбура', company: 'Demo Drilling Co. • Top Drive Dept', examId: 'exam_driller', desc: 'Назначает курс Д-1..Д-4 и профильный Экзамен Бурильщика (20 вопросов)' },
    { key: 'MECH-DEMO-02', role: 'mechanic', roleTitle: '🔧 Ключ Механика СВП', company: 'Demo Drilling Co. • Top Drive Dept', examId: 'exam_mechanic', desc: 'Назначает гидравлический стенд, курс М-1..М-4 и Экзамен Механика СВП (20 вопросов)' },
    { key: 'ELEC-DEMO-03', role: 'electrician', roleTitle: '⚡ Ключ Электрика ЧРП и КИПиА', company: 'Demo Drilling Co. • Top Drive Dept', examId: 'exam_electrician', desc: 'Назначает стенд ABB ACS880 / WAGO, курс Э-1..Э-4 и Экзамен Электрика ЧРП (20 вопросов)' },
    { key: 'SUP-DEMO-04', role: 'instructor', roleTitle: '🏆 Ключ Супервайзера / Мастера БУ', company: 'Demo Drilling Co. • Top Drive Dept', examId: 'exam_supervisor', desc: 'Открывает полный междисциплинарный Экзамен Супервайзера (25 вопросов)' }
];

const companyAccessKeys = (() => {
    try {
        const saved = JSON.parse(safeStorageGet('drillsim_company_keys') || 'null');
        if (Array.isArray(saved) && saved.length > 0) return saved;
    } catch (e) {}
    return defaultCompanyKeysList.slice();
})();

function updateInstructorLockUI() {
    const unlocked = Boolean(siteState.instructorUnlocked);
    const lockedBox = document.getElementById('instructorLockedContainer');
    const unlockedBox = document.getElementById('instructorUnlockedContainer');
    const badgeTab = document.getElementById('badgeInstructorTab');

    if (lockedBox && unlockedBox) {
        lockedBox.classList.toggle('hidden', unlocked);
        unlockedBox.classList.toggle('hidden', !unlocked);
    }
    if (badgeTab) {
        if (unlocked) {
            badgeTab.textContent = `🔓 УКК (${instructorAttempts.length})`;
            badgeTab.className = 'text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 mono';
        } else {
            badgeTab.textContent = '🔒 PRO';
            badgeTab.className = 'text-[10px] px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40 mono';
        }
    }
    renderCompanyKeysWidgets();
}

function renderCompanyKeysWidgets() {
    const modalList = document.getElementById('corpReadyKeysList');
    const instList = document.getElementById('instCompanyKeysTable');

    const renderCards = (targetEl) => {
        if (!targetEl) return;
        targetEl.innerHTML = companyAccessKeys.map(item => `
            <div data-pick-corp-key="${item.key}" class="cursor-pointer bg-slate-900 hover:bg-slate-800 border border-slate-700 hover:border-emerald-400 rounded-xl p-2.5 transition space-y-1">
                <div class="flex items-center justify-between gap-1">
                    <span class="font-black text-amber-300 mono text-xs">${item.key}</span>
                    <span class="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-300">${escapeHtml(item.company)}</span>
                </div>
                <div class="font-bold text-white text-[11px]">${item.roleTitle}</div>
                <div class="text-[10px] text-slate-400 leading-tight">${item.desc}</div>
            </div>
        `).join('');

        targetEl.querySelectorAll('[data-pick-corp-key]').forEach(card => {
            card.addEventListener('click', () => {
                const k = card.dataset.pickCorpKey;
                const inp = document.getElementById('corpInputKey');
                if (inp) {
                    inp.value = k;
                    audio.playClick(680, 0.05);
                }
            });
        });
    };

    renderCards(modalList);
    renderCards(instList);
}

function generateKeysForCompany(companyNameRaw) {
    const comp = (companyNameRaw || 'Demo Drilling Co. • Top Drive Dept').trim();
    const slug = comp.replace(/[^A-Za-zА-Яа-я0-9]/g, '').toUpperCase().slice(0, 7) || 'COMPANY';
    const translitMap = { А:'A',Б:'B',В:'V',Г:'G',Д:'D',Е:'E',Ж:'Z',З:'Z',И:'I',Й:'Y',К:'K',Л:'L',М:'M',Н:'N',О:'O',П:'P',Р:'R',С:'S',Т:'T',У:'U',Ф:'F',Х:'H',Ц:'C',Ч:'C',Ш:'S',Щ:'S',Э:'E',Ю:'U',Я:'A' };
    const cleanSlug = slug.split('').map(c => translitMap[c] || c).join('').replace(/[^A-Z0-9]/g, '') || 'CORP';

    companyAccessKeys.length = 0;
    companyAccessKeys.push(
        { key: `INST-${cleanSlug}-9900`, role: 'instructor', roleTitle: '👨‍🏫 Мастер-ключ Инструктора УКК', company: comp, examId: 'exam_supervisor', desc: 'Открывает 🔒 Кабинет инструктора, ведомость всех сотрудников и управление допусками' },
        { key: `DRL-${cleanSlug}-01`, role: 'driller', roleTitle: '🛢 Ключ Бурильщика / Помбура', company: comp, examId: 'exam_driller', desc: 'Назначает курс Д-1..Д-4 и профильный Экзамен Бурильщика (20 вопросов)' },
        { key: `MECH-${cleanSlug}-02`, role: 'mechanic', roleTitle: '🔧 Ключ Механика СВП', company: comp, examId: 'exam_mechanic', desc: 'Назначает гидравлический стенд, курс М-1..М-4 и Экзамен Механика СВП (20 вопросов)' },
        { key: `ELEC-${cleanSlug}-03`, role: 'electrician', roleTitle: '⚡ Ключ Электрика ЧРП и КИПиА', company: comp, examId: 'exam_electrician', desc: 'Назначает стенд ABB ACS880 / WAGO, курс Э-1..Э-4 и Экзамен Электрика ЧРП (20 вопросов)' },
        { key: `SUP-${cleanSlug}-04`, role: 'instructor', roleTitle: '🏆 Ключ Супервайзера / Мастера БУ', company: comp, examId: 'exam_supervisor', desc: 'Открывает полный междисциплинарный Экзамен Супервайзера (25 вопросов)' }
    );
    safeStorageSet('drillsim_company_keys', JSON.stringify(companyAccessKeys));
    renderCompanyKeysWidgets();
}

function applyCorporateKeyString(rawKey, customFio) {
    const clean = (rawKey || '').trim().toUpperCase();
    if (!clean) return { ok: false, msg: 'Введите ключ доступа компании!' };

    // 1. Проверка Мастер-ключа Инструктора (INST-...)
    const matchedItem = companyAccessKeys.find(k => k.key.toUpperCase() === clean);
    if (false) { // Проверка мастер-ключей переносится на сервер
        const compName = matchedItem ? matchedItem.company : (siteState.userInfo.company || 'Demo Drilling Co. • Top Drive Dept');
        const fioName = (customFio || '').trim() || siteState.userInfo.fio || 'Главный Инструктор УКК';
        siteState.userInfo = { fio: fioName, role: 'instructor', company: compName };
        siteState.instructorUnlocked = true;
        siteState.isPro = true;
        siteState.activeCorpKey = clean;
        safeStorageSet('drillsim_user_info', JSON.stringify(siteState.userInfo));
        safeStorageSet('drillsim_inst_unlocked', '1');
        safeStorageSet('drillsim_pro_active', '1');
        safeStorageSet('drillsim_corp_key', clean);
        updateSiteAccessUI();
        updateInstructorLockUI();
        return {
            ok: true,
            isInstructor: true,
            msg: `✅ Мастер-ключ Инструктора (${clean}) подтвержден! Замочек снят — Кабинет инструктора компании «${compName}» открыт.`
        };
    }

    // 2. Проверка ролевых ключей специалистов (DRL-..., MECH-..., ELEC-..., SUP-..., CORP-...)
    let role = 'mechanic';
    let examId = 'exam_mechanic';
    let compName = matchedItem ? matchedItem.company : (siteState.userInfo.company || 'Demo Drilling Co. • Top Drive Dept');

    if (matchedItem) {
        role = matchedItem.role;
        examId = matchedItem.examId;
    } else if (clean.startsWith('DRL-') || clean.includes('-DRL-')) {
        role = 'driller';
        examId = 'exam_driller';
    } else if (clean.startsWith('MECH-') || clean.includes('-MECH-')) {
        role = 'mechanic';
        examId = 'exam_mechanic';
    } else if (clean.startsWith('ELEC-') || clean.includes('-ELEC-')) {
        role = 'electrician';
        examId = 'exam_electrician';
    } else if (false) {
        role = 'instructor';
        examId = 'exam_supervisor';
    } else {
        return {
            ok: false,
            msg: '⛔ Ключ не распознан. Используйте ключ вашей специальности (например, DRL-DEMO-01, MECH-DEMO-02, ELEC-DEMO-03) или Мастер-ключ Инструктора (INST-DEMO-9900).'
        };
    }

    const fioName = (customFio || '').trim() || siteState.userInfo.fio || 'Специалист Бригады';
    siteState.userInfo = { fio: fioName, role: role, company: compName };
    siteState.isPro = true;
    siteState.activeCorpKey = clean;
    safeStorageSet('drillsim_user_info', JSON.stringify(siteState.userInfo));
    safeStorageSet('drillsim_pro_active', '1');
    safeStorageSet('drillsim_corp_key', clean);
    updateSiteAccessUI();

    return {
        ok: true,
        isInstructor: false,
        role: role,
        examId: examId,
        company: compName,
        msg: `✅ Ключ сотрудника ${clean} активирован (${fioName} • ${compName}). Открыта профильная программа и назначен квалификационный экзамен!`
    };
}

// Открытие / закрытие модального окна корпоративных ключей
function openCorpKeyModal() {
    renderCompanyKeysWidgets();
    const fInp = document.getElementById('corpInputFio');
    if (fInp) fInp.value = siteState.userInfo.fio || '';
    const m = document.getElementById('modalCorpAccessKey');
    if (m) {
        m.classList.remove('hidden');
        m.classList.add('flex');
    }
}
function closeCorpKeyModal() {
    const m = document.getElementById('modalCorpAccessKey');
    if (m) {
        m.classList.add('hidden');
        m.classList.remove('flex');
    }
}

document.getElementById('btnOpenCorpKeyModal')?.addEventListener('click', openCorpKeyModal);
document.getElementById('btnOpenKeyFromCourses')?.addEventListener('click', openCorpKeyModal);
document.getElementById('btnInstLockedOpenCorpModal')?.addEventListener('click', openCorpKeyModal);
document.getElementById('btnCloseCorpKeyModal')?.addEventListener('click', closeCorpKeyModal);

document.getElementById('btnRegenCompanyKeys')?.addEventListener('click', () => {
    const comp = document.getElementById('corpGenCompanyName')?.value || 'Demo Drilling Co. • Top Drive Dept';
    generateKeysForCompany(comp);
    audio.playClick(760, 0.07);
});

document.getElementById('btnInstGenNewKeyBatch')?.addEventListener('click', () => {
    const nextNum = String(companyAccessKeys.length + 1).padStart(2, '0');
    const comp = siteState.userInfo.company || 'Demo Drilling Co. • Top Drive Dept';
    companyAccessKeys.push({
        key: `MECH-DEMO-${nextNum}`,
        role: 'mechanic',
        roleTitle: `🔧 Именной ключ Механика #${nextNum}`,
        company: comp,
        examId: 'exam_mechanic',
        desc: 'Назначает гидравлический стенд, курс М-1..М-4 и Экзамен Механика СВП (20 вопросов)'
    });
    safeStorageSet('drillsim_company_keys', JSON.stringify(companyAccessKeys));
    renderCompanyKeysWidgets();
    audio.playClick(780, 0.07);
});

document.getElementById('btnActivateCorpKey')?.addEventListener('click', () => {
    const fio = document.getElementById('corpInputFio')?.value || '';
    const key = document.getElementById('corpInputKey')?.value || '';
    const res = applyCorporateKeyString(key, fio);
    const fb = document.getElementById('corpKeyFeedbackMsg');
    if (fb) {
        fb.classList.remove('hidden');
        fb.className = `text-xs font-bold p-2.5 rounded-xl border ${res.ok ? 'bg-emerald-950/70 border-emerald-500 text-emerald-200' : 'bg-rose-950/70 border-rose-500 text-rose-200'}`;
        fb.textContent = res.msg;
    }
    if (res.ok) {
        audio.playClick(840, 0.1);
        setTimeout(() => {
            closeCorpKeyModal();
            if (res.isInstructor) {
                switchSiteTab('instructor');
            } else if (res.examId) {
                launchRoleSpecificExam(res.examId);
            }
        }, 900);
    } else {
        audio.playErrorBuzzer();
    }
});

// Разблокировка Кабинета инструктора прямо с заблокированного экрана #instructorLockedContainer
document.getElementById('btnUnlockInstByKey')?.addEventListener('click', () => {
    const key = document.getElementById('instUnlockKeyInput')?.value || '';
    const errEl = document.getElementById('instUnlockErrorMsg');
    const res = applyCorporateKeyString(key, siteState.userInfo.fio);
    if (res.ok && res.isInstructor) {
        audio.playClick(840, 0.1);
        if (errEl) errEl.classList.add('hidden');
        updateInstructorLockUI();
        renderInstructorDashboard();
    } else {
        audio.playErrorBuzzer();
        if (errEl) {
            errEl.classList.remove('hidden');
            errEl.textContent = '⛔ Неверный ключ. Для открытия Кабинета инструктора введите действительный Мастер-ключ (INST-...).';
        }
    }
});

document.getElementById('btnInstLockedBuyB2B')?.addEventListener('click', () => {
    openProModal('b2b');
});

// Импорт шифр-кода протокола сотрудника (DS-RES-...) в Кабинете инструктора
document.getElementById('btnInstImportToken')?.addEventListener('click', () => {
    const raw = (document.getElementById('instImportTokenInput')?.value || '').trim();
    const msgEl = document.getElementById('instImportTokenMsg');
    if (!msgEl) return;
    msgEl.classList.remove('hidden');

    try {
        if (!/^DS-RES2-/i.test(raw)) {
            throw new Error('Требуется подписанный код DS-RES2-... (неподписанные коды отклоняются)');
        }
        const body = raw.replace(/^DS-RES2-/i, '').trim();
        const dotPos = body.lastIndexOf('.');
        if (dotPos === -1) throw new Error('Отсутствует криптографическая подпись протокола');
        const b64 = body.slice(0, dotPos);
        const sig = body.slice(dotPos + 1).toUpperCase();
        const jsonStr = decodeURIComponent(escape(window.atob(b64)));
        if (typeof window.__drillSimVerifyToken === 'function' && !window.__drillSimVerifyToken(jsonStr, sig)) {
            throw new Error('Подпись протокола недействительна или данные были изменены!');
        }
        const parsed = JSON.parse(jsonStr);
        if (!parsed || typeof parsed !== 'object' || typeof parsed.fio !== 'string' || typeof parsed.moduleTitle !== 'string') throw new Error('Invalid token');
        const safeAttempt = {
            id: `ATT-${String(1050 + instructorAttempts.length)}`,
            date: String(parsed.date || new Date().toLocaleDateString('ru-RU')).slice(0, 32),
            fio: parsed.fio.trim().slice(0, 120),
            company: String(parsed.company || '—').trim().slice(0, 120),
            role: ['driller', 'mechanic', 'electrician', 'supervisor'].includes(parsed.role) ? parsed.role : 'mechanic',
            moduleTitle: parsed.moduleTitle.trim().slice(0, 180),
            correct: Math.max(0, parseInt(parsed.correct, 10) || 0),
            total: Math.max(1, parseInt(parsed.total, 10) || 1),
            pct: Math.min(100, Math.max(0, parseInt(parsed.pct, 10) || 0)),
            passed: Boolean(parsed.passed),
            simMistakes: Math.max(0, parseInt(parsed.simMistakes, 10) || 0),
            verdict: String(parsed.verdict || 'НА ПЕРЕСДАЧУ').slice(0, 40),
            comment: String(parsed.comment || '').slice(0, 300),
            details: Array.isArray(parsed.details) ? parsed.details.slice(0, 50).map(d => ({
                q: String(d?.q || '').slice(0, 300),
                chosenText: String(d?.chosenText || '').slice(0, 300),
                correctText: String(d?.correctText || '').slice(0, 300),
                exp: String(d?.exp || '').slice(0, 400),
                isRight: Boolean(d?.isRight)
            })) : []
        };
        if (!safeAttempt.fio || !safeAttempt.moduleTitle) throw new Error('Invalid token');
        instructorAttempts.unshift(safeAttempt);
        safeStorageSet('drillsim_instructor_attempts', JSON.stringify(instructorAttempts));
        renderInstructorDashboard();
        audio.playClick(840, 0.1);
        msgEl.className = 'text-xs font-bold text-emerald-400';
        msgEl.textContent = `✅ Протокол сотрудника «${parsed.fio}» (${parsed.correct}/${parsed.total}, ${parsed.pct}%) успешно добавлен в ведомость!`;
        document.getElementById('instImportTokenInput').value = '';
    } catch (err) {
        audio.playErrorBuzzer();
        msgEl.className = 'text-xs font-bold text-rose-400';
        msgEl.textContent = '⛔ Неверный формат шифр-кода протокола. Скопируйте полный код DS-RES-... с экрана завершения экзамена.';
    }
});
