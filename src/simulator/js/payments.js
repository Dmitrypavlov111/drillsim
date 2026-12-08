// =========================================================================
// payments.js — реконструирован из index.html (строки 6739–7096)
// Монетизация: выбор способа оплаты, модальные окна тарифов PRO/B2B, счета для юрлиц, активация подписки, разблокировка планов, UI доступа.
// =========================================================================
function selectPaymentMethod(method) {
    activeCheckoutMethod = method;
    document.querySelectorAll('.pay-method-btn').forEach(btn => {
        const active = btn.dataset.payMethod === method;
        btn.className = active
            ? 'pay-method-btn py-2 px-2 rounded-xl border-2 border-amber-400 bg-amber-500/20 text-amber-200 transition'
            : 'pay-method-btn py-2 px-2 rounded-xl border border-slate-700 bg-slate-950 text-slate-300 hover:text-white transition';
    });
    document.querySelectorAll('.pay-method-pane').forEach(p => p.classList.add('hidden'));
    const pane = document.getElementById(`payMethodPane-${method}`);
    if (pane) pane.classList.remove('hidden');
    updateCheckoutActionBtnText();
}

function updateCheckoutActionBtnText() {
    const isB2B = siteState.selectedModalPlan === 'b2b';
    const priceRub = isB2B ? 319000 : 12990;
    const priceFmt = isB2B ? '319 000 ₽' : '12 990 ₽';
    const confirmBtn = document.getElementById('btnConfirmActivatePro');
    if (!confirmBtn) return;

    const cisHint = document.getElementById('lblCisCurrencyHint');
    if (cisHint) {
        cisHint.textContent = isB2B
            ? '≈ 319 000 ₽ | ~1 745 000 ₸ (KZT) | ~6 020 ₼ (AZN) | ~3 950 $ (USD)'
            : '≈ 12 990 ₽ | ~71 000 ₸ (KZT) | ~245 ₼ (AZN) | ~160 $ (USD)';
    }

    const recHint = document.getElementById('lblCheckoutRecipientHint');
    if (recHint) {
        const recName = merchantConfig.companyName || 'Не заполнено (см. Вкладку 8)';
        const accMask = merchantConfig.checkingAccount
            ? `р/с •••• ${merchantConfig.checkingAccount.slice(-4)} (${merchantConfig.bankName})`
            : 'счет не привязан (тестовый режим)';
        recHint.textContent = `Получатель: ${recName} • Зачисление: ${accMask}`;
    }

    const gwState = document.getElementById('lblCheckoutGatewayState');
    if (gwState) {
        gwState.textContent = (merchantConfig.liveMode && merchantConfig.tbankTerminalKey)
            ? '🟢 БОЕВОЙ ШЛЮЗ Т-БАНК'
            : '🧪 ПЕСОЧНИЦА + 54-ФЗ';
    }

    if (activeCheckoutMethod === 'b2b_invoice') {
        confirmBtn.textContent = `📄 Сформировать счет на ${priceFmt} (на р/с)`;
    } else if (activeCheckoutMethod === 'sbp_qr') {
        confirmBtn.textContent = merchantConfig.sbpLink
            ? `📱 Перейти к оплате ${priceFmt} в СБП`
            : `📱 Подтвердить оплату ${priceFmt} по СБП QR`;
    } else if (activeCheckoutMethod === 'intl_cis') {
        confirmBtn.textContent = `🌍 Оплатить ${priceFmt} (SberPay / ЮKassa / СНГ)`;
    } else {
        confirmBtn.textContent = `💳 Оплатить ${priceFmt} через Т-Банк (${priceRub} RUB)`;
    }
}

