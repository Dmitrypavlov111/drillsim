// =========================================================================
// navigation.js — реконструирован из index.html (строки 6653–6670)
// Форматирование времени (MM:SS) и выпадающее главное меню сайта.
// =========================================================================
function formatSecondsMMSS(totalSec) {
    const sec = Math.max(0, Math.floor(totalSec));
    const m = String(Math.floor(sec / 60)).padStart(2, '0');
    const s = String(sec % 60).padStart(2, '0');
    return `${m}:${s}`;
}

function closeMainDropdownMenu() {
    const menu = document.getElementById('mainDropdownMenu');
    const backdrop = document.getElementById('mainMenuBackdrop');
    const btn = document.getElementById('btnToggleMainMenu');
    const chev = document.getElementById('mainMenuChevron');
    if (menu) {
        // TASK-6: сайдборд в src/simulator управляется классом -translate-x-full,
        // корневой index.html использует hidden — закрываем оба варианта.
        menu.classList.add('hidden', '-translate-x-full');
    }
    if (backdrop) backdrop.classList.add('hidden');
    if (btn) btn.setAttribute('aria-expanded', 'false');
    if (chev) chev.style.transform = 'rotate(0deg)';
}
// TASK-4: Логика выезжающего меню
document.addEventListener('DOMContentLoaded', () => {
    const menu = document.getElementById('mainDropdownMenu');
    const backdrop = document.getElementById('mainMenuBackdrop');
    const btnOpen = document.getElementById('btnToggleMainMenu');
    const btnClose = document.getElementById('btnCloseMainMenu');

    if (btnOpen && menu) {
        btnOpen.addEventListener('click', () => {
            // TASK-6: открытие работает и для dropdown (hidden), и для сайдбара (-translate-x-full)
            menu.classList.remove('hidden', '-translate-x-full');
            if (backdrop) backdrop.classList.remove('hidden');
            btnOpen.setAttribute('aria-expanded', 'true');
        });
    }

    if (btnClose && menu) {
        btnClose.addEventListener('click', () => {
            menu.classList.add('hidden', '-translate-x-full');
            if (backdrop) backdrop.classList.add('hidden');
            btnOpen?.setAttribute('aria-expanded', 'false');
        });
    }

    if (backdrop && menu) {
        backdrop.addEventListener('click', () => {
            menu.classList.add('hidden', '-translate-x-full');
            backdrop.classList.add('hidden');
            btnOpen?.setAttribute('aria-expanded', 'false');
        });
    }

    // TASK-6: закрытие выезжающего меню после перехода по кнопкам data-switch-tab,
    // чтобы нижние действия (скачивание/поддержка) не перекрывали контент.
    document.querySelectorAll('#mainDropdownMenu [data-switch-tab]').forEach(el => {
        el.addEventListener('click', () => closeMainDropdownMenu());
    });
});
