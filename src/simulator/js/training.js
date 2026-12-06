// =========================================================================
// training.js — реконструирован из index.html (строки 7252–7571)
// Педагогика тренажёра: подсветка ошибок (triggerMistake), предупреждение о жёлтых клиньях, курсы (startCourse), прогресс курса, синхронизация слайдеров/энкодеров.
// =========================================================================
function clearCorrectHighlights() {
    highlightedIds.forEach(id => {
        const el = document.getElementById(id);
        if (el) el.classList.remove('correct-hint-glow');
    });
    highlightedIds = [];
}

let lastYellowWarnTime = 0;

function triggerMistake(errorText, correctBtnIds = []) {
    siteState.mistakesCount++;
    audio.playErrorBuzzer();
    addLog(`ОШИБКА: ${errorText}`, 'err');

    // 1. Красная вспышка всего экрана
    const overlay = document.getElementById('errorFlashOverlay');
    overlay.classList.remove('flash-active', 'flash-yellow-active');
    void overlay.offsetWidth; // перезапуск CSS-анимации
    overlay.classList.add('flash-active');
    clearTimeout(errorFlashTimeout);
    errorFlashTimeout = setTimeout(() => {
        overlay.classList.remove('flash-active', 'flash-yellow-active');
    }, 950);

    // 2. Зеленая пульсирующая подсветка правильных кнопок
    clearCorrectHighlights();
    highlightedIds = [...correctBtnIds];
    highlightedIds.forEach(id => {
        const el = document.getElementById(id);
        if (el) el.classList.add('correct-hint-glow');
    });

    // 3. Поясняющий баннер сверху (красный стиль ошибки)
    const banner = document.getElementById('errorToastBanner');
    banner.className = 'fixed top-14 left-1/2 -translate-x-1/2 z-50 max-w-xl w-[94%] bg-red-950/95 border-2 border-red-500 text-white px-4 py-2.5 rounded-xl shadow-2xl backdrop-blur';
    const titleWrap = document.getElementById('errorToastTitleWrap');
    const titleText = document.getElementById('errorToastTitleText');
    if (titleWrap) titleWrap.className = 'text-xs font-extrabold uppercase tracking-wider text-red-300 flex items-center gap-1.5';
    if (titleText) titleText.textContent = '⛔ ОШИБКА УПРАВЛЕНИЯ БУРИЛЬЩИКА';

    const msgEl = document.getElementById('errorToastMsg');
    const hintEl = document.getElementById('errorToastHint');
    msgEl.textContent = errorText;

    if (correctBtnIds.length > 0) {
        const names = correctBtnIds.map(id => controlFriendlyNames[id] || id).join(' или ');
        hintEl.textContent = `👉 Правильное действие (подсвечено ЗЕЛЕНЫМ): ${names}`;
    } else {
        hintEl.textContent = 'Проверьте технологический регламент работы с СВП TDS-11SA.';
    }

    banner.classList.remove('hidden');
    clearTimeout(errorBannerTimeout);
    errorBannerTimeout = setTimeout(() => {
        banner.classList.add('hidden');
        clearCorrectHighlights();
    }, 6500);
}