function setModalPlanMode(mode) {
    siteState.selectedModalPlan = mode === 'b2b' ? 'b2b' : 'pro';
    const isB2B = siteState.selectedModalPlan === 'b2b';

    const card = document.getElementById('modalUpgradeCard');
    const badge = document.getElementById('modalPlanBadge');
    const title = document.getElementById('modalPlanTitle');
    const btnPro = document.getElementById('btnSelectModalPro');
    const btnB2B = document.getElementById('btnSelectModalB2B');
    const b2bFields = document.getElementById('modalB2BFields');
    const features = document.getElementById('modalPlanFeatures');
    const confirmBtn = document.getElementById('btnConfirmActivatePro');

    if (isB2B) {
        card.className = 'bg-slate-900 border-2 border-cyan-500 rounded-3xl max-w-lg w-full p-5 sm:p-6 shadow-2xl space-y-4 my-auto';
        badge.textContent = 'Корпоративная лицензия B2B (30 мест)';
        badge.className = 'text-[10px] font-black px-2.5 py-0.5 rounded-full bg-cyan-400 text-slate-950 uppercase';
        title.textContent = 'Пакет на буровую бригаду / УКК';
        btnPro.className = 'py-2 rounded-lg text-slate-300 hover:text-white transition';
        btnB2B.className = 'py-2 rounded-lg bg-cyan-500 text-slate-950 transition';
        b2bFields.classList.remove('hidden');
        features.innerHTML = `
            <li>✔ <b>До 30 именных аккаунтов</b> с генерацией инвайт-кодов для сотрудников</li>
            <li>✔ <b>Спецкурсы со стендами</b> для Бурильщиков, Механиков СВП и Электриков ЧРП</li>
            <li>✔ <b>Полная документация 11395000-MAN Ред. 04</b> + закрывающие акты / ЭДО</li>
        `;
        confirmBtn.className = 'w-full bg-gradient-to-r from-cyan-500 to-teal-400 hover:from-cyan-400 hover:to-teal-300 text-slate-950 font-black py-3.5 rounded-xl text-sm shadow-lg transition';
    } else {
        card.className = 'bg-slate-900 border-2 border-amber-500 rounded-3xl max-w-lg w-full p-5 sm:p-6 shadow-2xl space-y-4 my-auto';
        badge.textContent = 'Индивидуальная подписка PRO';
        badge.className = 'text-[10px] font-black px-2.5 py-0.5 rounded-full bg-amber-500 text-slate-950 uppercase';
        title.textContent = 'Полный доступ на 1 специалиста';
        btnPro.className = 'py-2 rounded-lg bg-amber-500 text-slate-950 transition';
        btnB2B.className = 'py-2 rounded-lg text-slate-300 hover:text-white transition';
        b2bFields.classList.add('hidden');
        features.innerHTML = `
            <li>✔ <b>Безлимитное время</b> в симуляторе СВП TDS-11SA (снятие лимита 1 часа)</li>
            <li>✔ <b>Все 12 модулей академии</b> (ГНВП, стенд гидроманифольда, стенд ЧРП ABB ACS880)</li>
            <li>✔ <b>Вкладка «2. Документация»</b> — полный инженерный справочник 11395000-MAN Ред. 04</li>
        `;
        confirmBtn.className = 'w-full bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-black py-3.5 rounded-xl text-sm shadow-lg transition';
    }
    updateCheckoutActionBtnText();
}

function openProModal(planMode = 'pro') {
    if (typeof openProPlusModal === 'function') { openProPlusModal(); return; }
    setModalPlanMode(planMode);
    selectPaymentMethod(planMode === 'b2b' ? 'b2b_invoice' : 'tbank_card');
    const modal = document.getElementById('modalUpgradePro');
    modal.classList.remove('hidden');
    modal.classList.add('flex');
}

function closeProModal() {
    const modal = document.getElementById('modalUpgradePro');
    modal.classList.add('hidden');
    modal.classList.remove('flex');
}

function recordMerchantTransaction(amountRub, methodLabel, statusText) {
    const orderId = `DS-${Date.now().toString().slice(-6)}`;
    merchantConfig.transactions.unshift({
        id: orderId,
        date: new Date().toLocaleString('ru-RU'),
        amount: amountRub,
        method: methodLabel,
        buyer: siteState.userInfo.fio,
        status: statusText
    });
    if (merchantConfig.transactions.length > 30) merchantConfig.transactions.pop();
    safeStorageSet('drillsim_merchant_cfg', JSON.stringify(merchantConfig));
    renderMerchantDashboard();
    return orderId;
}

