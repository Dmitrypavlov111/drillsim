// =========================================================================
// controls.js — реконструирован из index.html (строки 7572–8225)
// Органы управления пульта: режимы TDS (DRILL/SPIN/TORQUE), направление, трубный зажим PH-75, вращение трубы, лебёдка, hold-кнопки, меню неисправностей.
// =========================================================================
function bindMomentaryView(btnId, viewType) {
    const btn = document.getElementById(btnId);
    const activate = () => {
        clearTimeout(state.torquePreviewTimer);
        state.torqueSetView = viewType;
        audio.playClick(520, 0.04);
    };
    const release = () => {
        if (state.torqueSetView === viewType) state.torqueSetView = 'NONE';
    };
    btn.addEventListener('mousedown', activate);
    btn.addEventListener('touchstart', (e) => { e.preventDefault(); activate(); });
    window.addEventListener('mouseup', release);
    window.addEventListener('touchend', release);
}
bindMomentaryView('btnTrqViewDrill', 'DRILL');
bindMomentaryView('btnTrqViewMakeup', 'MAKEUP');

// 5. ALARM SILENCE / LAMP TEST (FC81/FC82: квитирование на 5 мин, 2с тест ламп T7, 4с тест приборов T21 -> 250 RPM / 60 kft·lb)
let lampCheckHoldTimer = null;
let meterTestHoldTimer = null;
const btnAlarmSilence = document.getElementById('btnAlarmSilence');
const startLampCheckHold = () => {
    state.alarmSilenced = true;
    state.alarmSilenceTimer = 300.0; // FC81 T2: 5 минут
    audio.playClick(680, 0.05);
    clearTimeout(lampCheckHoldTimer);
    clearTimeout(meterTestHoldTimer);
    // T7 = 2.0s (или быстрее при проверке, 1.8s для удобства) -> Тест всех ламп
    lampCheckHoldTimer = setTimeout(() => {
        state.lampCheckActive = true;
        state.completedLampCheck = true;
        audio.playClick(880, 0.12, 'sine');
        addLog('LAMP TEST (FC82 T7 — 2 с): Проверка всех сигнальных ламп пульта активна. Удерживайте до 4 с для теста шкал приборов.', 'ok');
    }, 1800);
    // T21 = 4.0s -> Полная шкала приборов (250 RPM и 60 000 ft·lbs)
    meterTestHoldTimer = setTimeout(() => {
        state.meterTestActive = true;
        audio.playClick(1040, 0.14, 'sine');
        addLog('METER TEST (FC82 T21 — 4 с): Тест стрелочных приборов — Тахометр 250 RPM, Моментомер 60.0 kft·lb!', 'ok');
    }, 4000);
};
const stopLampCheckHold = () => {
    clearTimeout(lampCheckHoldTimer);
    clearTimeout(meterTestHoldTimer);
    state.lampCheckActive = false;
    state.meterTestActive = false;
};
btnAlarmSilence.addEventListener('mousedown', startLampCheckHold);
btnAlarmSilence.addEventListener('touchstart', (e) => { e.preventDefault(); startLampCheckHold(); });
window.addEventListener('mouseup', stopLampCheckHold);
window.addEventListener('touchend', stopLampCheckHold);

// 6. BRAKE AUTO & ON/OFF (Стр. 4-8 / стр. 159 мануала)
document.getElementById('btnBrakeAuto').addEventListener('click', () => {
    if (state.estop) return triggerMistake('Активирован аварийный останов E-STOP!', ['btnEstop']);
    if (!state.hpuOn) return triggerMistake('Для управления гидротормозами двигателей сначала включите гидростанцию HPU!', ['btnHpu']);
    if (!state.brakeAuto && state.twClampHeld) {
        return triggerMistake('БЛОКИРОВКА: Нельзя включать режим автотормоза (BRAKE AUTO) при зажатом трубном зажиме TW CLAMP! Сначала разомкните зажим.', ['btnTwClamp']);
    }
    state.brakeAuto = !state.brakeAuto;
    audio.playClick(560, 0.07);

    if (state.brakeAuto) {
        // В режиме AUTO: если сейчас нет активной команды вращения (обороты 0 или направление OFF) — тормоз зажимается, иначе отпускается
        const shouldRelease = state.tdsEnabled && state.direction !== 'OFF' && (state.mode !== 'DRILL' || state.rpmSetpoint > 0);
        state.brakeEngaged = !shouldRelease;
        addLog(`Тормоза двигателей переведены в режим AUTO (горит зеленая лампа). Сейчас тормоз ${state.brakeEngaged ? 'ЗАЖАТ (ждет задания оборотов)' : 'АВТОМАТИЧЕСКИ ОТПУЩЕН'}.`, 'ok');
    } else {
        addLog('Автоматический режим тормоза (BRAKE AUTO) ВЫКЛЮЧЕН. Управление тормозом переведено в ручной режим.', 'warn');
    }
});

