// =========================================================================
// auth.js — реконструирован из index.html (строки 8226–8666)
// Регистрация пользователей, локальные профили, экспорт/импорт конфигурации, проверка подписи сертификатов (window.__drillSimSignToken).
// =========================================================================
function getSavedLocalProfiles() {
    try { return JSON.parse(safeStorageGet('drillsim_local_profiles_v1') || '[]'); } catch (e) { return []; }
}
function saveLocalProfiles(list) {
    safeStorageSet('drillsim_local_profiles_v1', JSON.stringify(list.slice(0, 15)));
}
function renderSavedLocalProfilesList() {
    const box = document.getElementById('savedLocalProfilesBox');
    const listEl = document.getElementById('savedLocalProfilesList');
    if (!box || !listEl) return;
    const profiles = getSavedLocalProfiles();
    if (!profiles.length) {
        box.classList.add('hidden');
        return;
    }
    box.classList.remove('hidden');
    const roleMap = { driller: 'Бурильщик', mechanic: 'Механик СВП', electrician: 'Электрик ЧРП' };
    listEl.innerHTML = profiles.map((p, i) => `
        <button type="button" data-pick-local-prof="${i}" class="w-full text-left bg-slate-950 hover:bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 flex items-center justify-between text-xs transition">
            <span class="font-bold text-white">${escapeHtml(p.fio)} <span class="text-slate-400 font-normal">(${roleMap[p.role] || 'Специалист'})</span></span>
            <span class="text-emerald-400 font-extrabold">Выбрать →</span>
        </button>
    `).join('');
    listEl.querySelectorAll('[data-pick-local-prof]').forEach(btn => {
        btn.addEventListener('click', () => {
            const p = profiles[parseInt(btn.dataset.pickLocalProf, 10)];
            if (!p) return;
            siteState.userInfo = { fio: p.fio, role: p.role, company: p.company };
            siteState.isRegistered = true;
            safeStorageSet('drillsim_registered', '1');
            safeStorageSet('drillsim_registered_v1', '1');
            safeStorageSet('drillsim_user_info', JSON.stringify(siteState.userInfo));
            document.getElementById('modalRegister')?.classList.add('hidden');
            document.getElementById('modalRegister')?.classList.remove('flex');
            if (typeof syncProfileInputsFromState === 'function') syncProfileInputsFromState();
            updateSiteAccessUI();
            updateTopAuthButtonUI();
            if (typeof renderCertificateCard === 'function') renderCertificateCard();
            switchSiteTab('profile');
        });
    });
}

function updateTopAuthButtonUI() {
    const btn = document.getElementById('btnTopAuthStatus');
    const lbl = document.getElementById('lblTopAuthStatus');
    if (!btn || !lbl) return;
    const fio = siteState.userInfo?.fio || '';
    const hasRealName = fio && fio !== 'Демо-пользователь' && fio !== 'Специалист СВП' && fio !== 'Гость';
    if (hasRealName) {
        lbl.textContent = fio.split(' ').slice(0, 2).join(' ');
        btn.className = 'bg-slate-800 hover:bg-slate-700 border border-emerald-500/60 text-emerald-300 text-xs font-extrabold px-3 py-2 rounded-xl transition flex items-center gap-1.5';
    } else {
        const l = siteState.lang || 'ru';
        lbl.textContent = { ru: 'Локальный профиль', en: 'Local Profile', az: 'Yerli Profil' }[l] || 'Локальный профиль';
        btn.className = 'bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/70 text-amber-300 text-xs font-extrabold px-3 py-2 rounded-xl transition flex items-center gap-1.5';
    }
}

function getRegApiUrl() {
    try {
        if (location.protocol === 'https:' && location.hostname.endsWith('drillsim.ru')) {
            return '/api/register.php';
        }
    } catch (e) {}
    return 'https://drillsim.ru/api/register.php';
}

function showRegStatus(msg, tone) {
    const box = document.getElementById('regApiStatus');
    if (!box) return;
    if (!msg) { box.classList.add('hidden'); return; }
    box.classList.remove('hidden', 'bg-emerald-950/70', 'border-emerald-500/60', 'text-emerald-200', 'bg-rose-950/70', 'border-rose-500/60', 'text-rose-200', 'bg-amber-950/70', 'border-amber-500/60', 'text-amber-200');
    if (tone === 'ok') box.classList.add('bg-emerald-950/70', 'border-emerald-500/60', 'text-emerald-200');
    else if (tone === 'err') box.classList.add('bg-rose-950/70', 'border-rose-500/60', 'text-rose-200');
    else box.classList.add('bg-amber-950/70', 'border-amber-500/60', 'text-amber-200');
    box.textContent = msg;
}

