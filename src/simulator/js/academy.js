// =========================================================================
// academy.js — реконструирован из index.html (строки 5975–6652)
// Академия: каталог курсов, уроки (теория/стенд/тест), интерактивные стенды механика и электрика ЧРП, рендер и проверка квизов.
// =========================================================================
function renderCoursesCatalog() {
    const grid = document.getElementById('coursesCatalogGrid');
    if (!grid) return;
    grid.innerHTML = '';

    const filtered = academyModules.filter(m => siteState.trackFilter === 'all' || m.track === siteState.trackFilter);

    filtered.forEach(item => {
        const locked = item.access === 'PRO' && !siteState.isPro;
        const done = siteState.completedCourses.includes(item.id);
        const trackColors = {
            driller: 'border-amber-500/40 text-amber-300 bg-amber-500/10',
            mechanic: 'border-emerald-500/40 text-emerald-300 bg-emerald-500/10',
            electrician: 'border-cyan-500/40 text-cyan-300 bg-cyan-500/10'
        };
        const card = document.createElement('div');
        card.className = `premium-card bg-slate-900 rounded-2xl p-5 border flex flex-col justify-between transition shadow-lg ${done ? 'border-emerald-500/70' : (locked ? 'border-slate-700/80' : 'border-slate-700 hover:border-amber-400/70')}`;
        // TASK-38: атрибут data-role для фильтрации карточек модулей по профессии
        const roleAttr = (item.track === 'driller' || item.track === 'mechanic' || item.track === 'electrician') ? item.track : 'driller';
        card.setAttribute('data-role', roleAttr);
        card.setAttribute('data-mod-role', item.track);
        card.innerHTML = `
            <div class="space-y-2.5">
                <div class="flex items-center justify-between gap-2">
                    <span class="text-[11px] font-extrabold px-2.5 py-0.5 rounded-full border ${trackColors[item.track]}">
                        ${item.roleLabel}
                    </span>
                    <span class="text-[11px] mono font-bold ${done ? 'text-emerald-400' : 'text-slate-400'}">
                        ${done ? '✅ АТТЕСТОВАН' : (locked ? '🔒 PRO' : 'ОТКРЫТ')}
                    </span>
                </div>
                <h3 class="text-base font-bold text-white leading-snug">${item.title}</h3>
                <button type="button" class="text-xs text-amber-400 hover:text-amber-300 mt-2 font-bold" onclick="this.nextElementSibling.classList.toggle('hidden')">Подробнее ▼</button>
                <div class="course-desc hidden mt-2"><p class="text-xs text-slate-400 leading-relaxed">${item.desc}</p></div>
                <div class="flex flex-wrap gap-1.5 pt-1 text-[10px] font-semibold text-slate-300">
                    <span class="px-2 py-0.5 rounded bg-slate-800 border border-slate-700">📖 Теория (${item.pages})</span>
                    <span class="px-2 py-0.5 rounded bg-slate-800 border border-slate-700">${item.track === 'driller' ? '🎛 Практика на пульте' : '🛠 Стенд наладки узла'}</span>
                    <span class="px-2 py-0.5 rounded bg-slate-800 border border-slate-700">📝 Вопросы (${item.quiz.length})</span>
                </div>
                <div class="mt-4"><div class="course-progress-track"><div class="course-progress-fill" style="width: 0%;"></div></div></div>
            </div>
            <button data-open-lesson="${item.id}" class="mt-4 w-full py-2.5 px-3 rounded-xl font-extrabold text-xs transition ${locked ? 'bg-amber-500/20 hover:bg-amber-500 text-amber-300 hover:text-slate-950 border border-amber-500/50' : 'bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white shadow'}">
                ${locked ? '🔒 Разблокировать спецкурс в PRO / B2B' : '📖 Открыть урок: Теория + Стенд + Тест →'}
            </button>
        `;
        grid.appendChild(card);
    });

    grid.querySelectorAll('[data-open-lesson]').forEach(btn => {
        btn.addEventListener('click', () => {
            const modId = btn.dataset.openLesson;
            const mod = academyModules.find(m => m.id === modId);
            if (!mod) return;
            if (mod.access === 'PRO' && !siteState.isPro) {
                openProModal('pro');
                return;
            }
            openAcademyLesson(modId);
        });
    });
}

function setLessonStep(stepName) {
    document.querySelectorAll('.lesson-step-pane').forEach(p => p.classList.add('hidden'));
    const pane = document.getElementById(`lessonStep-${stepName}`);
    if (pane) pane.classList.remove('hidden');

    document.querySelectorAll('.lesson-step-btn').forEach(b => {
        if (b.dataset.lessonStep === stepName) {
            b.className = 'lesson-step-btn py-2.5 px-3 rounded-xl bg-amber-500 text-slate-950 transition';
        } else {
            b.className = 'lesson-step-btn py-2.5 px-3 rounded-xl text-slate-300 hover:text-white transition';
        }
    });
}

