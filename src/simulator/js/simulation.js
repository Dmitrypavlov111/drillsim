// =========================================================================
// simulation.js — реконструирован из index.html (строки 8965–10041)
// Физическое ядро: стрелочные приборы (drawAnalogGauge), модель updateSimulation(dt), консоль пульта (renderConsoleDOM), сцена вышки (drawRigScene), главный цикл requestAnimationFrame.
// =========================================================================
function resizeRigCanvas() {
    if (!rigCanvas || !rigCanvas.parentElement) return;
    const rect = rigCanvas.parentElement.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
        rigCanvas.width = Math.round(rect.width);
        rigCanvas.height = Math.round(rect.height);
    }
}
window.addEventListener('resize', resizeRigCanvas);

// --- ОТРИСОВКА ОРИГИНАЛЬНЫХ СТРЕЛОЧНЫХ ПРИБОРОВ ПУЛЬТА БУРИЛЬЩИКА NOV ---
function drawAnalogGauge(ctx, value, maxVal, title, unit, limitMarker, dangerStart, accentColor) {
    const w = ctx.canvas.width;
    const h = ctx.canvas.height;
    const cx = w / 2;
    const cy = h / 2 + 4;
    const r = Math.min(w, h) * 0.43;

    ctx.clearRect(0, 0, w, h);

    // Металлический ободок и темный циферблат
    ctx.beginPath();
    ctx.arc(cx, cy, r + 6, 0, Math.PI * 2);
    ctx.fillStyle = '#1e293b';
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = '#64748b';
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = '#0b1120';
    ctx.fill();

    const startAng = Math.PI * 0.75;
    const totalSweep = Math.PI * 1.5;

    // Зелёная рабочая зона до текущей уставки (limitMarker) и красная зона превышения
    if (typeof limitMarker === 'number' && limitMarker > 0 && limitMarker < maxVal) {
        const limAng = startAng + (limitMarker / maxVal) * totalSweep;
        ctx.beginPath();
        ctx.arc(cx, cy, r - 5, startAng, limAng);
        ctx.strokeStyle = 'rgba(34, 197, 94, 0.55)';
        ctx.lineWidth = 5;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(cx, cy, r - 5, limAng, startAng + totalSweep);
        ctx.strokeStyle = 'rgba(239, 68, 68, 0.72)';
        ctx.lineWidth = 5;
        ctx.stroke();
    } else if (typeof dangerStart === 'number' && dangerStart < maxVal) {
        const dAng = startAng + (dangerStart / maxVal) * totalSweep;
        ctx.beginPath();
        ctx.arc(cx, cy, r - 5, startAng, dAng);
        ctx.strokeStyle = 'rgba(34, 197, 94, 0.45)';
        ctx.lineWidth = 4.5;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(cx, cy, r - 5, dAng, startAng + totalSweep);
        ctx.strokeStyle = 'rgba(239, 68, 68, 0.72)';
        ctx.lineWidth = 5;
        ctx.stroke();
    }

    // Деления и оцифровка шкалы
    const majorSteps = maxVal === 80 ? 8 : 5;
    for (let i = 0; i <= majorSteps * 2; i++) {
        const frac = i / (majorSteps * 2);
        const ang = startAng + frac * totalSweep;
        const isMajor = i % 2 === 0;
        const rOut = r - 4;
        const rIn = r - (isMajor ? 12 : 8);

        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(ang) * rIn, cy + Math.sin(ang) * rIn);
        ctx.lineTo(cx + Math.cos(ang) * rOut, cy + Math.sin(ang) * rOut);
        ctx.strokeStyle = isMajor ? '#e2e8f0' : '#64748b';
        ctx.lineWidth = isMajor ? 1.8 : 1;
        ctx.stroke();

        if (isMajor) {
            const num = Math.round(frac * maxVal);
            const tx = cx + Math.cos(ang) * (r - 21);
            const ty = cy + Math.sin(ang) * (r - 21);
            ctx.fillStyle = '#cbd5e1';
            ctx.font = 'bold 9px JetBrains Mono, monospace';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(String(num), tx, ty);
        }
    }

    // Яркий жёлтый треугольник-указатель текущей уставки ограничения (DRILL LIMIT / MAKEUP)
    if (typeof limitMarker === 'number' && limitMarker >= 0) {
        const limFrac = Math.max(0, Math.min(1, limitMarker / maxVal));
        const lAng = startAng + limFrac * totalSweep;
        const tipR = r - 11;
        const baseR = r - 1;
        const spread = 0.085;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(lAng) * tipR, cy + Math.sin(lAng) * tipR);
        ctx.lineTo(cx + Math.cos(lAng - spread) * baseR, cy + Math.sin(lAng - spread) * baseR);
        ctx.lineTo(cx + Math.cos(lAng + spread) * baseR, cy + Math.sin(lAng + spread) * baseR);
        ctx.closePath();
        ctx.fillStyle = '#facc15';
        ctx.fill();
        ctx.lineWidth = 1;
        ctx.strokeStyle = '#78350f';
        ctx.stroke();
    }

    // Подпись внутри шкалы
    ctx.fillStyle = '#94a3b8';
    ctx.font = 'bold 8px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(title, cx, cy - r * 0.28);

    // Цифровое окно внизу прибора
    ctx.fillStyle = '#111827';
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(cx - 26, cy + r * 0.34, 52, 16, 4);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = accentColor || '#34d399';
    ctx.font = 'bold 10px JetBrains Mono, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const formatted = maxVal === 80 ? value.toFixed(1) : String(Math.round(value));
    ctx.fillText(`${formatted}`, cx, cy + r * 0.34 + 8.5);

    // Стрелка прибора
    const clampedVal = Math.max(0, Math.min(maxVal, value));
    const needleAng = startAng + (clampedVal / maxVal) * totalSweep;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(needleAng);
    ctx.beginPath();
    ctx.moveTo(-8, -2);
    ctx.lineTo(r - 10, 0);
    ctx.lineTo(-8, 2);
    ctx.closePath();
    ctx.fillStyle = '#f97316';
    ctx.fill();
    ctx.restore();

    ctx.beginPath();
    ctx.arc(cx, cy, 5, 0, Math.PI * 2);
    ctx.fillStyle = '#e2e8f0';
    ctx.fill();
}

// --- ФИЗИЧЕСКАЯ МОДЕЛЬ ВЕРХНЕГО ПРИВОДА TDS-11SA, ГИДРАВЛИКИ И ЧРП ABB ACS880 ---
let breakoutCooldown = 0;