document.getElementById('btnBrakeOnOff').addEventListener('click', () => {
    if (state.estop) return triggerMistake('Активирован аварийный останов E-STOP!', ['btnEstop']);
    if (!state.hpuOn) return triggerMistake('Нет давления гидравлики для растормаживания суппортов! Включите HPU.', ['btnHpu']);
    if (Math.abs(state.actualRpm) > 3 && !state.brakeEngaged) {
        return triggerMistake('Запрещено зажимать стояночный дисковый тормоз на вращающемся стволе! Сначала плавно снизьте обороты до 0 и дождитесь остановки вала!', state.mode === 'DRILL' ? ['rpmControlBox'] : ['btnDirOff']);
    }
    if (!state.brakeEngaged && state.twClampHeld) {
        return triggerMistake('БЛОКИРОВКА: Нельзя зажимать тормоз двигателей при сомкнутом трубном зажиме TW CLAMP! Сначала отпустите зажим.', ['btnTwClamp']);
    }
    // Ручное переключение переводит тормоз из AUTO в ручной режим
    state.brakeAuto = false;
    state.brakeEngaged = !state.brakeEngaged;
    audio.playHydraulicClunk();
    addLog(`Ручное управление тормозом: суппорты электродвигателей ${state.brakeEngaged ? 'ЗАЖАТЫ (1500 PSI)' : 'ОТПУЩЕНЫ пружинами'}.`, 'info');
});

// 7. IBOP OPEN / CLOSE (Дистанционный верхний КШЦ, Стр. 4-8)
document.getElementById('btnIbopOpen').addEventListener('click', () => {
    if (state.estop) return triggerMistake('Активирован аварийный останов E-STOP!', ['btnEstop']);
    if (!state.hpuOn || state.hydSystemPsi < 1000) return triggerMistake('Привод верхнего КШЦ не сработал: нет рабочего давления в гидросистеме!', ['btnHpu']);
    if (state.upperIbopClosed) {
        state.upperIbopClosed = false;
        audio.playHydraulicClunk();
        addLog('Верхний КШЦ (IBOP) ОТКРЫТ. Желтая лампа CLOSED погасла — канал ствола свободен для промывки.', 'ok');
    }
});
document.getElementById('btnIbopClose').addEventListener('click', () => {
    if (state.estop) return triggerMistake('Активирован аварийный останов E-STOP!', ['btnEstop']);
    if (!state.hpuOn || state.hydSystemPsi < 1000) return triggerMistake('Привод верхнего КШЦ не сработал: нет рабочего давления в гидросистеме!', ['btnHpu']);
    if (state.mudPumpOn) {
        return triggerMistake('ЗАПРЕЩЕНО закрывать шаровой кран КШЦ при работающем буровом насосе (гидроудар в манифольде)! Сначала остановите насос!', ['btnPumpToggle']);
    }
    state.upperIbopClosed = true;
    audio.playHydraulicClunk();
    addLog('Верхний КШЦ (IBOP) ЗАКРЫТ. Горит желтая сигнальная лампа CLOSED.', 'warn');
});

// Ручной нижний КШЦ на схеме СВП
document.getElementById('btnManualLowerIbop').addEventListener('click', () => {
    if (Math.abs(state.actualRpm) > 1) {
        return triggerMistake('ОПАСНО ДЛЯ ЖИЗНИ: Запрещено вставлять шестигранный ключ в нижний КШЦ при вращении ствола СВП!', ['btnDirOff']);
    }
    if (!state.lowerIbopClosed && state.mudPumpOn) {
        return triggerMistake('Нельзя перекрывать ручной нижний КШЦ под потоком бурового раствора! Сначала остановите насос!', ['btnPumpToggle']);
    }
    state.lowerIbopClosed = !state.lowerIbopClosed;
    audio.playHydraulicClunk();
    addLog(`Нижний ручной КШЦ переведен шестигранным ключом в положение: ${state.lowerIbopClosed ? 'ЗАКРЫТ' : 'ОТКРЫТ'}.`, state.lowerIbopClosed ? 'warn' : 'ok');
});

// 8. TDS MODE: DRILL / SPIN / TORQUE + TW AUTO (Стр. 4-7, 4-11)
document.getElementById('btnTwAuto').addEventListener('click', () => {
    if (!state.hpuOn) return triggerMistake('Сначала включите гидростанцию HPU!', ['btnHpu']);
    if (!state.twAuto) {
        if (state.brakeAuto) {
            return triggerMistake('БЛОКИРОВКА ЗАЖИМА: Режим TW AUTO не работает при включенном автотормозе (BRAKE AUTO)! Сначала выключите «AUTO» и растормозите привод.', ['btnBrakeAuto']);
        }
        if (state.brakeEngaged) {
            return triggerMistake('БЛОКИРОВКА ЗАЖИМА (Стр. 4-10): Трубный зажим не работает при включенном тормозе двигателей (BRAKE ON)! Отпустите тормоз кнопкой «ON/OFF».', ['btnBrakeOnOff']);
        }
    }
    state.twAuto = !state.twAuto;
    audio.playClick(580);
    addLog(`Автоматический режим трубного зажима (TW AUTO): ${state.twAuto ? 'ВКЛЮЧЕН (зажим сам сработает при переходе в TORQUE)' : 'ВЫКЛЮЧЕН'}.`, 'info');
});

