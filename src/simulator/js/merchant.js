// =========================================================================
// merchant.js — реконструирован из index.html (строки 7097–7251)
// Кабинет мерчанта: панель транзакций, юридическая оферта, журнал логов с фильтрацией (addLog / applyLogFilter).
// =========================================================================
function populateMerchantForm() {}

function renderMerchantDashboard() {
    const modeBadge = (null);
    if (modeBadge) {
        if (merchantConfig.liveMode && merchantConfig.tbankTerminalKey) {
            modeBadge.textContent = '🟢 Режим кассы: БОЕВОЙ ПРИЕМ ПЛАТЕЖЕЙ (LIVE)';
            modeBadge.className = 'px-3.5 py-2 rounded-xl text-xs font-extrabold border bg-emerald-500/20 border-emerald-500/60 text-emerald-300 shrink-0';
        } else {
            modeBadge.textContent = '🧪 Режим кассы: ТЕСТОВЫЙ (ПЕСОЧНИЦА)';
            modeBadge.className = 'px-3.5 py-2 rounded-xl text-xs font-extrabold border bg-amber-500/15 border-amber-500/50 text-amber-300 shrink-0';
        }
    }

    const checks = [
        { ok: Boolean(merchantConfig.companyName && merchantConfig.inn.length >= 10), text: 'Наименование ИП/ООО и ИНН для оферты и счетов' },
        { ok: merchantConfig.checkingAccount.replace(/\D/g, '').length === 20, text: 'Расчетный счет 20 цифр и БИК банка для выплат' },
        { ok: Boolean(merchantConfig.tbankTerminalKey), text: 'TerminalKey интернет-эквайринга Т-Банка' },
        { ok: true, text: 'Договор публичной оферты и чеки 54-ФЗ встроены' }
    ];
    const clEl = (null);
    if (clEl) {
        clEl.innerHTML = checks.map(c => `
            <div class="flex items-center gap-2 ${c.ok ? 'text-emerald-300' : 'text-amber-300'}">
                <span>${c.ok ? '✅' : '⚠'}</span>
                <span>${c.text}</span>
            </div>
        `).join('');
    }

    const txCount = (null);
    const txList = (null);
    if (txCount && txList) {
        txCount.textContent = `${merchantConfig.transactions.length} операций`;
        if (merchantConfig.transactions.length === 0) {
            txList.innerHTML = '<div class="text-slate-500 text-xs">Пока нет проведенных платежей или выписанных счетов.</div>';
        } else {
            txList.innerHTML = merchantConfig.transactions.map(tx => `
                <div class="bg-slate-950 border border-slate-800 rounded-xl p-2.5 flex items-center justify-between gap-2">
                    <div>
                        <div class="text-white font-bold">${tx.id} • ${tx.amount.toLocaleString('ru-RU')} ₽</div>
                        <div class="text-[10px] text-slate-400">${tx.method} • ${tx.date}</div>
                    </div>
                    <span class="text-[10px] px-2 py-0.5 rounded font-bold ${tx.status === 'ОПЛАЧЕНО' ? 'bg-emerald-500/20 text-emerald-300' : 'bg-amber-500/20 text-amber-300'}">${tx.status}</span>
                </div>
            `).join('');
        }
    }
}

function renderLegalOfferText() {
    const seller = merchantConfig.companyName || 'Правообладатель платформы DrillSim PRO';
    const inn = merchantConfig.inn || 'указывается в реквизитах';
    const acc = merchantConfig.checkingAccount || 'указывается в реквизитах';
    document.getElementById('legalOfferContent').innerHTML = `
        <p><b>1. Общие положения.</b> Настоящий документ является официальной публичной офертой (ст. 437 ГК РФ) <b>${seller}</b> (ИНН: ${inn}, р/с: ${acc} в ${merchantConfig.bankName}, БИК ${merchantConfig.bik}) на предоставление доступа к облачному тренажеру-симулятору и учебным курсам СВП TDS-11SA на сайте ${merchantConfig.domainUrl}.</p>
        <p><b>2. Тарифы и порядок предоставления доступа.</b> После регистрации пользователю предоставляется 60 минут бесплатного ознакомительного доступа и модули Д-1 — Д-3. Доступ к безлимитному тренажеру, спецкурсам (12 узлов) и справочнику предоставляется мгновенно после оплаты тарифа «Специалист PRO» (12 990 ₽ / 30 дней) или «Корпоративный B2B» (319 000 ₽ / 365 дней, до 30 мест).</p>
        <p><b>3. Безопасность платежей и возврат средств.</b> Оплата банковскими картами МИР, Visa, Mastercard, через T-Pay и СБП осуществляется через защищенный шлюз АО «ТБанк» по стандарту PCI DSS с направлением электронного кассового чека (54-ФЗ). Возврат средств при технической невозможности оказания услуги производится по обращению на ${merchantConfig.supportEmail} на карту/счет плательщика в течение 3–5 рабочих дней.</p>
        <p><b>4. Обработка персональных данных (152-ФЗ).</b> Регистрируясь на сайте, пользователь дает согласие на обработку ФИО, названия организации и контактного Email исключительно для ведения зачетной ведомости, выдачи сертификата и отправки кассовых чеков.</p>
    `;
}