function updateSimulation(dt) {
    if (breakoutCooldown > 0) breakoutCooldown = Math.max(0, breakoutCooldown - dt);

    // 1. Гидростанция HPU (канал SA = 2000 PSI, клапан разгрузки UV1)
    const targetHyd = (state.hpuOn && !state.estop) ? 2000 : 0;
    state.hydSystemPsi += (targetHyd - state.hydSystemPsi) * Math.min(1, dt * 3.5);
    if (state.hydSystemPsi < 5) state.hydSystemPsi = 0;

    // 2. Смазка редуктора (насос PF, реле PS-04 < 10 PSI)
    let targetLube = 0;
    if (state.tdsEnabled && state.hpuOn && !state.estop) {
        targetLube = state.faults.oilLoss ? 5 : 22;
    }
    state.lubeOilPsi += (targetLube - state.lubeOilPsi) * Math.min(1, dt * 3.0);
    if (state.lubeOilPsi < 0.5) state.lubeOilPsi = 0;

    // 3. Плавная кинематика отклонения штропов PH-75 (Link Tilt)
    const tiltTargets = { FLOAT: 0, DERRICK: 35, MOUSEHOLE: 55, DRILLBACK: -25 };
    const targetTiltDeg = tiltTargets[state.linkTiltState] || 0;
    state.linkAngleDeg += (targetTiltDeg - state.linkAngleDeg) * Math.min(1, dt * 5.0);

    // 4. Гидравлика промывки (буровой насос №1 и защита от закрытого КШЦ)
    if (state.mudPumpOn) {
        if (state.upperIbopClosed || state.lowerIbopClosed) {
            state.standpipePsi += dt * 4200;
            if (state.standpipePsi >= 4850) {
                state.standpipePsi = 4950;
                state.mudPumpOn = false;
                triggerMistake(
                    'АВАРИЯ МАНИФОЛЬДА (4950 PSI): Подача раствора в закрытый шаровой кран КШЦ! Сработал предохранительный клапан бурового насоса.',
                    state.upperIbopClosed ? ['btnIbopOpen'] : ['btnManualLowerIbop']
                );
            }
        } else {
            const nominalSpp = (state.mudPumpSpm / 80) * 2550 + state.wobTons * 14;
            state.standpipePsi += (nominalSpp - state.standpipePsi) * Math.min(1, dt * 3.2);
        }
    } else {
        state.standpipePsi += (0 - state.standpipePsi) * Math.min(1, dt * 4.0);
        if (state.standpipePsi < 8) state.standpipePsi = 0;
    }

    // 5. Нагрузка на крюке (Hookload) и нагрузка на долото (WOB)
    if (state.slipsSet) {
        state.wobTons = 0.0;
        const standMass = state.standInElevator ? 2.2 : 0;
        const sjRelief = state.standJump ? -1.2 : 0;
        state.hookloadTons = Math.max(12.0, 16.0 + standMass + sjRelief);
    } else {
        const totalStringWeight = 146.0 + (state.standInElevator ? 2.2 : 0);
        if (state.bitDepth >= state.holeDepth - 0.005 && (state.slackOffMeters || 0) > 0) {
            state.wobTons = Math.min(34.0, state.slackOffMeters * 32.0);
        } else {
            state.wobTons = 0.0;
        }
        state.hookloadTons = Math.max(16.0, totalStringWeight - state.wobTons);
    }

    // 6. Честная автоматика дисковых тормозов электродвигателей (BRAKE AUTO, стр. 4-8)
    const driveReady = state.tdsEnabled && state.hpuOn && !state.estop && !state.faults.vfdFault && !state.faults.overtemp && !state.faults.oilLoss;

    if (!state.estop && state.hpuOn && state.brakeAuto) {
        const wantsToSpin = driveReady && state.direction !== 'OFF' && (
            (state.mode === 'DRILL' && state.rpmSetpoint > 0) ||
            (state.mode === 'SPIN' && !state.spinStalled) ||
            (state.mode === 'TORQUE')
        );
        if (wantsToSpin) {
            state.brakeEngaged = false;
        } else if (Math.abs(state.actualRpm) <= 1.2) {
            state.brakeEngaged = true;
        }
    } else if (state.estop || !state.hpuOn) {
        state.brakeEngaged = true;
    }

    // 7. Расчет частоты вращения (RPM) и логичного крутящего момента (kft·lb) по кривой 800 л.с.
    let targetRpm = 0;
    let targetTrq = 0;
    const rampRate = 38.0; // Рампа ЧРП ABB ACS880 = 6 с (228 об/мин / 6 с = 38 об/мин/с)

    if (!driveReady || state.direction === 'OFF') {
        targetRpm = 0;
        const decel = state.brakeEngaged ? 95.0 : rampRate;
        if (Math.abs(state.actualRpm) <= decel * dt) {
            state.actualRpm = 0;
        } else {
            state.actualRpm -= Math.sign(state.actualRpm) * decel * dt;
        }
        state.actualTorque += (0 - state.actualTorque) * Math.min(1, dt * 8.0);
        if (state.actualTorque < 0.08) state.actualTorque = 0;
        state.torqueReason = state.brakeEngaged
            ? 'Привод остановлен (тормоз зажат)'
            : 'Вал остановлен (холостое ожидание, тормоз отпущен)';
    } else if (state.brakeEngaged) {
        // РАБОТА ЧРП НА ЗАЖАТЫЙ ДИСКОВЫЙ ТОРМОЗ (BRAKE ON):
        // Суппорты (1500 PSI) удерживают вал (0 об/мин), а инвертор ABB ACS880 развивает крутящий момент!
        const decel = 95.0;
        if (Math.abs(state.actualRpm) <= decel * dt) {
            state.actualRpm = 0;
        } else {
            state.actualRpm -= Math.sign(state.actualRpm) * decel * dt;
        }

        if (state.mode === 'DRILL') {
            if (state.rpmSetpoint > 0) {
                const stallCap = Math.min(state.drillTorqueLimit, 37.5);
                const climbRate = Math.max(9.0, (state.rpmSetpoint / 100) * 18.0);
                state.actualTorque = Math.min(stallCap, state.actualTorque + climbRate * dt);
                state.torqueReason = `⚠️ ТОРМОЗ ЗАЖАТ (BRAKE ON): Вращения нет (0 об/мин), рост момента на тормозе (${state.actualTorque.toFixed(1)} / ${stallCap.toFixed(1)} kft·lb)`;
            } else {
                state.actualTorque += (0 - state.actualTorque) * Math.min(1, dt * 7.0);
                if (state.actualTorque < 0.08) state.actualTorque = 0;
                state.torqueReason = `Направление ${state.direction} задано при зажатом тормозе (задайте TDS RPM для нагрузки)`;
            }
        } else if (state.mode === 'SPIN') {
            state.actualTorque = Math.min(7.2, state.actualTorque + 10.0 * dt);
            state.torqueReason = `⚠️ ТОРМОЗ ЗАЖАТ (BRAKE ON): Вращения SPIN нет (0 об/мин), момент ЧРП ${state.actualTorque.toFixed(1)} kft·lb`;
        } else if (state.mode === 'TORQUE') {
            const trqCap = state.direction === 'REVERSE' ? Math.min(60.0, state.makeupTorqueLimit * 1.25) : state.makeupTorqueLimit;
            state.actualTorque = Math.min(trqCap, state.actualTorque + 14.0 * dt);
            state.torqueReason = `⚠️ ТОРМОЗ ЗАЖАТ (BRAKE ON): Вал заблокирован тормозом (0 об/мин), момент ${state.actualTorque.toFixed(1)} kft·lb`;
        }
    } else if (state.mode === 'DRILL') {
        const sign = state.direction === 'FORWARD' ? 1 : -1;
        targetRpm = sign * state.rpmSetpoint;
        const diffRpm = targetRpm - state.actualRpm;
        const maxStep = rampRate * dt;
        if (Math.abs(diffRpm) <= maxStep) state.actualRpm = targetRpm;
        else state.actualRpm += Math.sign(diffRpm) * maxStep;

        const absRpm = Math.abs(state.actualRpm);
        if (absRpm < 0.5) {
            targetTrq = 0;
            state.torqueReason = 'Ожидание задания оборотов рукояткой TDS RPM';
        } else if (state.slipsSet) {
            if (state.threadMakeUpPct > 0) {
                targetTrq = Math.min(state.drillTorqueLimit, 9.5 + (absRpm / 228) * 8.0);
                state.torqueReason = '⚠️ ВНИМАНИЕ: Вращение бурильной трубы в зажатых клиньях ПКР!';
            } else {
                targetTrq = 0.5 + (absRpm / 228) * 0.4;
                state.torqueReason = 'Холостое вращение ствола вертлюга (труба в клиньях ПКР)';
            }
        } else {
            const stringDrag = 3.4 + (absRpm / 228) * 2.1 + (state.mudPumpOn ? 0.8 : 0);
            const bitLoadTrq = state.wobTons * 1.15;
            const demandTrq = stringDrag + bitLoadTrq;

            // Паспортная кривая 800 л.с. (Рис. 2-2 мануала): полка 37.5 kft·lb до 114 об/мин, далее гипербола 800 л.с.
            const powerCurveMax = absRpm <= 114 ? 37.5 : (800 * 5.252) / absRpm;
            const activeLimit = Math.min(state.drillTorqueLimit, powerCurveMax);

            if (demandTrq >= activeLimit) {
                targetTrq = activeLimit;
                state.actualRpm *= (1 - Math.min(0.35, dt * 1.8));
                state.torqueReason = powerCurveMax < state.drillTorqueLimit
                    ? `Ограничение по кривой мощности 800 л.с. (${powerCurveMax.toFixed(1)} kft·lb)`
                    : `Ограничение момента уставкой DRILL LIMIT (${state.drillTorqueLimit.toFixed(1)} kft·lb)`;
            } else {
                targetTrq = demandTrq;
                state.torqueReason = state.wobTons > 0.3
                    ? `Бурение на забое (WOB ${state.wobTons.toFixed(1)} т + трение колонны)`
                    : 'Свободное вращение колонны и промывка в скважине';
            }

            // Механическое углубление забоя при бурении
            if (state.direction === 'FORWARD' && absRpm > 20 && state.wobTons > 0.5 && state.mudPumpOn) {
                const rop = (absRpm / 110) * (state.wobTons / 12) * 0.022 * dt;
                state.holeDepth += rop;
                state.bitDepth = state.holeDepth;
                state.slackOffMeters = Math.max(0, state.slackOffMeters - rop * 0.25);
            }
        }
        state.actualTorque += (targetTrq - state.actualTorque) * Math.min(1, dt * 6.0);
    } else if (state.mode === 'SPIN') {
        const nearRotorStump = state.blockHeight >= 1.2 && state.blockHeight <= state.stumpHeight + 0.5;
        const nearStandTop = state.standInElevator && state.blockHeight >= 25.4 && state.blockHeight <= 28.2;
        const engagedWithBox = nearRotorStump || nearStandTop || state.threadMakeUpPct > 0;

        if (state.direction === 'FORWARD') {
            if (!engagedWithBox) {
                state.actualRpm += (35 - state.actualRpm) * Math.min(1, dt * 5);
                state.actualTorque += (0.5 - state.actualTorque) * Math.min(1, dt * 6);
                state.torqueReason = 'Холостое вращение SPIN (подведите ниппель к муфте)';
            } else if (state.threadMakeUpPct < 92 && !state.spinStalled) {
                state.actualRpm += (35 - state.actualRpm) * Math.min(1, dt * 6);
                state.actualTorque += (2.3 - state.actualTorque) * Math.min(1, dt * 6);
                state.threadMakeUpPct = Math.min(92, state.threadMakeUpPct + 24 * dt);
                state.torqueReason = `Свинчивание резьбы замка в режиме SPIN (${Math.round(state.threadMakeUpPct)}%)`;
                if (state.threadMakeUpPct >= 92) {
                    state.spinStalled = true;
                    state.actualTorque = 4.0;
                    audio.playHydraulicClunk();
                    addLog('SPIN (FC37): Упорные уступы замка сомкнулись (лимит SPIN = 4.0 kft·lb, 92%). Перейдите в TORQUE + TW CLAMP для докрепления!', 'ok');
                }
            } else {
                state.actualRpm += (0 - state.actualRpm) * Math.min(1, dt * 10);
                state.actualTorque += (4.0 - state.actualTorque) * Math.min(1, dt * 5);
                state.torqueReason = 'Уступы замка сомкнулись (лимит SPIN 4.0 kft·lb • FC37) — требуется докрепление TORQUE';
            }
        } else if (state.direction === 'REVERSE') {
            if (state.connectionTorqued) {
                state.actualRpm = 0;
                state.actualTorque += (4.0 - state.actualTorque) * Math.min(1, dt * 6);
                state.torqueReason = 'Упор в затянутый замок (лимит SPIN 4.0 kft·lb) — сначала сорвите резьбу в TORQUE!';
            } else if (state.threadMakeUpPct > 0) {
                state.actualRpm += (-35 - state.actualRpm) * Math.min(1, dt * 6);
                const spinOutTrq = state.standJump ? 1.5 : 3.4;
                state.actualTorque += (spinOutTrq - state.actualTorque) * Math.min(1, dt * 6);
                state.threadMakeUpPct = Math.max(0, state.threadMakeUpPct - 26 * dt);
                state.torqueReason = state.standJump
                    ? `Развинчивание с разгрузкой Stand Jump (${Math.round(state.threadMakeUpPct)}%)`
                    : `Развинчивание замка в режиме SPIN (${Math.round(state.threadMakeUpPct)}%)`;
                if (state.threadMakeUpPct <= 0) {
                    state.threadMakeUpPct = 0;
                    addLog('SPIN: Резьбовое соединение полностью развинчено (0%). Нажмите OFF.', 'ok');
                }
            } else {
                state.actualRpm += (-35 - state.actualRpm) * Math.min(1, dt * 5);
                state.actualTorque += (0.5 - state.actualTorque) * Math.min(1, dt * 6);
                state.torqueReason = 'Ниппель полностью вышел из муфты (0%) — нажмите OFF';
            }
        }
    } else if (state.mode === 'TORQUE') {
        if (state.direction === 'FORWARD') {
            if (state.threadMakeUpPct < 92) {
                state.actualRpm = 12;
                state.actualTorque += (3.0 - state.actualTorque) * Math.min(1, dt * 6);
                state.threadMakeUpPct = Math.min(92, state.threadMakeUpPct + 20 * dt);
                state.torqueReason = `Доворот резьбы до уступов (${Math.round(state.threadMakeUpPct)}%)`;
            } else if (!state.connectionTorqued) {
                state.actualRpm = 3;
                // FC37: рампа докрепления 5.0 kft·lb/сек (4 сек от 4 до 24 kft·lb), макс. 50.0 kft·lb
                const makeupTarget = Math.min(50.0, state.makeupTorqueLimit);
                state.actualTorque = Math.min(makeupTarget, Math.max(4.0, state.actualTorque) + 5.0 * dt);
                const ratio = (state.actualTorque - 4.0) / Math.max(1, makeupTarget - 4.0);
                state.threadMakeUpPct = Math.min(100, 92 + Math.max(0, ratio) * 8);
                state.torqueReason = `Рампа докрепления FC37 (+5 kft·lb/с): ${state.actualTorque.toFixed(1)} / ${makeupTarget.toFixed(1)} kft·lb`;
                if (state.actualTorque >= makeupTarget - 0.1) {
                    state.actualTorque = makeupTarget;
                    state.threadMakeUpPct = 100;
                    state.connectionTorqued = true;
                    state.successfulTorque = true;
                    state.lastJointMakeupTrq = makeupTarget;
                    state.actualRpm = 0;
                    audio.playHydraulicClunk();
                    addLog(`TORQUE (FC37 TOP OF RAMP): Замок докреплён моментом ${makeupTarget.toFixed(1)} кфут·фунт (100%)! Переведите в OFF и отпустите TW CLAMP.`, 'ok');
                }
            } else {
                state.actualRpm = 0;
                state.actualTorque += (state.makeupTorqueLimit - state.actualTorque) * Math.min(1, dt * 6);
                state.torqueReason = `Удержание момента докрепления ${state.makeupTorqueLimit.toFixed(1)} kft·lb — нажмите OFF`;
            }
        } else if (state.direction === 'REVERSE') {
            if (state.connectionTorqued && breakoutCooldown <= 0) {
                // FC37: рампа раскрепления 10.0 kft·lb/сек до 160% длительного момента (60.0 kft·lb)
                const maxBreakoutCap = 60.0;
                const neededBreakout = state.lastJointMakeupTrq * 1.12;
                state.actualRpm = -2;
                state.actualTorque = Math.min(maxBreakoutCap, Math.max(4.0, state.actualTorque) + 10.0 * dt);
                state.torqueReason = `Раскрепление (срыв) замка: ${state.actualTorque.toFixed(1)} kft·lb (пик срыва ${neededBreakout.toFixed(1)} kft·lb)`;

                if (state.actualTorque >= neededBreakout) {
                    state.connectionTorqued = false;
                    state.threadMakeUpPct = 88;
                    breakoutCooldown = 0.8;
                    audio.playHydraulicClunk();
                    addLog(`TORQUE: Замок сорван при пиковом моменте ${neededBreakout.toFixed(1)} кфут·фунт! Нажмите OFF, разомкните TW CLAMP, затем включите STAND JUMP и SPIN.`, 'ok');
                } else if (state.actualTorque >= maxBreakoutCap - 0.05 && maxBreakoutCap < neededBreakout) {
                    state.actualRpm = 0;
                    state.torqueReason = `Достигнут предел 125% MAKEUP (${maxBreakoutCap.toFixed(1)} kft·lb) — увеличьте MAKEUP LIMIT!`;
                }
            } else {
                state.actualRpm = -5;
                state.actualTorque += (2.6 - state.actualTorque) * Math.min(1, dt * 6);
                state.threadMakeUpPct = Math.max(78, state.threadMakeUpPct - 4 * dt);
                state.torqueReason = 'Резьба сорвана! Переведите в OFF, снимите TW CLAMP и включите STAND JUMP + SPIN';
            }
        }
    }

    // Вращение полос на стволе для анимации
    state.spindleAngle = (state.spindleAngle + state.actualRpm * 6.0 * dt) % 360;

    // --- ТАЙМЕРЫ РЕАЛЬНОГО ПЛК SIEMENS STEP 7 (TD umud / 30177390.s7p) ---
    // FC68 T8: 5-секундный таймер FLOAT перед разрешением вращения PH-75
    if (state.linkTiltState === 'FLOAT') {
        state.ltFloatTimer = Math.min(5.0, (state.ltFloatTimer || 0) + dt);
    } else {
        state.ltFloatTimer = 0.0;
    }
    // FC54 T15/T16: каскадный пуск вентиляторов охлаждения (+2 с Левый, +4 с Правый)
    if (state.tdsEnabled && !state.estop) {
        state.blowerStartTimer = (state.blowerStartTimer || 0) + dt;
        if (!state.blowerLeftOn && state.blowerStartTimer >= 2.0) {
            state.blowerLeftOn = true;
            addLog('FC54 (T15 — 2 с): Левый вентилятор обдува электродвигателя запущен.', 'info');
        }
        if (!state.blowerRightOn && state.blowerStartTimer >= 4.0) {
            state.blowerRightOn = true;
            addLog('FC54 (T16 — 4 с): Правый вентилятор обдува электродвигателя запущен.', 'info');
        }
    }
    // FC64 T14: импульсный доворот головки PH-75 при поиске отверстия стопорного штифта
    if (state.twJogTimer > 0) {
        state.twJogTimer = Math.max(0, state.twJogTimer - dt);
        const pulseOn = (Math.floor(state.twJogTimer * 1000) % 500) < 200;
        if (pulseOn) {
            state.phAngleDeg = (state.phAngleDeg + 12 * dt + 360) % 360;
        }
    }
    // FC36 T39: ограничитель мощности 810 HP (HP = RPM * Torque_ft_lb / 5250)
    if (state.mode === 'DRILL' && state.tdsEnabled && !state.brakeEngaged && Math.abs(state.actualRpm) > 10) {
        const currentHp = (Math.abs(state.actualRpm) * state.actualTorque * 1000) / 5252;
        if (currentHp > 810) {
            state.hpExceedTimer = (state.hpExceedTimer || 0) + dt;
            if (state.hpExceedTimer >= 60.0) {
                if (!state.hpLimiterActive) {
                    state.hpLimiterActive = true;
                    addLog('FC36 (T39 — 60 с): Превышена мощность 810 HP! Включено автоснижение оборотов (5 RPM/с).', 'warn');
                }
                state.actualRpm = Math.sign(state.actualRpm) * Math.max(0, Math.abs(state.actualRpm) - 5.0 * dt);
            }
        } else {
            state.hpExceedTimer = Math.max(0, (state.hpExceedTimer || 0) - dt * 2);
            state.hpLimiterActive = false;
        }
    } else {
        state.hpExceedTimer = 0;
        state.hpLimiterActive = false;
    }
    // FC61: автотормоз при аварии ЧРП и скорости < 10 RPM
    if (state.faults.vfdFault && Math.abs(state.actualRpm) < 10) {
        state.brakeEngaged = true;
        state.brakeFaultLatch = true;
    }

    // Тревожная сирена и 5-минутный таймер квитирования (FC81 T2)
    const hydAlarm = state.tdsEnabled && (!state.hpuOn || state.hydSystemPsi < 1200);
    const oilAlarm = state.faults.oilLoss || (state.tdsEnabled && state.hpuOn && state.lubeOilPsi < 10);
    const anyAlarm = hydAlarm || oilAlarm || state.faults.blowerLoss || state.faults.overtemp || state.faults.vfdFault || state.faults.kick;
    if (!anyAlarm) {
        state.alarmSilenced = false;
        state.alarmSilenceTimer = 0;
    } else if (state.alarmSilenced && state.alarmSilenceTimer > 0) {
        state.alarmSilenceTimer = Math.max(0, state.alarmSilenceTimer - dt);
        if (state.alarmSilenceTimer <= 0) {
            state.alarmSilenced = false;
            addLog('FC81 (T2 — 5 мин): Истёк таймер тишины, авария активна — сирена включена повторно!', 'warn');
        }
    }
    const sirenOn = anyAlarm && !state.alarmSilenced;

    audio.updateContinuous(state.tdsEnabled, Math.abs(state.actualRpm), state.mudPumpOn, sirenOn);
    evaluateCourseProgress();
}

