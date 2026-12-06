// =========================================================================
// key-order-form.js — реконструирован из index.html (строки 15788–15834)
// Автоматическая форма заказа корпоративных ключей (отправка на API drillsim.ru / formsubmit).
// =========================================================================
(function initAutoKeyOrderForm() {
    const form = document.getElementById('autoKeyOrderForm');
    if (!form) return;
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const resBox = document.getElementById('ordApiResult');
        const btn = document.getElementById('btnSubmitAutoOrder');
        // Progressive profiling: перед созданием платёжной заявки предлагаем
        // зарегистрировать профиль (ключ и чек придут на email из профиля).
        if (typeof window.drillSimRequireRegistration === 'function' && window.drillSimRequireRegistration('pay')) {
            if (resBox) {
                resBox.className = 'md:col-span-2 lg:col-span-5 text-xs font-bold rounded-xl px-3.5 py-2.5 border bg-slate-900/70 border-slate-600 text-slate-200';
                resBox.textContent = 'Создайте профиль (1 минута) — лицензионный ключ и счёт придут на вашу почту.';
            }
            return;
        }
        const payload = {
            product: document.getElementById('ordProduct')?.value || 'hydraulic',
            plan: document.getElementById('ordPlan')?.value || '1y',
            hwid: (document.getElementById('ordHwid')?.value || '').trim().toUpperCase(),
            email: (document.getElementById('ordEmail')?.value || '').trim(),
            fio: (typeof siteState !== 'undefined' && siteState.userInfo?.fio) ? siteState.userInfo.fio : ''
        };
        if (btn) btn.disabled = true;
        if (resBox) {
            resBox.className = 'md:col-span-2 lg:col-span-5 text-xs font-bold rounded-xl px-3.5 py-2.5 border bg-amber-950/60 border-amber-500/50 text-amber-200';
            resBox.textContent = 'Создаём заявку на автоматическую выдачу ключа...';
        }
        try {
            const url = (location.protocol === 'https:' && location.hostname.endsWith('drillsim.ru'))
                ? '/api/license.php' : 'https://drillsim.ru/api/license.php';
            const resp = await fetch(url, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            const data = await resp.json().catch(() => ({}));
            if (resp.ok && data.ok) {
                resBox.className = 'md:col-span-2 lg:col-span-5 text-xs font-bold rounded-xl px-3.5 py-2.5 border bg-emerald-950/70 border-emerald-500/60 text-emerald-200';
                resBox.textContent = data.message || 'Заявка создана! Ключ придёт на указанный email после оплаты.';
                if (data.payment_url) {
                    setTimeout(() => { window.location.href = data.payment_url; }, 600);
                }
            } else {
                resBox.className = 'md:col-span-2 lg:col-span-5 text-xs font-bold rounded-xl px-3.5 py-2.5 border bg-rose-950/70 border-rose-500/60 text-rose-200';
                resBox.textContent = data.error || 'Не удалось отправить заявку. Напишите на support@drillsim.ru.';
            }
        } catch (err) {
            resBox.className = 'md:col-span-2 lg:col-span-5 text-xs font-bold rounded-xl px-3.5 py-2.5 border bg-rose-950/70 border-rose-500/60 text-rose-200';
            resBox.textContent = 'Нет связи с сервером drillsim.ru. Проверьте интернет или напишите на support@drillsim.ru.';
        } finally {
            if (btn) btn.disabled = false;
        }
    });
})();