// Желтый экран предупреждения при попытке начать вращение трубы в клиньях ПКР (при этом сам привод вращается)
function triggerYellowSlipsWarning(warnText, correctBtnIds = ['btnSlipsPull']) {
    const now = performance.now();
    if (now - lastYellowWarnTime > 1200) {
        siteState.mistakesCount++;
        audio.playErrorBuzzer();
        addLog(`ПРЕДУПРЕЖДЕНИЕ: ${warnText}`, 'warn');
        lastYellowWarnTime = now;
    }

    // 1. Желтая вспышка всего экрана
    const overlay = document.getElementById('errorFlashOverlay');
    overlay.classList.remove('flash-active', 'flash-yellow-active');
    void overlay.offsetWidth;
    overlay.classList.add('flash-yellow-active');
    clearTimeout(errorFlashTimeout);
    errorFlashTimeout = setTimeout(() => {
        overlay.classList.remove('flash-yellow-active');
    }, 1100);

    // 2. Зеленая подсветка кнопки подъема клиньев ПКР
    clearCorrectHighlights();
    highlightedIds = [...correctBtnIds];
    highlightedIds.forEach(id => {
        const el = document.getElementById(id);
        if (el) el.classList.add('correct-hint-glow');
    });

    // 3. Желтый предупреждающий баннер сверху
    const banner = document.getElementById('errorToastBanner');
    banner.className = 'fixed top-14 left-1/2 -translate-x-1/2 z-50 max-w-xl w-[94%] bg-amber-950/95 border-2 border-yellow-400 text-white px-4 py-2.5 rounded-xl shadow-2xl backdrop-blur';
    const titleWrap = document.getElementById('errorToastTitleWrap');
    const titleText = document.getElementById('errorToastTitleText');
    if (titleWrap) titleWrap.className = 'text-xs font-extrabold uppercase tracking-wider text-yellow-300 flex items-center gap-1.5';
    if (titleText) titleText.textContent = '⚠️ ВНИМАНИЕ: БУРИЛЬНАЯ ТРУБА НАХОДИТСЯ В КЛИНЬЯХ (ПКР)!';

    const msgEl = document.getElementById('errorToastMsg');
    const hintEl = document.getElementById('errorToastHint');
    msgEl.textContent = warnText;

    if (correctBtnIds.length > 0) {
        const names = correctBtnIds.map(id => controlFriendlyNames[id] || id).join(' или ');
        hintEl.textContent = `👉 Рекомендуемое действие (подсвечено ЗЕЛЕНЫМ): ${names}`;
    }

    banner.classList.remove('hidden');
    clearTimeout(errorBannerTimeout);
    errorBannerTimeout = setTimeout(() => {
        banner.classList.add('hidden');
        clearCorrectHighlights();
    }, 6500);
}

document.getElementById('btnDismissError').addEventListener('click', () => {
    document.getElementById('errorToastBanner').classList.add('hidden');
    clearCorrectHighlights();
});

// Снимаем зеленую подсказку сразу, как только бурильщик нажал подсвеченную кнопку!
document.addEventListener('click', (e) => {
    if (highlightedIds.length === 0) return;
    const hit = highlightedIds.find(id => {
        const el = document.getElementById(id);
        return el && (el === e.target || el.contains(e.target));
    });
    if (hit) {
        clearCorrectHighlights();
        document.getElementById('errorToastBanner').classList.add('hidden');
    }
}, true);

// --- УПРАВЛЕНИЕ УЧЕБНЫМИ КУРСАМИ ---
function startCourse(courseKey) {
    clearCorrectHighlights();
    document.getElementById('errorToastBanner').classList.add('hidden');
    state.activeCourse = courseKey;
    state.courseStepIndex = 0;
    scenarioMistakesCount = 0;
    state.spinStalled = false;
    state.slackOffMeters = 0.0;
    state.lastJointMakeupTrq = 30.0;
    // Сброс отказов кроме курса ГНВП
    Object.keys(state.faults).forEach(k => state.faults[k] = false);

    const banner = document.getElementById('courseBanner');
    if (courseKey === 'free') {
        banner.classList.add('hidden');
        courses.course1.setup();
        state.hpuOn = true;
        state.tdsEnabled = true;
        state.hydSystemPsi = 2000;
        state.lubeOilPsi = 22;
        state.brakeAuto = true;
        addLog('Включен свободный режим тренажера TDS-11SA. Все системы в вашем распоряжении.', 'ok');
    } else {
        banner.classList.remove('hidden');
        courses[courseKey].setup();
        addLog(`Начат «${courses[courseKey].title}»`, 'ok');
    }
    syncSlidersFromState();
    updateFaultMenuUI();
    updateCourseBanner();
}