// --- ОБНОВЛЕНИЕ ВСЕХ ЛАМП, КНОПОК, ТЕЛЕМЕТРИИ И СТРЕЛОЧНЫХ ПРИБОРОВ ПУЛЬТА ---
function renderConsoleDOM() {
    const lc = state.lampCheckActive;

    // Статусы над холстом буровой шахты
    const vfdEl = document.getElementById('statVfd');
    if (state.estop || state.faults.vfdFault) {
        vfdEl.textContent = 'АВАРИЯ ЧРП (ОТКЛ)';
        vfdEl.className = 'mono font-bold text-red-400';
    } else {
        vfdEl.textContent = state.tdsEnabled ? '780 В (АКТИВЕН)' : '780 В (ГОТОВ)';
        vfdEl.className = 'mono font-bold text-emerald-400';
    }

    const uIbop = document.getElementById('statUpperIbop');
    uIbop.textContent = state.upperIbopClosed ? 'ЗАКРЫТ' : 'ОТКРЫТ';
    uIbop.className = `mono font-bold ${state.upperIbopClosed ? 'text-amber-400' : 'text-emerald-400'}`;

    const lIbop = document.getElementById('statLowerIbop');
    lIbop.textContent = state.lowerIbopClosed ? 'ЗАКРЫТ' : 'ОТКРЫТ';
    lIbop.className = `mono font-bold ${state.lowerIbopClosed ? 'text-amber-400' : 'text-emerald-400'}`;
    const lIbopBtn = document.getElementById('lblLowerIbopBtn');
    lIbopBtn.textContent = state.lowerIbopClosed ? 'ЗАКРЫТ' : 'ОТКРЫТ';
    lIbopBtn.className = state.lowerIbopClosed ? 'text-amber-400 font-bold' : 'text-emerald-400 font-bold';

    const tiltLabels = {
        FLOAT: 'ЦЕНТР (FLOAT)',
        DERRICK: 'К ВЕРХОВОМУ (+35°)',
        MOUSEHOLE: 'К ШУРФУ (+55°)',
        DRILLBACK: 'ОТВОД DRILL (-25°)'
    };
    document.getElementById('statLinkTilt').textContent = tiltLabels[state.linkTiltState] || 'ЦЕНТР';

    const stClamp = document.getElementById('statClamp');
    stClamp.textContent = state.twClampHeld ? 'ЗАЖАТ (PH-75)' : 'РАЗЖАТ';
    stClamp.className = `mono font-bold ${state.twClampHeld ? 'text-amber-400' : 'text-slate-400'}`;

    const stCb = document.getElementById('statCb');
    stCb.textContent = state.standJump ? 'STAND JUMP (1900)' : (state.hpuOn ? 'DRILL (1600 PSI)' : '0 PSI');
    stCb.className = `mono font-bold ${state.standJump ? 'text-emerald-400' : 'text-slate-300'}`;

    const stThr = document.getElementById('statThread');
    if (state.threadMakeUpPct <= 0) {
        stThr.textContent = 'ОТВИНЧЕН (0%)';
        stThr.className = 'mono font-bold text-slate-400';
    } else if (state.connectionTorqued) {
        stThr.textContent = 'ДОКРЕПЛЕНА (100%)';
        stThr.className = 'mono font-bold text-emerald-300';
    } else {
        stThr.textContent = `НЕ ДОКРЕПЛ. (${Math.round(state.threadMakeUpPct)}%)`;
        stThr.className = 'mono font-bold text-amber-300';
    }

    // Полоса телеметрии
    document.getElementById('telHookload').textContent = `${state.hookloadTons.toFixed(1)} т`;
    document.getElementById('telWob').textContent = `${state.wobTons.toFixed(1)} т`;
    document.getElementById('telSpp').textContent = `${Math.round(state.standpipePsi)} PSI`;
    document.getElementById('telHoleDepth').textContent = `${state.holeDepth.toFixed(2)} м`;
    document.getElementById('telLubePsi').textContent = `${Math.round(state.lubeOilPsi)} PSI`;
    document.getElementById('telHydPsi').textContent = `${Math.round(state.hydSystemPsi)} PSI`;

    // Секция 1: PIPEHANDLER
    document.getElementById('btnLinkFloat').classList.toggle('lamp-green-on', lc || (state.hpuOn && state.linkTiltState === 'FLOAT'));
    document.getElementById('btnTwClamp').classList.toggle('lamp-yellow-on', lc || state.twClampHeld);
    document.getElementById('lblClampLock').textContent = state.twClampHeld ? 'ЗАЖАТ' : 'ОТПУЩЕН';

    // Секция 2: BRAKE (AUTO + ON/OFF)
    const autoOn = lc || state.brakeAuto;
    document.getElementById('btnBrakeAuto').classList.toggle('lamp-green-on', autoOn);
    document.getElementById('ledBrakeAuto').className = `w-2.5 h-2.5 rounded-full border ${autoOn ? 'bg-lime-200 border-white shadow' : 'bg-slate-600 border-slate-900'}`;
    const lblAuto = document.getElementById('lblBrakeAutoState');
    lblAuto.textContent = state.brakeAuto ? 'АВТО: ВКЛ' : 'ВЫКЛ';
    lblAuto.className = `text-[8px] font-extrabold mt-0.5 ${state.brakeAuto ? 'text-emerald-900' : 'text-slate-700'}`;

    const brkOn = lc || state.brakeEngaged;
    document.getElementById('btnBrakeOnOff').classList.toggle('lamp-red-on', brkOn);
    document.getElementById('ledBrakeOn').className = `w-2.5 h-2.5 rounded-full border ${brkOn ? 'bg-white border-red-900' : 'bg-slate-600 border-slate-900'}`;
    document.getElementById('txtBrakeBtn').textContent = state.brakeEngaged ? 'ON' : 'OFF';
    const lblBrkPhys = document.getElementById('lblBrakePhysState');
    lblBrkPhys.textContent = state.brakeEngaged ? 'ЗАЖАТ' : 'ОТПУЩЕН';
    lblBrkPhys.className = `text-[8px] font-extrabold mt-0.5 ${state.brakeEngaged ? 'text-red-900' : 'text-emerald-900'}`;

    // Секция 3: TDS ENABLE
    document.getElementById('btnTdsEnable').classList.toggle('lamp-green-on', lc || state.tdsEnabled);

    // Секция 4: ALARMS
    const hydLoss = state.tdsEnabled && (!state.hpuOn || state.hydSystemPsi < 1200);
    const oilLoss = state.faults.oilLoss || (state.tdsEnabled && state.hpuOn && state.lubeOilPsi < 10);
    const generalAlm = hydLoss || oilLoss || state.faults.blowerLoss || state.faults.overtemp || state.faults.vfdFault || state.faults.kick;

    const setAlarm = (id, active) => {
        const el = document.getElementById(id);
        if (lc) {
            el.className = 'alarm-lamp rounded p-1 leading-tight flex items-center justify-center h-9 active-red';
        } else if (active) {
            el.className = `alarm-lamp rounded p-1 leading-tight flex items-center justify-center h-9 active-red${state.alarmSilenced ? '' : ' blink-red'}`;
        } else {
            el.className = 'alarm-lamp rounded p-1 leading-tight flex items-center justify-center h-9';
        }
    };
    setAlarm('almBlower', state.faults.blowerLoss);
    setAlarm('almOil', oilLoss);
    setAlarm('almTemp', state.faults.overtemp);
    setAlarm('almHyd', hydLoss);
    setAlarm('almVfd', state.faults.vfdFault || state.estop);
    setAlarm('almGeneral', generalAlm);

    // Средний ряд: TDS MODE, DIRECTION, IBOP, E-STOP
    document.getElementById('btnTwAuto').classList.toggle('lamp-green-on', lc || state.twAuto);
    document.getElementById('btnModeDrill').classList.toggle('lamp-green-on', lc || state.mode === 'DRILL');
    document.getElementById('btnModeSpin').classList.toggle('lamp-green-on', lc || state.mode === 'SPIN');
    document.getElementById('btnModeTorque').classList.toggle('lamp-green-on', lc || state.mode === 'TORQUE');

    document.getElementById('btnDirFwd').classList.toggle('lamp-green-on', lc || state.direction === 'FORWARD');
    document.getElementById('btnDirOff').classList.toggle('lamp-red-on', lc || state.direction === 'OFF');
    document.getElementById('btnDirRev').classList.toggle('lamp-yellow-on', lc || state.direction === 'REVERSE');

    document.getElementById('lampIbopClosed').classList.toggle('lamp-yellow-on', lc || state.upperIbopClosed);

    const estopBtn = document.getElementById('btnEstop');
    estopBtn.classList.toggle('tripped', state.estop);
    const lblEstop = document.getElementById('lblEstopState');
    lblEstop.textContent = state.estop ? 'АВАРИЙНЫЙ СТОП!' : 'В РАБОТЕ (НОРМА)';
    lblEstop.className = `text-[9px] font-bold mt-0.5 ${state.estop ? 'text-red-700 animate-pulse' : 'text-slate-800'}`;

    // Нижний ряд: HPU, STAND JUMP, BX ELEVATOR
    const hpuBtn = document.getElementById('btnHpu');
    hpuBtn.classList.toggle('lamp-green-on', lc || state.hpuOn);
    hpuBtn.textContent = state.hpuOn ? 'HPU: ВКЛ' : 'HPU: ВЫКЛ';

    document.getElementById('btnStandJump').classList.toggle('lamp-green-on', lc || state.standJump);

    const bxClosed = state.bxElevatorState !== 'OPEN';
    document.getElementById('lampBxClosed').classList.toggle('lamp-yellow-on', lc || bxClosed);
    document.getElementById('lblBxStatus').textContent = !bxClosed ? 'ОТКРЫТ' : (state.standInElevator ? 'СВЕЧА В BX' : 'ЗАКРЫТ');

    // Вспомогательный пульт (Лебедка, Насос, ПКР)
    document.getElementById('lblBlockHeight').textContent = `Высота СВП: ${state.blockHeight.toFixed(1)} м`;
    document.getElementById('lblPumpSpm').textContent = state.mudPumpOn ? `${state.mudPumpSpm} ход/мин` : '0 ход/мин';
    const pumpBtn = document.getElementById('btnPumpToggle');
    pumpBtn.textContent = state.mudPumpOn ? 'СТОП НАСОСА' : 'ПУСК НАСОСА';
    pumpBtn.className = state.mudPumpOn
        ? 'bg-red-700 hover:bg-red-600 text-white text-xs font-extrabold px-3 py-2 rounded-lg shadow transition shrink-0'
        : 'bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-extrabold px-3 py-2 rounded-lg shadow transition shrink-0';

    const slipsLbl = document.getElementById('lblSlipsState');
    slipsLbl.textContent = state.slipsSet ? 'ПОСАЖЕНЫ (В РОТОРЕ)' : 'ПОДНЯТЫ (НА ВЕСУ)';
    slipsLbl.className = `text-xs mono font-bold ${state.slipsSet ? 'text-amber-400' : 'text-emerald-400'}`;

    // Стрелочные приборы: Моментомер (0–80 kft·lb) и Тахометр (0–250 об/мин)
    let displayTrq = state.actualTorque;
    let trqSubtitle = 'КРУТЯЩИЙ МОМЕНТ (кфут·фунт)';
    let trqColor = '#34d399';
    if (state.meterTestActive) {
        displayTrq = 60.0;
        trqSubtitle = 'METER TEST FC82 (60.0 kft·lb)';
        trqColor = '#facc15';
    } else if (lc) {
        displayTrq = state.actualTorque;
        trqSubtitle = 'LAMP TEST FC82 (УДЕРЖ. 4с = ПРИБОРЫ)';
        trqColor = '#facc15';
    } else if (state.torqueSetView === 'DRILL') {
        displayTrq = state.drillTorqueLimit;
        trqSubtitle = 'УСТАВКА БУРЕНИЯ (DRILL)';
        trqColor = '#facc15';
    } else if (state.torqueSetView === 'MAKEUP') {
        displayTrq = state.makeupTorqueLimit;
        trqSubtitle = 'УСТАВКА СВИНЧИВ. (MAKEUP)';
        trqColor = '#facc15';
    }
    document.getElementById('lblTorqueGaugeMode').textContent = trqSubtitle;
    document.getElementById('lblTorqueSource').textContent = `Момент: ${state.actualTorque.toFixed(1)} кфут·фунт — ${state.torqueReason}`;

    const activeTrqMarker = state.mode === 'TORQUE' ? state.makeupTorqueLimit : state.drillTorqueLimit;
    const activeRpmMarker = state.mode === 'DRILL' ? state.rpmSetpoint : (state.mode === 'SPIN' ? 35 : 4);
    drawAnalogGauge(ctxTrq, displayTrq, 80, 'FT-LBS x1000', 'kft·lb', activeTrqMarker, 50, trqColor);
    drawAnalogGauge(ctxRpm, lc ? 250 : Math.abs(state.actualRpm), 250, 'TDS RPM', 'RPM', activeRpmMarker, 228, '#38bdf8');
    if (siteState.lang && siteState.lang !== 'ru' && typeof translateSubtreeDOM === 'function') {
        translateSubtreeDOM(document.getElementById('tabView-sim'), siteState.lang);
    }
}