function openB2BInvoiceModal() {
    const isB2B = siteState.selectedModalPlan === 'b2b';
    const amountRub = isB2B ? 319000 : 12990;
    const buyerOrg = document.getElementById('modalB2BCompanyInput').value.trim() || siteState.userInfo.company || 'ООО «Заказчик»';
    const buyerInn = document.getElementById('modalB2BInnInput').value.trim() || '7700000000';
    const sellerName = merchantConfig.companyName || 'ИП (заполните ваши реквизиты во вкладке 8)';
    const sellerInn = merchantConfig.inn || '000000000000';
    const sellerAcc = merchantConfig.checkingAccount || '40802810000000000000 (привяжите ваш счет во вкладке 8)';
    const invNum = recordMerchantTransaction(amountRub, 'Счет B2B (р/с)', 'ОЖИДАЕТ ОПЛАТЫ');
    const dateStr = new Date().toLocaleDateString('ru-RU');

    document.getElementById('invoicePrintableBody').innerHTML = `
        <table class="w-full border-collapse border border-slate-400 text-[11px]">
            <tr>
                <td class="border border-slate-400 p-2" colspan="2">Банк получателя: <b>${merchantConfig.bankName}</b></td>
                <td class="border border-slate-400 p-2">БИК: <b>${merchantConfig.bik}</b></td>
            </tr>
            <tr>
                <td class="border border-slate-400 p-2">ИНН: <b>${sellerInn}</b></td>
                <td class="border border-slate-400 p-2">Реквизиты: <b>${merchantConfig.ogrnKpp || 'Без КПП'}</b></td>
                <td class="border border-slate-400 p-2" rowspan="2">Корр. сч.: <b>${merchantConfig.corrAccount}</b><br>Расч. сч.: <b>${sellerAcc}</b></td>
            </tr>
            <tr>
                <td class="border border-slate-400 p-2" colspan="2">Получатель: <b>${sellerName}</b></td>
            </tr>
        </table>
        <div class="text-base font-black border-b-2 border-slate-900 pb-1 pt-2">
            СЧЕТ НА ОПЛАТУ № ${invNum} от ${dateStr} г.
        </div>
        <div class="space-y-1">
            <div>Поставщик: <b>${sellerName}, ИНН ${sellerInn}</b></div>
            <div>Покупатель: <b>${buyerOrg}, ИНН ${buyerInn}</b></div>
        </div>
        <table class="w-full border-collapse border border-slate-400 text-[11px]">
            <thead class="bg-slate-100 font-bold">
                <tr>
                    <th class="border border-slate-400 p-1.5 text-left">№</th>
                    <th class="border border-slate-400 p-1.5 text-left">Наименование лицензии / услуги</th>
                    <th class="border border-slate-400 p-1.5 text-right">Сумма, ₽</th>
                </tr>
            </thead>
            <tbody>
                <tr>
                    <td class="border border-slate-400 p-1.5">1</td>
                    <td class="border border-slate-400 p-1.5">${isB2B ? 'Корпоративный доступ к тренажеру и академии СВП NOV TDS-11SA (до 30 специалистов, 12 мес.)' : 'Индивидуальный доступ PRO к тренажеру и документации СВП TDS-11SA (1 мес.)'}</td>
                    <td class="border border-slate-400 p-1.5 text-right font-bold">${amountRub.toLocaleString('ru-RU')},00</td>
                </tr>
            </tbody>
        </table>
        <div class="text-right font-black text-sm">Итого к оплате (Без НДС): ${amountRub.toLocaleString('ru-RU')},00 руб.</div>
        <div class="pt-3 flex justify-between text-[11px] text-slate-600 border-t border-slate-300">
            <span>Руководитель / ИП: _________________ (${sellerName})</span>
            <span>М.П.</span>
        </div>
    `;

    closeProModal();
    const invModal = document.getElementById('modalB2BInvoice');
    invModal.classList.remove('hidden');
    invModal.classList.add('flex');
}

function finalizePlanUnlock(methodLabel, amountRub) {
    siteState.isPro = true;
    siteState.planType = siteState.selectedModalPlan === 'b2b' ? 'b2b' : 'pro';
    if (siteState.planType === 'b2b') {
        const orgVal = document.getElementById('modalB2BCompanyInput').value.trim();
        if (orgVal) {
            siteState.userInfo.company = orgVal;
            safeStorageSet('drillsim_user_info', JSON.stringify(siteState.userInfo));
        }
    }
    safeStorageSet('drillsim_pro_active', '1');
    siteState.instructorUnlocked = true;
    safeStorageSet('drillsim_inst_unlocked', '1');
    safeStorageSet('drillsim_plan_type', siteState.planType);
    recordMerchantTransaction(amountRub, methodLabel, 'ОПЛАЧЕНО');
    audio.playClick(840, 0.12);
    closeProModal();
    updateSiteAccessUI();
    addLog(`Оплата (${methodLabel} — ${amountRub} ₽) зачислена! Полный доступ ${siteState.planType.toUpperCase()} открыт.`, 'ok');
}