function finalizeRegistrationProfile(fio, role, company, contact, emailVerified) {
    siteState.userInfo = { fio, role, company, contact };
    siteState.isRegistered = true;
    safeStorageSet('drillsim_registered', '1');
    safeStorageSet('drillsim_registered_v1', '1');
    if (contact) safeStorageSet('drillsim_user_contact', contact);
    if (emailVerified) safeStorageSet('drillsim_email_verified', '1');
    safeStorageSet('drillsim_user_info', JSON.stringify(siteState.userInfo));

    const profiles = getSavedLocalProfiles().filter(p => p.fio.toLowerCase() !== fio.toLowerCase());
    profiles.unshift({ fio, role, company, contact });
    saveLocalProfiles(profiles);

    document.getElementById('regEmailVerifyBox')?.classList.add('hidden');
    showRegStatus('', '');
    document.getElementById('modalRegister')?.classList.add('hidden');
    document.getElementById('modalRegister')?.classList.remove('flex');
    const skip1 = document.getElementById('btnSkipRegister');
    const skip2 = document.getElementById('btnSkipLogin');
    if (skip1) skip1.classList.remove('hidden');
    if (skip2) skip2.classList.remove('hidden');
    if (typeof syncProfileInputsFromState === 'function') syncProfileInputsFromState();
    updateSiteAccessUI();
    updateTopAuthButtonUI();
    if (typeof renderCertificateCard === 'function') renderCertificateCard();
    switchSiteTab('profile');
    addLog(`Профиль сохранён: ${fio}.`, 'ok');
}

let pendingEmailReg = null;

async function requestEmailVerificationCode(fio, role, company, contact) {
    const btn = document.getElementById('btnSubmitRegForm');
    if (btn) btn.disabled = true;
    showRegStatus('Отправляем 6-значный код подтверждения на ' + contact + '...', 'info');
    const hwid = safeStorageGet('drillsim_hwid_v1') || '';
    try {
        const ctrl = new AbortController();
        const timer = setTimeout(() => ctrl.abort(), 9000);
        const resp = await fetch(getRegApiUrl(), {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action: 'send_code', fio, role, company, contact, hwid }),
            signal: ctrl.signal
        });
        clearTimeout(timer);
        const data = await resp.json().catch(() => ({}));
        if (resp.ok && data.ok) {
            pendingEmailReg = { fio, role, company, contact, hwid };
            const vBox = document.getElementById('regEmailVerifyBox');
            const vHint = document.getElementById('regVerifyHint');
            if (vHint) vHint.textContent = 'Код отправлен на ' + contact + ' (проверьте «Входящие» и «Спам»). Введите 6 цифр:';
            if (vBox) vBox.classList.remove('hidden');
            showRegStatus('Письмо с кодом отправлено на ' + contact, 'ok');
            document.getElementById('regVerifyCode')?.focus();
        } else if (resp.status >= 400 && resp.status < 500 && data.error) {
            showRegStatus(data.error, 'err');
        } else {
            // Сервер недоступен или SMTP ещё настраивается — не блокируем пользователя
            finalizeRegistrationProfile(fio, role, company, contact, false);
        }
    } catch (err) {
        // Офлайн-режим (APK/EXE без интернета) — сохраняем профиль локально
        finalizeRegistrationProfile(fio, role, company, contact, false);
    } finally {
        if (btn) btn.disabled = false;
    }
}

document.getElementById('btnConfirmEmailCode')?.addEventListener('click', async () => {
    if (!pendingEmailReg) return;
    const code = (document.getElementById('regVerifyCode')?.value || '').replace(/\D+/g, '');
    if (code.length !== 6) {
        showRegStatus('Введите все 6 цифр кода из письма.', 'err');
        return;
    }
    const btn = document.getElementById('btnConfirmEmailCode');
    if (btn) btn.disabled = true;
    showRegStatus('Проверяем код...', 'info');
    try {
        const resp = await fetch(getRegApiUrl(), {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action: 'verify_code', code, ...pendingEmailReg })
        });
        const data = await resp.json().catch(() => ({}));
        if (resp.ok && data.ok) {
            const p = pendingEmailReg;
            pendingEmailReg = null;
            finalizeRegistrationProfile(p.fio, p.role, p.company, p.contact, true);
        } else {
            showRegStatus(data.error || 'Неверный код подтверждения.', 'err');
        }
    } catch (err) {
        showRegStatus('Нет связи с сервером. Попробуйте ещё раз.', 'err');
    } finally {
        if (btn) btn.disabled = false;
    }
});