function updateCourseBanner() {
    if (state.activeCourse === 'free') return;
    const course = courses[state.activeCourse];
    if (!course) return;
    const total = course.steps.length;

    if (state.courseStepIndex >= total) {
        document.getElementById('stepBadge').textContent = `ГОТОВО ${total}/${total}`;
        document.getElementById('stepBadge').className = 'bg-emerald-500 text-slate-950 font-extrabold text-xs px-2.5 py-1 rounded-md shrink-0 mt-0.5 mono';
        document.getElementById('stepTitle').textContent = '🎉 Курс успешно пройден без нарушений регламента SM00856!';
        document.getElementById('stepDesc').textContent = 'Можете продолжить работу в свободном режиме или выбрать следующий учебный курс в верхнем меню.';
        document.getElementById('courseProgress').style.width = '100%';
        document.getElementById('courseStatusText').textContent = 'Выполнено 100%';
        return;
    }

    const step = course.steps[state.courseStepIndex];
    document.getElementById('stepBadge').textContent = `ШАГ ${state.courseStepIndex + 1}/${total}`;
    document.getElementById('stepBadge').className = 'bg-amber-500 text-slate-950 font-extrabold text-xs px-2.5 py-1 rounded-md shrink-0 mt-0.5 mono';
    document.getElementById('stepTitle').textContent = step.title;
    document.getElementById('stepDesc').textContent = step.desc;
    const pct = Math.round((state.courseStepIndex / total) * 100);
    document.getElementById('courseProgress').style.width = `${Math.max(8, pct)}%`;
    document.getElementById('courseStatusText').textContent = `${pct}%`;
    if (typeof updateCourseBannerI18n === 'function') updateCourseBannerI18n();
}

function evaluateCourseProgress() {
    if (state.activeCourse === 'free') return;
    const course = courses[state.activeCourse];
    if (!course || state.courseStepIndex >= course.steps.length) return;
    const currentStep = course.steps[state.courseStepIndex];
    if (currentStep.check()) {
        audio.playClick(760, 0.12, 'sine');
        addLog(`✔ Выполнен шаг: ${currentStep.title}`, 'ok');
        state.courseStepIndex++;
        if (state.courseStepIndex >= course.steps.length) {
            const finalScore = Math.max(40, 100 - scenarioMistakesCount * 10);
            const verdict = finalScore >= 90 ? 'Отлично' : (finalScore >= 75 ? 'Зачёт' : 'Нужна тренировка');
            if (typeof saveSimPracticeHistory === 'function') {
                saveSimPracticeHistory({
                    courseId: state.activeCourse,
                    title: course.title || state.activeCourse,
                    date: new Date().toLocaleString('ru-RU', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }),
                    mistakes: scenarioMistakesCount,
                    score: finalScore,
                    verdict: verdict
                });
            }
            addLog(`🏁 Сценарий завершён! Итоговая оценка: ${finalScore}/100 (${verdict}, замечаний: ${scenarioMistakesCount}).`, 'ok');
            if (!siteState.completedCourses.includes(state.activeCourse)) {
                siteState.completedCourses.push(state.activeCourse);
                safeStorageSet('drillsim_done_courses', JSON.stringify(siteState.completedCourses));
                updateSiteAccessUI();
            }
        }
        updateCourseBanner();
    }
}

function updateRotaryKnobVisuals() {
    const dDial = document.getElementById('dialDrillTrq');
    if (dDial) {
        const ang = -135 + ((state.drillTorqueLimit - 5) / (50 - 5)) * 270;
        dDial.style.transform = `rotate(${Math.round(ang)}deg)`;
    }
    const mDial = document.getElementById('dialMakeupTrq');
    if (mDial) {
        const ang = -135 + ((state.makeupTorqueLimit - 10) / (55 - 10)) * 270;
        mDial.style.transform = `rotate(${Math.round(ang)}deg)`;
    }
    const rDial = document.getElementById('dialRpm');
    if (rDial) {
        const ang = -135 + (state.rpmSetpoint / 228) * 270;
        rDial.style.transform = `rotate(${Math.round(ang)}deg)`;
    }
}

function syncSlidersFromState() {
    document.getElementById('sliderDrillTrq').value = state.drillTorqueLimit;
    document.getElementById('valDrillTrq').textContent = `${state.drillTorqueLimit.toFixed(1)} kft·lb`; updateRotaryKnobVisuals();
    document.getElementById('sliderMakeupTrq').value = state.makeupTorqueLimit;
    document.getElementById('valMakeupTrq').textContent = `${state.makeupTorqueLimit.toFixed(1)} kft·lb`; updateRotaryKnobVisuals();
    document.getElementById('sliderRpm').value = state.rpmSetpoint;
    document.getElementById('valRpmSet').textContent = `${state.rpmSetpoint} RPM`; updateRotaryKnobVisuals();
    document.getElementById('sliderBlockHeight').value = state.blockHeight;
    updateRotaryKnobVisuals();
}

// --- ОБРАБОТЧИКИ ОРГАНОВ УПРАВЛЕНИЯ ПУЛЬТА БУРИЛЬЩИКА NOV (ГЛАВА 4) ---