function setTdsMode(newMode) {
    if (state.estop) return triggerMistake('Снимите аварийный останов E-STOP!', ['btnEstop']);
    if (!state.tdsEnabled) return triggerMistake('Управление СВП не активно! Сначала нажмите зеленую кнопку TDS ENABLE.', ['btnTdsEnable']);

    // Запрет смены режима бурения на ходу без плавного снижения оборотов до 0!
    if (state.mode === 'DRILL' && newMode !== 'DRILL' && state.direction !== 'OFF' && (state.rpmSetpoint > 0 || Math.abs(state.actualRpm) > 2)) {
        return triggerMistake('ЗАПРЕЩЕНО переключать режим СВП на вращающемся валу! Сначала плавно уберите обороты «TDS RPM» до 0, дождитесь остановки и нажмите «OFF»!', ['rpmControlBox']);
    }

    if (newMode === 'TORQUE' && state.twAuto) {
        if (state.brakeAuto) {
            return triggerMistake('БЛОКИРОВКА ЗАЖИМА: В режиме автотормоза (BRAKE AUTO) трубный зажим работать не должен! Отключите «AUTO» и отпустите тормоз.', ['btnBrakeAuto']);
        }
        if (state.brakeEngaged) {
            return triggerMistake('БЛОКИРОВКА ЗАЖИМА (Стр. 4-10): Зажаты тормоза электродвигателей! Отпустите тормоз кнопкой «ON/OFF».', ['btnBrakeOnOff']);
        }
        if (state.linkTiltState !== 'FLOAT') {
            return triggerMistake('БЛОКИРОВКА TW AUTO (Стр. 4-10): Трубный зажим не может зажать замок, пока штропы отклонены от центра!', ['btnLinkFloat']);
        }
        state.twClampHeld = true;
        state.testedTwClampInCourse = true;
        audio.playHydraulicClunk();
        addLog('TW AUTO: Выдвижной штифт зафиксировал вертлюжную головку, трубный зажим PH-75 зажал замок.', 'ok');
    }

    state.mode = newMode;
    state.spinStalled = false;
    if (newMode === 'DRILL') state.successfulTorque = false;
    audio.playClick(540);
    addLog(`Режим работы ЧРП СВП переключен на: ${newMode}.`, 'info');
}
document.getElementById('btnModeDrill').addEventListener('click', () => setTdsMode('DRILL'));
document.getElementById('btnModeSpin').addEventListener('click', () => setTdsMode('SPIN'));
document.getElementById('btnModeTorque').addEventListener('click', () => setTdsMode('TORQUE'));

// 9. TDS DIRECTION: FORWARD / OFF / REVERSE (Стр. 4-7)
function setTdsDirection(dir) {
    if (dir !== 'OFF') {
        if (state.estop) return triggerMistake('Снимите аварийный останов E-STOP!', ['btnEstop']);
        if (!state.tdsEnabled) return triggerMistake('СВП не активирована! Нажмите кнопку TDS ENABLE перед включением вращения.', ['btnTdsEnable']);
        if (state.faults.oilLoss || state.faults.overtemp || state.faults.vfdFault) {
            return triggerMistake('Пуск вращения заблокирован защитой ЧРП из-за активного аварийного сигнала (масло / перегрев / отказ ЧРП)!', ['btnFaultMenu']);
        }
        // Запрет прямого реверса вращающегося вала на ходу!
        if (state.direction !== 'OFF' && state.direction !== dir && Math.abs(state.actualRpm) > 2) {
            return triggerMistake('ЗАПРЕЩЕНО реверсировать вращающийся вал на ходу! Сначала плавно снизьте обороты до 0, дождитесь остановки и нажмите «OFF»!', state.mode === 'DRILL' ? ['rpmControlBox'] : ['btnDirOff']);
        }
        // Пульт новой модификации позволяет задавать направление вращения даже при зажатом тормозе (BRAKE ON)!
        // Проверка режима TORQUE без трубного зажима
        if (state.mode === 'TORQUE' && !state.twClampHeld && !state.twAuto) {
            return triggerMistake('Для докрепления/раскрепления в режиме TORQUE необходимо зажать замок трубным зажимом TW CLAMP!', ['btnTwClamp']);
        }
        // Попытка сорвать затянутый замок в слабом режиме SPIN
        if (state.mode === 'SPIN' && dir === 'REVERSE' && state.slipsSet && state.connectionTorqued && state.threadMakeUpPct > 85) {
            return triggerMistake('Режим SPIN развивает малый момент и не может сорвать докрепленный замок! Сначала отпустите тормоза, зажмите TW CLAMP и сорвите резьбу в режиме TORQUE!', ['btnTwClamp', 'btnModeTorque']);
        }
        // Попытка отвинтить ствол в режиме DRILL + REVERSE на весу (вне клиньев)
        if (state.mode === 'DRILL' && dir === 'REVERSE' && !state.slipsSet && state.threadMakeUpPct > 0) {
            return triggerMistake('Вращение НАЗАД (REVERSE) в режиме DRILL на весу приведет к развинчиванию и падению колонны в скважину!', ['btnDirFwd', 'btnDirOff']);
        }

        state.spinStalled = false;
        if (!state.brakeAuto && state.brakeEngaged) {
            addLog(`Направление вращения задано (${dir}) при ЗАЖАТОМ тормозе (BRAKE ON). При подаче команды вращения ЧРП будет набирать крутящий момент без вращения вала (0 об/мин).`, 'warn');
        } else if (state.mode === 'DRILL' && state.rpmSetpoint === 0) {
            addLog(state.slipsSet
                ? `Направление вращения задано (${dir}), колонна находится в клиньях ПКР. Перед набором оборотов поднимите клинья ПКР!`
                : `Направление вращения задано (${dir}). Плавно задайте обороты рукояткой «TDS RPM».`, 'info');
        } else if (state.mode === 'DRILL' && state.rpmSetpoint > 0 && state.slipsSet && !state.standInElevator) {
            triggerYellowSlipsWarning(
                'Труба находится в клиньях ротора (ПКР)! Верхний привод начал вращение, но вращать зажатую в клиньях колонну нельзя — поднимите ПКР или уберите обороты TDS RPM в 0!',
                ['btnSlipsPull', 'rpmControlBox']
            );
        } else {
            addLog(`Направление вращения СВП: ${dir}.`, 'info');
        }
    } else {
        // ЗАПРЕТ РЕЗКОЙ ОСТАНОВКИ ВРАЩАЮЩЕГОСЯ ВАЛА КНОПКОЙ СТОП (OFF) В РЕЖИМЕ БУРЕНИЯ (если вал реально вращается > 2 об/мин)!
        if (state.direction !== 'OFF' && state.mode === 'DRILL' && Math.abs(state.actualRpm) > 2) {
            return triggerMistake('ЗАПРЕЩЕНО резко останавливать вращение вала кнопкой «OFF (СТОП)» на ходу (риск обратного удара колонны и ударного зажатия автотормоза)! Сначала плавно уменьшите обороты рукояткой «TDS RPM» до 0 и дождитесь остановки вала!', ['rpmControlBox']);
        }
        state.spinStalled = false;
        state.successfulTorque = false;
        if (state.twAuto && state.twClampHeld) {
            state.twClampHeld = false;
            addLog('TW AUTO: Вращение остановлено, трубный зажим автоматически разжат.', 'info');
        }
        addLog('Команда вращения снята (TDS DIRECTION -> OFF). Вал остановлен.', 'info');
    }
    state.direction = dir;
    audio.playClick(dir === 'OFF' ? 360 : 640);
}
document.getElementById('btnDirFwd').addEventListener('click', () => setTdsDirection('FORWARD'));
document.getElementById('btnDirOff').addEventListener('click', () => setTdsDirection('OFF'));
document.getElementById('btnDirRev').addEventListener('click', () => setTdsDirection('REVERSE'));