document.getElementById('btnResendEmailCode')?.addEventListener('click', () => {
    if (!pendingEmailReg) return;
    requestEmailVerificationCode(pendingEmailReg.fio, pendingEmailReg.role, pendingEmailReg.company, pendingEmailReg.contact);
});

document.getElementById('regForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fio = document.getElementById('regFio').value.trim() || 'Специалист СВП';
    const role = document.getElementById('regRole').value || 'mechanic';
    const contact = (document.getElementById('regContact')?.value || '').trim();
    const company = document.getElementById('regCompany').value.trim() || 'Самостоятельная подготовка';

    const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact);
    const isOnline = (typeof navigator === 'undefined') ? true : (navigator.onLine !== false);

    if (isEmail && isOnline) {
        await requestEmailVerificationCode(fio, role, company, contact);
        return;
    }

    // Если указан Telegram — отправляем уведомление на сервер в фоне (если есть сеть) и сразу пускаем
    if (!isEmail && contact && isOnline) {
        const hwid = safeStorageGet('drillsim_hwid_v1') || '';
        fetch(getRegApiUrl(), {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action: 'register_telegram', fio, role, company, contact, hwid })
        }).catch(() => {});
    }
    finalizeRegistrationProfile(fio, role, company, contact, false);
});

const openLocalProfileModal = () => {
    renderSavedLocalProfilesList();
    const regModal = document.getElementById('modalRegister');
    if (regModal) {
        regModal.classList.remove('hidden');
        regModal.classList.add('flex');
    }
};

document.getElementById('btnTopAuthStatus')?.addEventListener('click', () => {
    const fio = siteState.userInfo?.fio || '';
    if (fio && fio !== 'Демо-пользователь' && fio !== 'Специалист СВП' && fio !== 'Гость') {
        switchSiteTab('profile');
    } else {
        openLocalProfileModal();
    }
});
document.getElementById('btnOpenRegisterFromProfile')?.addEventListener('click', openLocalProfileModal);
document.getElementById('btnLogoutProfile')?.addEventListener('click', () => {
    siteState.userInfo = { fio: 'Гость', role: 'mechanic', company: 'Самостоятельная подготовка' };
    safeStorageSet('drillsim_user_info', JSON.stringify(siteState.userInfo));
    if (typeof syncProfileInputsFromState === 'function') syncProfileInputsFromState();
    updateSiteAccessUI();
    updateTopAuthButtonUI();
    if (typeof renderCertificateCard === 'function') renderCertificateCard();
});
const closeAuthAsGuest = () => {
    document.getElementById('modalRegister')?.classList.add('hidden');
    document.getElementById('modalRegister')?.classList.remove('flex');
    updateTopAuthButtonUI();
};
document.getElementById('btnSkipRegister')?.addEventListener('click', closeAuthAsGuest);
document.getElementById('btnSkipLogin')?.addEventListener('click', closeAuthAsGuest);

        document.querySelectorAll('[data-switch-tab]').forEach(el => {
    el.addEventListener('click', () => switchSiteTab(el.dataset.switchTab));
});

// Обработчики навигации и фильтрации внутри Онлайн-академии (Вкладка 3)
document.querySelectorAll('.track-filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        siteState.trackFilter = btn.dataset.trackFilter;
        document.querySelectorAll('.track-filter-btn').forEach(b => {
            b.className = b.dataset.trackFilter === siteState.trackFilter
                ? 'track-filter-btn bg-amber-500 text-slate-950 font-extrabold text-xs sm:text-sm px-4 py-2 rounded-xl transition'
                : 'track-filter-btn bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700 font-bold text-xs sm:text-sm px-4 py-2 rounded-xl transition';
        });
        document.getElementById('coursesCatalogGrid')?.classList.remove('hidden');
        renderCoursesCatalog();
    });
});

document.querySelectorAll('.lesson-step-btn').forEach(btn => {
    btn.addEventListener('click', () => setLessonStep(btn.dataset.lessonStep));
});
document.getElementById('btnTheoryToBench').addEventListener('click', () => setLessonStep('bench'));
document.getElementById('btnBenchToQuiz').addEventListener('click', () => setLessonStep('quiz'));
document.querySelectorAll('[data-go-step]').forEach(btn => {
    btn.addEventListener('click', () => setLessonStep(btn.dataset.goStep));
});

