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
    if (menu) menu.classList.add('hidden');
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
            menu.classList.remove('-translate-x-full');
            if (backdrop) backdrop.classList.remove('hidden');
        });
    }

    if (btnClose && menu) {
        btnClose.addEventListener('click', () => {
            menu.classList.add('-translate-x-full');
            if (backdrop) backdrop.classList.add('hidden');
        });
    }

    if (backdrop && menu) {
        backdrop.addEventListener('click', () => {
            menu.classList.add('-translate-x-full');
            backdrop.classList.add('hidden');
        });
    }
});
