// =========================================================================
// license-system.js — реконструирован из index.html (строки 15403–15741)
// v42: обязательная регистрация, 7-дневный триал, HWID и лицензионные ключи (initDrillSimLicenseSystem).
// =========================================================================
// =========================================================================
// v42: ОБЯЗАТЕЛЬНАЯ РЕГИСТРАЦИЯ, 7-ДНЕВНЫЙ ТРИАЛ И HWID-ЛИЦЕНЗИРОВАНИЕ
// =========================================================================
(function initDrillSimLicenseSystem() {
    const TRIAL_DAYS = 7;
    const TRIAL_MS = TRIAL_DAYS * 24 * 60 * 60 * 1000;
    const SECRET_SALT = "DRILLSIM-PRO-TDS11SA-V1-89A4F2C1E7";
    const STORE_KEY = 'drillsim_lic_v1';

    // Чистый синхронный SHA-256 (работает даже на file:// и в старых Android WebView)
    function sha256Pure(ascii) {
        function rightRotate(v, a) { return (v >>> a) | (v << (32 - a)); }
        const maxWord = Math.pow(2, 32);
        let result = '';
        const words = [];
        const asciiBitLength = ascii.length * 8;
        const hash = [];
        const k = [];
        let primeCounter = 0;
        const isComposite = {};
        for (let candidate = 2; primeCounter < 64; candidate++) {
            if (!isComposite[candidate]) {
                for (let i = 0; i < 313; i += candidate) isComposite[i] = candidate;
                hash[primeCounter] = (Math.pow(candidate, 0.5) * maxWord) | 0;
                k[primeCounter++] = (Math.pow(candidate, 1 / 3) * maxWord) | 0;
            }
        }
        ascii += '\x80';
        while (ascii.length % 64 - 56) ascii += '\x00';
        for (let i = 0; i < ascii.length; i++) {
            const j = ascii.charCodeAt(i);
            words[i >> 2] |= j << ((3 - i) % 4) * 8;
        }
        words[words.length] = ((asciiBitLength / maxWord) | 0);
        words[words.length] = (asciiBitLength);
        for (let j = 0; j < words.length;) {
            const w = words.slice(j, j += 16);
            const oldHash = hash.slice(0);
            for (let i = 0; i < 64; i++) {
                const w15 = w[i - 15], w2 = w[i - 2];
                const a = hash[0], e = hash[4];
                const temp1 = hash[7]
                    + (rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25))
                    + ((e & hash[5]) ^ ((~e) & hash[6]))
                    + k[i]
                    + (w[i] = (i < 16) ? w[i] : (
                        w[i - 16]
                        + (rightRotate(w15, 7) ^ rightRotate(w15, 18) ^ (w15 >>> 3))
                        + w[i - 7]
                        + (rightRotate(w2, 17) ^ rightRotate(w2, 19) ^ (w2 >>> 10))
                    ) | 0);
                const temp2 = (rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22))
                    + ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]));
                hash.unshift((temp1 + temp2) | 0);
                hash[4] = (hash[4] + temp1) | 0;
                hash.pop();
            }
            for (let i = 0; i < 8; i++) hash[i] = (hash[i] + oldHash[i]) | 0;
        }
        for (let i = 0; i < 8; i++) {
            for (let j = 3; j + 1; j--) {
                const b = (hash[i] >> (j * 8)) & 255;
                result += ((b < 16) ? 0 : '') + b.toString(16);
            }
        }
        return result.toUpperCase();
    }

    function readCookie(name) {
        try {
            const m = document.cookie.match(new RegExp('(?:^|; )' + name + '=([^;]*)'));
            return m ? decodeURIComponent(m[1]) : null;
        } catch (e) { return null; }
    }
    function writeCookie(name, val) {
        try { document.cookie = name + '=' + encodeURIComponent(val) + '; max-age=315360000; path=/; SameSite=Lax'; } catch (e) {}
    }

    function generateHwid() {
        const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
        const seg = () => {
            let s = '';
            for (let i = 0; i < 4; i++) s += chars[Math.floor(Math.random() * chars.length)];
            return s;
        };
        return `DSP-${seg()}-${seg()}-${seg()}`;
    }

    function loadLicState() {
        let data = null;
        try { data = JSON.parse(safeStorageGet(STORE_KEY) || 'null'); } catch (e) {}
        if (!data) {
            const ck = readCookie(STORE_KEY);
            if (ck) { try { data = JSON.parse(ck); } catch (e) {} }
        }
        const now = Date.now();
        if (!data || !data.hwid) {
            data = {
                hwid: generateHwid(),
                firstSeen: now,
                maxSeen: now,
                clockTampered: false,
                licenseKey: null,
                licenseExp: null
            };
        } else {
            // Защита от перевода системных часов назад (> 15 минут)
            if (now + 15 * 60 * 1000 < (data.maxSeen || 0)) {
                data.clockTampered = true;
            } else if (now > (data.maxSeen || 0)) {
                data.maxSeen = now;
            }
        }
        saveLicState(data);
        return data;
    }

    function saveLicState(data) {
        const raw = JSON.stringify(data);
        safeStorageSet(STORE_KEY, raw);
        writeCookie(STORE_KEY, raw);
    }

    function verifyKeyForHwid(rawKey, hwid) {
        const clean = String(rawKey || '').trim().toUpperCase().replace(/\s+/g, '');
        const parts = clean.split('-');
        // Формат: DSK1-YYYYMMDD-XXXX-XXXX-XXXX или DSK1-LIFETIME-XXXX-XXXX-XXXX
        if (parts.length !== 5 || parts[0] !== 'DSK1') return { ok: false, reason: 'format' };
        const expTag = parts[1];
        const sigGiven = parts[2] + parts[3] + parts[4];
        const expectedFull = sha256Pure(`${hwid}|${expTag}|${SECRET_SALT}`);
        const expectedSig = expectedFull.slice(0, 12);
        if (sigGiven !== expectedSig) return { ok: false, reason: 'invalid' };

        if (expTag === 'LIFETIME') {
            return { ok: true, expTag: 'LIFETIME', expMs: Infinity };
        }
        if (!/^\d{8}$/.test(expTag)) return { ok: false, reason: 'format' };
        const y = Number(expTag.slice(0, 4)), m = Number(expTag.slice(4, 6)) - 1, d = Number(expTag.slice(6, 8));
        const expMs = new Date(y, m, d, 23, 59, 59).getTime();
        if (Date.now() > expMs) return { ok: false, reason: 'expired' };
        return { ok: true, expTag, expMs };
    }

    let licState = loadLicState();

    function getAccessStatus() {
        const now = Date.now();
        if (licState.licenseKey) {
            const check = verifyKeyForHwid(licState.licenseKey, licState.hwid);
            if (check.ok) {
                return { active: true, licensed: true, expTag: check.expTag, daysLeft: check.expTag === 'LIFETIME' ? Infinity : Math.max(1, Math.ceil((check.expMs - now) / 86400000)) };
            }
        }
        if (licState.clockTampered) {
            return { active: false, licensed: false, tampered: true, daysLeft: 0 };
        }
        const leftMs = (licState.firstSeen + TRIAL_MS) - now;
        if (leftMs > 0) {
            return { active: true, licensed: false, tampered: false, daysLeft: Math.max(1, Math.ceil(leftMs / 86400000)), leftMs };
        }
        return { active: false, licensed: false, tampered: false, daysLeft: 0 };
    }

    function updateLicenseUI() {
        const st = getAccessStatus();
        const lang = (typeof siteState !== 'undefined' && siteState.lang) ? siteState.lang : 'ru';
        const badge = document.getElementById('btnTrialBadge');
        const hwidEl = document.getElementById('lblDeviceHwid');
        const banner = document.getElementById('licStatusBanner');
        const closeBtn = document.getElementById('btnCloseLicenseModal');

        if (hwidEl) hwidEl.textContent = licState.hwid;

        const t = {
            ru: {
                pro: st.expTag === 'LIFETIME' ? '✅ Лицензия ∞' : `✅ Лицензия (${st.daysLeft} дн.)`,
                trial: `⏳ Бесплатно: ${st.daysLeft} дн.`,
                locked: '🔒 Триал истёк',
                bPro: st.expTag === 'LIFETIME' ? '✅ Активирована бессрочная лицензия на этом устройстве.' : `✅ Лицензия активна до ${st.expTag} (осталось ${st.daysLeft} дн.).`,
                bTrial: `⏳ Пробный период активен: осталось ${st.daysLeft} дн. (полный доступ ко всем разделам).`,
                bTamper: '⛔ Обнаружен перевод системных часов назад. Доступ заблокирован до ввода лицензионного ключа.',
                bExp: '🔒 Бесплатный 7-дневный пробный период завершён. Запросите и введите ключ активации для продолжения работы.'
            },
            en: {
                pro: st.expTag === 'LIFETIME' ? '✅ Licensed ∞' : `✅ Licensed (${st.daysLeft}d)`,
                trial: `⏳ Trial: ${st.daysLeft}d`,
                locked: '🔒 Trial Ended',
                bPro: st.expTag === 'LIFETIME' ? '✅ Lifetime license active on this device.' : `✅ License active until ${st.expTag} (${st.daysLeft} days left).`,
                bTrial: `⏳ 7-day free trial active: ${st.daysLeft} day(s) remaining (full access).`,
                bTamper: '⛔ System clock rollback detected. Access is locked until a valid license key is entered.',
                bExp: '🔒 Your 7-day free trial has ended. Request and enter an activation key to continue.'
            },
            az: {
                pro: st.expTag === 'LIFETIME' ? '✅ Lisenziya ∞' : `✅ Lisenziya (${st.daysLeft} gün)`,
                trial: `⏳ Sınaq: ${st.daysLeft} gün`,
                locked: '🔒 Sınaq bitdi',
                bPro: st.expTag === 'LIFETIME' ? '✅ Bu cihazda müddətsiz lisenziya aktivdir.' : `✅ Lisenziya ${st.expTag} tarixinədək aktivdir (${st.daysLeft} gün qalıb).`,
                bTrial: `⏳ 7 günlük sınaq müddəti aktivdir: ${st.daysLeft} gün qalıb (tam giriş).`,
                bTamper: '⛔ Sistem saatının geri çəkildiyi aşkarlandı. Lisenziya açarı daxil edilənədək giriş bloklanıb.',
                bExp: '🔒 7 günlük pulsuz sınaq müddəti başa çatıb. Davam etmək üçün aktivasiya açarı daxil edin.'
            }
        }[lang] || {};

        if (badge) {
            if (st.licensed) {
                badge.textContent = t.pro;
                badge.className = 'bg-emerald-600/30 hover:bg-emerald-600/45 border border-emerald-400/70 text-emerald-200 font-black text-[11px] px-2 sm:px-2.5 py-1.5 rounded-xl transition shrink-0 cursor-pointer';
            } else if (st.active) {
                badge.textContent = t.trial;
                badge.className = 'bg-amber-500/20 hover:bg-amber-500/35 border border-amber-400/70 text-amber-200 font-black text-[11px] px-2 sm:px-2.5 py-1.5 rounded-xl transition shrink-0 cursor-pointer';
            } else {
                badge.textContent = t.locked;
                badge.className = 'bg-rose-600/35 hover:bg-rose-600/50 border border-rose-400/80 text-rose-200 font-black text-[11px] px-2 sm:px-2.5 py-1.5 rounded-xl transition shrink-0 cursor-pointer animate-pulse';
            }
        }

        if (banner) {
            if (st.licensed) {
                banner.textContent = t.bPro;
                banner.className = 'rounded-xl p-3 text-xs sm:text-sm font-bold bg-emerald-950/60 border border-emerald-500/40 text-emerald-300';
            } else if (st.active) {
                banner.textContent = t.bTrial;
                banner.className = 'rounded-xl p-3 text-xs sm:text-sm font-bold bg-amber-950/50 border border-amber-500/40 text-amber-300';
            } else {
                banner.textContent = st.tampered ? t.bTamper : t.bExp;
                banner.className = 'rounded-xl p-3 text-xs sm:text-sm font-bold bg-rose-950/70 border border-rose-500/50 text-rose-300';
            }
        }

        if (closeBtn) closeBtn.classList.toggle('hidden', !st.active);
        // TASK-44: авто-попап подписки при загрузке отключён.
        // Модалка #pricingModal открывается ТОЛЬКО по клику на кнопку «Подписка PRO» в меню.
    }

    const TOKEN_SIGN_SALT = 'DS-EXAM-HMAC-2026-99F1A4';
    window.__drillSimSignToken = function(payloadStr) {
        return sha256Pure(String(payloadStr) + '|' + TOKEN_SIGN_SALT).slice(0, 12);
    };
    window.__drillSimVerifyToken = function(payloadStr, sigHex) {
        return window.__drillSimSignToken(payloadStr) === String(sigHex || '').trim().toUpperCase();
    };
    window.refreshDrillSimLicenseUI = updateLicenseUI;
    // TASK-34: старая модалка активации удалена — открываем новую модалку тарифов (pricingModal)
    window.openLicenseGateModal = function() {
        const pricing = document.getElementById('pricingModal');
        if (pricing) {
            pricing.classList.remove('hidden');
            pricing.classList.add('flex');
        }
    };
    window.closeLicenseGateModal = function() {
        const pricing = document.getElementById('pricingModal');
        if (pricing) {
            pricing.classList.add('hidden');
            pricing.classList.remove('flex');
        }
    };
    window.copyDrillSimHwid = function() {
        if (navigator.clipboard) navigator.clipboard.writeText(licState.hwid).catch(() => {});
        const msg = document.getElementById('licActionMsg');
        if (msg) {
            msg.textContent = `✅ ID скопирован: ${licState.hwid}`;
            msg.className = 'text-xs font-bold text-emerald-400';
        }
    };
    function buildLicReqText() {
        const plan = document.getElementById('licPlanSelect')?.value || '1y';
        const planName = { '30d': '30 дней', '1y': '1 год', 'lifetime': 'Бессрочно' }[plan] || plan;
        const fio = (typeof userProfile !== 'undefined' && userProfile.fio) ? userProfile.fio : 'Не указано';
        const contact = safeStorageGet('drillsim_user_contact') || 'Не указан';
        return `Заявка на ключ DrillSim PRO\nHWID устройства: ${licState.hwid}\nТариф: ${planName}\nФИО: ${fio}\nКонтакт: ${contact}`;
    }
    window.copyLicenseRequestText = function() {
        const txt = buildLicReqText();
        if (navigator.clipboard) navigator.clipboard.writeText(txt).catch(() => {});
        const msg = document.getElementById('licActionMsg');
        if (msg) {
            msg.textContent = '✅ Текст заявки скопирован! Отправьте его на support@drillsim.ru или в мессенджер.';
            msg.className = 'text-xs font-bold text-emerald-400';
        }
    };
    window.sendLicenseRequestEmail = function() {
        const txt = buildLicReqText();
        window.location.href = `mailto:support@drillsim.ru?subject=${encodeURIComponent('DrillSim PRO — запрос ключа (' + licState.hwid + ')')}&body=${encodeURIComponent(txt)}`;
    };
    window.activateDrillSimKey = function() {
        const inp = document.getElementById('licKeyInput');
        const msg = document.getElementById('licActionMsg');
        if (!inp || !msg) return;
        const res = verifyKeyForHwid(inp.value, licState.hwid);
        if (!res.ok) {
            msg.textContent = res.reason === 'expired'
                ? '⛔ Срок действия этого ключа уже истёк.'
                : '⛔ Неверный ключ или ключ выдан для другого ID устройства.';
            msg.className = 'text-xs font-bold text-rose-400';
            return;
        }
        licState.licenseKey = inp.value.trim().toUpperCase();
        licState.licenseExp = res.expTag;
        licState.clockTampered = false;
        saveLicState(licState);
        msg.textContent = '✅ Лицензия DrillSim PRO успешно активирована!';
        msg.className = 'text-xs font-bold text-emerald-400';
        updateLicenseUI();
        setTimeout(() => {
            window.closeLicenseGateModal();
        }, 1200);
    };

    // Обязательная регистрация при первом запуске (убираем пропуск, пока профиль не создан)
    function enforceMandatoryRegistration() {
        const registered = safeStorageGet('drillsim_registered_v1') === '1';
        const skip1 = document.getElementById('btnSkipRegister');
        const skip2 = document.getElementById('btnSkipLogin');
        if (skip1) skip1.classList.toggle('hidden', !registered);
        if (skip2) skip2.classList.toggle('hidden', !registered);

        const modal = document.getElementById('modalRegister');
        if (!registered && modal) {
            modal.classList.remove('hidden');
            modal.classList.add('flex');
        }
    }

    // Обработка формы #regForm выполняется в основном модуле регистрации (с подтверждением email)

    // =====================================================================
    // TASK-69 фаза 4: синхронизация триала с сервером (/api/trial-server.php)
    // ВАЖНО: для браузера используется trial-server.php (email-based),
    // а НЕ trial.php (тот занят из TASK-8 для APK/EXE, hwid-based).
    // =====================================================================
    const TRIAL_SERVER_ENDPOINT = '/api/trial-server.php';
    const SYNC_MIN_INTERVAL_MS = 60 * 1000; // не чаще раза в минуту
    const SYNC_FLAG_KEY = 'drillsim_trial_sync_ts';

    async function syncTrialWithServer() {
        const email = localStorage.getItem('drillsim_user_contact') || '';
        if (!email || !email.includes('@')) return;

        let lic = {};
        try { lic = JSON.parse(localStorage.getItem('drillsim_lic_v1') || '{}'); } catch (e) {}

        const hwid = lic.hwid || ('DSP-' + Math.random().toString(36).slice(2, 10).toUpperCase());

        try {
            const res = await fetch(TRIAL_SERVER_ENDPOINT, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ action: 'check', email })
            });
            let data = await res.json();

            if (data.ok && data.has_trial === false) {
                const startRes = await fetch(TRIAL_SERVER_ENDPOINT, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ action: 'start', email, hwid })
                });
                data = await startRes.json();
            }

            if (data.ok && data.has_trial) {
                lic.trial_end = data.trial_end;
                lic.days_left = data.days_left;
                lic.expired = data.expired;
                if (!lic.hwid) lic.hwid = hwid;
                localStorage.setItem('drillsim_lic_v1', JSON.stringify(lic));
                // обновить бейдж/модалку если есть
                updateTrialBadge(data.days_left, data.expired);
            }
        } catch (e) { /* graceful degradation — работаем по локальному кэшу */ }
    }

    function updateTrialBadge(daysLeft, expired) {
        if (expired === true) {
            showTrialExpiredModal();
            return;
        }
        if (daysLeft > 0) {
            // Обновляем существующий бейдж «Триал: N дн.», если такой элемент есть.
            // Новый элемент не создаём.
            const badge = document.getElementById('btnTrialBadge');
            if (badge) {
                const lang = (typeof siteState !== 'undefined' && siteState.lang) ? siteState.lang : 'ru';
                badge.textContent = lang === 'en' ? `⏳ Trial: ${daysLeft}d`
                    : lang === 'az' ? `⏳ Sınaq: ${daysLeft} gün`
                    : `⏳ Триал: ${daysLeft} дн.`;
            }
        }
    }

    function showTrialExpiredModal() {
        // Не показываем повторно в рамках одной сессии
        if (sessionStorage.getItem('drillsim_trial_expired_shown') === '1') return;
        sessionStorage.setItem('drillsim_trial_expired_shown', '1');

        // Если на странице есть встроенная модалка тарифов — открываем её
        const pricing = document.getElementById('pricingModal');
        if (pricing) {
            try { window.openLicenseGateModal && window.openLicenseGateModal(); } catch (e) {}
            return;
        }

        // Иначе — простой fallback-оверлей с кнопкой, ведущей к ценам (#pricing)
        const overlay = document.createElement('div');
        overlay.id = 'trialExpiredOverlay';
        overlay.className = 'fixed inset-0 z-[9999] flex items-center justify-center bg-black/70 p-4';
        overlay.innerHTML =
            '<div class="max-w-md w-full rounded-2xl bg-slate-900 border border-rose-500/50 p-6 text-center shadow-2xl">' +
            '<div class="text-3xl mb-3">🔒</div>' +
            '<h3 class="text-lg font-black text-rose-300 mb-2">Триал закончился</h3>' +
            '<p class="text-sm text-slate-300 mb-5">Оформите подписку PRO, чтобы продолжить работу со всеми разделами DrillSim.</p>' +
            '<div class="flex gap-3 justify-center">' +
            '<button id="btnTrialExpiredPricing" class="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm">Открыть тарифы PRO</button>' +
            '<button id="btnTrialExpiredClose" class="px-4 py-2 rounded-xl bg-slate-700 hover:bg-slate-600 text-slate-200 font-bold text-sm">Позже</button>' +
            '</div></div>';
        document.body.appendChild(overlay);
        const btnPricing = overlay.querySelector('#btnTrialExpiredPricing');
        if (btnPricing) btnPricing.addEventListener('click', () => {
            overlay.remove();
            const pm = document.getElementById('pricingModal');
            if (pm) {
                pm.classList.remove('hidden');
                pm.classList.add('flex');
            } else {
                const anchor = document.getElementById('pricing');
                if (anchor) anchor.scrollIntoView({ behavior: 'smooth' });
            }
        });
        const btnClose = overlay.querySelector('#btnTrialExpiredClose');
        if (btnClose) btnClose.addEventListener('click', () => overlay.remove());
    }

    window.syncDrillSimTrialWithServer = syncTrialWithServer;

    // Запуск синхронизации при загрузке DOM (не чаще раза в минуту — sessionStorage-флаг)
    function maybeSyncTrialOnLoad() {
        try {
            const last = Number(sessionStorage.getItem(SYNC_FLAG_KEY) || 0);
            if (Date.now() - last < SYNC_MIN_INTERVAL_MS) return;
            sessionStorage.setItem(SYNC_FLAG_KEY, String(Date.now()));
        } catch (e) {}
        syncTrialWithServer();
    }
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', maybeSyncTrialOnLoad);
    } else {
        maybeSyncTrialOnLoad();
    }

    // Периодическая проверка часов и статуса триала каждые 30 секунд
    setInterval(() => {
        licState = loadLicState();
        updateLicenseUI();
    }, 30000);

    window.addEventListener('load', () => {
        updateLicenseUI();
        // TASK-2: автопоказ модалки регистрации при загрузке отключён.
        // Модалка #modalRegister открывается только по явному действию пользователя
        // (клик на #btnTopAuthStatus / #btnOpenRegisterFromProfile и т.п.).
        // Вызов enforceMandatoryRegistration() сохранена как функция и не удаляется.
    });
    updateLicenseUI();
})();