// Таймер обратного отсчета 1 бесплатного часа (считает только во вкладке 1. Тренажер после регистрации)
setInterval(() => {
    if (siteState.isRegistered && !siteState.isPro && siteState.activeTab === 'sim' && siteState.freeSecondsLeft > 0) {
        siteState.freeSecondsLeft = Math.max(0, siteState.freeSecondsLeft - 1);
        safeStorageSet('drillsim_free_sec', String(siteState.freeSecondsLeft));
        if (siteState.freeSecondsLeft === 0 || siteState.freeSecondsLeft % 5 === 0 || siteState.freeSecondsLeft <= 60) {
            updateSiteAccessUI();
        } else {
            document.getElementById('lblFreeTimer').textContent = formatSecondsMMSS(siteState.freeSecondsLeft);
            document.getElementById('badgeSimTab').textContent = formatSecondsMMSS(siteState.freeSecondsLeft);
        }
    }
}, 1000);

// --- ЖУРНАЛ СОБЫТИЙ БУРИЛЬЩИКА ---
const logContainer = document.getElementById('drillerLog');
let activeLogFilter = 'all';
let scenarioMistakesCount = 0;

function applyLogFilter() {
    if (!logContainer) return;
    Array.from(logContainer.children).forEach(el => {
        const t = el.dataset.logType || 'info';
        const show = activeLogFilter === 'all' || (activeLogFilter === 'err' && t === 'err') || (activeLogFilter === 'warn' && (t === 'warn' || t === 'err'));
        el.classList.toggle('hidden', !show);
    });
}

document.querySelectorAll('.log-filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        activeLogFilter = btn.dataset.logFilter || 'all';
        document.querySelectorAll('.log-filter-btn').forEach(b => {
            b.className = b === btn
                ? 'log-filter-btn px-2 py-0.5 rounded bg-amber-500 text-slate-950'
                : 'log-filter-btn px-2 py-0.5 rounded bg-slate-800 text-slate-300';
        });
        applyLogFilter();
    });
});

function addLog(msg, type = 'info') {
    if (type === 'err') scenarioMistakesCount++;
    const time = new Date().toLocaleTimeString('ru-RU', { hour12: false });
    const div = document.createElement('div');
    div.dataset.logType = type;
    const colors = {
        info: 'text-slate-300',
        ok: 'text-emerald-400 font-semibold',
        warn: 'text-amber-400 font-semibold',
        err: 'text-red-400 font-bold bg-red-950/50 px-1.5 py-0.5 rounded'
    };
    div.className = colors[type] || colors.info;
    div.textContent = `[${time}] ${msg}`;
    const hide = (activeLogFilter === 'err' && type !== 'err') || (activeLogFilter === 'warn' && type !== 'warn' && type !== 'err');
    if (hide) div.classList.add('hidden');
    logContainer.prepend(div);
    while (logContainer.children.length > 50) {
        logContainer.removeChild(logContainer.lastChild);
    }
}

document.getElementById('btnClearLog').addEventListener('click', () => {
    logContainer.innerHTML = '';
});

// --- СИСТЕМА ВИЗУАЛЬНОЙ ИНДИКАЦИИ ОШИБОК (КРАСНЫЙ ЭКРАН + ЗЕЛЕНАЯ ПОДСВЕТКА ПРАВИЛЬНОЙ КНОПКИ) ---
let errorFlashTimeout = null;
let errorBannerTimeout = null;
let highlightedIds = [];

const controlFriendlyNames = {
    btnEstop: 'Аварийный грибок «E-STOP» (отжать)',
    btnHpu: 'Включение гидростанции «HPU»',
    btnTdsEnable: 'Кнопка активации «TDS ENABLE»',
    btnBrakeAuto: 'Авторежим тормоза «BRAKE AUTO»',
    btnBrakeOnOff: 'Кнопка тормоза «BRAKE ON/OFF»',
    btnIbopOpen: 'Открытие КШЦ «IBOP -> OPEN»',
    btnIbopClose: 'Закрытие КШЦ «IBOP -> CLOSE»',
    btnManualLowerIbop: '«Ручной Нижний КШЦ»',
    btnLinkFloat: 'Возврат штропов в центр «LINK TILT FLOAT»',
    btnTwClamp: 'Трубный зажим «TW CLAMP»',
    btnTwAuto: 'Авторежим зажима «TW AUTO»',
    btnModeDrill: 'Режим бурения «DRILL»',
    btnModeSpin: 'Режим свинчивания «SPIN»',
    btnModeTorque: 'Режим докрепления/раскрепления «TORQUE»',
    btnDirOff: 'Остановка вращения «TDS DIRECTION -> OFF»',
    btnDirFwd: 'Вращение вперед «FORWARD»',
    btnPumpToggle: 'Управление буровым насосом',
    btnSlipsSet: '«ПОСАДИТЬ ПКР» (клинья в ротор)',
    btnSlipsPull: '«ПОДНЯТЬ ПКР» (освободить колонну)',
    rpmControlBox: 'Задатчик оборотов «TDS RPM»'
};
