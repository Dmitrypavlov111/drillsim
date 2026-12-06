// =========================================================================
// plans-ui.js — реконструирован из index.html (строки 14132–14367)
// UI тарифа PRO+ и лицензионный гейт (openProPlusModal / updateProPlusUI / trObj).
// =========================================================================
function updateCourseBannerI18n() {
    if (state.activeCourse === 'free') return;
    const course = courses[state.activeCourse];
    if (!course) return;
    const lang = siteState.lang || 'ru';
    const total = course.steps.length;
    const stepWord = { ru: 'ШАГ', en: 'STEP', az: 'ADDIM', kz: 'ҚАДАМ' }[lang] || 'ШАГ';
    const doneWord = { ru: 'ГОТОВО', en: 'DONE', az: 'HAZIRDIR', kz: 'ДАЙЫН' }[lang] || 'ГОТОВО';

    if (state.courseStepIndex >= total) {
        document.getElementById('stepBadge').textContent = `${doneWord} ${total}/${total}`;
        return;
    }
    document.getElementById('stepBadge').textContent = `${stepWord} ${state.courseStepIndex + 1}/${total}`;
    const locSteps = (COURSE_STEPS_I18N[lang] && COURSE_STEPS_I18N[lang][state.activeCourse]) || null;
    const stepObj = (locSteps && locSteps[state.courseStepIndex]) ? locSteps[state.courseStepIndex] : course.steps[state.courseStepIndex];
    if (stepObj) {
        document.getElementById('stepTitle').textContent = stepObj.title;
        document.getElementById('stepDesc').textContent = stepObj.desc;
    }
}

document.querySelectorAll('.lang-switch-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        applyLanguage(btn.dataset.langSwitch);
        audio.playClick(700, 0.05);
    });
});

// =========================================================================================
// МОДУЛЬ PRO+ ("ПОДПИСКА +"), ТЕХПОДДЕРЖКА (support@drillsim.ru) И 5 OEM-ИНСТРУМЕНТОВ
// =========================================================================================
const VALID_PRO_PLUS_HASHES = []; // Проверка лицензий переносится на сервер перед платным запуском
async function sha256Hex(str) { const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(str)); return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join(''); }
const SUPPORT_EMAIL = 'support@drillsim.ru';
let selectedPlusPlan = 'expert';
let wearUnit = 'in';

function openProPlusModal() { if (typeof window.openLicenseGateModal === 'function') { window.openLicenseGateModal(false); return; }
    const m = document.getElementById('modalProPlus');
    if (!m) return;
    document.getElementById('proPlusPayNotice')?.classList.add('hidden');
    document.getElementById('plusReqFeedback')?.classList.add('hidden');
    document.getElementById('proPlusKeyFeedback')?.classList.add('hidden');
    m.classList.remove('hidden');
    m.classList.add('flex');
}

function closeProPlusModal() {
    const m = document.getElementById('modalProPlus');
    if (!m) return;
    m.classList.add('hidden');
    m.classList.remove('flex');
}

function updateProPlusUI() {
    const active = Boolean(siteState.isProPlus);
    const topLbl = document.getElementById('lblTopProPlusBtn');
    const topBtn = document.getElementById('btnOpenProPlusModal');
    const l = siteState.lang || 'ru';
    const ppMap = {
        ru: active ? 'PRO+ АКТИВЕН' : 'Подписка +',
        en: active ? 'PRO+ ACTIVE' : 'PRO+ Plan',
        az: active ? 'PRO+ AKTİVDİR' : 'PRO+ Abunəlik'
    };
    if (topLbl) topLbl.textContent = ppMap[l] || ppMap.ru;
    if (topBtn) {
        topBtn.className = active
            ? 'bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-400 font-black text-[11px] px-2.5 py-1 rounded-lg transition flex items-center gap-1'
            : 'bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 text-slate-950 font-black text-[11px] px-2.5 py-1 rounded-lg transition flex items-center gap-1 shadow';
    }
    document.querySelectorAll('.proplus-lock-badge').forEach(b => {
        b.textContent = 'ОТКРЫТО';
        b.className = 'proplus-lock-badge hidden';
    });
    const sel = document.getElementById('courseSelect');
    if (sel) {
        Array.from(sel.options).forEach(opt => {
            if (opt.value.startsWith('plus_')) {
                opt.textContent = active
                    ? opt.textContent.replace('🔒 ', '⭐ ')
                    : opt.textContent.replace('⭐ ', '🔒 ');
            }
        });
    }
}