const closeLessonToCatalog = () => {
    document.getElementById('academyLessonView').classList.add('hidden');
    document.getElementById('academyCatalogView').classList.remove('hidden');
    renderCoursesCatalog();
    if (typeof setCourseRoleView === 'function') setCourseRoleView(activeCourseRoleFilter);
    if (typeof applyFreeBetaModeUI === 'function') applyFreeBetaModeUI();
    if (typeof localizeAcademyCatalogDOM === 'function') localizeAcademyCatalogDOM();
    window.scrollTo({ top: 0, behavior: 'smooth' });
};
document.getElementById('btnBackToCatalog').addEventListener('click', closeLessonToCatalog);
document.getElementById('btnFinishLesson').addEventListener('click', closeLessonToCatalog);
document.getElementById('btnResetQuiz').addEventListener('click', () => {
    const mod = academyModules.find(m => m.id === siteState.activeLessonId);
    if (mod) {
        currentQuizAnswers = {};
        renderLessonQuiz(mod);
    }
});

document.getElementById('btnOpenProModalTop').addEventListener('click', () => openProModal('pro'));
document.getElementById('btnPaywallBuyPro').addEventListener('click', () => openProModal('pro'));
document.querySelectorAll('.btn-trigger-pro').forEach(btn => btn.addEventListener('click', () => openProModal('pro')));
document.querySelectorAll('.btn-trigger-b2b').forEach(btn => btn.addEventListener('click', () => openProModal('b2b')));
document.getElementById('btnSelectModalPro').addEventListener('click', () => setModalPlanMode('pro'));
document.getElementById('btnSelectModalB2B').addEventListener('click', () => setModalPlanMode('b2b'));
document.getElementById('btnCloseProModal').addEventListener('click', closeProModal);
document.getElementById('btnConfirmActivatePro').addEventListener('click', activateProSubscription);

// Переключение способов оплаты в мультикассе
document.querySelectorAll('.pay-method-btn').forEach(btn => {
    btn.addEventListener('click', () => selectPaymentMethod(btn.dataset.payMethod));
});

// Модальные окна бухгалтерского счета B2B и Публичной оферты
document.getElementById('btnCloseInvoiceModal').addEventListener('click', () => {
    const m = document.getElementById('modalB2BInvoice');
    m.classList.add('hidden');
    m.classList.remove('flex');
});
document.getElementById('btnPrintInvoiceDoc').addEventListener('click', () => window.print());

document.getElementById('btnOpenLegalOffer').addEventListener('click', () => {
    renderLegalOfferText();
    const m = document.getElementById('modalLegalDocs');
    m.classList.remove('hidden');
    m.classList.add('flex');
});
document.getElementById('btnCloseLegalModal').addEventListener('click', () => {
    const m = document.getElementById('modalLegalDocs');
    m.classList.add('hidden');
    m.classList.remove('flex');
});

// Сохранение реквизитов счета и эквайринга владельца платформы
(null)?.addEventListener('submit', (e) => {
    e.preventDefault();
    Object.assign(merchantConfig, {
        legalType: (null)?.value,
        companyName: (null)?.value.trim(),
        inn: (null)?.value.trim(),
        ogrnKpp: (null)?.value.trim(),
        checkingAccount: (null)?.value.replace(/\s+/g, ''),
        bankName: (null)?.value.trim() || 'АО «ТБанк»',
        bik: (null)?.value.trim(),
        corrAccount: (null)?.value.trim(),
        tbankTerminalKey: (null)?.value.trim(),
        yookassaShopId: (null)?.value.trim(),
        sbpLink: (null)?.value.trim(),
        supportEmail: (null)?.value.trim() || 'support@drillsim.ru',
        domainUrl: (null)?.value.trim() || 'https://drillsim.ru',
        liveMode: (null)?.checked
    });
    safeStorageSet('drillsim_merchant_cfg', JSON.stringify(merchantConfig));
    renderMerchantDashboard();
    updateSiteAccessUI();
    audio.playClick(820, 0.09);

    const banner = (null);
    banner.textContent = '✅ Реквизиты расчетного счета и ключи кассы успешно сохранены и привязаны ко всем формам оплаты, чекам 54-ФЗ и оферте!';
    banner.classList.remove('hidden');
    setTimeout(() => banner.classList.add('hidden'), 5000);
});