// 10. PIPEHANDLER: LINK TILT FLOAT, TILT (2 ступени), DRILL, TW CLAMP, PH ROTATE (Стр. 4-9, 4-10)
document.getElementById('btnLinkFloat').addEventListener('click', () => {
    if (!state.hpuOn) return triggerMistake('Нет давления гидравлики для возврата штропов! Включите HPU.', ['btnHpu']);
    const wasTilted = state.linkTiltState !== 'FLOAT';
    state.linkTiltState = 'FLOAT';
    if (wasTilted) state.ltFloatTimer = 0.0; // FC68 T8: 5 сек задержка перед разрешением вращения PH-75
    audio.playHydraulicClunk();
    addLog(wasTilted
        ? 'Штропы возвращены в FLOAT (FC68 T8): запущен таймер 5 с до разрешения вращения головки PH-75 (ROTATE ENABLE).'
        : 'Штропы элеватора в центре скважины (LINK TILT FLOAT).', 'ok');
});

document.getElementById('btnTiltForward').addEventListener('click', () => {
    if (!state.hpuOn) return triggerMistake('Нет давления гидравлики для отклонения штропов! Включите HPU.', ['btnHpu']);
    if (state.twClampHeld) return triggerMistake('Блокировка: Нельзя отклонять штропы при зажатом трубном зажиме! Сначала разомкните TW CLAMP.', ['btnTwClamp']);
    audio.playHydraulicClunk();
    // Двухступенчатая логика по стр. 4-9 мануала!
    if (state.linkTiltState !== 'DERRICK' && state.linkTiltState !== 'MOUSEHOLE') {
        state.linkTiltState = 'DERRICK'; state.ltFloatTimer = 0.0;
        addLog('Система отклонения штропов: 1-я ступень — элеватор подведен к верховому рабочему (+35°).', 'info');
    } else if (state.linkTiltState === 'DERRICK') {
        state.linkTiltState = 'MOUSEHOLE';
        addLog('Система отклонения штропов: 2-я ступень — элеватор подведен к шурфу для однотрубки (+55°).', 'info');
    }
});

document.getElementById('btnTiltDrill').addEventListener('click', () => {
    if (!state.hpuOn) return triggerMistake('Нет давления гидравлики! Включите гидростанцию HPU.', ['btnHpu']);
    if (state.twClampHeld) return triggerMistake('Сначала разомкните трубный зажим TW CLAMP!', ['btnTwClamp']);
    state.linkTiltState = 'DRILLBACK'; state.ltFloatTimer = 0.0;
    audio.playHydraulicClunk();
    addLog('Система отклонения штропов: штропы отведены назад в положение DRILL (-25°) для бурения близко к полу буровой.', 'info');
});

// TW CLAMP PUSH AND HOLD (строгие блокировки по стр. 4-10: НЕ работает при BRAKE AUTO или при зажатом тормозе BRAKE ON!)
function toggleTwClamp() {
    if (!state.twClampHeld) {
        if (!state.hpuOn || state.hydSystemPsi < 1200) {
            return triggerMistake('Трубный зажим PH-75 не сработал: отсутствует давление 2000 PSI в гидросистеме!', ['btnHpu']);
        }
        // Блокировка №1: Режим автотормоза включен (BRAKE AUTO)
        if (state.brakeAuto) {
            return triggerMistake('БЛОКИРОВКА ЗАЖИМА: В режиме автотормоза (BRAKE AUTO) трубный зажим работать не должен! Сначала отключите кнопку «AUTO», затем отпустите тормоз кнопкой «ON/OFF».', ['btnBrakeAuto']);
        }
        // Блокировка №2 (Стр. 4-10): Зажаты тормоза электродвигателей верхнего привода (BRAKE ON)
        if (state.brakeEngaged) {
            return triggerMistake('БЛОКИРОВКА ЗАЖИМА (Стр. 4-10): Зажим трубного манипулятора не сработает, пока включен тормоз электродвигателей (горит красная лампа ON)! Отпустите тормоз кнопкой «ON/OFF».', ['btnBrakeOnOff']);
        }
        // Блокировка №3 (Стр. 4-10): Штропы не в центральном положении
        if (state.linkTiltState !== 'FLOAT') {
            return triggerMistake('БЛОКИРОВКА (Стр. 4-10): Зажим трубного манипулятора заблокирован, пока штропы не находятся в центре скважины!', ['btnLinkFloat']);
        }
        if (state.rpmSetpoint > 0 || Math.abs(state.actualRpm) > 5) {
            return triggerMistake('БЛОКИРОВКА ПЛК (FC64): Зажим TW CLAMP срабатывает только при рукоятке TDS RPM = 0 (THROTTLE OFF) и остановленном вале!', ['rpmControlBox', 'btnDirOff']);
        }
        state.twClampHeld = true;
        state.testedTwClampInCourse = true;
        state.twJogTimer = 1.6; // FC64 T14: короткий импульсный доворот головки (200ms ON / 300ms OFF) для попадания стопорного штифта в паз
        audio.playHydraulicClunk();
        addLog('Трубный зажим PH-75 (FC64): Выполнен импульсный доворот головки (Jog), стопорный штифт зафиксирован, челюсти зажали замок (до 75 000 ft·lb).', 'ok');
    } else {
        state.twClampHeld = false;
        audio.playHydraulicClunk();
        addLog('Трубный зажим PH-75 РАЗЖАТ, стопорный штифт втянут.', 'info');
    }
}
document.getElementById('btnTwClamp').addEventListener('click', toggleTwClamp);