document.getElementById('btnOpenProPlusModal')?.addEventListener('click', openProPlusModal);
document.getElementById('btnCloseProPlusModal')?.addEventListener('click', closeProPlusModal);
document.getElementById('btnOpenSupportTop')?.addEventListener('click', () => {
    document.getElementById('floatingBugBtn')?.click();
});

document.querySelectorAll('.plus-plan-card').forEach(card => {
    card.addEventListener('click', () => {
        selectedPlusPlan = card.dataset.plusPlan || 'expert';
        document.querySelectorAll('.plus-plan-card').forEach(c => {
            const isSel = c === card;
            c.classList.toggle('border-2', isSel);
            c.classList.toggle('border-amber-400', isSel);
            c.classList.toggle('border-slate-700', !isSel);
        });
    });
});

document.getElementById('btnProPlusPayLink')?.addEventListener('click', () => {
    const url = document.getElementById('btnProPlusPayLink')?.dataset.paymentUrl;
    if (url) {
        window.open(url, '_blank', 'noopener');
    } else {
        document.getElementById('proPlusPayNotice')?.classList.remove('hidden');
        document.getElementById('plusReqContact')?.focus();
    }
});

document.getElementById('btnActivateProPlusKey')?.addEventListener('click', async () => {
    const raw = (document.getElementById('proPlusKeyInput')?.value || '').trim().toUpperCase();
    const fb = document.getElementById('proPlusKeyFeedback');
    if (!fb) return;
    const h = raw ? await sha256Hex(raw) : '';
    if (VALID_PRO_PLUS_HASHES.includes(h)) {
        siteState.isProPlus = true;
        siteState.proPlusKey = raw;
        safeStorageSet('drillsim_pro_plus', '1');
        safeStorageSet('drillsim_pro_plus_key', raw);
        updateProPlusUI();
        renderCoursesCatalog();
        fb.textContent = '✅ Ключ PRO+ активирован! Все OEM-инструменты и сценарии открыты.';
        fb.className = 'text-xs font-bold rounded-xl px-3 py-2 border text-emerald-300 bg-emerald-950/60 border-emerald-500';
        fb.classList.remove('hidden');
    } else {
        fb.textContent = '❌ Неверный ключ PRO+. Оставьте заявку выше для получения доступа.';
        fb.className = 'text-xs font-bold rounded-xl px-3 py-2 border text-rose-300 bg-rose-950/60 border-rose-500';
        fb.classList.remove('hidden');
    }
});

