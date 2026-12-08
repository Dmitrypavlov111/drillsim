// ux-nav.js — верхняя навигация по разделам и подсветка активного раздела
(function () {
    var GROUP = { maintenance: 'tools', troubleshoot: 'tools', docs: 'tools' };
    function current() { try { return siteState.activeTab || 'home'; } catch (e) { return 'home'; } }
    function mark(tab) {
        var g = GROUP[tab] || tab;
        document.querySelectorAll('[data-ux-tab]').forEach(function (b) {
            var on = b.getAttribute('data-ux-tab') === g;
            b.classList.toggle('is-active', on);
            if (on) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
        });
        document.querySelectorAll('#mobileBottomNav [data-switch-tab]').forEach(function (b) {
            var t = b.getAttribute('data-switch-tab');
            b.classList.toggle('ux-active', (GROUP[t] || t) === g);
        });
    }
    if (typeof window.switchSiteTab === 'function') {
        var orig = window.switchSiteTab;
        window.switchSiteTab = function () {
            var r = orig.apply(this, arguments);
            try { mark(current()); } catch (e) {}
            return r;
        };
    }
    document.addEventListener('click', function (e) {
        var b = e.target && e.target.closest ? e.target.closest('[data-ux-tab]') : null;
        if (!b) return;
        if (typeof window.switchSiteTab === 'function') window.switchSiteTab(b.getAttribute('data-ux-tab'));
        try { window.scrollTo(0, 0); } catch (err) {}
    });
    window.addEventListener('hashchange', function () { setTimeout(function () { mark(current()); }, 0); });
    window.addEventListener('load', function () { setTimeout(function () { mark(current()); }, 0); });
    if (document.readyState !== 'loading') mark(current()); else document.addEventListener('DOMContentLoaded', function () { mark(current()); });
})();