// Вращение трубного манипулятора PH ROTATE CCW / CW (FC66/FC68: штропы должны быть в FLOAT минимум 5 сек!)
function rotatePipeHandler(deltaDeg) {
    if (!state.hpuOn) return triggerMistake('Нет давления гидравлики! Включите HPU.', ['btnHpu']);
    if (state.linkTiltState !== 'FLOAT') {
        return triggerMistake('БЛОКИРОВКА ПЛК (FC68): Вращение трубного манипулятора запрещено, пока штропы отклонены! Переведите в FLOAT.', ['btnLinkFloat']);
    }
    if (state.ltFloatTimer < 5.0) {
        const rem = (5.0 - state.ltFloatTimer).toFixed(1);
        return triggerMistake(`БЛОКИРОВКА ПЛК (FC68 T8): Штропы должны находиться в FLOAT минимум 5 секунд перед вращением PH-75 (осталось ${rem} с)!`, ['btnLinkFloat']);
    }
    if (state.twClampHeld) {
        return triggerMistake('Вращение манипулятора заблокировано стопорным штифтом зажима (FC64)! Сначала разомкните TW CLAMP.', ['btnTwClamp']);
    }
    state.phAngleDeg = (state.phAngleDeg + deltaDeg + 360) % 360;
    audio.playClick(420, 0.07);
    document.getElementById('lblPhAngle').textContent = `Угол: ${state.phAngleDeg}°`;
    addLog(`Вертлюжная головка PH-75 повернута на угол ${state.phAngleDeg}°.`, 'info');
}
document.getElementById('btnPhCcw').addEventListener('click', () => rotatePipeHandler(-30));
document.getElementById('btnPhCw').addEventListener('click', () => rotatePipeHandler(30));

// 11. COUNTERBALANCE: DRILL / STAND JUMP (Стр. 4-13 + реальный порядок после срыва резьбы!)
document.getElementById('btnStandJump').addEventListener('click', () => {
    if (!state.hpuOn) return triggerMistake('Для работы системы разгрузки резьбы Stand Jump включите гидростанцию HPU!', ['btnHpu']);
    // Защита от ошибочного включения Stand Jump ДО срыва затянутого замка в клиньях!
    if (!state.standJump && state.slipsSet && state.connectionTorqued && state.threadMakeUpPct >= 90) {
        const needBrakeUnlock = state.brakeAuto ? ['btnBrakeAuto'] : (state.brakeEngaged ? ['btnBrakeOnOff'] : ['btnTwClamp', 'btnModeTorque']);
        return triggerMistake('НАРУШЕНИЕ ПОРЯДКА РАЗБОРКИ: Нельзя включать STAND JUMP до срыва резьбы моментом! Сначала сорвите (раскрепите) замок в режиме TORQUE + REVERSE с зажимом TW CLAMP, и только после срыва включайте STAND JUMP и SPIN!', needBrakeUnlock);
    }
    state.standJump = !state.standJump;
    audio.playHydraulicClunk();
    addLog(state.standJump
        ? 'Включен режим STAND JUMP (Разгрузка резьбы после срыва): давление в цилиндрах противовеса повышено на +300 PSI для безударного выхода ниппеля в режиме SPIN.'
        : 'Система противовеса возвращена в штатный режим DRILL (1600 PSI).', 'info');
});

// 12. BX ELEVATOR: ARMED / OPEN (Стр. 4-13)
document.getElementById('btnBxOpen').addEventListener('click', () => {
    if (!state.hpuOn) return triggerMistake('Нет давления гидравлики для открытия элеватора BX! Включите HPU.', ['btnHpu']);
    // Защита от полета колонны в скважину с обучением!
    if (!state.slipsSet && state.threadMakeUpPct <= 0) {
        return triggerMistake('СТОП! Нельзя открывать элеватор BX при поднятых клиньях ПКР и отвинченном стволе — уроните колонну в скважину! Сначала посадите ПКР!', ['btnSlipsSet']);
    }
    state.bxElevatorState = 'OPEN';
    state.standInElevator = false;
    audio.playHydraulicClunk();
    addLog('Гидравлический элеватор BX ОТКРЫТ (желтая лампа погасла).', 'info');
});