// --- 2D-ВИЗУАЛИЗАЦИЯ БУРОВОЙ ВЫШКИ, НАПРАВЛЯЮЩЕЙ БАЛКИ И СВП NOV TDS-11SA ---
let lastTime = performance.now();

function drawRigScene(time) {
    const w = rigCanvas.width;
    const h = rigCanvas.height;
    if (!w || !h) return;

    const topY = 16;
    const floorY = h - 32;
    const wellX = Math.round(w * 0.54);
    const railX = wellX - 54;
    const topStopY = topY + 180;
    const botStopY = floorY - 24;
    const usablePix = Math.max(90, botStopY - topStopY);

    const saverSubBottomY = botStopY - ((state.blockHeight - 1.2) / (29.5 - 1.2)) * usablePix;
    const tdsCenterY = saverSubBottomY - 82;
    const hookY = tdsCenterY - 52 - (state.standJump ? 5 : 0);

    // Фон шахты буровой вышки
    const bgGrad = rCtx.createLinearGradient(0, 0, 0, h);
    bgGrad.addColorStop(0, '#090d16');
    bgGrad.addColorStop(1, '#111827');
    rCtx.fillStyle = bgGrad;
    rCtx.fillRect(0, 0, w, h);

    // Металлоконструкции и пояса буровой вышки
    rCtx.strokeStyle = 'rgba(51, 65, 85, 0.45)';
    rCtx.lineWidth = 1.5;
    for (let y = topY + 20; y < floorY; y += 46) {
        rCtx.beginPath();
        rCtx.moveTo(railX - 24, y);
        rCtx.lineTo(w - 18, y);
        rCtx.lineTo(railX - 24, Math.min(floorY, y + 46));
        rCtx.stroke();
    }

    // Направляющая балка СВП (Quick-Rig Up Guide Beam, отступ 30") и нижняя реактивная оттяжка
    rCtx.fillStyle = '#334155';
    rCtx.fillRect(railX - 4, topY + 10, 9, floorY - topY - 24);
    rCtx.strokeStyle = '#64748b';
    rCtx.lineWidth = 1;
    rCtx.strokeRect(railX - 4, topY + 10, 9, floorY - topY - 24);

    // Люлька верхового рабочего и свеча на подсвечнике справа
    const monkeyY = topY + 86;
    rCtx.fillStyle = '#1e293b';
    rCtx.fillRect(wellX + 52, monkeyY, 46, 6);
    if (state.standAvailable && !state.standInElevator) {
        rCtx.fillStyle = '#94a3b8';
        rCtx.fillRect(wellX + 66, monkeyY - 12, 6, floorY - monkeyY + 12);
        rCtx.fillStyle = '#eab308';
        rCtx.fillRect(wellX + 64, monkeyY - 14, 10, 8);
    }

    // Кронблок и талевые канаты к талевому блоку
    rCtx.fillStyle = '#ca8a04';
    rCtx.fillRect(wellX - 30, topY, 60, 12);
    rCtx.strokeStyle = '#94a3b8';
    rCtx.lineWidth = 1.4;
    [-14, -5, 5, 14].forEach(cxOff => {
        rCtx.beginPath();
        rCtx.moveTo(wellX + cxOff, topY + 12);
        rCtx.lineTo(wellX + cxOff, hookY - 32);
        rCtx.stroke();
    });

    // Талевый блок (желтый промышленный окрас)
    rCtx.fillStyle = '#eab308';
    rCtx.strokeStyle = '#713f12';
    rCtx.lineWidth = 2;
    rCtx.beginPath();
    rCtx.roundRect(wellX - 22, hookY - 32, 44, 30, 6);
    rCtx.fill();
    rCtx.stroke();

    // 1. Гидроцилиндры противовеса (Counterbalance Cylinders — 2 шт. по бокам штропа вертлюга, Рис. 3-31)
    rCtx.strokeStyle = state.standJump ? '#22c55e' : '#cbd5e1';
    rCtx.lineWidth = 4;
    [-20, 20].forEach(dx => {
        rCtx.beginPath();
        rCtx.moveTo(wellX + dx, hookY - 6);
        rCtx.lineTo(wellX + dx, tdsCenterY - 30);
        rCtx.stroke();
    });

    // Штроп вертлюга (Bail)
    rCtx.strokeStyle = '#94a3b8';
    rCtx.lineWidth = 4;
    rCtx.beginPath();
    rCtx.arc(wellX, tdsCenterY - 40, 18, Math.PI, 0);
    rCtx.stroke();

    // 2. Каретка СВП на направляющей балке (Carriage)
    rCtx.fillStyle = '#64748b';
    rCtx.fillRect(railX + 6, tdsCenterY - 48, wellX - railX - 30, 66);
    // Ролики каретки
    [tdsCenterY - 40, tdsCenterY + 10].forEach(ry => {
        rCtx.fillStyle = '#e2e8f0';
        rCtx.beginPath();
        rCtx.arc(railX + 5, ry, 5, 0, Math.PI * 2);
        rCtx.fill();
    });

    // 3. Буровой рукав и стояк (Слева, с анимацией подачи раствора!)
    const standpipeX = 28;
    rCtx.strokeStyle = '#475569';
    rCtx.lineWidth = 7;
    rCtx.beginPath();
    rCtx.moveTo(standpipeX, floorY);
    rCtx.lineTo(standpipeX, topY + 60);
    rCtx.stroke();

    // Буровой шланг (петля от стояка к отводу S-pipe СВП)
    rCtx.strokeStyle = state.standpipePsi > 4000 ? '#ef4444' : (state.mudPumpOn ? '#10b981' : '#334155');
    rCtx.lineWidth = 6;
    rCtx.beginPath();
    rCtx.moveTo(standpipeX, topY + 65);
    const loopLowY = Math.max(tdsCenterY + 55, topY + 150);
    rCtx.bezierCurveTo(standpipeX + 10, loopLowY, wellX + 36, loopLowY, wellX + 28, tdsCenterY - 38);
    rCtx.stroke();

    // Пунктирная анимация потока раствора по буровому рукаву
    if (state.mudPumpOn && !state.upperIbopClosed && !state.lowerIbopClosed) {
        rCtx.save();
        rCtx.strokeStyle = '#6ee7b7';
        rCtx.lineWidth = 2.5;
        rCtx.setLineDash([6, 8]);
        rCtx.lineDashOffset = -(time * 0.08);
        rCtx.beginPath();
        rCtx.moveTo(standpipeX, topY + 65);
        rCtx.bezierCurveTo(standpipeX + 10, loopLowY, wellX + 36, loopLowY, wellX + 28, tdsCenterY - 38);
        rCtx.stroke();
        rCtx.restore();
    }

    // 4. Отвод (Gooseneck) и Быстросъемное уплотнение (Washpipe — Рис. 5-14)
    rCtx.strokeStyle = '#cbd5e1';
    rCtx.lineWidth = 5;
    rCtx.beginPath();
    rCtx.moveTo(wellX + 28, tdsCenterY - 38);
    rCtx.quadraticCurveTo(wellX + 14, tdsCenterY - 62, wellX, tdsCenterY - 48);
    rCtx.stroke();

    // Стакан быстросъемного уплотнения Washpipe
    rCtx.fillStyle = '#f59e0b';
    rCtx.fillRect(wellX - 6, tdsCenterY - 46, 12, 12);

    // 5. Два буровых электродвигателя перем. тока Reliance (2 x 400 л.с.) + Тормоза и Обдув сверху (Рис. 2-1)
    [-24, 24].forEach(mx => {
        // Корпус дискового тормоза и вентилятора охлаждения сверху
        rCtx.fillStyle = state.brakeEngaged ? '#dc2626' : '#475569';
        rCtx.fillRect(wellX + mx - 9, tdsCenterY - 56, 18, 12);
        // Корпус электродвигателя переменного тока
        rCtx.fillStyle = state.faults.overtemp ? '#ef4444' : '#94a3b8';
        rCtx.strokeStyle = '#1e293b';
        rCtx.lineWidth = 1.5;
        rCtx.fillRect(wellX + mx - 11, tdsCenterY - 44, 22, 34);
        rCtx.strokeRect(wellX + mx - 11, tdsCenterY - 44, 22, 34);
    });

    // 6. Корпус односкоростного редуктора VARCO TDS-11SA (по центру)
    rCtx.fillStyle = '#e2e8f0';
    rCtx.strokeStyle = '#334155';
    rCtx.lineWidth = 2;
    rCtx.beginPath();
    rCtx.roundRect(wellX - 32, tdsCenterY - 12, 64, 30, 4);
    rCtx.fill();
    rCtx.stroke();

    rCtx.fillStyle = '#0f172a';
    rCtx.font = 'bold 8px Inter, sans-serif';
    rCtx.textAlign = 'center';
    rCtx.fillText('VARCO 500T', wellX, tdsCenterY + 5);

    // 7. Вертлюжная головка (Rotating Link Adapter)
    rCtx.fillStyle = '#64748b';
    rCtx.fillRect(wellX - 18, tdsCenterY + 18, 36, 14);

    // 8. Вращающийся ствол + Верхний КШЦ (дист.) + Нижний КШЦ (ручн.) + Переводник (Рис. 4-16)
    const stemTopY = tdsCenterY + 32;
    const stemH = 50;
    rCtx.fillStyle = '#cbd5e1';
    rCtx.fillRect(wellX - 7, stemTopY, 14, stemH);

    // Полосы визуализации вращения ствола СВП
    rCtx.save();
    rCtx.beginPath();
    rCtx.rect(wellX - 7, stemTopY, 14, stemH);
    rCtx.clip();
    const stripeOffset = ((state.spindleAngle % 360) / 360) * 14;
    rCtx.fillStyle = '#475569';
    for (let sx = -14; sx < 28; sx += 7) {
        rCtx.fillRect(wellX - 7 + sx + stripeOffset, stemTopY, 3, stemH);
    }
    rCtx.restore();

    // Индикация шара Верхнего КШЦ (Upper IBOP)
    const uIbopY = stemTopY + 12;
    rCtx.fillStyle = state.upperIbopClosed ? '#facc15' : '#10b981';
    rCtx.beginPath();
    rCtx.arc(wellX, uIbopY, 5.5, 0, Math.PI * 2);
    rCtx.fill();

    // Индикация шара Нижнего КШЦ (Lower IBOP)
    const lIbopY = stemTopY + 28;
    rCtx.fillStyle = state.lowerIbopClosed ? '#facc15' : '#10b981';
    rCtx.beginPath();
    rCtx.arc(wellX, lIbopY, 5.0, 0, Math.PI * 2);
    rCtx.fill();

    // 9. Трубный манипулятор PH-75: Гаситель момента и Гидроцилиндр трубного зажима (Torque Wrench)
    const clampY = stemTopY + 38;
    const jawOffset = state.twClampHeld ? 7 : 15;
    rCtx.fillStyle = state.twClampHeld ? '#f59e0b' : '#475569';
    rCtx.strokeStyle = '#0f172a';
    rCtx.lineWidth = 1.5;
    // Левая и правая челюсти зажима
    rCtx.fillRect(wellX - jawOffset - 10, clampY - 7, 10, 14);
    rCtx.fillRect(wellX + jawOffset, clampY - 7, 10, 14);

    // 10. Бурильная колонна в роторе + Свеча (если захвачена элеватором)
    const stumpPixelY = (floorY - 24) - ((state.stumpHeight - 1.2) / (29.5 - 1.2)) * usablePix;

    if (!state.droppedString) {
        // Колонна в скважине и муфта замка над ротором
        const pipeTopY = (state.threadMakeUpPct > 5 && !state.standInElevator) ? saverSubBottomY : stumpPixelY;
        rCtx.fillStyle = '#94a3b8';
        rCtx.fillRect(wellX - 5, pipeTopY, 10, floorY + 56 - pipeTopY);
        // Замковая муфта колонны
        rCtx.fillStyle = '#e2e8f0';
        rCtx.fillRect(wellX - 7, pipeTopY, 14, 14);
    }

    // 11. Бесшовные штропы (Weldless Links) и Элеватор BX с отклонением Link Tilt!
    rCtx.save();
    rCtx.translate(wellX, tdsCenterY + 24);
    rCtx.rotate((-state.linkAngleDeg * Math.PI) / 180); // Отрицательный угол поворачивает вправо (к верховому/шурфу)

    // Штропы (120 дюймов)
    rCtx.strokeStyle = '#eab308';
    rCtx.lineWidth = 4;
    rCtx.beginPath();
    rCtx.moveTo(-12, 0);
    rCtx.lineTo(-10, 82);
    rCtx.moveTo(12, 0);
    rCtx.lineTo(10, 82);
    rCtx.stroke();

    // Гидравлический элеватор BX на конце штропов
    const bxOpen = state.bxElevatorState === 'OPEN';
    rCtx.fillStyle = bxOpen ? '#64748b' : '#f59e0b';
    rCtx.strokeStyle = '#1e293b';
    rCtx.lineWidth = 1.5;
    if (bxOpen) {
        // Створки элеватора раскрыты
        rCtx.fillRect(-18, 76, 10, 14);
        rCtx.fillRect(8, 76, 10, 14);
    } else {
        rCtx.fillRect(-14, 76, 28, 14);
        rCtx.strokeRect(-14, 76, 28, 14);
    }

    // Если свеча захвачена элеватором BX — рисуем её висящей в элеваторе
    if (state.standInElevator) {
        rCtx.fillStyle = '#cbd5e1';
        rCtx.fillRect(-4.5, 60, 9, stumpPixelY - saverSubBottomY + 25);
    }
    rCtx.restore();

    // 12. Пол буровой установки, стол ротора и клинья ПКР
    rCtx.fillStyle = '#334155';
    rCtx.fillRect(0, floorY, w, h - floorY);
    rCtx.strokeStyle = '#64748b';
    rCtx.lineWidth = 2;
    rCtx.beginPath();
    rCtx.moveTo(0, floorY);
    rCtx.lineTo(w, floorY);
    rCtx.stroke();

    // Стол ротора
    rCtx.fillStyle = '#1e293b';
    rCtx.fillRect(wellX - 38, floorY - 6, 76, 14);
    rCtx.strokeStyle = '#94a3b8';
    rCtx.strokeRect(wellX - 38, floorY - 6, 76, 14);

    // Клинья ПКР (Slips)
    const slipLift = state.slipsSet ? 0 : -16;
    rCtx.fillStyle = state.slipsSet ? '#f59e0b' : '#64748b';
    // Левый и правый клин
    rCtx.beginPath();
    rCtx.moveTo(wellX - 18, floorY - 10 + slipLift);
    rCtx.lineTo(wellX - 6, floorY - 10 + slipLift);
    rCtx.lineTo(wellX - 6, floorY + 4 + slipLift);
    rCtx.lineTo(wellX - 12, floorY + 4 + slipLift);
    rCtx.closePath();
    rCtx.fill();

    rCtx.beginPath();
    rCtx.moveTo(wellX + 18, floorY - 10 + slipLift);
    rCtx.lineTo(wellX + 6, floorY - 10 + slipLift);
    rCtx.lineTo(wellX + 6, floorY + 4 + slipLift);
    rCtx.lineTo(wellX + 12, floorY + 4 + slipLift);
    rCtx.closePath();
    rCtx.fill();

    // Визуализация фонтанирования раствора при ГНВП, если ствол не закрыт КШЦ!
    if (state.faults.kick && (!state.upperIbopClosed || state.threadMakeUpPct < 100)) {
        const jetY = state.threadMakeUpPct >= 100 ? saverSubBottomY - 10 : stumpPixelY;
        rCtx.fillStyle = 'rgba(234, 179, 8, 0.75)';
        for (let i = 0; i < 8; i++) {
            const spread = Math.sin(time * 0.01 + i) * 22;
            const rise = ((time * 0.12 + i * 15) % 65);
            rCtx.beginPath();
            rCtx.arc(wellX + spread * (rise / 65), jetY - rise, 4, 0, Math.PI * 2);
            rCtx.fill();
        }
        rCtx.fillStyle = '#ef4444';
        rCtx.font = 'bold 12px Inter, sans-serif';
        rCtx.textAlign = 'center';
        rCtx.fillText('⚠ ПРИТОК (ГНВП)! НАВЕРНИ СВП И ЗАКРОЙ КШЦ!', wellX, floorY - 30);
    }

    if (state.droppedString) {
        rCtx.fillStyle = 'rgba(220, 38, 38, 0.88)';
        rCtx.fillRect(20, h / 2 - 30, w - 40, 60);
        rCtx.fillStyle = '#ffffff';
        rCtx.font = 'bold 14px Inter, sans-serif';
        rCtx.textAlign = 'center';
        rCtx.fillText('АВАРИЯ: ПОЛЕТ БУРИЛЬНОЙ КОЛОННЫ В СКВАЖИНУ!', w / 2, h / 2 - 4);
        rCtx.font = '12px Inter, sans-serif';
        rCtx.fillText('Нажмите «↻ Сброс этапа» в верхнем меню для перезапуска.', w / 2, h / 2 + 16);
    }
}