async function sendToSupportEmail(payload) {
    const res = await fetch(`https://formsubmit.co/ajax/${SUPPORT_EMAIL}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(payload)
    });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    return await res.json();
}

document.getElementById('btnSendPlusRequest')?.addEventListener('click', async () => {
    const name = (document.getElementById('plusReqName')?.value || '').trim() || 'Не указано';
    const contact = (document.getElementById('plusReqContact')?.value || '').trim();
    const fb = document.getElementById('plusReqFeedback');
    if (!fb) return;
    if (!contact) {
        fb.textContent = '⚠ Укажите Email или Telegram, чтобы мы могли отправить вам доступ.';
        fb.className = 'text-xs font-bold rounded-xl px-3 py-2 border text-amber-300 bg-amber-950/60 border-amber-500';
        fb.classList.remove('hidden');
        return;
    }
    const planLabel = selectedPlusPlan === 'b2b' ? 'PRO+ Корпоративный (490 000 ₽/год)' : 'PRO+ Эксперт (49 900 ₽/год)';
    fb.textContent = '⏳ Отправка заявки...';
    fb.className = 'text-xs font-bold rounded-xl px-3 py-2 border text-cyan-300 bg-cyan-950/60 border-cyan-500';
    fb.classList.remove('hidden');
    try {
        await sendToSupportEmail({
            _subject: `DrillSim PRO+ — Заявка на тариф (${planLabel})`,
            name,
            contact,
            plan: planLabel,
            url: window.location.href
        });
        fb.textContent = '✅ Заявка отправлена! Мы свяжемся с вами по указанному контакту.';
        fb.className = 'text-xs font-bold rounded-xl px-3 py-2 border text-emerald-300 bg-emerald-950/60 border-emerald-500';
    } catch (err) {
        const body = encodeURIComponent(`Заявка на ${planLabel}\nИмя: ${name}\nКонтакт: ${contact}`);
        fb.innerHTML = `⚠ Авто-отправка недоступна в офлайне. <a href="mailto:${SUPPORT_EMAIL}?subject=DrillSim%20PRO%2B&body=${body}" class="underline text-amber-300">Нажмите здесь, чтобы отправить через почту</a>.`;
        fb.className = 'text-xs font-bold rounded-xl px-3 py-2 border text-amber-200 bg-amber-950/60 border-amber-500';
    }
});

document.getElementById('btnSendSupportAjax')?.addEventListener('click', async () => {
    const name = (document.getElementById('supportNameInput')?.value || '').trim() || 'Пользователь';
    const contact = (document.getElementById('supportContactInput')?.value || '').trim();
    const section = document.getElementById('bugSectionSelect')?.value || 'Общий вопрос';
    const rating = document.getElementById('bugRatingSelect')?.value || '';
    const comment = (document.getElementById('bugCommentInput')?.value || '').trim();
    const fb = document.getElementById('bugCopyFeedback');
    if (!fb) return;

    if (!contact || !comment) {
        fb.textContent = '⚠ Пожалуйста, укажите контакт для ответа и текст вашего вопроса.';
        fb.className = 'text-xs font-bold text-amber-300 bg-amber-950/60 border border-amber-500 rounded-xl px-3 py-2';
        fb.classList.remove('hidden');
        return;
    }

    const telemetry = `Route: ${window.location.hash || '#/home'} | Lang: ${siteState.lang} | RPM: ${Math.round(state.actualRpm || 0)} | Torque: ${Math.round(state.actualTorque || 0)} | HPU: ${state.hpuOn}`;
    const mailtoLink = document.getElementById('linkSupportMailto');
    if (mailtoLink) {
        mailtoLink.href = `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent('DrillSim PRO Поддержка: ' + section)}&body=${encodeURIComponent(`Имя: ${name}\nКонтакт: ${contact}\nВопрос: ${comment}\n\n[${telemetry}]`)}`;
    }

    fb.textContent = '⏳ Отправляем вопрос в техподдержку...';
    fb.className = 'text-xs font-bold text-cyan-300 bg-cyan-950/60 border border-cyan-500 rounded-xl px-3 py-2';
    fb.classList.remove('hidden');

    try {
        await sendToSupportEmail({
            _subject: `DrillSim PRO Техподдержка: ${section}`,
            _replyto: contact.includes('@') && !contact.startsWith('@') ? contact : undefined,
            name,
            contact,
            section,
            rating,
            question: comment,
            telemetry
        });
        fb.textContent = '✅ Вопрос отправлен! Инженер техподдержки ответит вам на указанный контакт.';
        fb.className = 'text-xs font-bold text-emerald-400 bg-emerald-950/60 border border-emerald-600 rounded-xl px-3 py-2';
        document.getElementById('bugCommentInput').value = '';
    } catch (err) {
        fb.textContent = '⚠ Не удалось отправить автоматически. Нажмите «📋 Скопировать» или ссылку почты ниже.';
        fb.className = 'text-xs font-bold text-amber-300 bg-amber-950/60 border border-amber-500 rounded-xl px-3 py-2';
    }
});

document.querySelectorAll('[data-proplus-route]').forEach(btn => {
    btn.addEventListener('click', () => {
        const target = btn.dataset.proplusRoute;
        if (!siteState.isProPlus) {
            openProPlusModal();
            return;
        }
        navigateToRoute(target, true);
    });
});
