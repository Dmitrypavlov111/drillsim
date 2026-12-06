// =========================================================================
// site-state.js — реконструирован из index.html (строки 4693–4727)
// Единое состояние и бизнес-логика платформы (siteState): регистрация, 1 час FREE, PRO, корпоративный B2B; список PRO-курсов.
// =========================================================================
const siteState = {
    activeTab: 'home',
    lang: (() => { const l = safeStorageGet('drillsim_lang') || 'ru'; return (l === 'en' || l === 'az') ? l : 'ru'; })(),
    instructorUnlocked: (safeStorageGet('drillsim_inst_unlocked') ?? '1') === '1',
    isProPlus: (safeStorageGet('drillsim_pro_plus') ?? '1') === '1', // Временно открыт полный доступ ко всем PRO+ страницам для проверки
    proPlusKey: safeStorageGet('drillsim_pro_plus_key') || '',
    activeCorpKey: safeStorageGet('drillsim_corp_key') || '',
    freeBetaMode: true,
    isRegistered: safeStorageGet('drillsim_registered') === '1',
    isPro: (safeStorageGet('drillsim_pro_active') ?? '1') === '1',
    planType: safeStorageGet('drillsim_plan_type') || 'pro', // 'free' | 'pro' | 'b2b'
    selectedModalPlan: 'pro',
    b2bInvitesCount: 3,
    freeSecondsLeft: (() => {
        const saved = parseInt(safeStorageGet('drillsim_free_sec'), 10);
        return Number.isNaN(saved) ? 3600 : Math.max(0, saved);
    })(),
    mistakesCount: 0,
    passedRoleExams: (() => {
        try { return JSON.parse(safeStorageGet('drillsim_passed_roles') || '{}'); } catch (e) { return {}; }
    })(),
    completedCourses: (() => {
        try { return JSON.parse(safeStorageGet('drillsim_done_courses') || '[]'); } catch (e) { return []; }
    })(),
    userInfo: (() => {
        try { return JSON.parse(safeStorageGet('drillsim_user_info') || '{"fio":"Гость","role":"mechanic","company":"Самостоятельная подготовка"}'); }
        catch (e) { return { fio: "Гость", role: "mechanic", company: "Самостоятельная подготовка" }; }
    })(),
    trackFilter: 'all',
    activeLessonId: null
};

const proOnlyCourses = ['course4', 'course5', 'course6', 'course7', 'course8', 'course9', 'free', 'mech1', 'mech2', 'mech3', 'mech4', 'elec1', 'elec2', 'elec3', 'elec4'];

// --- ПОЛНАЯ ИНЖЕНЕРНАЯ БАЗА МОДУЛЕЙ АКАДЕМИИ (ТЕОРИЯ + ИНТЕРАКТИВНЫЕ СТЕНДЫ + ВОПРОСЫ ПО 11395000-MAN) ---
