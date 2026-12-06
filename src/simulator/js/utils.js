// =========================================================================
// utils.js — реконструирован из index.html (строки 4012–4068)
// Утилиты: экранирование HTML, безопасное хранилище (localStorage/iframe-safe), конфигурация мерчанта/платежных шлюзов.
// =========================================================================
const __memStorage = {};
function escapeHtml(val) {
    return String(val == null ? '' : val)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function safeStorageGet(key, fallback = null) {
    try {
        const val = window.localStorage.getItem(key);
        return val !== null ? val : (__memStorage[key] !== undefined ? __memStorage[key] : fallback);
    } catch (e) {
        return __memStorage[key] !== undefined ? __memStorage[key] : fallback;
    }
}
function safeStorageSet(key, val) {
    __memStorage[key] = String(val);
    try {
        window.localStorage.setItem(key, String(val));
    } catch (e) {}
}

// Снимок чистого шаблона страницы для генерации продакшен-файла index.html со вшитыми реквизитами владельца
const CLEAN_SITE_HTML_SNAPSHOT = '';

// Конфигурация счетов и платежных шлюзов владельца платформы
const defaultMerchantCfg = Object.assign({
    legalType: 'ip',
    companyName: '',
    inn: '',
    ogrnKpp: '',
    checkingAccount: '',
    bankName: 'АО «ТБанк»',
    bik: '044525974',
    corrAccount: '30101810145250000974',
    tbankTerminalKey: '',
    yookassaShopId: '',
    sbpLink: '',
    supportEmail: 'support@drillsim.ru',
    domainUrl: 'https://drillsim.ru',
    liveMode: false,
    transactions: []
}, window.__MERCHANT_DEFAULTS__ || {});

const merchantConfig = (() => {
    try {
        const saved = JSON.parse(safeStorageGet('drillsim_merchant_cfg') || 'null');
        return saved ? Object.assign({}, defaultMerchantCfg, saved) : defaultMerchantCfg;
    } catch (e) {
        return defaultMerchantCfg;
    }
})();

// --- ЗВУКОВОЙ ДВИЖОК БУРОВОЙ (Web Audio API) ---