// 1. Аварийный останов E-STOP (FC30 / FC61: сброс только в режиме DRILL и при оборотах 0)
document.getElementById('btnEstop').addEventListener('click', () => {
    if (state.estop) {
        if (state.mode !== 'DRILL' || state.rpmSetpoint > 0) {
            return triggerMistake('БЛОКИРОВКА ПЛК (FC30): Для сброса E-STOP переведите режим в DRILL и уберите рукоятку TDS RPM в 0, затем отжмите E-STOP!', ['btnModeDrill', 'rpmControlBox']);
        }
        state.estop = false;
        state.brakeFaultLatch = false;
        audio.playHydraulicClunk();
        addLog('E-STOP возвращён в рабочее положение (FC30: режим DRILL, обороты 0). Можно запускать HPU и TDS ENABLE.', 'info');
        return;
    }
    state.estop = true;
    state.tdsEnabled = false;
    state.hpuOn = false;
    state.blowerLeftOn = false;
    state.blowerRightOn = false;
    state.blowerStartTimer = 0;
    state.direction = 'OFF';
    state.brakeEngaged = true;
    state.brakeFaultLatch = true;
    state.twClampHeld = false;
    audio.playHydraulicClunk();
    addLog('АВАРИЙНЫЙ ОСТАНОВ (E-STOP • FC30/FC61)! ЧРП отключён, тормоза зажаты без задержки, обдув и маслонасос обесточены.', 'err');
});

// 2. HPU AUTO/ON (Бортовая гидростанция 10 л.с.)
document.getElementById('btnHpu').addEventListener('click', () => {
    if (state.estop) return triggerMistake('Невозможно запустить гидростанцию HPU при нажатом аварийном останове!', ['btnEstop']);
    state.hpuOn = !state.hpuOn;
    audio.playHydraulicClunk();
    if (!state.hpuOn) {
        state.twClampHeld = false;
    }
    addLog(state.hpuOn ? 'Гидростанция СВП (HPU) запущена. Зарядка гидроаккумуляторов SA (2000 PSI) и CB...' : 'Гидростанция СВП (HPU) остановлена.', state.hpuOn ? 'ok' : 'warn');
});

// 3. TDS ENABLE (Стр. 4-6)
document.getElementById('btnTdsEnable').addEventListener('click', () => {
    if (state.estop) return triggerMistake('Цепь управления разомкнута кнопкой аварийного останова E-STOP!', ['btnEstop']);
    if (!state.hpuOn) return triggerMistake('Перед включением СВП необходимо запустить бортовую гидростанцию HPU!', ['btnHpu']);
    if (state.faults.vfdFault) return triggerMistake('Включение заблокировано: активен аварийный отказ инвертора VFD FAULT!', ['btnFaultMenu']);
    if (state.tdsEnabled && (Math.abs(state.actualRpm) > 2 || (state.mode === 'DRILL' && state.direction !== 'OFF' && state.rpmSetpoint > 0))) {
        return triggerMistake('ЗАПРЕЩЕНО отключать привод кнопкой TDS ENABLE при вращающемся вале! Сначала плавно уберите обороты «TDS RPM» до 0, дождитесь остановки и нажмите «OFF»!', ['rpmControlBox', 'btnDirOff']);
    }
    state.tdsEnabled = !state.tdsEnabled;
    audio.playClick(620, 0.08);
    if (!state.tdsEnabled) {
        state.direction = 'OFF';
        state.brakeEngaged = true;
        state.blowerLeftOn = false;
        state.blowerRightOn = false;
        state.blowerStartTimer = 0;
        state.hpLimiterActive = false;
        state.hpExceedTimer = 0;
        addLog('Управление СВП с пульта отключено (TDS DISABLE). Тормоза зажаты (выбег охлаждения T0 = 2 с).', 'warn');
    } else {
        state.blowerStartTimer = 0.01;
        state.blowerLeftOn = false;
        state.blowerRightOn = false;
        addLog('СВП активирована (TDS ENABLE • FC54/FC55): маслонасос запущен; старт обдува по таймерам ПЛК — Левый (+2 с), Правый (+4 с).', 'ok');
    }
});

// 4. TORQUE SET: DRILL / MAKEUP (Просмотр уставок момента на моментомере, Стр. 4-6, 4-14)
