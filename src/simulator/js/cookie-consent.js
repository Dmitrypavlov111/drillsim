// =========================================================================
// cookie-consent.js — реконструирован из index.html (строки 15772–15785)
// Баннер согласия на обработку cookie/аналитику.
// =========================================================================
    (function() {
        try {
            const banner = document.getElementById('cookieConsentBanner');
            const btn = document.getElementById('btnAcceptCookies');
            if (banner && btn && !localStorage.getItem('drillsim_cookie_consent')) {
                banner.classList.remove('hidden');
                btn.addEventListener('click', function() {
                    try { localStorage.setItem('drillsim_cookie_consent', '1'); } catch (e) {}
                    banner.classList.add('hidden');
                });
            }
        } catch (e) {}
    })();
</script>