function activateProSubscription() {
    const isB2B = siteState.selectedModalPlan === 'b2b';
    const amountRub = isB2B ? 319000 : 12990;
    const desc = isB2B ? 'Корпоративная подписка DrillSim B2B (30 мест)' : 'Подписка DrillSim PRO (1 мес.)';
    const receiptEmail = document.getElementById('checkoutReceiptEmail').value.trim() || merchantConfig.supportEmail || 'support@drillsim.ru';

    // 1. Выставление бухгалтерского счета юрлицу (B2B / р/с)
    if (activeCheckoutMethod === 'b2b_invoice') {
        openB2BInvoiceModal();
        return;
    }

    // 2. Переход по реальной платежной ссылке СБП (если привязана владельцем)
    if (activeCheckoutMethod === 'sbp_qr' && merchantConfig.liveMode && merchantConfig.sbpLink) {
        recordMerchantTransaction(amountRub, 'СБП QR (Live)', 'ПЕРЕХОД В БАНК');
        window.open(merchantConfig.sbpLink, '_blank', 'noopener');
        return;
    }

    // 3. БОЕВОЙ РЕЖИМ Т-БАНК ИНТЕРНЕТ-ЭКВАЙРИНГА (вызов официального виджета disabled_payment_gateway с чеком 54-ФЗ)
    if (activeCheckoutMethod === 'tbank_card' && merchantConfig.liveMode && merchantConfig.tbankTerminalKey && typeof window.pay === 'function') {
        const orderId = recordMerchantTransaction(amountRub, 'Т-Банк Эквайринг (Live)', 'ОТКРЫТА ФОРМА');
        const form = document.getElementById('tbankRealForm');
        document.getElementById('tbInputTerminalKey').value = merchantConfig.tbankTerminalKey.trim();
        document.getElementById('tbInputAmount').value = String(amountRub);
        document.getElementById('tbInputOrder').value = orderId;
        document.getElementById('tbInputDesc').value = desc;
        document.getElementById('tbInputName').value = siteState.userInfo.fio;
        document.getElementById('tbInputEmail').value = receiptEmail;
        document.getElementById('tbInputReceipt').value = JSON.stringify({
            EmailCompany: merchantConfig.supportEmail || 'support@drillsim.ru',
            Taxation: 'usn_income',
            FfdVersion: '1.2',
            Items: [{
                Name: desc,
                Price: amountRub * 100,
                Quantity: 1.00,
                Amount: amountRub * 100,
                PaymentMethod: 'full_payment',
                PaymentObject: 'service',
                Tax: 'none',
                MeasurementUnit: 'pc'
            }]
        });
        window.pay(form);
        return;
    }

    // Онлайн-оплата отключена до подключения эквайринга — перенаправляем в окно заявки PRO+
    closeProModal();
    if (typeof openProPlusModal === 'function') openProPlusModal();
}