// Генерация и скачивание готового файла index.html для загрузки на реальный хостинг
(null)?.addEventListener('click', () => {
    const exportCfg = Object.assign({}, merchantConfig, { transactions: [] });
    const baseHtml = CLEAN_SITE_HTML_SNAPSHOT.replace(/<script id="merchantDefaultsTag">[\s\S]*?<\/script>\s*/g, '');
    const injectedScript = `<script id="merchantDefaultsTag">window.__MERCHANT_DEFAULTS__ = ${JSON.stringify(exportCfg)};<\/script>\n</head>`;
    const prodHtml = baseHtml.replace('</head>', injectedScript);
    const blob = new Blob([prodHtml], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'index.html';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    audio.playClick(760, 0.1);
});

document.getElementById('btnGenerateInvite').addEventListener('click', () => {
    if (siteState.b2bInvitesCount >= 30) return;
    siteState.b2bInvitesCount++;
    const code = `CORP-TDS11- CREW-${String(siteState.b2bInvitesCount).padStart(2, '0')}`.replace(' ', '');
    const row = document.createElement('div');
    row.innerHTML = `Доп. инвайт #${siteState.b2bInvitesCount}: <span class="text-amber-300 font-bold">${code}</span> (Готов к активации сотрудником)`;
    document.getElementById('b2bInvitesList').appendChild(row);
    document.getElementById('lblB2bSeats').textContent = `${siteState.b2bInvitesCount} / 30 активно`;
    audio.playClick(740, 0.06);
});

// Живой поиск по разделам документации PRO
document.getElementById('docSearchInput').addEventListener('input', (e) => {
    const q = e.target.value.trim().toLowerCase();
    document.querySelectorAll('.doc-card').forEach(card => {
        const match = !q || card.textContent.toLowerCase().includes(q);
        card.classList.toggle('hidden', !match);
    });
});

// Имя, компания и специальность в сертификате + сохранение профиля
const syncProfileInputsFromState = () => {
    const nameInp = document.getElementById('certNameInput');
    const compInp = document.getElementById('profCompanyInput');
    const roleSel = document.getElementById('certRoleSelect');
    if (nameInp && document.activeElement !== nameInp) {
        nameInp.value = (siteState.userInfo.fio && siteState.userInfo.fio !== 'Демо-пользователь') ? siteState.userInfo.fio : '';
    }
    if (compInp && document.activeElement !== compInp) {
        compInp.value = (siteState.userInfo.company && !siteState.userInfo.company.includes('Demo Drilling')) ? siteState.userInfo.company : '';
    }
    if (roleSel && ['driller', 'mechanic', 'electrician'].includes(siteState.userInfo.role)) {
        roleSel.value = siteState.userInfo.role;
    }
    const compLine = document.getElementById('certCompanyLine');
    if (compLine) {
        compLine.textContent = `Организация / бригада: ${siteState.userInfo.company || 'Самостоятельная подготовка'}`;
    }
};
syncProfileInputsFromState();

document.getElementById('certNameInput')?.addEventListener('input', (e) => {
    const val = e.target.value.trim() || siteState.userInfo.fio || 'Специалист СВП';
    // TASK-24: id поля имени в сертификате — certStudentName (fallback на старый certDisplayName)
    const nameEl = document.getElementById('certStudentName') || document.getElementById('certDisplayName');
    if (nameEl) nameEl.textContent = val;
});
document.getElementById('profCompanyInput')?.addEventListener('input', (e) => {
    const val = e.target.value.trim() || siteState.userInfo.company || 'Самостоятельная подготовка';
    const compLine = document.getElementById('certCompanyLine');
    if (compLine) compLine.textContent = `Организация / бригада: ${val}`;
});
document.getElementById('btnSaveProfileData')?.addEventListener('click', () => {
    const newFio = document.getElementById('certNameInput')?.value.trim() || siteState.userInfo.fio || 'Специалист СВП';
    const newRole = document.getElementById('certRoleSelect')?.value || siteState.userInfo.role || 'mechanic';
    const newComp = document.getElementById('profCompanyInput')?.value.trim() || siteState.userInfo.company || 'Самостоятельная подготовка';
    siteState.userInfo = { fio: newFio, role: newRole, company: newComp };
    safeStorageSet('drillsim_user_info', JSON.stringify(siteState.userInfo));
    updateSiteAccessUI();
    if (typeof renderCertificateCard === 'function') renderCertificateCard();
    const fb = document.getElementById('profSaveFeedback');
    if (fb) {
        fb.classList.remove('hidden');
        setTimeout(() => fb.classList.add('hidden'), 3000);
    }
    if (typeof audio !== 'undefined' && audio.playClick) audio.playClick(820, 0.08);
});

// Генерация четкого PNG-сертификата (1600x1100) для скачивания на ПК и телефоне