document.getElementById('btnBxArmed').addEventListener('click', () => {
    if (!state.hpuOn) return triggerMistake('Нет давления гидравлики для закрытия элеватора BX! Включите HPU.', ['btnHpu']);
    audio.playHydraulicClunk();
    if ((state.linkTiltState === 'DERRICK' || state.linkTiltState === 'MOUSEHOLE') && state.standAvailable && state.blockHeight >= 24.0) {
        state.bxElevatorState = 'CLOSED';
        state.standInElevator = true;
        addLog('Элеватор BX переведен в ARMED и автоматически ЗАХВАТИЛ бурильную свечу! Горит желтая лампа CLOSED.', 'ok');
    } else {
        state.bxElevatorState = 'CLOSED';
        addLog('Элеватор BX ЗАКРЫТ (Горит желтая сигнальная лампа CLOSED).', 'ok');
    }
});

document.getElementById('btnRackStand').addEventListener('click', () => {
    state.standAvailable = !state.standAvailable;
    document.getElementById('lblStandReady').textContent = state.standAvailable ? 'ГОТОВА' : 'НЕТ';
    document.getElementById('lblStandReady').className = state.standAvailable ? 'text-emerald-400 font-bold' : 'text-slate-400 font-bold';
});

// 13. ЭНКОДЕРЫ УСТАВОК (DRILL, MAKEUP, RPM) — согласно стр. 4-14 при вращении рукояток показываем уставку на моментомере!
document.getElementById('sliderDrillTrq').addEventListener('input', (e) => {
    state.drillTorqueLimit = parseFloat(e.target.value);
    document.getElementById('valDrillTrq').textContent = `${state.drillTorqueLimit.toFixed(1)} kft·lb`; updateRotaryKnobVisuals();
    state.torqueSetView = 'DRILL';
    clearTimeout(state.torquePreviewTimer);
    state.torquePreviewTimer = setTimeout(() => { state.torqueSetView = 'NONE'; }, 1100);
});
document.getElementById('sliderMakeupTrq').addEventListener('input', (e) => {
    state.makeupTorqueLimit = parseFloat(e.target.value);
    document.getElementById('valMakeupTrq').textContent = `${state.makeupTorqueLimit.toFixed(1)} kft·lb`; updateRotaryKnobVisuals();
    state.torqueSetView = 'MAKEUP';
    clearTimeout(state.torquePreviewTimer);
    state.torquePreviewTimer = setTimeout(() => { state.torqueSetView = 'NONE'; }, 1100);
});
let lastBrakeStallLogTime = 0;
document.getElementById('sliderRpm').addEventListener('input', (e) => {
    const newRpm = parseInt(e.target.value, 10);
    state.rpmSetpoint = newRpm;
    document.getElementById('valRpmSet').textContent = `${state.rpmSetpoint} RPM`; updateRotaryKnobVisuals();

    // 1. Если задаются обороты при нажатом тормозе (BRAKE ON, без AUTO):
    // Вращение не блокируется сбросом ползунка — ЧРП подает ток на двигатели, момент растет против зажатого тормоза, а обороты остаются 0!
    if (newRpm > 0 && state.direction !== 'OFF' && !state.brakeAuto && state.brakeEngaged) {
        const now = performance.now();
        if (now - lastBrakeStallLogTime > 2000) {
            addLog(`Подана уставка ${newRpm} об/мин при ЗАЖАТОМ тормозе (BRAKE ON): вал заблокирован суппортами (0 об/мин), растет крутящий момент ЧРП!`, 'warn');
            lastBrakeStallLogTime = now;
        }
        return;
    }

    // 2. Если тормоз отпущен и бурильщик начинает вращение в режиме DRILL, когда труба зажата в клиньях ПКР:
    // Верхний привод физически вращает ствол, но загорается ЖЕЛТЫЙ экран предупреждения!
    if (newRpm > 0 && state.mode === 'DRILL' && state.direction !== 'OFF' && state.slipsSet && !state.standInElevator) {
        triggerYellowSlipsWarning(
            'Труба находится в клиньях ротора (ПКР)! Верхний привод начал вращение, но вращать трубу в клиньях нельзя — немедленно снизьте обороты или поднимите клинья ПКР!',
            ['btnSlipsPull', 'rpmControlBox']
        );
        return;
    }

    if (highlightedIds.includes('rpmControlBox') && (newRpm > 0 || state.slipsSet)) {
        clearCorrectHighlights();
        document.getElementById('errorToastBanner').classList.add('hidden');
    }
});

document.querySelectorAll('.knob-step').forEach(btn => {
    btn.addEventListener('click', () => {
        const slider = document.getElementById(btn.dataset.target);
        const step = parseFloat(btn.dataset.step);
        slider.value = Math.min(parseFloat(slider.max), Math.max(parseFloat(slider.min), parseFloat(slider.value) + step));
        slider.dispatchEvent(new Event('input'));
        audio.playClick(600, 0.03);
    });
});

// --- СМЕЖНОЕ БУРОВОЕ ОБОРУДОВАНИЕ (ЛЕБЕДКА, НАСОС, ПКР) ---
document.getElementById('sliderBlockHeight').addEventListener('input', (e) => {
    moveDrawworksTo(parseFloat(e.target.value));
});