// --- ГЛАВНЫЙ ЦИКЛ АНИМАЦИИ ---
function mainLoop(now) {
    const dt = Math.min(0.1, (now - lastTime) / 1000);
    lastTime = now;

    if (siteState.activeTab === 'sim' && (siteState.isPro || siteState.freeSecondsLeft > 0)) {
        updateSimulation(dt);
        renderConsoleDOM();
        drawRigScene(now);
    }

    requestAnimationFrame(mainLoop);
}


// --- ЛОГИКА ВКЛАДКИ «6. КАРТЫ ТО, САЛЬНИК И МОМЕНТЫ ЗАТЯЖКИ» ---
const pmChecklistsData = {
    daily: [
        { id: 'pm_d1', title: 'Шприцевание быстросъемного уплотнения грязевой трубы (Washpipe 7500 PSI)', desc: 'Каждые 10 часов (дважды в сутки): 3–4 хода молибденовой безмыльной смазки NLGI 2/3, затем прогон 50 об/мин 1 мин при 0 PSI в стояке (SM01053 стр. 19).' },
        { id: 'pm_d2', title: 'Проверка уровня масла в главном редукторе и баке ГСУ (HPU)', desc: 'Уровень масла по масломерному стеклу при остановленном приводе; контроль отсутствия эмульсии, пены и внешних подтеканий.' },
        { id: 'pm_d3', title: 'Контроль давления в гидроканале SA (2000 PSI) и смазки редуктора (18–24 PSI)', desc: 'Проверка отсутствия сигналов HYD PRESS LOSS и OIL PRESS LOSS (<10 PSI на реле PS-04).' },
        { id: 'pm_d4', title: 'Визуальный осмотр контровки болтов и страховочных тросов втулки каретки', desc: 'Проверка целостности нержавеющей контровочной проволоки (ASP00019) и шплинтов пальцев серег.' }
    ],
    weekly: [
        { id: 'pm_w1', title: 'Смазка 24 точек манипулятора PH-75, цилиндров штропов и каретки', desc: 'Шприцевание шарниров отклонения штропов, пальцев цилиндров противовеса, зажима TW Clamp и направляющих роликов.' },
        { id: 'pm_w2', title: 'Проверка индикаторов загрязнения масляного и гидравлического фильтров', desc: 'Замена фильтроэлементов при срабатывании визуального индикатора перепада давления (чистота ISO 4406 16/13 / NAS 7).' },
        { id: 'pm_w3', title: 'Контроль толщины тормозных колодок суппортов электродвигателей', desc: 'Минимальная допустимая толщина колодки вместе со стальной пластиной — не менее 2,3 мм (Рис. 5-19, стр. 5-28).' }
    ],
    quarterly: [
        { id: 'pm_q1', title: 'Смазка подшипников буровых электродвигателей Reliance (2 × 400 л.с.)', desc: 'Выполняет электрик БУ ТОЛЬКО ручным шприцем смазкой Chevron Black Pearl EP2 (заменители запрещены!): по 5 качков в каждую из 2 масленок при выкрученной сливной пробке 1/8" (Стр. 5-60, 5-66).' },
        { id: 'pm_q2', title: 'Смазка двигателей обдува (Blower) и двигателя гидростанции HPU (10 л.с.)', desc: 'Только ручным шприцем смазкой Chevron Black Pearl EP2: по 3 качка в каждую точку смазки.' },
        { id: 'pm_q3', title: 'Проверка давления азотной предзарядки 3 гидроаккумуляторов (при кране в SHUTDOWN)', desc: 'SA (2 л) = 55,2 бар (800 PSI); CB (12 л) = 62,0 бар (900 PSI); C4 КШЦ (0,5 л) = 55,2 бар (800 PSI) (Рис. 5-46, стр. 5-77).' }
    ],
    semiannual: [
        { id: 'pm_s1', title: 'Замер бокового зазора шестерен главного редуктора (проволочным припоем)', desc: 'Основная косозубая передача — не более 0,76 мм (0,030"); вспомогательная передача — не более 1,02 мм (0,040") (Стр. 5-18).' },
        { id: 'pm_s2', title: 'Замер осевого люфта ствола вертлюга циферблатным индикатором', desc: 'Норма осевого разбега ствола: 0,025–0,050 мм (0,001–0,002"). Регулируется набором прокладок под крышкой верхнего подшипника (Стр. 5-27).' },
        { id: 'pm_s3', title: 'Протяжка силовых шинопроводов и клемм в шкафу ЧРП ABB ACS880', desc: 'Проверка момента затяжки болтов М12: гибкая шина — 55 Н·м, жесткая шина — 45 Н·м; контроль сопротивления изоляции кабелей ≥1 МОм.' }
    ]
};

let activePmPeriod = 'daily';
const completedPmChecks = new Set();
