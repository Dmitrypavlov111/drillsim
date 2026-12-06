// =========================================================================
// instructor.js — реконструирован из index.html (строки 10792–11615)
// Режим инструктора: free-beta UI, фиксация попыток ролевых экзаменов, дашборд инструктора и детализация попыток, экспорт ведомости аттестации.
// =========================================================================
        function applyFreeBetaModeUI() {
            const hideSub = Boolean(siteState.freeBetaMode);
            if (hideSub) {
                siteState.isPro = true;
            }
            const pricingTabBtn = document.querySelector('.site-tab-btn[data-switch-tab="pricing"]');
            const merchantTabBtn = document.querySelector('.site-tab-btn[data-switch-tab="merchant"]');
            const freeTimerBox = document.getElementById('freeTimerBox');
            const topProBtn = document.getElementById('btnOpenProModalTop');
            const badgeSimTab = document.getElementById('badgeSimTab');
            const badgeDocsTab = document.getElementById('badgeDocsTab');
            const toggleBetaBtn = (null);

            if (pricingTabBtn) pricingTabBtn.classList.toggle('hidden', hideSub);
            if (merchantTabBtn) merchantTabBtn.classList.toggle('hidden', hideSub);
            if (freeTimerBox) freeTimerBox.classList.toggle('hidden', hideSub);
            if (topProBtn && hideSub) topProBtn.classList.add('hidden');
            if (badgeSimTab) badgeSimTab.classList.toggle('hidden', hideSub);
            if (badgeDocsTab) badgeDocsTab.classList.toggle('hidden', hideSub);

            if (toggleBetaBtn) {
                const lang = siteState.lang || 'ru';
                const txtMap = {
                    ru: hideSub
                        ? '🔓 Бесплатный тест: Раздел подписки СКРЫТ (Нажмите для показа)'
                        : '💎 Коммерческий режим: Подписка ВИДНА (Нажмите, чтобы скрыть)',
                    en: hideSub
                        ? '🔓 Free Beta Mode: Subscription HIDDEN (Click to show)'
                        : '💎 Commercial Mode: Subscription VISIBLE (Click to hide)',
                    az: hideSub
                        ? '🔓 Pulsuz Test Rejimi: Abunəlik GİZLİDİR (Göstərmək üçün basın)'
                        : '💎 Kommersiya Rejimi: Abunəlik AKTİVDİR (Gizlətmək üçün basın)',
                    kz: hideSub
                        ? '🔓 Тегін тест режимі: Жазылым ЖАСЫРЫН (Көрсету үшін басыңыз)'
                        : '💎 Коммерциялық режим: Жазылым КӨРІНЕДІ (Жасыру үшін басыңыз)'
                };
                toggleBetaBtn.textContent = txtMap[lang] || txtMap.ru;
            }
        }

        const btnBetaToggle = (null);
        if (btnBetaToggle) {
            btnBetaToggle.addEventListener('click', () => {
                siteState.freeBetaMode = !siteState.freeBetaMode;
                safeStorageSet('drillsim_free_beta_mode', siteState.freeBetaMode ? '1' : '0');
                if (siteState.freeBetaMode) {
                    siteState.isPro = true;
                    safeStorageSet('drillsim_pro_active', '1');
            siteState.instructorUnlocked = true;
            safeStorageSet('drillsim_inst_unlocked', '1');
                }
                updateSiteAccessUI();
                applyFreeBetaModeUI();
                audio.playClick(740, 0.07);
            });
        }

        
        // =========================================================================================
        // 4. КАБИНЕТ ИНСТРУКТОРА УКК — БАЗА РЕЗУЛЬТАТОВ ТЕСТОВ, ПРОТОКОЛЫ, РЕЗОЛЮЦИИ И ЭКСПОРТ CSV
        // =========================================================================================
        const defaultInstructorAttempts = [
            {
                id: 'ATT-1041',
                date: '14.11.2026, 09:40',
                fio: 'Иванов А.С. (демо-пример)',
                role: 'driller',
                company: 'Демо-бригада №14',
                moduleId: 'course2',
                moduleTitle: 'Блокировки манипулятора PH-75, тормозов и наращивание со Stand Jump',
                correct: 7,
                total: 8,
                pct: 88,
                passed: true,
                simMistakes: 1,
                verdict: 'ЭКЗАМЕН СДАН',
                comment: 'Уверенно знает блокировки TW Clamp и двухступенчатый подвод штропов.',
                details: [
                    { q: 'При каких двух условиях трубный зажим TW Clamp НЕ сработает при нажатии кнопки на пульте?', chosenText: 'Если зажаты тормоза электродвигателей СВП или штропы элеватора не находятся в центральном положении (FLOAT)', correctText: 'Если зажаты тормоза электродвигателей СВП или штропы элеватора не находятся в центральном положении (FLOAT)', isRight: true },
                    { q: 'Каков паспортный диапазон наружных диаметров замковых соединений (Connection OD) и максимальный реактивный момент удержания трубного манипулятора PH-75?', chosenText: 'От 3-1/8" до 8-5/8" (82,5–219,1 мм); максимальный момент удержания 75 000 фут·фунт (101 686 Н·м) при 2 000 PSI', correctText: 'От 3-1/8" до 8-5/8" (82,5–219,1 мм); максимальный момент удержания 75 000 фут·фунт (101 686 Н·м) при 2 000 PSI', isRight: true },
                    { q: 'До какого максимального значения ЧРП автоматически поднимает крутящий момент при раскреплении замка (TORQUE + REVERSE)?', chosenText: 'До 75 000 фут·фунт', correctText: 'До 125% от установленного предельного момента докрепления (MAKEUP), вплоть до 60 000 фут·фунт', isRight: false }
                ]
            },
            {
                id: 'ATT-1042',
                date: '14.11.2026, 11:15',
                fio: 'Петров В.И. (демо-пример)',
                role: 'mechanic',
                company: 'Demo Drilling Co. • Top Drive Dept',
                moduleId: 'mech2',
                moduleTitle: 'Наладка контура противовеса (Counterbalance) и разгрузки резьбы Stand Jump',
                correct: 8,
                total: 8,
                pct: 100,
                passed: true,
                simMistakes: 0,
                verdict: 'ЭКЗАМЕН СДАН',
                comment: 'Отличное знание настройки клапанов PCC (1600 PSI), SJR (195 PSI в порту B9) и азотной зарядки.',
                details: [
                    { q: 'Какой электромагнитный и какой регулировочный клапаны создают дополнительный подъем давления в цилиндрах противовеса при включении режима STAND JUMP?', chosenText: 'Электромагнитный клапан SV9 и предохранительный клапан SJR (подающие подпор ~13,1–13,8 бар в порт B9 к клапану PCC)', correctText: 'Электромагнитный клапан SV9 и предохранительный клапан SJR (подающие подпор ~13,1–13,8 бар в порт B9 к клапану PCC)', isRight: true },
                    { q: 'Какое давление должен показывать манометр в контрольном отверстии B9 при ВЫКЛЮЧЕННОМ режиме Stand Jump?', chosenText: '0 бар (0 фунтов/кв. дюйм)', correctText: '0 бар (0 фунтов/кв. дюйм)', isRight: true }
                ]
            },
            {
                id: 'ATT-1043',
                date: '14.11.2026, 14:20',
                fio: 'Сидоров К.Н. (демо-пример)',
                role: 'electrician',
                company: 'Демо-бригада №7',
                moduleId: 'elec1',
                moduleTitle: 'Цепь предварительной зарядки шины DC (плата PC01) и разъединитель DSW01 ABB ACS880',
                correct: 5,
                total: 8,
                pct: 63,
                passed: false,
                simMistakes: 3,
                verdict: 'НА ПЕРЕСДАЧУ',
                comment: 'Перепутал порог размыкания DSW01 (350 В DC) с порогом защиты инвертора 3220 (461 В DC). Повторить 16525241-MAN стр. 24–27.',
                details: [
                    { q: 'При достижении какого напряжения на шине инвертора плата BCU замыкает контакт XR3-32/33, включая реле RL03 («Шина заряжена»)?', chosenText: 'При 700 В постоянного тока', correctText: 'При 700 В постоянного тока', isRight: true },
                    { q: 'При падении напряжения шины постоянного тока ниже какого порога контроллер снимает питание с катушки минимального напряжения YU и размыкает разъединитель DSW01?', chosenText: 'Ниже 600 В DC', correctText: 'Ниже 350 В DC', isRight: false },
                    { q: 'Какие защитные предохранители установлены на входе платы предварительной зарядки PC01 и каков их номинал?', chosenText: 'Предохранители F05–F12 на 1 000 А, 1 250 В', correctText: 'Четыре быстродействующих предохранителя F01–F04 номиналом 30 А, 1 000 В DC', isRight: false }
                ]
            }
        ];

        const instructorAttempts = (() => {
            try {
                const raw = safeStorageGet('drillsim_instructor_attempts');
                if (raw) {
                    const parsed = JSON.parse(raw);
                    if (Array.isArray(parsed) && parsed.length > 0) return parsed;
                }
            } catch (e) {}
            return defaultInstructorAttempts.slice();
        })();

        let activeInspectedAttemptId = null;

        function recordInstructorExamAttempt(mod, correctCnt, total) {
            const pct = Math.round((correctCnt / Math.max(1, total)) * 100);
            const passed = pct >= 80;
            const details = mod.quiz.map((qItem, idx) => {
                const chosenIdx = currentQuizAnswers[idx];
                return {
                    q: qItem.q,
                    chosenText: chosenIdx !== undefined && qItem.opts[chosenIdx] ? qItem.opts[chosenIdx] : '—',
                    correctText: qItem.opts[qItem.correct] || '—',
                    isRight: chosenIdx === qItem.correct,
                    exp: qItem.exp
                };
            });

            const attemptObj = {
                id: `ATT-${String(1044 + instructorAttempts.length)}`,
                date: new Date().toLocaleString('ru-RU', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }),
                fio: siteState.userInfo.fio || 'Демо-пользователь',
                role: mod.track === 'all' ? (siteState.userInfo.role || 'mechanic') : mod.track,
                company: siteState.userInfo.company || 'Demo Drilling Co. • Top Drive Dept',
                moduleId: mod.id,
                moduleTitle: mod.title,
                correct: correctCnt,
                total: total,
                pct: pct,
                passed: passed,
                simMistakes: siteState.mistakesCount || 0,
                verdict: passed ? 'ЭКЗАМЕН СДАН' : 'НА ПЕРЕСДАЧУ',
                comment: passed
                    ? 'Автоматический зачет (≥80%). Нарушений критических требований безопасности не выявлено.'
                    : 'Балл ниже проходного порога 80%. Требуется разбор ошибок с инструктором УКК и повторная сдача.',
                details: details
            };

            instructorAttempts.unshift(attemptObj);
            safeStorageSet('drillsim_instructor_attempts', JSON.stringify(instructorAttempts));
            renderInstructorDashboard();
        }

        function renderInstructorDashboard() {
            const tbody = document.getElementById('instAttemptsTableBody');
            if (!tbody) return;

            const totalAtt = instructorAttempts.length;
            const avgPct = totalAtt > 0
                ? Math.round(instructorAttempts.reduce((acc, a) => acc + a.pct, 0) / totalAtt)
                : 0;
            const passedCnt = instructorAttempts.filter(a => a.passed).length;
            const failedCnt = totalAtt - passedCnt;
            const totalBankQ = academyModules.reduce((acc, m) => acc + m.quiz.length, 0);

            const elTot = document.getElementById('instKpiTotalAttempts');
            const elAvg = document.getElementById('instKpiAvgScore');
            const elPass = document.getElementById('instKpiPassRatio');
            const elBank = document.getElementById('instKpiQuestionBank');
            const badgeTab = document.getElementById('badgeInstructorTab');

            if (elTot) elTot.textContent = String(totalAtt);
            if (elAvg) elAvg.textContent = `${avgPct}%`;
            if (elPass) elPass.textContent = `${passedCnt} / ${failedCnt}`;
            if (elBank) elBank.textContent = `${totalBankQ} вопр.`;
            if (badgeTab && siteState.instructorUnlocked) badgeTab.textContent = `🔓 УКК (${totalAtt})`;

            const q = (document.getElementById('instSearchInput')?.value || '').trim().toLowerCase();
            const roleF = document.getElementById('instFilterRole')?.value || 'all';
            const statusF = document.getElementById('instFilterStatus')?.value || 'all';

            const roleBadges = {
                driller: '<span class="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40 font-bold">🛢 Бурильщик</span>',
                mechanic: '<span class="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-bold">🔧 Механик СВП</span>',
                electrician: '<span class="px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 font-bold">⚡ Электрик ЧРП</span>'
            };

            const filtered = instructorAttempts.filter(att => {
                if (roleF !== 'all' && att.role !== roleF) return false;
                if (statusF === 'passed' && !att.passed) return false;
                if (statusF === 'failed' && att.passed) return false;
                if (q) {
                    const hay = `${att.fio} ${att.company} ${att.moduleTitle} ${att.id} ${att.verdict}`.toLowerCase();
                    if (!hay.includes(q)) return false;
                }
                return true;
            });

            if (filtered.length === 0) {
                tbody.innerHTML = `<tr><td colspan="8" class="py-6 text-center text-slate-400">По выбранным фильтрам записей аттестации не найдено.</td></tr>`;
                return;
            }

            tbody.innerHTML = filtered.map(att => {
                const verdictColor = att.verdict === 'ЭКЗАМЕН СДАН'
                    ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50'
                    : (att.verdict === 'НА ПЕРЕСДАЧУ'
                        ? 'bg-rose-500/20 text-rose-300 border-rose-500/50'
                        : 'bg-amber-500/20 text-amber-300 border-amber-500/50');
                return `
                    <tr class="hover:bg-slate-800/50 transition">
                        <td class="py-3 px-3 mono text-[11px] text-slate-400">${escapeHtml(att.id)}<br>${escapeHtml(att.date)}</td>
                        <td class="py-3 px-3">
                            <div class="font-extrabold text-white">${escapeHtml(att.fio)}</div>
                            <div class="text-[11px] text-slate-400">${escapeHtml(att.company)}</div>
                        </td>
                        <td class="py-3 px-3">${roleBadges[att.role] || roleBadges.mechanic}</td>
                        <td class="py-3 px-3 max-w-xs">
                            <div class="font-bold text-slate-200 line-clamp-2">${escapeHtml(att.moduleTitle)}</div>
                        </td>
                        <td class="py-3 px-3 text-center">
                            <span class="mono font-black text-sm ${att.passed ? 'text-emerald-400' : 'text-rose-400'}">${Number(att.correct)||0}/${Number(att.total)||0} (${Number(att.pct)||0}%)</span>
                        </td>
                        <td class="py-3 px-3 text-center mono font-bold ${att.simMistakes > 0 ? 'text-amber-300' : 'text-slate-400'}">${Number(att.simMistakes)||0}</td>
                        <td class="py-3 px-3">
                            <span class="inline-block text-[10px] font-extrabold px-2 py-0.5 rounded border ${verdictColor}">${escapeHtml(att.verdict)}</span>
                            <div class="text-[10px] text-slate-400 mt-0.5 truncate max-w-[180px]" title="${escapeHtml(att.comment || '')}">${escapeHtml(att.comment || '')}</div>
                        </td>
                        <td class="py-3 px-3 text-right">
                            <button type="button" data-inspect-attempt="${escapeHtml(att.id)}" class="bg-slate-800 hover:bg-rose-600 text-rose-200 hover:text-white border border-rose-500/50 font-extrabold text-[11px] px-3 py-1.5 rounded-xl transition">
                                🔍 Проверить ответы
                            </button>
                        </td>
                    </tr>
                `;
            }).join('');

            tbody.querySelectorAll('[data-inspect-attempt]').forEach(btn => {
                btn.addEventListener('click', () => openInstructorAttemptDetail(btn.dataset.inspectAttempt));
            });
        }

        function openInstructorAttemptDetail(attId) {
            const att = instructorAttempts.find(a => a.id === attId);
            if (!att) return;
            activeInspectedAttemptId = attId;

            const panel = document.getElementById('instAttemptDetailPanel');
            panel.classList.remove('hidden');

            document.getElementById('instDetailBadge').textContent = `ПРОТОКОЛ БИЛЕТА ${att.id} • ${att.date}`;
            document.getElementById('instDetailTitle').textContent = `${att.fio} (${att.company}) — Результат: ${att.correct} из ${att.total} (${att.pct}%)`;
            document.getElementById('instDetailMeta').textContent = `Модуль: ${att.moduleTitle} • Ошибок на пульте СВП за смену: ${att.simMistakes}`;

            document.getElementById('instVerdictSelect').value = att.verdict || (att.passed ? 'ЭКЗАМЕН СДАН' : 'НА ПЕРЕСДАЧУ');
            document.getElementById('instVerdictComment').value = att.comment || '';

            const qList = document.getElementById('instDetailQuestionsList');
            qList.innerHTML = (att.details || []).map((d, idx) => `
                <div class="p-3.5 rounded-2xl border ${d.isRight ? 'bg-emerald-950/25 border-emerald-600/50' : 'bg-rose-950/30 border-rose-500/60'} space-y-1.5 text-xs">
                    <div class="flex items-start justify-between gap-2">
                        <div class="font-extrabold text-white">${idx + 1}. ${escapeHtml(d.q)}</div>
                        <span class="shrink-0 text-[10px] font-black px-2 py-0.5 rounded ${d.isRight ? 'bg-emerald-500 text-slate-950' : 'bg-rose-500 text-white'}">
                            ${d.isRight ? '✔ ВЕРНО' : '✘ ОШИБКА'}
                        </span>
                    </div>
                    <div class="text-slate-300"><b>Ответ экзаменуемого:</b> <span class="${d.isRight ? 'text-emerald-300 font-semibold' : 'text-rose-300 font-semibold underline'}">${escapeHtml(d.chosenText)}</span></div>
                    ${!d.isRight ? `<div class="text-emerald-300"><b>Правильный ответ по мануалу:</b> ${escapeHtml(d.correctText)}</div>` : ''}
                    ${d.exp ? `<div class="text-[11px] text-slate-400 pt-0.5">📖 <i>Обоснование:</i> ${escapeHtml(d.exp)}</div>` : ''}
                </div>
            `).join('');

            panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }

        document.getElementById('btnCloseInstDetail')?.addEventListener('click', () => {
            document.getElementById('instAttemptDetailPanel').classList.add('hidden');
        });

        document.getElementById('btnSaveInstVerdict')?.addEventListener('click', () => {
            const att = instructorAttempts.find(a => a.id === activeInspectedAttemptId);
            if (!att) return;
            att.verdict = document.getElementById('instVerdictSelect').value;
            att.comment = document.getElementById('instVerdictComment').value.trim();
            att.passed = att.verdict !== 'НА ПЕРЕСДАЧУ';
            safeStorageSet('drillsim_instructor_attempts', JSON.stringify(instructorAttempts));
            renderInstructorDashboard();
            audio.playClick(820, 0.08);
        });

        ['instSearchInput', 'instFilterRole', 'instFilterStatus'].forEach(id => {
            const el = document.getElementById(id);
            if (el) {
                el.addEventListener('input', renderInstructorDashboard);
                el.addEventListener('change', renderInstructorDashboard);
            }
        });

        document.getElementById('btnInstSwitchTrainee')?.addEventListener('click', () => {
            const form = document.getElementById('instTraineeQuickForm');
            form.classList.toggle('hidden');
            document.getElementById('instNewTraineeFio').value = siteState.userInfo.fio || '';
            document.getElementById('instNewTraineeRole').value = siteState.userInfo.role || 'mechanic';
            document.getElementById('instNewTraineeComp').value = siteState.userInfo.company || '';
        });

        document.getElementById('btnInstApplyTrainee')?.addEventListener('click', () => {
            const fio = document.getElementById('instNewTraineeFio').value.trim() || 'Стажер Бригады';
            const role = document.getElementById('instNewTraineeRole').value;
            const comp = document.getElementById('instNewTraineeComp').value.trim() || 'Demo Drilling Co. • Top Drive Dept';
            siteState.userInfo = { fio, role, company: comp };
            safeStorageSet('drillsim_user_info', JSON.stringify(siteState.userInfo));
            document.getElementById('instTraineeQuickForm').classList.add('hidden');
            updateSiteAccessUI();
            audio.playClick(780, 0.08);
        });

        
        // =========================================================================================
        // ОТДЕЛЬНЫЕ ПРОФИЛЬНЫЕ ЭКЗАМЕНЫ ДЛЯ БУРИЛЬЩИКОВ, МЕХАНИКОВ, ЭЛЕКТРИКОВ И СУПЕРВАЙЗЕРОВ
        // =========================================================================================
        const bonusDrillerQuestions = [
            {
                q: 'При какой минимальной температуре окружающего воздуха по бюллетеню NOV 11457000-REP требуется опускать СВП TDS-11SA ниже ветрозащитных щитов с обогревом во время простоев?',
                opts: ['Ниже +5 °C', 'В диапазоне экстремальных холодов от -40 °C до -60 °C', 'Только при температуре ниже -80 °C', 'На любой высоте без ограничений'],
                correct: 1,
                exp: 'Бюллетень 11457000-REP для холодного климата (-40..-60 °C) предписывает опускать СВП в обогреваемую зону ниже ветрозащиты при остановках бурения.'
            },
            {
                q: 'Как бурильщик обязан штатно останавливать вращение бурильной колонны в режиме бурения (DRILL), чтобы не допустить обратного удара и самоотвинчивания замков?',
                opts: ['Резко перебросить тумблер направления из FORWARD в REVERSE на полном ходу', 'Плавно вывести рукоятку «TDS RPM» в 0, дождаться полной остановки ствола по тахометру и только затем перевести переключатель в «OFF»', 'Нажать кнопку трубного зажима TW CLAMP при вращении 120 об/мин согласно заводскому регламенту эксплуатации СВП TDS-11SA по инструкции NOV Varco', 'Сразу перекрыть верхний КШЦ не снижая оборотов привода'],
                correct: 1,
                exp: 'Плавное снижение оборотов рукояткой «TDS RPM» до 0 позволяет безопасно разгрузить реактивный крутящий момент колонны перед переводом переключателя в «OFF».'
            },
            {
                q: 'На какую длительность автоматически выводится индикация уставки момента (DRILL или MAKEUP) на шкалу главного моментомера при повороте рукоятки энкодера на пульте новой модификации?',
                opts: ['Кратковременно (~1,1 секунды) или на все время удержания тумблера TORQUE SET', 'На 60 минут во всех режимах работы пульта бурильщика без ограничений по инструкции NOV Varco', 'Не выводится вообще', 'Только после нажатия E-STOP'],
                correct: 0,
                exp: 'При вращении рукояток DRILL LIMIT или MAKEUP LIMIT стрелка моментомера показывает задаваемый предел момента, а затем возвращается к текущему фактическому моменту.'
            },
            {
                q: 'Почему запрещено открывать гидравлический элеватор BX с пульта бурильщика, если клинья ротора (ПКР) подняты, а ствол СВП отвинчен от муфты колонны?',
                opts: ['Сработает сирена перегрева двигателей', 'Произойдет мгновенная потеря удержания и падение («полет») бурильной колонны в скважину', 'Упадет давление в канале SA при номинальном рабочем давлении в главной магистрали ГСУ по инструкции NOV Varco', 'Включится буровой насос'],
                correct: 1,
                exp: 'При поднятых клиньях ПКР и отвинченном стволе вся масса колонны удерживается только закрытым элеватором BX; его открытие приведет к падению колонны в скважину.'
            }
        ];

        const bonusMechanicQuestions = [
            {
                q: 'Чему равен рабочий объем секции постоянной производительности (порт PF, привод маслонасоса редуктора) и диапазон секции переменной производительности (порт PV) насоса ГСУ?',
                opts: ['PF = 50 см³/об; PV = 100 см³/об', 'Насос PF = 16,4 см³/об; аксиально-поршневой насос PV = 8,2–18,0 см³/об', 'Обе секции по 5 см³/об', 'Насос центробежный без объемной подачи'],
                correct: 1,
                exp: 'По главе 5 SM00856 (стр. 5-83): тандемный насос ГСУ включает шестеренную секцию PF (16,4 см³/об) и регулируемую аксиально-поршневую секцию PV (8,2–18,0 см³/об).'
            },
            {
                q: 'Какой метод неразрушающего контроля обязателен при полугодовой/годовой ревизии грузового бурта (Load Collar), главного вала (Main Shaft) и проушин штропов по API 8C?',
                opts: ['Только визуальный осмотр без очистки от смазки', 'Магнитопорошковая дефектоскопия (MPI) ответственных радиусных галтелей и резьбовых зон, несущих нагрузку 500 тонн', 'Проверка деревянным молотком на звук согласно заводскому регламенту эксплуатации СВП TDS-11SA по инструкции NOV Varco', 'Замер твердости напильником'],
                correct: 1,
                exp: 'Для всех элементов силовой цепи грузоподъемностью 500 кор. тонн (API 8C) стандартом SM00856 предписан магнитопорошковый контроль (MPI) на отсутствие усталостных трещин.'
            },
            {
                q: 'Каким образом регулируется рабочий зазор направляющих роликов каретки (Carriage Rollers) относительно полок направляющей балки (Guide Beam)?',
                opts: ['Срезанием металла с балки газовым резаком', 'Поворотом эксцентриковых осей (Eccentric Pins) крепления боковых роликов каретки с последующей фиксацией стопорными пластинами', 'Подкачкой воздуха в шины роликов во всех режимах работы пульта бурильщика без ограничений по инструкции NOV Varco', 'Изменением давления в порту B9'],
                correct: 1,
                exp: 'Согласно главе 5 SM00856, каретка оснащена концентрическими и эксцентриковыми осями роликов, позволяющими точно выставить зазор по направляющей балке.'
            },
            {
                q: 'До какого давления падает давление в штоковой полости CR гидроцилиндра трубного зажима PH-75 после срабатывания клапана последовательности CNEC при полном обхвате замка трубы?',
                opts: ['Остается равным 5 400 PSI', 'Падает ниже 6,9 бар (100 PSI), позволяя поршню Ø254 мм развить полное усилие зажима от 2 000 PSI в полости CP', 'Вырастает до 15 000 PSI при номинальном рабочем давлении в главной магистрали ГСУ по инструкции NOV Varco', 'Равно 900 PSI'],
                correct: 1,
                exp: 'Стр. 6-14 SM00856: после сведения челюстей клапан CNEC соединяет полость CR со сливом, сбрасывая подпор ниже 100 PSI (6,9 бар) для создания максимального усилия обжатия.'
            }
        ];

        const bonusElectricianQuestions = [
            {
                q: 'Какой модуль расширения установлен во 2-м слоте платы управления BCU инвертора ABB ACS880 для приема сигналов инкрементального энкодера Scancon SCH86BEX (1024 имп/об, HTL)?',
                opts: ['Модуль FENA-21', 'Интерфейсный модуль энкодера FEN-31', 'Модуль аналогового ввода FAIO-01', 'Прямое подключение к силовой шине 690 В'],
                correct: 1,
                exp: 'По карте параметров 16990758-IDX и стр. 46 руководства 16525241-MAN: энкодер Scancon 1024 PPR HTL подключается к модулю интерфейса FEN-31 в слоте 2.'
            },
            {
                q: 'Почему при проведении стандартного идентификационного прогона (ID Run) двигателей Reliance параметр 35.07 (температурная компенсация сопротивления статора) временно переводят в «No»?',
                opts: ['Чтобы ускорить вращение вентиляторов', 'Чтобы алгоритмы автонастройки модели DTC измерили базовые электромагнитные параметры холодного/теплого статора без искажения со стороны коррекции RTD', 'Чтобы отключить тормоз PC1 согласно заводскому регламенту эксплуатации СВП TDS-11SA по инструкции NOV Varco', 'Для сброса счетчика моточасов'],
                correct: 1,
                exp: 'Согласно процедуре ID Run (16525241-MAN стр. 45), на время идентификации двигателя отключают обратную связь энкодера (90.41 = Estimate) и термокомпенсацию (35.07 = No).'
            },
            {
                q: 'Какой входной сигнал модуля WAGO (узел DP1 #10) контролирует исправность термореле температуры смазочного масла редуктора TS-07 (предел 200 °F / 93,3 °C)?',
                opts: ['Вход 10DI12.0', 'Дискретный вход 10DI12.7', 'Аналоговый выход 10AO01 во всех режимах работы пульта бурильщика без ограничений', 'Сигнал не заведен в ПЛК'],
                correct: 1,
                exp: 'По адресной карте 11356418-IDX (лист 2): вход 10DI12.7 принимает сигнал от термореле смазочного масла TS-07 по принципу Fail-Safe (1 = норма, 0 = перегрев).'
            },
            {
                q: 'Для чего в режиме бурения (DRILL) и докрепления (TORQUE) в ЧРП ABB ACS880 используется алгоритм прямого управления крутящим моментом DTC (Direct Torque Control, параметр 99.04 = DTC)?',
                opts: ['Для экономии смазки в редукторе', 'Для бездатчикового и энкодерного формирования магнитного потока и момента с откликом 1–2 мс, позволяющего точно ограничивать момент свинчивания MAKEUP и удерживать 100% момента при 0 об/мин', 'Только для управления освещением пульта при номинальном рабочем давлении в главной магистрали ГСУ по инструкции NOV Varco', 'Для снижения частоты сети до 10 Гц'],
                correct: 1,
                exp: 'Режим DTC (99.04 = DTC) обеспечивает прямое управление потокосцеплением и моментом статора без ШИМ-модулятора, гарантируя мгновенную отсечку момента при докреплении замков и прихватах.'
            }
        ];

        const roleExamModules = {
            exam_driller: {
                id: 'exam_driller',
                track: 'driller',
                roleLabel: '🛢 Полный курс и экзамен • Бурильщик и Помбур (Теория → Пульт → 20 вопросов)',
                access: 'FREE',
                title: 'Программа подготовки и экзамен Бурильщика СВП NOV Varco TDS-11SA',
                pages: 'SM00856 Гл. 2 и 4 • 11395000-MAN • ПБ в НГП',
                desc: 'Полный профильный экзамен для бурильщиков и помбуров: пульт новой модификации, блокировки PH-75 и тормозов, КШЦ, Stand Jump, проработка ствола и ликвидация ГНВП.',
                simCourseId: 'course9',
                theoryHtml: `
<div class="space-y-5 text-xs sm:text-sm text-slate-300 leading-relaxed">
    <div class="bg-gradient-to-r from-amber-500/15 via-slate-900 to-slate-950 border border-amber-500/40 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
            <div class="text-[11px] font-extrabold text-amber-400 uppercase tracking-wider">Полный учебный курс Бурильщика и Помбура • Руководство NOV Varco SM00856 и 11395000-MAN</div>
            <h3 class="text-base sm:text-lg font-black text-white mt-0.5">Часть 1. Теоретическая подготовка перед практикой на пульте и сдачей экзамена (6 разделов)</h3>
            <p class="text-xs text-slate-400 mt-0.5">Внимательно изучите все 6 разделов ниже. После ознакомления нажмите кнопку <b>«Перейти к пульту СВП (Шаг 2)»</b> внизу страницы, а затем сдайте <b>Экзамен Бурильщика (20 вопросов)</b>.</p>
        </div>
        <span class="px-3 py-1.5 rounded-xl bg-amber-500/20 border border-amber-500/40 text-amber-300 font-black text-xs shrink-0 mono">Порог сдачи: 80% (16/20)</span>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div class="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-2.5">
            <div class="text-amber-400 font-extrabold text-xs uppercase">Глава 1. Устройство и рабочая характеристика СВП TDS-11SA (800 л.с.)</div>
            <ul class="list-disc pl-4 space-y-1.5 text-slate-300 text-xs">
                <li><b>Грузоподъёмность по API 8C:</b> <b>500 коротких тонн (453,6 метрических тонн)</b>. Собственная масса СВП со салазками — <b>15 876 кг (35 000 фунтов)</b>, рабочая высота — 5,8 м.</li>
                <li><b>Силовой привод:</b> 2 взрывозащищённых асинхронных электродвигателя переменного тока <b>Reliance по 400 л.с.</b> (суммарная мощность <b>800 л.с.</b>, 575–600 В AC, 732 А, 39,2 Гц, 1155 об/мин).</li>
                <li><b>Главный редуктор:</b> двухступенчатый косозубый редуктор с передаточным отношением <b>10,5 : 1</b> и принудительной циркуляционной смазкой (объём картера 56,8 л).</li>
                <li><b>Полка постоянного момента бурения:</b> от <b>0 до 114 об/мин</b> СВП выдаёт максимальный длительный крутящий момент <b>37 500 фут·фунт (50 843 Н·м)</b> без снижения тяги.</li>
                <li><b>Зона постоянной мощности (114–228 об/мин):</b> выше 114 об/мин привод переходит в режим ослабления поля (постоянная мощность 800 л.с.), и допустимый момент плавно снижается обратно пропорционально оборотам — до <b>18 250 фут·фунт при максимальных 228 об/мин</b>.</li>
                <li><b>Момент свинчивания / развинчивания замков:</b> до <b>50 000 фут·фунт</b> при докреплении (Makeup) и до <b>60 000 фут·фунт</b> при срыве резьбы (Breakout).</li>
            </ul>
        </div>

        <div class="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-2.5">
            <div class="text-emerald-400 font-extrabold text-xs uppercase">Глава 2. Предпусковой регламент пульта Gen-2 и сигнальные лампы</div>
            <ul class="list-disc pl-4 space-y-1.5 text-slate-300 text-xs">
                <li><b>Обогрев станции ПЛК WAGO на морозе:</b> модуль ввода-вывода WAGO внутри пульта бурильщика рассчитан на эксплуатацию при температуре не ниже <b>0 °C</b>. При отрицательной температуре окружающего воздуха сначала включают внутренний обогреватель пульта!</li>
                <li><b>Двухступенчатая проверка кнопки «ALARM SILENCE / LAMP CHECK»:</b>
                    <br>• удержание <b>2 секунды</b> — загораются все сигнальные лампы пульта для проверки исправности светодиодов;
                    <br>• удержание <b>4 секунды</b> — стрелки тахометра (RPM) и моментомера (FT-LBS) отклоняются до конца шкалы (100%) для проверки калибровки приборов.</li>
                <li><b>Безопасная подача разрешения «TDS ENABLE»:</b> перед вытягиванием кнопки <code>TDS ENABLE</code> рукоятка задания оборотов <code>TDS RPM</code> обязана стоять на <b>0</b>, а переключатель направления вращения — в нейтральном положении <b>«OFF»</b>, чтобы исключить резкий самопроизвольный прокрут бурильной колонны.</li>
                <li><b>Аварийные индикаторы:</b> <code>OIL PRESS LOSS (&lt;10 PSI)</code> — падение давления смазки редуктора (реле PS-04); <code>BLOWER LOSS</code> — отказ вентилятора обдува главных двигателей (PS-01/PS-02); <code>MOTOR OVERTEMP</code> — перегрев обмоток статора. При загорании любой красной лампы необходимо разгрузить долото и остановить вращение.</li>
            </ul>
        </div>

        <div class="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-2.5">
            <div class="text-cyan-400 font-extrabold text-xs uppercase">Глава 3. Шаровые краны КШЦ (Upper & Lower IBOP) и правила промывки</div>
            <ul class="list-disc pl-4 space-y-1.5 text-slate-300 text-xs">
                <li><b>Два шаровых крана в стволе СВП (рабочее давление 15 000 PSI / 1034 бар):</b>
                    <br>• <b>Верхний КШЦ (Upper IBOP)</b> — управляется дистанционно с пульта бурильщика переключателем <code>IBOP OPEN / CLOSE</code> через гидроцилиндр и вилку актуатора (порты C4, рабочее давление 1500 PSI).
                    <br>• <b>Нижний КШЦ (Lower IBOP)</b> — аварийный/рабочий кран, закрывается вручную на роторной площадке шестигранным ключом <b>7/8 дюйма</b>.</li>
                <li><b>Контроль желтой лампы «IBOP CLOSED»:</b> лампа загорается от реле давления <code>PS-03 (1500 PSI)</code> в линии закрытия верхнего КШЦ. Наличие собственного гидроаккумулятора <code>C4 (0,5 л, предзаряд азота 800 PSI)</code> позволяет закрыть верхний КШЦ за <b>4–5 секунд</b> даже при обесточивании насоса ГСУ.</li>
                <li><b>Категорический запрет при пуске буровых насосов:</b> <b>ЗАПРЕЩЕНО</b> включать буровой насос при горящей желтой лампе <code>IBOP CLOSED</code> или закрытом нижнем КШЦ! Подача раствора в закрытый кран мгновенно вызывает гидроудар в манифольде стояка и срабатывание предохранительного клапана насоса.</li>
            </ul>
        </div>

        <div class="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-2.5">
            <div class="text-amber-300 font-extrabold text-xs uppercase">Глава 4. Манипулятор PH-75, блокировки TW Clamp и наклон штропов Link Tilt</div>
            <ul class="list-disc pl-4 space-y-1.5 text-slate-300 text-xs">
                <li><b>Трубный зажим (Torque Wrench PH-75):</b> удерживает замки диаметром от <b>3-1/8" до 8-5/8"</b> статическим моментом до <b>75 000 фут·фунт (101 686 Н·м)</b> при давлении гидросистемы 2000 PSI.</li>
                <li><b>Две аппаратные блокировки зажима «TW CLAMP» (Стр. 4-10 SM00856):</b> трубный ключ <b>НЕ СРАБОТАЕТ</b> при нажатии кнопки на пульте, если:
                    <br>1) включены дисковые тормоза электродвигателей СВП (<code>BRAKE ON / AUTO</code> на стопе);
                    <br>2) штропы элеватора отклонены от оси скважины (не горит зелёная лампа <code>LINK TILT FLOAT</code>).</li>
                <li><b>Блокировка вращения головки «PH ROTATE CCW / CW»:</b> поворот манипулятора PH-75 влево/вправо также заблокирован, пока штропы не возвращены в центральное плавающее положение <code>FLOAT (0°)</code>.</li>
                <li><b>Двухступенчатый подвод штропов «LINK TILT»:</b>
                    <br>• <b>1-й поворот в TILT:</b> штропы плавно отклоняются вперёд к <b>люльке верхового рабочего</b> для захвата свечи;
                    <br>• <b>Возврат в центр и повторный поворот в TILT:</b> штропы проходят дальше во 2-ю позицию — к <b>шурфу (Mousehole)</b> для захвата одиночной бурильной трубы.</li>
            </ul>
        </div>

        <div class="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-2.5">
            <div class="text-rose-400 font-extrabold text-xs uppercase">Глава 5. Наращивание свечей, срыв замка и система «Stand Jump»</div>
            <ul class="list-disc pl-4 space-y-1.5 text-slate-300 text-xs">
                <li><b>Два режима работы ключа:</b>
                    <br>• <b>SPIN (Быстрое свинчивание/развинчивание):</b> вращение со скоростью около <b>30 об/мин</b> и ограничением момента (~3 500–7 500 фут·фунт) для наживления и сгонки резьбы.
                    <br>• <b>TORQUE (Силовое докрепление/срыв):</b> малые обороты (~5 об/мин) с выходом на заданный момент уставки <code>MAKEUP TORQUE Limit</code>.</li>
                <li><b>Автоматический запас момента при раскреплении (TORQUE + REVERSE):</b> если замок прихвачен, при выборе <code>TORQUE</code> и направления <code>REVERSE</code> частотный привод ЧРП автоматически разрешает подъём момента до <b>125% от текущей уставки MAKEUP</b> (вплоть до 60 000 фут·фунт).</li>
                <li><b>Технологически правильный порядок работы со «STAND JUMP» при отвинчивании:</b>
                    <br>1) Посадить колонну на роторные клинья ПКР, снять тормоз СВП, зажать <code>TW CLAMP</code>.
                    <br>2) <b>Сорвать затянутый уступ резьбы в режиме TORQUE + REVERSE</b> при выключенном Stand Jump.
                    <br>3) Разжать трубный зажим (<code>TW CLAMP OFF</code>), <b>включить тумблер «STAND JUMP»</b> (клапан SV9 подаёт пилот 190–200 PSI в порт B9, поднимая давление цилиндров противовеса с 1600 до ~1850 PSI) и выкрутить ниппель в режиме <code>SPIN + REVERSE</code> — ниппель мягко выйдет из муфты вверх без осевого задира витков!</li>
                <li><b>Запрет резкого сброса вращения кнопкой «OFF»:</b> при бурении под нагрузкой нельзя выключать вращение переводом тумблера в <code>OFF</code> на ходу! Сначала плавно выводят рукоятку <code>TDS RPM</code> в 0 (рампа торможения ЧРП = 6 с), дожидаются полной остановки вала по тахометру и только затем переводят переключатель в <code>OFF</code>.</li>
            </ul>
        </div>

        <div class="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-2.5">
            <div class="text-purple-400 font-extrabold text-xs uppercase">Глава 6. Проработка ствола (Backreaming), холодный пуск и действия при ГНВП</div>
            <ul class="list-disc pl-4 space-y-1.5 text-slate-300 text-xs">
                <li><b>Подъём с обратной проработкой (Backreaming):</b> выполняется при непрерывной циркуляции бурового раствора (КШЦ открыты!), умеренных оборотах <b>60–110 об/мин</b> и строгом контроле момента (не допускать превышения уставки <code>DRILL TORQUE Limit</code> и самопроизвольного развинчивания замков).</li>
                <li><b>Регламент холодного пуска ниже −6 °C:</b> перед приложением нагрузки включить ГСУ, запустить вращение ствола на малых оборотах (20–30 об/мин) без нагрузки на 10–15 минут для прогрева масла в редукторе и гидросистеме. При простоях на морозе −40…−60 °C парковать каретку СВП в нижней части вышки за ветрозащитным укрытием с обогревом.</li>
                <li><b>Первоочередные действия бурильщика при признаках ГНВП (приток в скважину):</b>
                    <br>• <b>При бурении:</b> остановить вращение (<code>TDS RPM → 0</code>, затем <code>OFF</code>), поднять колонну над ротором до вывода замка на уровень АКБ/ключа, остановить буровые насосы, закрыть дистанционный <b>верхний КШЦ (<code>IBOP → CLOSE</code>, проверить жёлтую лампу <code>IBOP CLOSED</code>)</b>, закрыть превентор ПВО и доложить буровому мастеру.
                    <br>• <b>При спуско-подъёмных операциях (СПО):</b> посадить колонну на клинья ПКР, подвести и навернуть ствол СВП в муфту трубы (с докреплением), закрыть <b>верхний КШЦ (<code>IBOP → CLOSE</code>)</b> и герметизировать устье превентором.</li>
            </ul>
        </div>
    </div>

    <div class="bg-slate-950 border border-amber-500/40 rounded-2xl p-4">
        <div class="text-xs font-extrabold text-amber-400 uppercase mb-2">Сводная памятка уставок и блокировок для Бурильщика СВП TDS-11SA</div>
        <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse text-xs">
                <thead>
                    <tr class="border-b border-slate-800 text-slate-400">
                        <th class="py-2 pr-3">Узел / Операция</th>
                        <th class="py-2 pr-3">Паспортное значение</th>
                        <th class="py-2">Обязательное правило безопасности на пульте</th>
                    </tr>
                </thead>
                <tbody class="divide-y divide-slate-900 text-slate-300">
                    <tr><td class="py-1.5 pr-3 font-bold text-white">Длительный момент бурения</td><td class="py-1.5 pr-3 mono text-amber-300">37 500 фут·фунт (0–114 об/мин)</td><td class="py-1.5">Свыше 114 до 228 об/мин момент снижается по кривой постоянной мощности 800 л.с.</td></tr>
                    <tr><td class="py-1.5 pr-3 font-bold text-white">Проверка пульта LAMP CHECK</td><td class="py-1.5 pr-3 mono text-amber-300">2 сек (лампы) / 4 сек (приборы)</td><td class="py-1.5">Перед нажатием TDS ENABLE вывести TDS RPM в 0 и переключатель направления в OFF.</td></tr>
                    <tr><td class="py-1.5 pr-3 font-bold text-white">Верхний и нижний КШЦ (IBOP)</td><td class="py-1.5 pr-3 mono text-emerald-300">15 000 PSI (привод C4 = 1500 PSI)</td><td class="py-1.5">Запрещено включать буровой насос при горящей жёлтой лампе IBOP CLOSED!</td></tr>
                    <tr><td class="py-1.5 pr-3 font-bold text-white">Трубный зажим TW Clamp PH-75</td><td class="py-1.5 pr-3 mono text-cyan-300">75 000 фут·фунт (замки 3-1/8"–8-5/8")</td><td class="py-1.5">Заблокирован при зажатых тормозах СВП и при отклонённых штропах (вне FLOAT).</td></tr>
                    <tr><td class="py-1.5 pr-3 font-bold text-white">Раскрепление и Stand Jump</td><td class="py-1.5 pr-3 mono text-amber-300">До 125% Makeup (макс. 60 000 фут·фунт)</td><td class="py-1.5">Сначала сорвать замок в TORQUE, разжать ключ, затем включить Stand Jump и крутить в SPIN.</td></tr>
                </tbody>
            </table>
        </div>
    </div>
</div>
`,
                quiz: [].concat(
                    academyModules[0].quiz.slice(0, 4),
                    academyModules[1].quiz.slice(0, 4),
                    academyModules[2].quiz.slice(0, 4),
                    academyModules[3].quiz.slice(0, 4),
                    bonusDrillerQuestions
                )
            },
            exam_mechanic: {
                id: 'exam_mechanic',
                track: 'mechanic',
                roleLabel: '🔧 Полный курс и экзамен • Механик СВП (Теория → Гидростенд → 20 вопросов)',
                access: 'FREE',
                title: 'Программа подготовки и экзамен Механика по обслуживанию СВП TDS-11SA',
                pages: 'SM00856 Гл. 3, 5, 6, 8 • 11415740-SCH • SM01053 • ASP00019',
                desc: 'Полный профильный экзамен для механиков буровой и сервиса СВП: настройка клапанов манифольда UV1/RV1/RV2/PCC/SJR/PC1/AR5, азот SA/CB/C4, зазоры редуктора, сальник Washpipe и контровка.',
                simCourseId: 'course7',
                theoryHtml: `
<div class="space-y-5 text-xs sm:text-sm text-slate-300 leading-relaxed">
    <div class="bg-gradient-to-r from-emerald-500/15 via-slate-900 to-slate-950 border border-emerald-500/40 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
            <div class="text-[11px] font-extrabold text-emerald-400 uppercase tracking-wider">Полный учебный курс Механика СВП • Гидросхема 11415740-SCH • SM00856 • SM01053 • ASP00019</div>
            <h3 class="text-base sm:text-lg font-black text-white mt-0.5">Часть 1. Теоретическая подготовка перед наладкой гидравлического стенда и экзаменом (6 разделов)</h3>
            <p class="text-xs text-slate-400 mt-0.5">Изучите уставки всех клапанов манифольда, работу 10 электромагнитных соленоидов, нормы зарядки азотом N2 и допуски редуктора/сальника. Затем перейдите к <b>Лабораторному стенду (Шаг 2)</b> и сдайте <b>Экзамен Механика (20 вопросов)</b>.</p>
        </div>
        <span class="px-3 py-1.5 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 font-black text-xs shrink-0 mono">Порог сдачи: 80% (16/20)</span>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div class="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-2.5">
            <div class="text-emerald-400 font-extrabold text-xs uppercase">Глава 1. Бортовая гидростанция (HPU) и базовые клапаны манифольда (11415740-SCH)</div>
            <ul class="list-disc pl-4 space-y-1.5 text-slate-300 text-xs">
                <li><b>Привод насосной агрегатной группы:</b> электродвигатель <b>10 л.с. (1800 об/мин)</b> вращает двухсекционный насос: аксиально-поршневой насос гидравлики (с компенсатором давления) и героторный насос смазки редуктора.</li>
                <li><b>Клапан разгрузки автомата давления <code>UV1 (порт SA)</code>:</b> настроен на <b>2000 PSI (138 бар)</b>. По достижении 2000 PSI в системном аккумуляторе SA клапан UV1 переводит насос на разгрузку; при падении давления на ~15% снова подключает зарядку.</li>
                <li><b>Главный предохранительный клапан <code>RV1</code>:</b> настроен на <b>2200 PSI (152 бар)</b> — защищает напорную магистраль от превышения давления при отказе UV1.</li>
                <li><b>Компенсатор гидронасоса:</b> выставляется на <b>800 PSI (55,2 бар)</b> в режиме холостого хода.</li>
                <li><b>Контур смазки и охлаждения редуктора:</b> предохранительный клапан маслонасоса <code>RV2 (порт PF)</code> настроен на <b>400 PSI (27,6 бар)</b>. Реле минимального давления смазки <code>PS-04</code> размыкается при падении ниже <b>10 PSI (0,69 бар)</b> (канал ПЛК <code>10DI12.5</code>).</li>
            </ul>
        </div>

        <div class="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-2.5">
            <div class="text-amber-400 font-extrabold text-xs uppercase">Глава 2. Контур противовеса (Counterbalance), кран MV и Stand Jump</div>
            <ul class="list-disc pl-4 space-y-1.5 text-slate-300 text-xs">
                <li><b>Назначение контура противовеса:</b> два гидроцилиндра удерживают вес СВП на дужке штропа вертлюга, разгружая резьбу при свинчивании и развинчивании замков.</li>
                <li><b>Редукционно-предохранительный клапан <code>PCC (порт CB)</code>:</b> заводская уставка — <b>1600 PSI (110 бар)</b>.
                    <br>• Если давление в порту CB <b>ниже 1450 PSI</b> — СВП не компенсирует свой вес и давит всей массой на крюк и витки резьбы.
                    <br>• Если давление в порту CB <b>выше 1750 PSI</b> в режиме бурения — цилиндры постоянно отрывают дужку вертлюга от рога крюка.</li>
                <li><b>Трёхпозиционный ручной кран <code>MV</code>:</b>
                    <br>• <code>RUN</code> — рабочий режим (цилиндры подключены к клапану PCC и аккумулятору CB 12 л);
                    <br>• <code>RIG-UP</code> — режим монтажа/подтягивания цилиндров при подвеске СВП;
                    <br>• <code>SHUTDOWN</code> — плавный сброс давления из цилиндров и аккумуляторов в бак перед техническим обслуживанием и проверкой азота.</li>
                <li><b>Клапан подпитки «Stand Jump» <code>SJR (порт B9)</code>:</b> при включении соленоида <code>SOV-10 (SV9, канал 10DQ17.2)</code> редукционный клапан SJR подаёт пилотное давление <b>190–200 PSI (13,1–13,8 бар)</b> в линию управления PCC, что поднимает рабочее давление в цилиндрах противовеса (порт CB) с 1600 до <b>~1800–1900 PSI</b> для мягкого подъёма ниппеля при выходе из муфты.</li>
            </ul>
        </div>

        <div class="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-2.5">
            <div class="text-cyan-400 font-extrabold text-xs uppercase">Глава 3. Тормоза, трубный зажим PH-75, Shotpin и гидрозамки штропов</div>
            <ul class="list-disc pl-4 space-y-1.5 text-slate-300 text-xs">
                <li><b>Дисковые суппортные тормоза двигателей (<code>SOV-01 / SV1</code>):</b> редукционный клапан <code>PC1 (порт B1)</code> ограничивает давление в тормозных цилиндрах величиной <b>1500 PSI (103 бар)</b>.</li>
                <li><b>Трубный зажим TW Clamp (<code>SOV-06 / SV4</code>):</b> поршневая полость <code>CP</code> получает полное давление до 2000 PSI, а штоковая полость <code>CR</code> соединена через дифференциальный клапан <code>CNEC</code> с мультипликацией <b>CR = 2,7 × CP</b>. В момент зажима трубы клапан сбрасывает давление штоковой полости до <b>CR &lt; 100 PSI</b>, обеспечивая полное усилие обжатия замка (75 000 фут·фунт).</li>
                <li><b>Стопорный штифт Shotpin (<code>SV5</code>):</b> общая редукционная линия зажима <code>AR5 (порт C5)</code> настроена на <b>1000 PSI (69 бар)</b>, а предохранительный клапан выдвижения штифта в <code>порту B5</code> — на <b>400 PSI (27,6 бар)</b>, чтобы не повредить зубчатый венец PH-75 при несовпадении паза.</li>
                <li><b>Вращение PH-75 (<code>SOV-02 / SOV-03</code>):</b> предохранительные клапаны гидромотора вращения <code>RLA (порты A4 / B4)</code> настроены на <b>1700 PSI (117 бар)</b>.</li>
                <li><b>Наклон штропов Link Tilt (<code>SOV-07 / SOV-08 / SOV-09</code>):</b> 4 уравновешивающих гидрозамка (Load-Holding Valves) в портах <code>C1 и C2</code> настроены на <b>1500 PSI (103 бар)</b>. При включении <code>SOV-09 (SV8 FLOAT)</code> полости C1/C2 разгружаются на слив (0 PSI), и штропы свободно центрируются вертикально.</li>
            </ul>
        </div>

        <div class="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-2.5">
            <div class="text-purple-400 font-extrabold text-xs uppercase">Глава 4. Зарядка гидроаккумуляторов азотом (N2) и чистота масла</div>
            <ul class="list-disc pl-4 space-y-1.5 text-slate-300 text-xs">
                <li><b>Обязательное условие проверки азота:</b> замер и дозарядка пневмогидроаккумуляторов выполняются <b>ТОЛЬКО СУХИМ АЗОТОМ (N2)</b> при остановленной ГСУ и кране <code>MV</code> в положении <code>SHUTDOWN</code> (давление масла в гидросистеме = 0 PSI)! Применение кислорода или сжатого воздуха категорически запрещено (взрывоопасно!).</li>
                <li><b>Заводские уставки предзаряда азотом (при 21 °C):</b>
                    <br>• <b>Системный аккумулятор <code>SA</code> (объём 2 л):</b> <b>800 PSI (55,2 бар)</b>;
                    <br>• <b>Аккумулятор противовеса <code>CB</code> (объём 12 л):</b> <b>900 PSI (62,0 бар)</b>;
                    <br>• <b>Аккумулятор привода верхнего КШЦ <code>C4</code> (объём 0,5 л):</b> <b>800 PSI (55,2 бар)</b>.</li>
                <li><b>Требования к чистоте гидравлического масла (стандарт <code>SM00081R</code>):</b> класс чистоты не хуже <b>ISO 4406 16/13 (NAS 1638 класс 7)</b>, тонкость фильтрации напорного и сливного фильтров — 10 мкм. Замена фильтроэлементов — при срабатывании индикатора перепада или каждые 500 моточасов.</li>
            </ul>
        </div>

        <div class="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-2.5">
            <div class="text-rose-400 font-extrabold text-xs uppercase">Глава 5. Главный редуктор, узел сальника Washpipe (7500 PSI) и смазка</div>
            <ul class="list-disc pl-4 space-y-1.5 text-slate-300 text-xs">
                <li><b>Контроль зазоров главного вала и редуктора (Глава 8 SM00856):</b>
                    <br>• <b>Осевой люфт (Endplay) главного ствола:</b> <b>0,025–0,050 мм (0.001–0.002")</b> по часовому индикатору ИЧ;
                    <br>• <b>Боковой зазор зубьев главной передачи:</b> <b>0,30–0,51 мм (0.012–0.020")</b>;
                    <br>• <b>Максимально допустимая температура масла редуктора:</b> <b>200 °F (93,3 °C)</b>.</li>
                <li><b>Узел сальника грязевой трубы Washpipe (7500 PSI / 517 бар, SM01053):</b>
                    <br>• Гайка сальника и направляющая втулка имеют <b>ЛЕВУЮ РЕЗЬБУ (Left-Hand Thread)</b> — чтобы вращение ствола по часовой стрелке не откручивало узел!
                    <br>• <b>Регламент шприцевания:</b> каждые <b>10–12 часов (2 раза в смену)</b> подать ручным шприцем <b>3–4 качка</b> водостойкой безмыльной молибденовой смазки NLGI 2/3.
                    <br>• <b>Обкатка нового пакета манжет:</b> после замены набивки и затяжки крепежа обязательно прокрутить ствол на <b>50 об/мин в течение 1 минуты при нулевом давлении насоса (0 PSI)</b> для приработки губок манжет без пережога!</li>
            </ul>
        </div>

        <div class="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-2.5">
            <div class="text-amber-300 font-extrabold text-xs uppercase">Глава 6. Моменты затяжки, контровка проволокой (ASP00019) и износ штропов</div>
            <ul class="list-disc pl-4 space-y-1.5 text-slate-300 text-xs">
                <li><b>Разъёмные фланцевые хомуты (Split Flange Collars):</b> крепёжные винты под внутренний шестигранник являются <b>одноразовыми</b>. При сборке резьбу и опорный торец смазывают дисульфидом молибдена <code>Molykote Gn</code> и протягивают по кругу в несколько проходов моментом <b>251 ± 7 Н·м (185 ± 5 фут·фунт)</b>.</li>
                <li><b>Стандарт контровки проволокой (<code>ASP00019</code>):</b> применяется отожжённая нержавеющая проволока <b>AISI 302 / 304 диаметром 0,041"–0,062"</b>. В одну связку объединяют <b>не более 3 болтов</b> с натягом в сторону завинчивания, плотность скрутки — <b>6–12 витков на дюйм</b>. Повторное использование проволоки запрещено.</li>
                <li><b>Отбраковка кованых штропов элеватора (Forged Elevator Links, Глава 8 SM00856):</b> замер штангенциркулем и ультразвуковым толщиномером в верхнем и нижнем ушке (размер A — радиус ушка, размер B — толщина тела). При превышении таблицы минимальных сечений для 250 / 350 / 500 т штропы немедленно выводятся из эксплуатации (заварка и наплавка кованых штропов категорически запрещена!).</li>
            </ul>
        </div>
    </div>

    <div class="bg-slate-950 border border-emerald-500/40 rounded-2xl p-4">
        <div class="text-xs font-extrabold text-emerald-400 uppercase mb-2">Сводная таблица всех 10 электромагнитных клапанов (SOV-01..SOV-10) и портов манифольда</div>
        <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse text-xs">
                <thead>
                    <tr class="border-b border-slate-800 text-slate-400">
                        <th class="py-1.5 pr-2">Соленоид (Схема)</th>
                        <th class="py-1.5 pr-2">Канал WAGO</th>
                        <th class="py-1.5 pr-2">Исполнительный контур</th>
                        <th class="py-1.5 pr-2">Контр. порт и клапан</th>
                        <th class="py-1.5">Паспортная уставка давления</th>
                    </tr>
                </thead>
                <tbody class="divide-y divide-slate-900 text-slate-300">
                    <tr><td class="py-1.5 pr-2 font-bold text-white mono">SOV-01 (SV1)</td><td class="py-1.5 pr-2 mono text-cyan-300">10DQ16.0</td><td class="py-1.5 pr-2">Дисковые тормоза электродвигателей</td><td class="py-1.5 pr-2 mono">Порт B1 (клапан PC1)</td><td class="py-1.5 mono text-emerald-300">1500 PSI (103 бар)</td></tr>
                    <tr><td class="py-1.5 pr-2 font-bold text-white mono">SOV-02 (SV2A)</td><td class="py-1.5 pr-2 mono text-cyan-300">10DQ16.2</td><td class="py-1.5 pr-2">Вращение головки PH-75 влево (CCW)</td><td class="py-1.5 pr-2 mono">Порт A4 (клапан RLA)</td><td class="py-1.5 mono text-emerald-300">1700 PSI (117 бар)</td></tr>
                    <tr><td class="py-1.5 pr-2 font-bold text-white mono">SOV-03 (SV2B)</td><td class="py-1.5 pr-2 mono text-cyan-300">10DQ16.3</td><td class="py-1.5 pr-2">Вращение головки PH-75 вправо (CW)</td><td class="py-1.5 pr-2 mono">Порт B4 (клапан RLA)</td><td class="py-1.5 mono text-emerald-300">1700 PSI (117 бар)</td></tr>
                    <tr><td class="py-1.5 pr-2 font-bold text-white mono">SOV-04 (SV3A)</td><td class="py-1.5 pr-2 mono text-cyan-300">10DQ16.4</td><td class="py-1.5 pr-2">Закрытие верхнего КШЦ (IBOP Close)</td><td class="py-1.5 pr-2 mono">Порт C4 + реле PS-03</td><td class="py-1.5 mono text-emerald-300">1500 PSI (аккум. C4 = 800 PSI N2)</td></tr>
                    <tr><td class="py-1.5 pr-2 font-bold text-white mono">SOV-05 (SV3B)</td><td class="py-1.5 pr-2 mono text-cyan-300">10DQ16.5</td><td class="py-1.5 pr-2">Открытие верхнего КШЦ (IBOP Open)</td><td class="py-1.5 pr-2 mono">Порт C4</td><td class="py-1.5 mono text-emerald-300">1500 PSI (103 бар)</td></tr>
                    <tr><td class="py-1.5 pr-2 font-bold text-white mono">SOV-06 (SV4/SV5)</td><td class="py-1.5 pr-2 mono text-cyan-300">10DQ16.6</td><td class="py-1.5 pr-2">Зажим TW Clamp + штифт Shotpin</td><td class="py-1.5 pr-2 mono">CP/CR, C5 (AR5), B5</td><td class="py-1.5 mono text-emerald-300">C5=1000 PSI, B5=400 PSI, CR&lt;100 PSI</td></tr>
                    <tr><td class="py-1.5 pr-2 font-bold text-white mono">SOV-07 (SV6A)</td><td class="py-1.5 pr-2 mono text-cyan-300">10DQ16.7</td><td class="py-1.5 pr-2">Наклон штропов вперёд (Link Tilt)</td><td class="py-1.5 pr-2 mono">Порты C1/C2 (гидрозамки)</td><td class="py-1.5 mono text-emerald-300">1500 PSI (103 бар)</td></tr>
                    <tr><td class="py-1.5 pr-2 font-bold text-white mono">SOV-08 (SV6B)</td><td class="py-1.5 pr-2 mono text-cyan-300">10DQ17.0</td><td class="py-1.5 pr-2">Отвод штропов назад (Link Tilt Back)</td><td class="py-1.5 pr-2 mono">Порты C1/C2 (гидрозамки)</td><td class="py-1.5 mono text-emerald-300">1500 PSI (103 бар)</td></tr>
                    <tr><td class="py-1.5 pr-2 font-bold text-white mono">SOV-09 (SV8)</td><td class="py-1.5 pr-2 mono text-cyan-300">10DQ17.1</td><td class="py-1.5 pr-2">Плавающий возврат штропов (FLOAT 0°)</td><td class="py-1.5 pr-2 mono">Сброс C1/C2 в бак</td><td class="py-1.5 mono text-emerald-300">0 PSI (свободный центр)</td></tr>
                    <tr><td class="py-1.5 pr-2 font-bold text-white mono">SOV-10 (SV9)</td><td class="py-1.5 pr-2 mono text-cyan-300">10DQ17.2</td><td class="py-1.5 pr-2">Разгрузка резьбы Stand Jump</td><td class="py-1.5 pr-2 mono">Порт B9 (клапан SJR -> CB)</td><td class="py-1.5 mono text-emerald-300">B9=190–200 PSI (CB -> ~1850 PSI)</td></tr>
                </tbody>
            </table>
        </div>
    </div>
</div>
`,
                quiz: [].concat(
                    academyModules[4].quiz.slice(0, 4),
                    academyModules[5].quiz.slice(0, 4),
                    academyModules[6].quiz.slice(0, 4),
                    academyModules[7].quiz.slice(0, 4),
                    bonusMechanicQuestions
                )
            },
            exam_electrician: {
                id: 'exam_electrician',
                track: 'electrician',
                roleLabel: '⚡ Полный курс и экзамен • Электрик ЧРП и КИПиА (Теория → Стенд ЧРП → 20 вопросов)',
                access: 'FREE',
                title: 'Программа подготовки и экзамен Электрика ЧРП ABB ACS880 и Инженера КИПиА',
                pages: '16525241-MAN • 16990758-IDX • 11356418-IDX • MN406',
                desc: 'Полный профильный экзамен для электриков и инженеров АСУТП: предзаряд PC01 (15 А, 700 В, 350 В), разъединитель DSW01, параметры BCU AINF2, коды 3210/3220/2340, энкодеры и карта ПЛК WAGO.',
                simCourseId: 'course8',
                theoryHtml: `
<div class="space-y-5 text-xs sm:text-sm text-slate-300 leading-relaxed">
    <div class="bg-gradient-to-r from-cyan-500/15 via-slate-900 to-slate-950 border border-cyan-500/40 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
            <div class="text-[11px] font-extrabold text-cyan-400 uppercase tracking-wider">Полный учебный курс Электрика ЧРП и Инженера КИПиА • 16525241-MAN • 16990758-IDX • 11356418-IDX</div>
            <h3 class="text-base sm:text-lg font-black text-white mt-0.5">Часть 1. Теоретическая подготовка перед диагностикой ЧРП ABB ACS880 и сдачей экзамена (6 разделов)</h3>
            <p class="text-xs text-slate-400 mt-0.5">Изучите работу схемы предзаряда PC01, параметры блока BCU-12 (AINF2), коды аварий ЧРП ABB ACS880 и карту каналов ПЛК WAGO. Затем перейдите к <b>Лабораторному стенду ЧРП (Шаг 2)</b> и сдайте <b>Экзамен Электрика (20 вопросов)</b>.</p>
        </div>
        <span class="px-3 py-1.5 rounded-xl bg-cyan-500/20 border border-cyan-500/40 text-cyan-300 font-black text-xs shrink-0 mono">Порог сдачи: 80% (16/20)</span>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div class="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-2.5">
            <div class="text-cyan-400 font-extrabold text-xs uppercase">Глава 1. Силовая часть ЧРП ABB ACS880-104 (2×R8i) и плата предзаряда PC01</div>
            <ul class="list-disc pl-4 space-y-1.5 text-slate-300 text-xs">
                <li><b>Архитектура инвертора СВП:</b> шкаф <b>ABB ACS880-104-1170A-7 (690 В AC)</b> состоит из двух параллельно работающих силовых инверторных модулей <b>R8i</b>, подключённых к общей шине постоянного тока (DC Link) и управляемых единым блоком <b>BCU-12</b> по оптоволоконному кольцу DDCS.</li>
                <li><b>Назначение платы предзаряда <code>PC01</code>:</b> перед замыканием главного силового разъединителя <code>DSW01 (2000 А)</code> конденсаторные батареи обоих модулей R8i должны быть плавно заряжены без ударного броска тока. Плата <code>PC01</code> ограничивает ток предзаряда величиной <b>не более 15 А</b> за счёт ШИМ-регулирования и защищена быстродействующими предохранителями <b>F01–F04 (30 А, 1000 В)</b>.</li>
                <li><b>Порог включения <code>700 В DC</code> (выдержка 3 с):</b> когда напряжение на шине DC достигает <b>700 В DC</b> и удерживается не менее <b>3 секунд</b>, на плате PC01 загорается светодиод <code>PL01</code>, срабатывает реле <code>RL03</code> и даёт разрешение на включение контактора главного разъединителя <b>DSW01</b>.</li>
                <li><b>Защитное отключение при <code>&lt; 350 В DC</code>:</b> если при работе напряжение шины постоянного тока падает ниже <b>350 В DC</b>, реле RL03 мгновенно размыкается и отключает DSW01, предотвращая подачу полного сетевого тока на разряженные конденсаторы при восстановлении сети.</li>
            </ul>
        </div>

        <div class="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-2.5">
            <div class="text-amber-400 font-extrabold text-xs uppercase">Глава 2. Параметры блока управления BCU-12 (прошивка AINF2 v2.21)</div>
            <ul class="list-disc pl-4 space-y-1.5 text-slate-300 text-xs">
                <li><b>Сервисный пароль доступа:</b> для открытия защищённых системных групп параметров (группы 95 и 96) в параметр <b><code>96.02 Pass Code</code></b> вводится заводской код <b><code>00170708</code></b>.</li>
                <li><b>Идентификатор силовой сборки:</b> параметр <b><code>95.12 Type code / Rating ID = 7302</code></b> (задаёт конфигурацию двух параллельных модулей R8i 1170A-7). При неверном Rating ID инвертор блокируется по ошибке несоответствия силовых плат.</li>
                <li><b>Отключение контроля предохранителя-разъединителя:</b> в шкафах NOV с внешним предзарядом PC01 параметр <b><code>95.09 Fuse switch control</code></b> обязательно устанавливается в <b><code>OFF (0)</code></b>, иначе BCU выдаёт ложный отказ разомкнутого разъединителя.</li>
                <li><b>Темп разгона и торможения:</b> параметры <b><code>23.12 Acceleration time 1 = 6,0 с</code></b> и <b><code>23.13 Deceleration time 1 = 6,0 с</code></b> обеспечивают плавный набор и сброс оборотов без перенапряжения DC-шины.</li>
                <li><b>Сохранение изменений в энергонезависимую память:</b> после корректировки уставок необходимо установить <b><code>96.07 Parameter save manually = Save (1)</code></b>.</li>
            </ul>
        </div>

        <div class="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-2.5">
            <div class="text-rose-400 font-extrabold text-xs uppercase">Глава 3. Защитные пороги шины DC и расшифровка аварий ABB ACS880</div>
            <ul class="list-disc pl-4 space-y-1.5 text-slate-300 text-xs">
                <li><b>Номинальное напряжение звена DC:</b> при питании от сети <b>690 В AC</b> выпрямленное напряжение в звене постоянного тока составляет <b>U_dc = 1,35 × 690 ≈ 930–970 В DC</b>.</li>
                <li><b>Код <code>3210 DC Link Overvoltage (&gt; 1210 В DC)</code>:</b> перенапряжение шины постоянного тока свыше <b>1210 В DC</b>. Возникает при слишком резком сбросе оборотов тяжёлой бурильной колонны (генераторный режим двигателей) при неисправном тормозном прерывателе/резисторе или заниженном времени торможения <code>23.13</code>.</li>
                <li><b>Код <code>3220 DC Link Undervoltage (&lt; 461 В DC)</code>:</b> просадка напряжения шины DC ниже <b>461 В DC</b> (посадка дизель-генераторов буровой, обрыв одной из фаз питания или перегорание предохранителей F01–F04).</li>
                <li><b>Код <code>2310 Overcurrent</code>:</b> мгновенная перегрузка по выходному току (клин долота, короткое замыкание в кабеле или неверная автонастройка ID-Run).</li>
                <li><b>Код <code>2330 Earth Fault</code>:</b> утечка тока на землю в статоре двигателя или силовом кабеле (время срабатывания токовой дифференциальной защиты — <b>200 мкс</b>).</li>
                <li><b>Код <code>2340 Short Circuit</code> и расшифровка субкода <code>XXXY YYZZ</code>:</b> короткое замыкание силовых ключей IGBT. В субкоде цифра <b><code>Y</code></b> указывает номер параллельного модуля R8i (<code>1</code> или <code>2</code>), а <b><code>ZZ</code></b> — конкретную фазу (<code>U, V или W</code>).</li>
            </ul>
        </div>

        <div class="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-2.5">
            <div class="text-emerald-400 font-extrabold text-xs uppercase">Глава 4. Энкодеры обратной связи, модуль FEN-31 и режимы DTC</div>
            <ul class="list-disc pl-4 space-y-1.5 text-slate-300 text-xs">
                <li><b>Импульсный датчик скорости (Encoder):</b> на валу бурового электродвигателя установлен оптический инкрементальный энкодер <b>1024 имп/об (PPR)</b> типа <b>HTL (питание 15–24 В DC)</b> с комплементарными дифференциальными сигналами <code>A, A/, B, B/, Z, Z/</code>.</li>
                <li><b>Интерфейсный модуль <code>FEN-31</code>:</b> устанавливается в слот расширения блока BCU-12. Контролирует целостность пар сигналов энкодера; при обрыве экранированного кабеля или просадке питания 24 В формирует отказ <b><code>7301 / 7310 Encoder Fault</code></b>.</li>
                <li><b>Аварийный переход в бездатчиковый режим DTC (Sensorless Vector):</b> при выходе энкодера из строя во время бурения электрик может переключить обратную связь по скорости в группе 90/99 с модуля <code>FEN-31</code> на математическую модель прямого управления моментом <b>DTC без датчика (Open-Loop DTC)</b>, чтобы безопасно поднять инструмент и заменить энкодер (в режиме точного докрепления TORQUE точность удержания нулевых оборотов при этом снижается).</li>
            </ul>
        </div>

        <div class="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-2.5">
            <div class="text-purple-400 font-extrabold text-xs uppercase">Глава 5. Станция ПЛК WAGO 750-333 Profibus DP и карта каналов ввода-вывода</div>
            <ul class="list-disc pl-4 space-y-1.5 text-slate-300 text-xs">
                <li><b>Сеть Profibus DP:</b> связь между главным ПЛК, пультом бурильщика, клеммной коробкой СВП (<code>WAGO 750-333, Узел DP1 Node #10</code>) и инвертором ABB ACS880 (<code>Модуль FPBA-01, Node #5, телеграмма PPO5, скорость 1500 кбит/с</code>) осуществляется по экранированной витой паре RS-485 с терминаторами 220 Ом на концах линии.</li>
                <li><b>Ключевые дискретные входы узла WAGO (24 В DC, нормально замкнутые = 1 в норме):</b>
                    <br>• <code>10DI12.0 / 10DI12.1</code> — термоконтакты обмоток главных двигателей №1 и №2 (<code>1 = Норма</code>, <code>0 = Перегрев MOTOR OVERTEMP</code>);
                    <br>• <code>10DI12.2 / 10DI12.3</code> — реле перепада давления воздуха обдува <code>PS-01 / PS-02</code> (<code>1 = Обдув в норме</code>, <code>0 = BLOWER LOSS</code>);
                    <br>• <code>10DI12.4</code> — реле закрытия верхнего КШЦ <code>PS-03 (1500 PSI)</code> (<code>1 = IBOP CLOSED</code>, <code>0 = Открыт</code>);
                    <br>• <code>10DI12.5</code> — реле давления смазки редуктора <code>PS-04 (10 PSI)</code> (<code>1 = Давление в норме</code>, <code>0 = OIL PRESS LOSS</code>);
                    <br>• <code>10DI14.3 / 10DI14.7</code> — двухканальная цепь аварийного останова <code>E-STOP</code> категории 2 и категории 0.</li>
            </ul>
        </div>

        <div class="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-2.5">
            <div class="text-amber-300 font-extrabold text-xs uppercase">Глава 6. Взрывозащита ATEX Zone 2 и проверка изоляции мегаомметром</div>
            <ul class="list-disc pl-4 space-y-1.5 text-slate-300 text-xs">
                <li><b>Взрывозащищённые катушки соленоидов ATOS:</b> маркировка <b>Ex d IIC T6..T3 (24 В DC, ток ~1,1–1,5 А)</b>. Категорически запрещается снимать катушку с сердечника под напряжением 24 В или нарушать герметичность кабельных вводов Ex d.</li>
                <li><b>Правило измерения сопротивления изоляции (Мегаомметр 1000 В):</b> перед проверкой сопротивления изоляции силовых кабелей и статоров буровых электродвигателей Reliance (400 л.с., 575–600 В) <b>КАТЕГОРИЧЕСКИ ОБЯЗАТЕЛЬНО отсоединить кабельные наконечники от выходных клемм <code>U2, V2, W2</code> модулей инвертора R8i</b>! Подача 1000 В от мегаомметра на выходные клеммы инвертора пробивает IGBT-транзисторы.</li>
                <li><b>Норматив сопротивления изоляции статора:</b> при температуре 20 °C сопротивление изоляции относительно корпуса должно быть <b>не менее 100 МОм</b> (абсорбционный коэффициент K_абс = R_60 / R_15 ≥ 1,3). При снижении ниже 5–10 МОм требуется сушка обмоток и ревизия клеммной коробки.</li>
            </ul>
        </div>
    </div>

    <div class="bg-slate-950 border border-cyan-500/40 rounded-2xl p-4">
        <div class="text-xs font-extrabold text-cyan-400 uppercase mb-2">Сводная таблица диагностики ЧРП ABB ACS880 и каналов ПЛК WAGO (16525241-MAN / 11356418-IDX)</div>
        <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse text-xs">
                <thead>
                    <tr class="border-b border-slate-800 text-slate-400">
                        <th class="py-1.5 pr-2">Узел / Код / Параметр</th>
                        <th class="py-1.5 pr-2">Паспортное значение / Порог</th>
                        <th class="py-1.5">Инженерное назначение и действия при отказе</th>
                    </tr>
                </thead>
                <tbody class="divide-y divide-slate-900 text-slate-300">
                    <tr><td class="py-1.5 pr-2 font-bold text-white mono">Плата предзаряда PC01</td><td class="py-1.5 pr-2 mono text-emerald-300">≤15 А • Вкл: 700 В (3 с) • Выкл: &lt;350 В</td><td class="py-1.5">Заряжает DC-шину перед включением DSW01 (2000 А). Проверить предохранители F01–F04 (30 А, 1000 В).</td></tr>
                    <tr><td class="py-1.5 pr-2 font-bold text-white mono">BCU 96.02 / 95.12 / 95.09</td><td class="py-1.5 pr-2 mono text-cyan-300">00170708 / ID=7302 / 95.09=OFF</td><td class="py-1.5">Сервисный код доступа, конфигурация 2×R8i 1170A-7 и отключение контроля блок-контакта предохранителя.</td></tr>
                    <tr><td class="py-1.5 pr-2 font-bold text-white mono">Отказ 3210 / Отказ 3220</td><td class="py-1.5 pr-2 mono text-rose-300">&gt;1210 В DC / &lt;461 В DC</td><td class="py-1.5">3210 — рекуперация при резком торможении колонны; 3220 — просадка сети 690 В или обрыв предзаряда.</td></tr>
                    <tr><td class="py-1.5 pr-2 font-bold text-white mono">Отказ 2330 / Отказ 2340</td><td class="py-1.5 pr-2 mono text-amber-300">Утечка (200 мкс) / КЗ IGBT (XXXY YYZZ)</td><td class="py-1.5">В субкоде 2340: Y — номер модуля R8i (1 или 2), ZZ — фаза U/V/W. Отключить кабели от U2/V2/W2 перед меггером!</td></tr>
                    <tr><td class="py-1.5 pr-2 font-bold text-white mono">WAGO DP1 #10 (DI/DQ)</td><td class="py-1.5 pr-2 mono text-emerald-300">10DI12.0..5 • 10DQ16.0..17.2</td><td class="py-1.5">Дискретные входы защит (1 = норма) и выходы 24 В DC на 10 взрывозащищённых соленоидов ATOS Ex d.</td></tr>
                </tbody>
            </table>
        </div>
    </div>
</div>
`,
                quiz: [].concat(
                    academyModules[8].quiz.slice(0, 4),
                    academyModules[9].quiz.slice(0, 4),
                    academyModules[10].quiz.slice(0, 4),
                    academyModules[11].quiz.slice(0, 4),
                    bonusElectricianQuestions
                )
            },
            exam_supervisor: {
                id: 'exam_supervisor',
                track: 'all',
                roleLabel: '🏆 Профильный экзамен • Супервайзер / Буровой мастер / Инструктор (25 вопросов)',
                access: 'FREE',
                title: 'Комплексный аттестационный экзамен ИТР: Буровой мастер / Супервайзер СВП TDS-11SA (25 вопросов)',
                pages: 'Полный комплект документации 11395000-MAN Ред. 04 • 11457000-REP',
                desc: 'Междисциплинарный экзамен высшего уровня сложности (25 вопросов): управление бурением и ГНВП, гидравлические уставки манифольда, диагностика ЧРП ABB ACS880 и арктический регламент -60 °C.',
                simCourseId: 'course9',
                theoryHtml: `<div class="bg-slate-950 border border-rose-500/50 rounded-2xl p-4 text-xs text-slate-300">Междисциплинарный экзамен для <b>Буровых мастеров, Супервайзеров и Инструкторов УКК (25 вопросов)</b>. Проходной балл — <b>80% (20 из 25)</b>.</div>`,
                quiz: [].concat(
                    masterExamModule.quiz,
                    bonusDrillerQuestions.slice(0, 2),
                    bonusMechanicQuestions.slice(0, 2),
                    bonusElectricianQuestions.slice(0, 1)
                )
            }
        };