function updateSiteAccessUI() {
    const isPro = siteState.isPro;
    const isB2B = isPro && siteState.planType === 'b2b';
    const expired = !isPro && siteState.freeSecondsLeft <= 0;

    const lblTimer = document.getElementById('lblFreeTimer');
    const planBadge = document.getElementById('planStatusBadge');
    const topProBtn = document.getElementById('btnOpenProModalTop');

    if (isPro) {
        lblTimer.textContent = isB2B ? 'КОРП. 30 МЕСТ ∞' : 'БЕЗЛИМИТ ∞';
        lblTimer.className = 'text-xs sm:text-sm font-extrabold mono text-emerald-400';
        planBadge.textContent = siteState.freeBetaMode ? 'Открытая бета (Бесплатно)' : (isB2B ? '🏢 Тариф: КОРПОРАТИВНЫЙ B2B (30 мест)' : '⭐ Тариф: PRO АКТИВЕН (1 чел.)');
        planBadge.className = isB2B
            ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/50 text-xs font-extrabold px-3 py-1.5 rounded-xl'
            : 'bg-amber-500/20 text-amber-300 border border-amber-500/50 text-xs font-extrabold px-3 py-1.5 rounded-xl';
        topProBtn.classList.add('hidden');
        document.getElementById('badgeSimTab').textContent = isB2B ? 'B2B ∞' : 'PRO ∞';
        document.getElementById('badgeDocsTab').textContent = 'ОТКРЫТО';
        document.getElementById('badgeDocsTab').className = 'text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300';
    } else {
        lblTimer.textContent = formatSecondsMMSS(siteState.freeSecondsLeft);
        lblTimer.className = `text-xs sm:text-sm font-extrabold mono ${siteState.freeSecondsLeft <= 60 ? 'text-red-400 animate-pulse' : 'text-amber-300'}`;
        planBadge.textContent = siteState.isRegistered ? 'Тариф: БАЗОВЫЙ (FREE 60 мин)' : 'Требуется регистрация';
        planBadge.className = 'bg-slate-800 text-slate-300 border border-slate-600 text-xs font-bold px-3 py-1.5 rounded-xl';
        topProBtn.classList.remove('hidden');
        document.getElementById('badgeSimTab').textContent = formatSecondsMMSS(siteState.freeSecondsLeft);
        document.getElementById('badgeDocsTab').textContent = '🔒 PRO';
        document.getElementById('badgeDocsTab').className = 'text-[10px] px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40';
    }

    const paywall = document.getElementById('simPaywallOverlay');
    if (expired) {
        paywall.classList.remove('hidden');
        audio.updateContinuous(false, 0, false, false);
    } else {
        paywall.classList.add('hidden');
    }

    const docsLocked = document.getElementById('docsLockedContainer');
    const docsUnlocked = document.getElementById('docsUnlockedContainer');
    if (docsLocked && docsUnlocked) {
        docsLocked.classList.toggle('hidden', isPro);
        docsUnlocked.classList.toggle('hidden', !isPro);
    }

    const b2bPanel = document.getElementById('b2bAdminPanel');
    if (b2bPanel) {
        b2bPanel.classList.toggle('hidden', !isB2B);
    }

    const sel = document.getElementById('courseSelect');
    Array.from(sel.options).forEach(opt => {
        if (proOnlyCourses.includes(opt.value)) {
            opt.textContent = isPro
                ? opt.textContent.replace('🔒 ', '⭐ ')
                : opt.textContent.replace('⭐ ', '🔒 ');
        }
    });

    const roleNames = { driller: 'Бурильщик', mechanic: 'Механик СВП', electrician: 'Энергетик ЧРП', instructor: 'Инструктор УКК' };
    document.getElementById('profUserTitle').textContent = `${siteState.userInfo.fio} (${roleNames[siteState.userInfo.role] || 'Специалист'}) • ${escHtml(siteState.userInfo.company)}`;
    // TASK-24: id поля имени в сертификате — certStudentName (fallback на старый certDisplayName)
    const certNameEl = document.getElementById('certStudentName') || document.getElementById('certDisplayName');
    if (certNameEl) certNameEl.textContent = siteState.userInfo.fio;
    const totalStdMods = academyModules.filter(m => !m.id.startsWith('exam_') && m.id !== 'master_exam').length || 14;
    document.getElementById('lblCompletedCount').textContent = `${siteState.completedCourses.length} / ${totalStdMods}`;
    document.getElementById('profCoursesDone').textContent = `${siteState.completedCourses.length} / ${totalStdMods}`;
    document.getElementById('profTimeRemaining').textContent = isPro ? 'Безлимит ∞' : formatSecondsMMSS(siteState.freeSecondsLeft);
    document.getElementById('profMistakesCount').textContent = String(siteState.mistakesCount);
    document.getElementById('profDocsAccess').textContent = isPro ? '✅ Открыт (PRO)' : '🔒 Только в PRO';
    document.getElementById('profDocsAccess').className = `text-sm font-extrabold mt-1 ${isPro ? 'text-emerald-400' : 'text-amber-400'}`;
    document.getElementById('profilePlanTag').textContent = siteState.freeBetaMode
        ? (siteState.isProPlus ? '⭐ СТАТУС: 7 ДНЕЙ / PRO + PRO+' : 'СТАТУС: 7 ДНЕЙ / PRO (БЕСПЛАТНО)')
        : (isB2B ? '🏢 СТАТУС: КОРПОРАТИВНЫЙ B2B (30 МЕСТ)' : 'СТАТУС: БАЗОВЫЙ (FREE)');
    if (typeof renderCertificateCard === 'function') renderCertificateCard();

    // Обновление юридических реквизитов в подвале сайта
    const footerEl = document.getElementById('footerLegalRequisites');
    if (footerEl) {
        footerEl.textContent = merchantConfig.companyName
            ? `${merchantConfig.companyName} • ИНН ${merchantConfig.inn || '—'} • ${merchantConfig.ogrnKpp || ''} • Поддержка: ${merchantConfig.supportEmail}`
            : 'Статус: Открытая бета • Поддержка и заявки PRO+: support@drillsim.ru';
    }

    renderCoursesCatalog();
    if (typeof applyFreeBetaModeUI === 'function') applyFreeBetaModeUI();
    if (typeof localizeAcademyCatalogDOM === 'function') localizeAcademyCatalogDOM();
}

// --- ФУНКЦИИ КАБИНЕТА ВЛАДЕЛЬЦА: ПРИВЯЗКА СЧЕТА И ЭКСПОРТ ГОТОВОГО САЙТА В ИНТЕРНЕТ ---