function moveDrawworksTo(targetH) {
    const clamped = Math.max(1.2, Math.min(29.5, targetH));
    // Не даем уехать вверх с привинченной колонной, если посажены клинья ПКР!
    if (state.slipsSet && state.threadMakeUpPct > 5 && !state.standInElevator && clamped > state.stumpHeight + 0.6) {
        document.getElementById('sliderBlockHeight').value = state.blockHeight;
        clearInterval(hoistInterval);
        return triggerMistake('СТОП ЛЕБЕДКА! Колонна зажата в клиньях ПКР, а ствол СВП свинчен с колонной! Поднимите ПКР (или сначала отвинтите ствол СВП).', ['btnSlipsPull', 'btnModeTorque']);
    }
    const delta = clamped - state.blockHeight;
    state.blockHeight = clamped;

    // Если колонна висит на СВП (клинья подняты), долото движется синхронно с талевым блоком и создает WOB на забое
    if (!state.slipsSet && (state.threadMakeUpPct > 50 || state.bxElevatorState === 'CLOSED')) {
        if (delta < 0) {
            const descent = -delta;
            if (state.bitDepth < state.holeDepth) {
                const nextBit = state.bitDepth + descent;
                if (nextBit <= state.holeDepth) {
                    state.bitDepth = nextBit;
                } else {
                    state.bitDepth = state.holeDepth;
                    state.slackOffMeters = Math.min(1.1, (state.slackOffMeters || 0) + (nextBit - state.holeDepth));
                }
            } else {
                state.bitDepth = state.holeDepth;
                state.slackOffMeters = Math.min(1.1, (state.slackOffMeters || 0) + descent);
            }
        } else if (delta > 0) {
            if ((state.slackOffMeters || 0) > 0) {
                if (delta <= state.slackOffMeters) {
                    state.slackOffMeters -= delta;
                } else {
                    const liftOff = delta - state.slackOffMeters;
                    state.slackOffMeters = 0;
                    state.bitDepth = Math.max(0, state.holeDepth - liftOff);
                }
            } else {
                state.bitDepth = Math.max(0, state.bitDepth - delta);
            }
        }
    }
    document.getElementById('sliderBlockHeight').value = state.blockHeight;
}

let hoistInterval = null;
function bindHoldButton(id, speedPerTick) {
    const el = document.getElementById(id);
    const start = () => {
        clearInterval(hoistInterval);
        hoistInterval = setInterval(() => moveDrawworksTo(state.blockHeight + speedPerTick), 50);
    };
    const stop = () => clearInterval(hoistInterval);
    el.addEventListener('mousedown', start);
    el.addEventListener('touchstart', (e) => { e.preventDefault(); start(); });
    window.addEventListener('mouseup', stop);
    window.addEventListener('touchend', stop);
}
bindHoldButton('btnHoistFast', 0.25);
bindHoldButton('btnHoistSlow', 0.06);
bindHoldButton('btnLowerSlow', -0.04);
bindHoldButton('btnLowerFast', -0.22);

// Буровой насос
document.getElementById('sliderPumpSpm').addEventListener('input', (e) => {
    state.mudPumpSpm = parseInt(e.target.value, 10);
    document.getElementById('valSpmTarget').textContent = state.mudPumpSpm;
});

document.getElementById('btnPumpToggle').addEventListener('click', () => {
    if (!state.mudPumpOn) {
        // Строгая проверка закрытых КШЦ при попытке запустить буровой насос!
        if (state.upperIbopClosed) {
            return triggerMistake('НАРУШЕНИЕ ПОРЯДКА ПУСКА: Запрещено включать буровой насос при закрытом верхнем шаровом кране КШЦ (горит желтая лампа CLOSED)! Сначала откройте IBOP!', ['btnIbopOpen']);
        }
        if (state.lowerIbopClosed) {
            return triggerMistake('НАРУШЕНИЕ ПОРЯДКА ПУСКА: Ручной нижний КШЦ на стволе СВП закрыт! Откройте нижний КШЦ перед подачей раствора!', ['btnManualLowerIbop']);
        }
        if (state.threadMakeUpPct < 95) {
            return triggerMistake('Нельзя включать промывку при негерметичном / отвинченном замковом соединении ствола СВП! Сначала свинтите и докрепите ствол!', ['btnModeSpin', 'btnModeTorque']);
        }
        state.mudPumpOn = true;
        audio.playHydraulicClunk();
        addLog(`Буровой насос №1 запущен (${state.mudPumpSpm} ход/мин). КШЦ открыт, подача бурового раствора через вертлюг СВП в норме.`, 'ok');
    } else {
        state.mudPumpOn = false;
        audio.playHydraulicClunk();
        addLog('Буровой насос №1 остановлен. Давление в манифольде стояка плавно снижается до 0 PSI.', 'info');
    }
});

// Клинья ротора ПКР
document.getElementById('btnSlipsSet').addEventListener('click', () => {
    if (Math.abs(state.actualRpm) > 5) {
        return triggerMistake('ЗАПРЕЩЕНО бросать клинья ПКР во вращающуюся бурильную колонну (срез труб)! Сначала остановите вращение СВП!', ['btnDirOff']);
    }
    state.slipsSet = true;
    state.slackOffMeters = 0;
    audio.playHydraulicClunk();
    addLog('Клинья ПКР посажены в ротор. Вес бурильной колонны принят на стол ротора.', 'ok');
});

