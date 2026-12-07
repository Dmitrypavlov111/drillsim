// =========================================================================
// api.js — TASK-9: единый клиент интеграции фронтенда с API лицензирования.
// Оборачивает POST-запросы к PHP-эндпоинтам (api/license-endpoint.php,
// api/trial.php, api/license.php), созданным в TASK-8.
// =========================================================================
(function () {
    'use strict';

    const OFFLINE_ERROR = 'Сервер разработки недоступен. Запустите PHP-сервер.';

    // Абсолютный URL эндпоинта.
    //  * на продакшене (https://drillsim.ru) — корневой /api/<endpoint>;
    //  * локально (php -S из корня репозитория или python tools/serve.py) — /api/<endpoint>,
    //    а если страница открыта из /src/simulator/, добавляется ../../ как запасной вариант;
    //  * file:// (без сервера) — сразу возвращаем ошибку "сервер недоступен".
    function apiUrl(endpoint) {
        const ep = String(endpoint || '').replace(/^\/+/, '');
        try {
            if (location.protocol === 'file:') {
                return '../../api/' + ep;
            }
            if (location.hostname.endsWith('drillsim.ru')) {
                return '/api/' + ep;
            }
            // локальная разработка: от корня сервера и относительно текущей страницы
            return '/api/' + ep;
        } catch (e) {
            return 'api/' + ep;
        }
    }

    async function apiPost(endpoint, data) {
        const primary = apiUrl(endpoint);
        // запасной относительный путь для нестандартного layout локального сервера
        const fallbacks = [primary];
        if (primary.indexOf('/api/') === 0 && location.pathname.indexOf('/src/simulator/') !== -1) {
            fallbacks.push('../../api/' + String(endpoint).replace(/^\/+/, ''));
        }

        let lastError = null;
        for (const url of fallbacks) {
            try {
                const resp = await fetch(url, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(data || {})
                });
                let json = {};
                try { json = await resp.json(); } catch (e) { json = {}; }
                if (!resp.ok && json && json.ok === undefined) {
                    return Object.assign({ ok: false, error: 'server_error', http_status: resp.status }, json);
                }
                return json;
            } catch (err) {
                lastError = err; // сеть недоступна / PHP-сервер не запущен / CORS
            }
        }
        return { ok: false, error: OFFLINE_ERROR, offline: true };
    }

    // HWID устройства из состояния лицензионной системы (license-system.js).
    function getDeviceHwid() {
        try {
            const raw = localStorage.getItem('drillsim_lic_v1');
            if (raw) {
                const d = JSON.parse(raw);
                if (d && d.hwid) return d.hwid;
            }
        } catch (e) {}
        try {
            const m = document.cookie.match(/(?:^|; )drillsim_lic_v1=([^;]*)/);
            if (m) {
                const d = JSON.parse(decodeURIComponent(m[1]));
                if (d && d.hwid) return d.hwid;
            }
        } catch (e) {}
        return '';
    }

    window.DrillSimApi = { apiPost, apiUrl, getDeviceHwid, OFFLINE_ERROR };
})();