function openAcademyLesson(modId) {
    const mod = academyModules.find(m => m.id === modId);
    if (!mod) return;
    if (mod.access === 'PRO+' && !siteState.isProPlus) {
        if (typeof openProPlusModal === 'function') openProPlusModal();
        return;
    }
    siteState.activeLessonId = modId;
    currentQuizAnswers = {};

    document.getElementById('academyCatalogView').classList.add('hidden');
    document.getElementById('academyLessonView').classList.remove('hidden');

    document.getElementById('lessonHeaderBadge').textContent = `${mod.roleLabel} • ${mod.pages}`;
    document.getElementById('lessonHeaderTitle').textContent = mod.title;

    const isDone = siteState.completedCourses.includes(modId);
    const badge = document.getElementById('lessonCompletionBadge');
    badge.textContent = isDone ? '✅ Модуль успешно сдан' : '⏳ Изучите теорию и сдайте тест';
    badge.className = isDone
        ? 'text-xs font-extrabold px-3 py-1.5 rounded-xl bg-emerald-500/20 text-emerald-300 border border-emerald-500/50'
        : 'text-xs font-extrabold px-3 py-1.5 rounded-xl bg-slate-800 text-slate-300 border border-slate-700';

    document.getElementById('lessonTheoryBody').innerHTML = mod.theoryHtml;
    renderLessonBench(mod);
    renderLessonQuiz(mod);
    setLessonStep('theory');
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function renderLessonBench(mod) {
    const box = document.getElementById('lessonBenchContainer');
    if (!box) return;

    // 1. Для Бурильщика — запуск тренажера пульта СВП по сценарию урока
    if (mod.track === 'driller') {
        box.innerHTML = `
            <div class="bg-slate-950 border border-amber-500/40 rounded-2xl p-6 text-center space-y-4">
                <div class="text-3xl">🎛</div>
                <h3 class="text-lg font-black text-white">Практическая отработка на пульте бурильщика NOV TDS-11SA</h3>
                <p class="text-xs sm:text-sm text-slate-300 max-w-2xl mx-auto">
                    Вы изучили теорию и аппаратные блокировки узла. Запустите интерактивный пульт бурильщика, чтобы выполнить технологическую операцию вахты в реальном времени, либо сразу переходите к контрольным вопросам теста.
                </p>
                <button id="btnLaunchSimFromLesson" class="bg-emerald-600 hover:bg-emerald-500 text-white font-black px-6 py-3 rounded-xl text-xs sm:text-sm shadow-lg transition">
                    ▶ Открыть пульт СВП и отработать сценарий «${mod.title}»
                </button>
            </div>
        `;
        document.getElementById('btnLaunchSimFromLesson').addEventListener('click', () => {
            document.getElementById('courseSelect').value = mod.simCourseId;
            switchSiteTab('sim');
            startCourse(mod.simCourseId);
        });
        return;
    }

    // 2. Для Механика СВП — Интерактивный стенд гидравлического манифольда с манометрами и регулировочными винтами!
    if (mod.track === 'mechanic') {
        box.innerHTML = `
            <div class="space-y-4">
                <div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
                    <div>
                        <div class="text-xs font-extrabold text-emerald-400 uppercase">Интерактивный гидравлический стенд механика СВП (Схема 11415740-SCH)</div>
                        <h3 class="text-base font-black text-white">Наладка клапанов главного манифольда и замер давлений в контрольных портах</h3>
                    </div>
                    <span id="mechBenchTaskBadge" class="text-xs font-extrabold px-3 py-1 rounded-lg bg-amber-500/20 text-amber-300 border border-amber-500/40">
                        Задание: Выставьте заводские уставки клапанов!
                    </span>
                </div>

                <div class="grid grid-cols-1 lg:grid-cols-12 gap-4">
                    <!-- Цифровой переносной манометр механика + выбор порта манифольда -->
                    <div class="lg:col-span-5 bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-3">
                        <div class="flex items-center justify-between">
                            <span class="text-xs font-bold text-slate-400">Манометр подключен к порту:</span>
                            <select id="benchPortSelect" class="bg-slate-900 border border-emerald-500/60 text-emerald-300 text-xs font-extrabold rounded-lg px-2.5 py-1 mono">
                                <option value="SA">Порт SA (Система / Аккумулятор UV1)</option>
                                <option value="PF">Порт PF (Маслонасос редуктора RV2)</option>
                                <option value="CB" selected>Порт CB (Цилиндры противовеса PCC)</option>
                                <option value="B9">Порт B9 (Пилот Stand Jump SJR / SV9)</option>
                                <option value="B1">Порт B1 (Дисковые тормоза PC1 / SV1)</option>
                                <option value="C5">Порт C5 (Линия зажима AR5)</option>
                                <option value="B5">Порт B5 (Стопорный штифт Shotpin / SV5)</option>
                                <option value="CP_CR">Порты CP / CR (Цилиндр зажима TW Clamp / SV4)</option>
                                <option value="C4">Порт C4 (Привод верхнего КШЦ / SV3)</option>
                                <option value="AB_RLA">Порты A4 / B4 (Вращение PH-75 RLA / SV2)</option>
                                <option value="C1_C2">Порты C1 / C2 (Наклон штропов Link Tilt / SV6, SV8)</option>
                            </select>
                        </div>
                        <div class="bg-slate-900 border-2 border-slate-700 rounded-2xl p-4 text-center space-y-1">
                            <div class="text-[11px] text-slate-400 uppercase font-bold" id="lblBenchGaugePort">КОНТРОЛЬНОЕ ОТВЕРСТИЕ CB</div>
                            <div id="lblBenchGaugeValue" class="text-3xl font-black mono text-emerald-400">1350 PSI</div>
                            <div id="lblBenchGaugeBar" class="text-xs mono text-slate-400">93.1 бар</div>
                            <div id="lblBenchPhysicalEffect" class="text-xs text-amber-300 font-semibold pt-1">Штроп вертлюга давит всем весом на крюк (недокачан PCC)</div>
                        </div>

                        <div class="space-y-2 pt-1">
                            <div class="text-[11px] font-bold text-slate-400 uppercase">Кран режимов противовеса MV и соленоиды:</div>
                            <div class="grid grid-cols-3 gap-1.5 text-xs font-bold">
                                <button data-mv="RIG-UP" class="bench-mv-btn py-1.5 rounded-lg bg-slate-800 text-slate-300 border border-slate-700">RIG-UP</button>
                                <button data-mv="RUN" class="bench-mv-btn py-1.5 rounded-lg bg-emerald-600 text-white border border-emerald-400">RUN (Работа)</button>
                                <button data-mv="SHUTDOWN" class="bench-mv-btn py-1.5 rounded-lg bg-slate-800 text-slate-300 border border-slate-700">SHUTDOWN</button>
                            </div>
                            <div class="text-[10px] font-extrabold text-cyan-300 uppercase pt-2">⚡ Все электромагнитные клапаны манифольда (ATOS 24В • ПЛК WAGO DP1 #10):</div>
                            <div id="benchAllSolenoidsGrid" class="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-1 text-[11px] font-bold">
                                <button type="button" id="btnBenchToggleSv1" class="py-1.5 px-2 rounded-lg bg-amber-600 text-slate-950 font-extrabold text-left">SOV-01 (SV1 • 10DQ16.0) Тормоз: ВКЛ</button>
                                <button type="button" id="btnBenchToggleSv2Ccw" class="py-1.5 px-2 rounded-lg bg-slate-800 border border-slate-700 text-slate-200 text-left">SOV-02 (SV2A • 10DQ16.2) PH Влево: ВЫКЛ</button>
                                <button type="button" id="btnBenchToggleSv2Cw" class="py-1.5 px-2 rounded-lg bg-slate-800 border border-slate-700 text-slate-200 text-left">SOV-03 (SV2B • 10DQ16.3) PH Вправо: ВЫКЛ</button>
                                <button type="button" id="btnBenchToggleSv3Close" class="py-1.5 px-2 rounded-lg bg-slate-800 border border-slate-700 text-slate-200 text-left">SOV-04 (SV3A • 10DQ16.4) КШЦ Закр: ВЫКЛ</button>
                                <button type="button" id="btnBenchToggleSv3Open" class="py-1.5 px-2 rounded-lg bg-emerald-600 text-white font-extrabold text-left">SOV-05 (SV3B • 10DQ16.5) КШЦ Откр: ВКЛ</button>
                                <button type="button" id="btnBenchToggleSv5" class="py-1.5 px-2 rounded-lg bg-slate-800 border border-slate-700 text-slate-200 text-left">SOV-06 (SV4/5 • 10DQ16.6) Зажим/Штифт: ВЫКЛ</button>
                                <button type="button" id="btnBenchToggleSv6Tilt" class="py-1.5 px-2 rounded-lg bg-slate-800 border border-slate-700 text-slate-200 text-left">SOV-07 (SV6A • 10DQ16.7) Штропы TILT: ВЫКЛ</button>
                                <button type="button" id="btnBenchToggleSv6Drill" class="py-1.5 px-2 rounded-lg bg-slate-800 border border-slate-700 text-slate-200 text-left">SOV-08 (SV6B • 10DQ17.0) Штропы Назад: ВЫКЛ</button>
                                <button type="button" id="btnBenchToggleSv8Float" class="py-1.5 px-2 rounded-lg bg-emerald-600 text-white font-extrabold text-left">SOV-09 (SV8 • 10DQ17.1) Штропы FLOAT: ВКЛ</button>
                                <button type="button" id="btnBenchToggleSv9" class="py-1.5 px-2 rounded-lg bg-slate-800 border border-slate-700 text-slate-200 text-left">SOV-10 (SV9 • 10DQ17.2) Stand Jump: ВЫКЛ</button>
                            </div>
                        </div>
                    </div>

                    <!-- Панель регулировочных винтов клапанов (шестигранник 5/32" и ключ 9/16") -->
                    <div class="lg:col-span-7 bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-3">
                        <div class="text-xs font-bold text-slate-300">🔧 Регулировочные винты клапанов манифольда (выставьте по паспорту SM00856):</div>
                        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                            <div class="bg-slate-900 p-3 rounded-xl border border-slate-800">
                                <div class="flex justify-between font-bold"><span>Клапан UV1 (Разгрузка SA)</span><span id="valUv1" class="mono text-cyan-300">${benchState.uv1SetPsi} PSI</span></div>
                                <div class="text-[10px] text-slate-400 mb-1">Норма по мануалу: <b>2000 PSI (138 бар)</b></div>
                                <input id="rngUv1" type="range" min="1200" max="2200" step="25" value="${benchState.uv1SetPsi}" class="w-full accent-emerald-500">
                            </div>
                            <div class="bg-slate-900 p-3 rounded-xl border border-slate-800">
                                <div class="flex justify-between font-bold"><span>Клапан RV2 (Насос смазки PF)</span><span id="valRv2" class="mono text-cyan-300">${benchState.rv2SetPsi} PSI</span></div>
                                <div class="text-[10px] text-slate-400 mb-1">Норма по мануалу: <b>400 PSI (27,6 бар)</b></div>
                                <input id="rngRv2" type="range" min="150" max="600" step="10" value="${benchState.rv2SetPsi}" class="w-full accent-emerald-500">
                            </div>
                            <div class="bg-slate-900 p-3 rounded-xl border border-slate-800">
                                <div class="flex justify-between font-bold"><span>Клапан PCC (Противовес CB)</span><span id="valPcc" class="mono text-amber-300">${benchState.pccSetPsi} PSI</span></div>
                                <div class="text-[10px] text-slate-400 mb-1">Норма удержания СВП: <b>1600 PSI (110 бар)</b></div>
                                <input id="rngPcc" type="range" min="900" max="1900" step="25" value="${benchState.pccSetPsi}" class="w-full accent-amber-500">
                            </div>
                            <div class="bg-slate-900 p-3 rounded-xl border border-slate-800">
                                <div class="flex justify-between font-bold"><span>Клапан SJR (Stand Jump B9)</span><span id="valSjr" class="mono text-amber-300">${benchState.sjrSetPsi} PSI</span></div>
                                <div class="text-[10px] text-slate-400 mb-1">Норма на порту B9: <b>190–200 PSI (13,1–13,8 бар)</b></div>
                                <input id="rngSjr" type="range" min="0" max="350" step="5" value="${benchState.sjrSetPsi}" class="w-full accent-amber-500">
                            </div>
                            <div class="bg-slate-900 p-3 rounded-xl border border-slate-800">
                                <div class="flex justify-between font-bold"><span>Клапан PC1 (Тормоза B1)</span><span id="valPc1" class="mono text-cyan-300">${benchState.pc1SetPsi} PSI</span></div>
                                <div class="text-[10px] text-slate-400 mb-1">Норма зажатия суппортов: <b>1500 PSI (103 бар)</b></div>
                                <input id="rngPc1" type="range" min="800" max="1900" step="25" value="${benchState.pc1SetPsi}" class="w-full accent-emerald-500">
                            </div>
                            <div class="bg-slate-900 p-3 rounded-xl border border-slate-800">
                                <div class="flex justify-between font-bold"><span>Клапан AR5 (Стопор/Зажим C5)</span><span id="valAr5" class="mono text-cyan-300">${benchState.ar5SetPsi} PSI</span></div>
                                <div class="text-[10px] text-slate-400 mb-1">Норма редуктора C5: <b>1000 PSI (69 бар)</b></div>
                                <input id="rngAr5" type="range" min="500" max="1500" step="25" value="${benchState.ar5SetPsi}" class="w-full accent-emerald-500">
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;

        const refreshMechanicBench = () => {
            let psi = 0;
            let note = '';
            const isShutdown = benchState.mvPos === 'SHUTDOWN';

            if (benchState.activeGaugePort === 'SA') {
                psi = isShutdown ? 0 : benchState.uv1SetPsi;
                note = isShutdown ? 'Кран в SHUTDOWN — гидроаккумулятор SA разряжен в бак (0 PSI).' : (Math.abs(psi - 2000) <= 50 ? '✅ Норма! Клапан UV1 держит 2000 PSI и разгружает порт PV.' : 'Отрегулируйте винт UV1 на 2000 PSI (138 бар).');
            } else if (benchState.activeGaugePort === 'PF') {
                psi = benchState.rv2SetPsi;
                note = Math.abs(psi - 400) <= 20 ? '✅ Норма! Предохранительный клапан RV2 настроен на 400 PSI (27,6 бар).' : 'Выставьте винт RV2 на 400 PSI.';
            } else if (benchState.activeGaugePort === 'CB') {
                if (isShutdown) {
                    psi = 0;
                    note = 'Давление в цилиндрах противовеса полностью стравлено (безопасно для ремонта).';
                } else if (benchState.mvPos === 'RIG-UP') {
                    psi = 350;
                    note = 'Режим RIG-UP: штоки медленно выдвигаются для зацепления скоб на рога крюка.';
                } else {
                    psi = benchState.pccSetPsi + (benchState.sv9On ? benchState.sjrSetPsi + 60 : 0);
                    note = benchState.sv9On
                        ? `Режим STAND JUMP активен (SV9 ВКЛ): давление в CB поднялось до ${psi} PSI — свеча разгружена!`
                        : (Math.abs(benchState.pccSetPsi - 1600) <= 50 ? '✅ Штатный баланс DRILL (~1600 PSI): вес СВП уравновешен, штроп мягко лежит на крюке.' : 'Отрегулируйте клапан PCC на 1600 PSI.');
                }
            } else if (benchState.activeGaugePort === 'B9') {
                psi = (!isShutdown && benchState.sv9On) ? benchState.sjrSetPsi : 0;
                note = !benchState.sv9On
                    ? 'SV9 обесточен (Stand Jump ВЫКЛ) — в порту B9 строго 0 PSI (норма по стр. 6-8).'
                    : (psi >= 185 && psi <= 205 ? '✅ Норма! Клапан SJR выдает эталонный подпор ~195 PSI (13,4 бар) в линию PCC.' : 'Отрегулируйте клапан SJR до 190–200 PSI при включенном SV9.');
            } else if (benchState.activeGaugePort === 'B1') {
                psi = benchState.sv1On ? benchState.pc1SetPsi : 0;
                note = !benchState.sv1On ? 'Катушка SV1 отключена — давление 0 PSI, тормоза отпущены пружинами.' : (Math.abs(psi - 1500) <= 50 ? '✅ Норма! Суппорты надежно зажаты давлением 1500 PSI (103 бар).' : 'Отрегулируйте редукционный клапан PC1 на 1500 PSI.');
            } else if (benchState.activeGaugePort === 'C5') {
                psi = isShutdown ? 0 : benchState.ar5SetPsi;
                note = Math.abs(psi - 1000) <= 50 ? '✅ Норма! Клапан AR5 настроен на 1000 PSI (69 бар).' : 'Выставьте редукционный клапан AR5 на 1000 PSI.';
            } else if (benchState.activeGaugePort === 'B5') {
                psi = (!isShutdown && benchState.sv5On) ? 400 : 0;
                note = benchState.sv5On ? '✅ SOV-06 (SV5) ВКЛ: в порту B5 стопорного штифта 400 PSI (27,6 бар — защита зубьев RLA).' : 'SOV-06 обесточен — стопорный штифт втянут пружиной (0 PSI).';
            } else if (benchState.activeGaugePort === 'CP_CR') {
                psi = (!isShutdown && benchState.sv5On) ? benchState.uv1SetPsi : 0;
                note = benchState.sv5On ? `✅ SOV-06 (SV4) ВКЛ: зажим ключа PH-75 под давлением ${psi} PSI (в полости CR < 100 PSI после обхвата трубы).` : 'SOV-06 ВЫКЛ — челюсти трубного ключа PH-75 разжаты (0 PSI).';
            } else if (benchState.activeGaugePort === 'C4') {
                psi = isShutdown ? 800 : ((benchState.sv3CloseOn || benchState.sv3OpenOn) ? 1500 : 800);
                note = benchState.sv3CloseOn ? '🔒 SOV-04 (SV3A) ВКЛ: верхний КШЦ ЗАКРЫТ (1500 PSI, реле PS-03 замкнуто).' : (benchState.sv3OpenOn ? '🟢 SOV-05 (SV3B) ВКЛ: верхний КШЦ ОТКРЫТ (аккумулятор C4 заряжен).' : 'Обе катушки SV3 обесточены (предзаряд азота C4 = 800 PSI).');
            } else if (benchState.activeGaugePort === 'AB_RLA') {
                psi = (!isShutdown && (benchState.sv2CcwOn || benchState.sv2CwOn)) ? 1700 : 0;
                note = benchState.sv2CcwOn ? '↺ SOV-02 (SV2A) ВКЛ: поворот вертлюжной головки PH-75 ВЛЕВО (клапан RLA = 1700 PSI).' : (benchState.sv2CwOn ? '↻ SOV-03 (SV2B) ВКЛ: поворот головки PH-75 ВПРАВО (клапан RLA = 1700 PSI).' : 'Катушки SOV-02/03 ВЫКЛ — гидромотор вертлюжной головки остановлен (0 PSI).');
            } else if (benchState.activeGaugePort === 'C1_C2') {
                psi = (!isShutdown && (benchState.sv6TiltOn || benchState.sv6DrillOn)) ? 1500 : 0;
                note = benchState.sv8FloatOn ? '🟢 SOV-09 (SV8 FLOAT) ВКЛ: полости штропов разгружены, штропы строго по центру скважины (0 PSI).' : (benchState.sv6TiltOn ? '↗ SOV-07 (SV6A) ВКЛ: штропы наклонены к верховому/шурфу (удержание 1500 PSI).' : (benchState.sv6DrillOn ? '↙ SOV-08 (SV6B) ВКЛ: отвод штропов назад (1500 PSI).' : 'Штропы заперты тормозными клапанами C1/C2.'));
            }

            document.getElementById('lblBenchGaugePort').textContent = `КОНТРОЛЬНОЕ ОТВЕРСТИЕ ${benchState.activeGaugePort}`;
            document.getElementById('lblBenchGaugeValue').textContent = `${psi} PSI`;
            document.getElementById('lblBenchGaugeBar').textContent = `${(psi / 14.5038).toFixed(1)} бар`;
            document.getElementById('lblBenchPhysicalEffect').textContent = note;

            const allCalibrated = Math.abs(benchState.uv1SetPsi - 2000) <= 50 &&
                Math.abs(benchState.rv2SetPsi - 400) <= 20 &&
                Math.abs(benchState.pccSetPsi - 1600) <= 50 &&
                benchState.sjrSetPsi >= 185 && benchState.sjrSetPsi <= 205 &&
                Math.abs(benchState.pc1SetPsi - 1500) <= 50 &&
                Math.abs(benchState.ar5SetPsi - 1000) <= 50;

            const badge = document.getElementById('mechBenchTaskBadge');
            if (allCalibrated) {
                badge.textContent = '✅ Все 6 клапанов манифольда идеально настроены по SM00856!';
                badge.className = 'text-xs font-extrabold px-3 py-1 rounded-lg bg-emerald-500/20 text-emerald-300 border border-emerald-500/50';
            }
        };

        document.getElementById('benchPortSelect').addEventListener('change', (e) => {
            benchState.activeGaugePort = e.target.value;
            refreshMechanicBench();
        });

        box.querySelectorAll('.bench-mv-btn').forEach(b => {
            b.addEventListener('click', () => {
                benchState.mvPos = b.dataset.mv;
                box.querySelectorAll('.bench-mv-btn').forEach(x => {
                    x.className = x.dataset.mv === benchState.mvPos
                        ? 'bench-mv-btn py-1.5 rounded-lg bg-emerald-600 text-white border border-emerald-400'
                        : 'bench-mv-btn py-1.5 rounded-lg bg-slate-800 text-slate-300 border border-slate-700';
                });
                audio.playHydraulicClunk();
                refreshMechanicBench();
            });
        });

        const bindSolenoidBtn = (btnId, stateKey, labelPrefix, activeColor, autoPort, mutexKey) => {
            const el = document.getElementById(btnId);
            if (!el) return;
            const renderBtn = () => {
                const on = Boolean(benchState[stateKey]);
                el.textContent = `${labelPrefix}: ${on ? 'ВКЛ (+24В)' : 'ВЫКЛ'}`;
                el.className = on
                    ? `py-1.5 px-2 rounded-lg ${activeColor} font-extrabold text-left`
                    : 'py-1.5 px-2 rounded-lg bg-slate-800 border border-slate-700 text-slate-200 text-left';
            };
            renderBtn();
            el.addEventListener('click', () => {
                benchState[stateKey] = !benchState[stateKey];
                if (benchState[stateKey] && mutexKey) {
                    benchState[mutexKey] = false;
                }
                if (benchState[stateKey] && (stateKey === 'sv6TiltOn' || stateKey === 'sv6DrillOn')) {
                    benchState.sv8FloatOn = false;
                }
                if (benchState[stateKey] && stateKey === 'sv8FloatOn') {
                    benchState.sv6TiltOn = false;
                    benchState.sv6DrillOn = false;
                }
                if (autoPort) {
                    benchState.activeGaugePort = autoPort;
                    const sel = document.getElementById('benchPortSelect');
                    if (sel) sel.value = autoPort;
                }
                allSolRenderers.forEach(fn => fn());
                audio.playHydraulicClunk();
                refreshMechanicBench();
            });
            return renderBtn;
        };
        const allSolRenderers = [];
        allSolRenderers.push(bindSolenoidBtn('btnBenchToggleSv1', 'sv1On', 'SOV-01 (SV1 • 10DQ16.0) Тормоз', 'bg-amber-500 text-slate-950', 'B1', null));
        allSolRenderers.push(bindSolenoidBtn('btnBenchToggleSv2Ccw', 'sv2CcwOn', 'SOV-02 (SV2A • 10DQ16.2) PH Влево', 'bg-cyan-500 text-slate-950', 'AB_RLA', 'sv2CwOn'));
        allSolRenderers.push(bindSolenoidBtn('btnBenchToggleSv2Cw', 'sv2CwOn', 'SOV-03 (SV2B • 10DQ16.3) PH Вправо', 'bg-cyan-500 text-slate-950', 'AB_RLA', 'sv2CcwOn'));
        allSolRenderers.push(bindSolenoidBtn('btnBenchToggleSv3Close', 'sv3CloseOn', 'SOV-04 (SV3A • 10DQ16.4) КШЦ Закр', 'bg-amber-500 text-slate-950', 'C4', 'sv3OpenOn'));
        allSolRenderers.push(bindSolenoidBtn('btnBenchToggleSv3Open', 'sv3OpenOn', 'SOV-05 (SV3B • 10DQ16.5) КШЦ Откр', 'bg-emerald-600 text-white', 'C4', 'sv3CloseOn'));
        allSolRenderers.push(bindSolenoidBtn('btnBenchToggleSv5', 'sv5On', 'SOV-06 (SV4/5 • 10DQ16.6) Зажим/Штифт', 'bg-amber-500 text-slate-950', 'B5', null));
        allSolRenderers.push(bindSolenoidBtn('btnBenchToggleSv6Tilt', 'sv6TiltOn', 'SOV-07 (SV6A • 10DQ16.7) Штропы TILT', 'bg-cyan-500 text-slate-950', 'C1_C2', 'sv6DrillOn'));
        allSolRenderers.push(bindSolenoidBtn('btnBenchToggleSv6Drill', 'sv6DrillOn', 'SOV-08 (SV6B • 10DQ17.0) Штропы Назад', 'bg-cyan-500 text-slate-950', 'C1_C2', 'sv6TiltOn'));
        allSolRenderers.push(bindSolenoidBtn('btnBenchToggleSv8Float', 'sv8FloatOn', 'SOV-09 (SV8 • 10DQ17.1) Штропы FLOAT', 'bg-emerald-600 text-white', 'C1_C2', null));
        allSolRenderers.push(bindSolenoidBtn('btnBenchToggleSv9', 'sv9On', 'SOV-10 (SV9 • 10DQ17.2) Stand Jump', 'bg-emerald-600 text-white', 'B9', null));

        const bindSlider = (id, key, lblId) => {
            document.getElementById(id).addEventListener('input', (e) => {
                benchState[key] = parseInt(e.target.value, 10);
                document.getElementById(lblId).textContent = `${benchState[key]} PSI`;
                refreshMechanicBench();
            });
        };
        bindSlider('rngUv1', 'uv1SetPsi', 'valUv1');
        bindSlider('rngRv2', 'rv2SetPsi', 'valRv2');
        bindSlider('rngPcc', 'pccSetPsi', 'valPcc');
        bindSlider('rngSjr', 'sjrSetPsi', 'valSjr');
        bindSlider('rngPc1', 'pc1SetPsi', 'valPc1');
        bindSlider('rngAr5', 'ar5SetPsi', 'valAr5');

        refreshMechanicBench();
        return;
    }

    // 3. Для Электрика ЧРП и КИПиА — Стенд шкафа инвертора ABB ACS880 (Предзаряд PC01 + DSW01 + ПЛК WAGO)
    box.innerHTML = `
        <div class="space-y-4">
            <div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
                <div>
                    <div class="text-xs font-extrabold text-cyan-400 uppercase">Интерактивный стенд шкафа ЧРП ABB ACS880 (2×R8i) и узла WAGO DP1 #10</div>
                    <h3 class="text-base font-black text-white">Зарядка звена постоянного тока (PC01 → 700 В → DSW01), сброс INV DISABLE и проверка цепей 24 В</h3>
                </div>
                <span id="elecBenchBadge" class="text-xs font-extrabold px-3 py-1 rounded-lg bg-amber-500/20 text-amber-300 border border-amber-500/40">
                    Задание: Зарядите шину DC, уберите INV DISABLE и обрыв PS-04!
                </span>
            </div>

            <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <!-- Левая половина: Дверца шкафа ABB ACS880 и плата PC01 -->
                <div class="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-3">
                    <div class="flex items-center justify-between">
                        <span class="text-xs font-extrabold text-white">⚡ Шкаф S2: ABB ACS880-104 (1170A-7)</span>
                        <div class="flex items-center gap-2 text-[11px] font-bold">
                            <span id="lampPl01" class="px-2 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700">PL01: ШИНА РАЗРЯЖЕНА</span>
                            <span id="lampPl02" class="px-2 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700">PL02: НОРМА</span>
                        </div>
                    </div>

                    <!-- Панель оператора ЧРП (ЖК-экран BCU) -->
                    <div class="bg-slate-900 border-2 border-cyan-800/60 rounded-xl p-3 mono text-xs space-y-1">
                        <div class="flex justify-between text-cyan-300 font-bold">
                            <span>ABB BCU [AINF2 • ID 7302]</span>
                            <span id="vfdBusReadout">1.11 DC Voltage: ${benchState.dcBusVolts} V</span>
                        </div>
                        <div id="vfdStatusLine" class="text-amber-300 font-bold">Статус: Отказ INV DISABLE (Параметр 95.09 = ON!)</div>
                        <div id="vfdRelayChain" class="text-[11px] text-slate-400">Цепь: RL04(OK) → RL03(РАЗОМКН) → DSW01(РАЗОМКНУТ)</div>
                    </div>

                    <div class="grid grid-cols-2 gap-2 text-xs font-bold">
                        <button id="btnVfdPushCharge" class="bg-emerald-600 hover:bg-emerald-500 text-white py-2.5 px-3 rounded-xl shadow transition">
                            ⚡ PB02: Нажать для зарядки (PC01)
                        </button>
                        <button id="btnVfdDischarge" class="bg-rose-900/70 hover:bg-rose-800 text-rose-200 border border-rose-700/60 py-2.5 px-3 rounded-xl transition">
                            ⏹ PB01: Разрядить (&lt;350 В → откл. DSW01)
                        </button>
                        <button id="btnTogglePar9509" class="col-span-2 bg-slate-800 hover:bg-slate-700 border border-cyan-600/50 text-cyan-200 py-2 px-3 rounded-xl transition">
                            ⚙ Параметр 95.09 (Fuse Switch Ctrl): СЕЙЧАС ON → Переключить в OFF
                        </button>
                    </div>
                </div>

                <!-- Правая половина: Диагностика модуля WAGO 750 (Узел DP1 #10) -->
                <div class="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-3">
                    <div class="text-xs font-extrabold text-purple-300">🔌 Клеммник WAGO 750 (Узел Profibus DP1 #10) — Диагностика входов 24 В</div>
                    <div class="space-y-1.5 text-xs mono">
                        <div class="flex justify-between items-center bg-slate-900 p-2 rounded-lg border border-slate-800">
                            <span>10DI12.0 / 12.1 (Термореле двиг. 1/2)</span>
                            <span class="text-emerald-400 font-bold">1 (+24В НОРМА)</span>
                        </div>
                        <div class="flex justify-between items-center bg-slate-900 p-2 rounded-lg border border-slate-800">
                            <span>10DI12.2 / 12.3 (Воздух PS-01 / PS-02)</span>
                            <span class="text-emerald-400 font-bold">1 (+24В НОРМА)</span>
                        </div>
                        <div class="flex justify-between items-center bg-slate-900 p-2 rounded-lg border border-slate-800">
                            <span>10DI12.5 (Реле масла PS-04, TD-N06)</span>
                            <span id="wagoPs04State" class="text-red-400 font-bold animate-pulse">0 (0В — ОБРЫВ / ALARM!)</span>
                        </div>
                        <div class="flex justify-between items-center bg-slate-900 p-2 rounded-lg border border-slate-800">
                            <span>10DI14.7 (Цепь E-Stop Категории 0)</span>
                            <span class="text-emerald-400 font-bold">1 (+24В ШТАТНО)</span>
                        </div>
                    </div>
                    <button id="btnFixWagoWire" class="w-full bg-purple-700 hover:bg-purple-600 text-white font-extrabold py-2.5 px-3 rounded-xl text-xs transition">
                        🔧 Восстановить контакт кабеля TD-N06 на реле PS-04 (коробка TDS-NJB01)
                    </button>
                </div>
            </div>
        </div>
    `;

    const updateElecBenchUI = () => {
        document.getElementById('vfdBusReadout').textContent = `1.11 DC Voltage: ${benchState.dcBusVolts} V`;
        const pl01 = document.getElementById('lampPl01');
        pl01.textContent = benchState.rl03Charged ? '🟢 PL01: ШИНА ЗАРЯЖЕНА' : 'PL01: ШИНА РАЗРЯЖЕНА';
        pl01.className = benchState.rl03Charged
            ? 'px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/50'
            : 'px-2 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700';

        document.getElementById('vfdRelayChain').textContent =
            `Цепь: RL04(OK) → RL03(${benchState.rl03Charged ? 'ЗАМКНУТО >700В' : 'РАЗОМКН'}) → DSW01(${benchState.dsw01Closed ? 'ЗАМКНУТ НА ШИНУ' : 'РАЗОМКНУТ'})`;

        const st = document.getElementById('vfdStatusLine');
        if (!benchState.par9509Off) {
            st.textContent = '⚠ Отказ BCU: INV DISABLE (Переведите параметр 95.09 в OFF!)';
            st.className = 'text-amber-400 font-bold';
        } else if (!benchState.dsw01Closed) {
            st.textContent = 'Ожидание предварительной зарядки шины DC (нажмите PB02)...';
            st.className = 'text-slate-300';
        } else {
            st.textContent = '✅ ПРИВОД ГОТОВ (READY RUN • Profibus Node 5 Online)';
            st.className = 'text-emerald-400 font-bold';
        }

        const pBtn = document.getElementById('btnTogglePar9509');
        pBtn.textContent = `⚙ Параметр 95.09 (Fuse Switch Ctrl): ${benchState.par9509Off ? 'OFF (Норма по стр. 40)' : 'СЕЙЧАС ON → Переключить в OFF'}`;

        const wagoSt = document.getElementById('wagoPs04State');
        if (benchState.wagoFaultWire === 'OK') {
            wagoSt.textContent = '1 (+24В НОРМА >10 PSI)';
            wagoSt.className = 'text-emerald-400 font-bold';
        } else {
            wagoSt.textContent = '0 (0В — ОБРЫВ / ALARM!)';
            wagoSt.className = 'text-red-400 font-bold animate-pulse';
        }

        if (benchState.dsw01Closed && benchState.par9509Off && benchState.wagoFaultWire === 'OK') {
            const b = document.getElementById('elecBenchBadge');
            b.textContent = '✅ Отлично! ЧРП ABB ACS880 заряжен и контур WAGO исправен!';
            b.className = 'text-xs font-extrabold px-3 py-1 rounded-lg bg-emerald-500/20 text-emerald-300 border border-emerald-500/50';
        }
    };

    document.getElementById('btnVfdPushCharge').addEventListener('click', () => {
        if (benchState.dsw01Closed) return;
        audio.playClick(660, 0.08);
        benchState.dcBusVolts = 380;
        updateElecBenchUI();
        setTimeout(() => {
            benchState.dcBusVolts = 725;
            benchState.rl03Charged = true;
            audio.playClick(780, 0.08);
            updateElecBenchUI();
        }, 650);
        setTimeout(() => {
            benchState.dcBusVolts = 845;
            benchState.dsw01Closed = true;
            audio.playHydraulicClunk();
            updateElecBenchUI();
        }, 1450);
    });

    document.getElementById('btnVfdDischarge').addEventListener('click', () => {
        benchState.dcBusVolts = 210;
        benchState.rl03Charged = false;
        benchState.dsw01Closed = false;
        audio.playHydraulicClunk();
        setTimeout(() => {
            benchState.dcBusVolts = 0;
            updateElecBenchUI();
        }, 400);
        updateElecBenchUI();
    });

    document.getElementById('btnTogglePar9509').addEventListener('click', () => {
        benchState.par9509Off = !benchState.par9509Off;
        audio.playClick(600, 0.05);
        updateElecBenchUI();
    });

    document.getElementById('btnFixWagoWire').addEventListener('click', () => {
        benchState.wagoFaultWire = 'OK';
        audio.playClick(820, 0.09);
        updateElecBenchUI();
    });

    updateElecBenchUI();
}

function renderLessonQuiz(mod) {
    const qBody = document.getElementById('lessonQuizBody');
    const banner = document.getElementById('quizResultBanner');
    banner.classList.add('hidden');
    qBody.innerHTML = '';

    const updateScore = () => {
        const total = mod.quiz.length;
        let correctCnt = 0;
        let answeredCnt = 0;
        mod.quiz.forEach((qItem, idx) => {
            if (currentQuizAnswers[idx] !== undefined) {
                answeredCnt++;
                if (currentQuizAnswers[idx] === qItem.correct) correctCnt++;
            }
        });
        document.getElementById('quizScoreBadge').textContent = `Верно: ${correctCnt} / ${total}`;

        if (answeredCnt === total) {
            const passed = (correctCnt / total) >= 0.80;
            let generatedToken = '';
            if (typeof recordInstructorExamAttempt === 'function') {
                recordInstructorExamAttempt(mod, correctCnt, total);
                try {
                    const latest = instructorAttempts[0];
                    const __tokJson = JSON.stringify(latest);
                    const __tokB64 = window.btoa(unescape(encodeURIComponent(__tokJson)));
                    const __tokSig = (typeof window.__drillSimSignToken === 'function') ? window.__drillSimSignToken(__tokJson) : '';
                    generatedToken = __tokSig ? `DS-RES2-${__tokB64}.${__tokSig}` : ('DS-RES-' + __tokB64);
                } catch (e) {}
            }
            banner.classList.remove('hidden');
            const pctVal = Math.round((correctCnt / Math.max(1, total)) * 100);
            if (passed) {
                banner.className = 'rounded-2xl p-4 border border-emerald-500 bg-emerald-950/60 text-emerald-200 text-xs sm:text-sm font-bold space-y-2';
                banner.innerHTML = `
                    <div>🎉 Аттестация успешно сдана: <b>${correctCnt} из ${total} (${pctVal}%)</b>! Протокол с вашими ответами автоматически передан в <b>«👨‍🏫 Кабинет инструктора»</b> компании <b>${escHtml(siteState.userInfo.company)}</b>.</div>
                    ${generatedToken ? `<div class="bg-slate-950/90 border border-emerald-500/50 rounded-xl p-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span class="text-slate-300">🔑 Шифр-код протокола для отправки инструктору: <code class="text-amber-300 font-mono">${generatedToken.slice(0, 28)}...</code></span>
                        <button type="button" class="btn-copy-exam-token-dyn bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold px-3 py-1 rounded-lg">📋 Скопировать код протокола</button>
                    </div>` : ''}
                `;
                if (!siteState.completedCourses.includes(mod.id)) {
                    siteState.completedCourses.push(mod.id);
                    safeStorageSet('drillsim_done_courses', JSON.stringify(siteState.completedCourses));
                    updateSiteAccessUI();
                    const badge = document.getElementById('lessonCompletionBadge');
                    badge.textContent = '✅ Модуль успешно сдан';
                    badge.className = 'text-xs font-extrabold px-3 py-1.5 rounded-xl bg-emerald-500/20 text-emerald-300 border border-emerald-500/50';
                }
            } else {
                banner.className = 'rounded-2xl p-4 border border-rose-500 bg-rose-950/60 text-rose-200 text-xs sm:text-sm font-bold space-y-2';
                banner.innerHTML = `
                    <div>⚠ Недостаточно баллов: <b>${correctCnt} из ${total} (${pctVal}%)</b> — проходной порог 80%. Протокол попытки сохранен для разбора в Кабинете инструктора. Изучите пояснения и нажмите «↻ Пройти тест заново».</div>
                    ${generatedToken ? `<div class="bg-slate-950/90 border border-rose-500/50 rounded-xl p-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span class="text-slate-300">🔑 Шифр-код протокола попытки: <code class="text-amber-300 font-mono">${generatedToken.slice(0, 28)}...</code></span>
                        <button type="button" class="btn-copy-exam-token-dyn bg-slate-800 hover:bg-slate-700 text-white font-extrabold px-3 py-1 rounded-lg">📋 Скопировать код протокола</button>
                    </div>` : ''}
                `;
            }
            const copyTokBtn = banner.querySelector('.btn-copy-exam-token-dyn');
            if (copyTokBtn && generatedToken) {
                copyTokBtn.addEventListener('click', () => {
                    const ta = document.createElement('textarea');
                    ta.value = generatedToken;
                    document.body.appendChild(ta);
                    ta.select();
                    document.execCommand('copy');
                    document.body.removeChild(ta);
                    copyTokBtn.textContent = '✅ Шифр-код скопирован!';
                    audio.playClick(820, 0.08);
                });
            }
        }
    };

    mod.quiz.forEach((qItem, qIdx) => {
        // Перемешивание вариантов ответа (Fisher-Yates), чтобы правильный ответ не угадывался по позиции
        const optionOrder = qItem.opts.map((_, i) => i);
        for (let k = optionOrder.length - 1; k > 0; k--) {
            const r = Math.floor(Math.random() * (k + 1));
            [optionOrder[k], optionOrder[r]] = [optionOrder[r], optionOrder[k]];
        }
        const block = document.createElement('div');
        block.className = 'bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-3';
        block.innerHTML = `
            <div class="text-xs sm:text-sm font-extrabold text-white">${qIdx + 1}. ${qItem.q}</div>
            <div class="space-y-2 quiz-opts-wrap"></div>
            <div class="quiz-exp hidden text-xs p-3 rounded-xl border leading-relaxed"></div>
        `;
        const optsWrap = block.querySelector('.quiz-opts-wrap');
        const expEl = block.querySelector('.quiz-exp');

        optionOrder.forEach((oIdx) => {
            const optText = qItem.opts[oIdx];
            const btn = document.createElement('button');
            btn.className = 'w-full text-left text-xs sm:text-sm px-3.5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 transition';
            btn.textContent = optText;
            btn.dataset.origIdx = String(oIdx);
            btn.addEventListener('click', () => {
                if (currentQuizAnswers[qIdx] !== undefined) return;
                currentQuizAnswers[qIdx] = oIdx;
                const isRight = oIdx === qItem.correct;
                if (isRight) audio.playClick(780, 0.09);
                else audio.playErrorBuzzer();

                Array.from(optsWrap.children).forEach((childBtn) => {
                    const btnOrigIdx = parseInt(childBtn.dataset.origIdx, 10);
                    if (btnOrigIdx === qItem.correct) {
                        childBtn.className = 'w-full text-left text-xs sm:text-sm px-3.5 py-2.5 rounded-xl bg-emerald-900/60 border-2 border-emerald-400 text-white font-bold';
                    } else if (btnOrigIdx === oIdx && !isRight) {
                        childBtn.className = 'w-full text-left text-xs sm:text-sm px-3.5 py-2.5 rounded-xl bg-rose-950/80 border-2 border-rose-500 text-rose-200';
                    } else {
                        childBtn.className = 'w-full text-left text-xs sm:text-sm px-3.5 py-2.5 rounded-xl bg-slate-900/50 border border-slate-800 text-slate-500';
                    }
                });

                expEl.classList.remove('hidden');
                expEl.className = `quiz-exp text-xs p-3 rounded-xl border leading-relaxed ${isRight ? 'bg-emerald-950/40 border-emerald-700 text-emerald-200' : 'bg-amber-950/40 border-amber-600 text-amber-200'}`;
                expEl.innerHTML = `<b>${isRight ? '✔ Верно:' : 'ℹ Разбор по мануалу:'}</b> ${qItem.exp}`;
                updateScore();
            });
            optsWrap.appendChild(btn);
        });

        qBody.appendChild(block);
    });

    updateScore();
}

// --- ВСПОМОГАТЕЛЬНЫЕ ФУНКЦИИ НАВИГАЦИИ ПО ВКЛАДКАМ И ОФОРМЛЕНИЯ ПОДПИСКИ PRO / B2B ---