document.getElementById('btnSlipsPull').addEventListener('click', () => {
    if (!state.slipsSet) return;
    const connectedToStem = state.threadMakeUpPct >= 95 && state.connectionTorqued;
    const heldByClosedElevator = state.bxElevatorState === 'CLOSED' && state.linkTiltState === 'FLOAT' && state.blockHeight <= state.stumpHeight + 0.8;
    if (!connectedToStem && !heldByClosedElevator) {
        if (state.threadMakeUpPct > 0 && !state.connectionTorqued) {
            return triggerMistake('ОПАСНОСТЬ ПОЛЕТА КОЛОННЫ: Замок не докреплен моментом! Сначала выполните докрепление в режиме TORQUE с зажимом TW CLAMP.', ['btnModeTorque', 'btnTwClamp']);
        }
        return triggerMistake('АВАРИЙНО ОПАСНО: Ствол СВП отсоединен от колонны и элеватор BX открыт — подъем клиньев ПКР приведет к полету колонны в скважину!', ['btnModeSpin', 'btnBxArmed']);
    }
    state.slipsSet = false;
    if (state.standInElevator && state.threadMakeUpPct >= 100) {
        state.standInElevator = false;
    }
    audio.playHydraulicClunk();
    addLog('Клинья ПКР подняты из ротора. Вес бурильной колонны (146 т) принят на СВП TDS-11SA.', 'ok');
});

// Клавиатурные сокращения для удобства бурильщика (отключены при вводе текста в полях и вне вкладки Тренажера!)
window.addEventListener('keydown', (e) => {
    const tag = e.target && e.target.tagName ? e.target.tagName.toUpperCase() : '';
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (e.target && e.target.isContentEditable)) {
        return;
    }
    if (siteState.activeTab !== 'sim') return;
    if (!siteState.isPro && siteState.freeSecondsLeft <= 0) return;

    const anyModalOpen = ['modalRegister', 'modalUpgradePro', 'modalB2BInvoice', 'modalLegalDocs', 'modalManual', 'modalFeedbackBug']
        .some(id => {
            const m = document.getElementById(id);
            return m && !m.classList.contains('hidden');
        });
    if (anyModalOpen) return;

    if (e.key === 'ArrowUp') { e.preventDefault(); moveDrawworksTo(state.blockHeight + 0.15); }
    if (e.key === 'ArrowDown') { e.preventDefault(); moveDrawworksTo(state.blockHeight - 0.10); }
    if (e.key.toLowerCase() === 'c' || e.key.toLowerCase() === 'с') toggleTwClamp();
    if (e.key.toLowerCase() === 'k' || e.key.toLowerCase() === 'к') {
        state.slipsSet ? document.getElementById('btnSlipsPull').click() : document.getElementById('btnSlipsSet').click();
    }
});

// --- МЕНЮ НЕИСПРАВНОСТЕЙ И СПРАВКИ ---
document.getElementById('btnFaultMenu').addEventListener('click', () => {
    document.getElementById('faultDropdown').classList.toggle('hidden');
});

function updateFaultMenuUI() {
    document.querySelectorAll('.fault-trigger').forEach(btn => {
        const f = btn.dataset.fault;
        const badge = btn.querySelector('.fault-badge');
        const on = state.faults[f];
        badge.textContent = on ? 'АКТИВЕН' : 'ВЫКЛ';
        badge.className = `fault-badge text-[10px] px-1.5 py-0.5 rounded font-bold ${on ? 'bg-red-600 text-white' : 'bg-slate-700 text-slate-300'}`;
    });
}

document.querySelectorAll('.fault-trigger').forEach(btn => {
    btn.addEventListener('click', () => {
        const f = btn.dataset.fault;
        state.faults[f] = !state.faults[f];
        state.alarmSilenced = false;
        if (state.faults[f] && (f === 'vfdFault' || f === 'overtemp')) {
            state.direction = 'OFF';
            if (state.brakeAuto) state.brakeEngaged = true;
        }
        addLog(`Симуляция отказа [${f}]: ${state.faults[f] ? 'ВВЕДЕНА' : 'УСТРАНЕНА'}.`, state.faults[f] ? 'err' : 'ok');
        updateFaultMenuUI();
    });
});

// Закрытие выпадающего списка отказов при клике вне меню
document.addEventListener('click', (e) => {
    const menuBtn = document.getElementById('btnFaultMenu');
    const drop = document.getElementById('faultDropdown');
    if (drop && menuBtn && !menuBtn.contains(e.target) && !drop.contains(e.target)) {
        drop.classList.add('hidden');
    }
});

// Переключение курсов, сброс этапа, звук и справочник пульта
document.getElementById('courseSelect').addEventListener('change', (e) => {
    const val = e.target.value;
    if (val.startsWith('plus_') && !siteState.isProPlus) {
        e.target.value = state.activeCourse;
        if (typeof openProPlusModal === 'function') openProPlusModal();
        return;
    }
    if (proOnlyCourses.includes(val) && !siteState.isPro) {
        e.target.value = state.activeCourse;
        openProModal('pro');
        return;
    }
    startCourse(val);
});

document.getElementById('btnResetCourse').addEventListener('click', () => {
    startCourse(state.activeCourse);
});

document.getElementById('btnSound').addEventListener('click', (e) => {
    audio.enabled = !audio.enabled;
    e.currentTarget.textContent = audio.enabled ? '🔊 Звук: ВКЛ' : '🔇 Звук: ВЫКЛ';
    e.currentTarget.className = `bg-slate-800 hover:bg-slate-700 ${audio.enabled ? 'text-emerald-400' : 'text-slate-400'} border border-slate-600 text-xs font-semibold px-2.5 py-1.5 rounded-lg transition`;
});

const modalManual = document.getElementById('modalManual');
document.getElementById('btnManualRef').addEventListener('click', () => {
    modalManual.classList.remove('hidden');
    modalManual.classList.add('flex');
});
['btnCloseManual', 'btnCloseManualBottom'].forEach(id => {
    document.getElementById(id).addEventListener('click', () => {
        modalManual.classList.add('hidden');
        modalManual.classList.remove('flex');
    });
});

// Навигация по вкладкам сайта и управление локальным профилем (без паролей, данные хранятся в браузере)
