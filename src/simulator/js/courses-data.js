// =========================================================================
// courses-data.js — реконструирован из index.html (строки 4268–4692)
// Учебные курсы тренажёра по руководству SM00856 (courses): предпусковые проверки, спуск/подъём, работа со свечами, ТО, диагностика.
// =========================================================================
const courses = {
    course1: {
        title: 'Курс 1: Предпусковая проверка, открытие КШЦ и правильный запуск бурения',
        setup: () => {
            Object.assign(state, {
                estop: false, hpuOn: false, tdsEnabled: false,
                mode: 'DRILL', direction: 'OFF', brakeAuto: false, brakeEngaged: true,
                upperIbopClosed: true, lowerIbopClosed: false,
                linkTiltState: 'FLOAT', linkAngleDeg: 0, standJump: false,
                bxElevatorState: 'CLOSED', twClampHeld: false,
                rpmSetpoint: 0, drillTorqueLimit: 28, makeupTorqueLimit: 32,
                blockHeight: 3.2, slipsSet: true, threadMakeUpPct: 100, connectionTorqued: true,
                mudPumpOn: false, holeDepth: 2450.0, bitDepth: 2448.5,
                completedLampCheck: false, droppedString: false
            });
        },
        steps: [
            {
                title: 'Проверка сигнальных ламп и приборов (Стр. 4-5)',
                desc: 'Нажмите и удерживайте кнопку «SILENCE / LAMP CHECK» в секции ALARMS (более 1 сек), чтобы проверить исправность всех ламп и отклонение стрелок моментомера и тахометра.',
                check: () => state.completedLampCheck
            },
            {
                title: 'Запуск гидростанции СВП (HPU)',
                desc: 'Включите бортовую гидравлическую систему (кнопка «HPU» в нижней части пульта). Давление в канале SA должно подняться до 2000 PSI.',
                check: () => state.hpuOn && state.hydSystemPsi >= 1800
            },
            {
                title: 'Активация пульта СВП (TDS ENABLE, стр. 4-6)',
                desc: 'Нажмите зеленую кнопку «ENABLE» в секции TDS. Включится масляный насос редуктора (давление >10 PSI) и вентиляторы охлаждения двигателей.',
                check: () => state.tdsEnabled && state.lubeOilPsi >= 15
            },
            {
                title: 'Перевод тормоза в автоматический режим (BRAKE AUTO, стр. 4-8)',
                desc: 'Нажмите кнопку «AUTO» в секции BRAKE, чтобы дисковые тормоза автоматически отпускались при подаче команды на вращение.',
                check: () => state.brakeAuto
            },
            {
                title: 'Открытие дистанционного КШЦ (IBOP OPEN, стр. 4-8)',
                desc: 'ВАЖНО: Перед включением бурового насоса откройте шаровой кран! Нажмите «OPEN» в секции IBOP — желтая лампа CLOSED должна погаснуть.',
                check: () => !state.upperIbopClosed && !state.lowerIbopClosed
            },
            {
                title: 'Включение бурового насоса и подача раствора',
                desc: 'Нажмите «ПУСК НАСОСА» на нижнем пульте. Убедитесь, что давление в манифольде стояка стабилизировалось (~2400–2800 PSI) и раствор пошел через вертлюг.',
                check: () => state.mudPumpOn && state.standpipePsi > 1500 && state.standpipePsi < 4500
            },
            {
                title: 'Снятие колонны с клиньев ПКР и отвод штропов',
                desc: 'Приподнимите клинья кнопкой «ПОДНЯТЬ ПКР» (вес колонны 146 т перейдет на СВП) и переведите штропы назад кнопкой «◀ DRILL (ОТВОД)» для безопасного бурения у ротора.',
                check: () => !state.slipsSet && state.linkTiltState === 'DRILLBACK'
            },
            {
                title: 'Включение вращения СВП (DRILL + FORWARD + RPM)',
                desc: 'Убедитесь, что выбран режим «DRILL», нажмите «FORWARD (ВПЕРЕД)» и рукояткой «TDS RPM» установите обороты бурения (от 80 до 140 об/мин).',
                check: () => state.mode === 'DRILL' && state.direction === 'FORWARD' && state.actualRpm >= 75
            },
            {
                title: 'Подача инструмента на забой и бурение',
                desc: 'Плавно опускайте буровую лебедку («▼ Подача»), пока долото не коснется забоя и нагрузка на долото (WOB) не составит 6–18 тонн.',
                check: () => state.wobTons >= 5.0 && state.actualRpm >= 70 && state.mudPumpOn
            }
        ]
    },

    course2: {
        title: 'Курс 2: Наращивание бурильной свечи (Бурение свечами, Рис. 4-11 стр. 4-17)',
        setup: () => {
            Object.assign(state, {
                estop: false, hpuOn: true, tdsEnabled: true, hydSystemPsi: 2000, lubeOilPsi: 22,
                mode: 'DRILL', direction: 'FORWARD', brakeAuto: true, brakeEngaged: false,
                upperIbopClosed: false, lowerIbopClosed: false,
                linkTiltState: 'DRILLBACK', linkAngleDeg: -25, standJump: false,
                bxElevatorState: 'CLOSED', twClampHeld: false,
                rpmSetpoint: 110, actualRpm: 110, drillTorqueLimit: 30, makeupTorqueLimit: 34,
                blockHeight: 1.6, slipsSet: false, threadMakeUpPct: 100, connectionTorqued: true,
                mudPumpOn: true, standAvailable: true, standInElevator: false,
                holeDepth: 2450.0, bitDepth: 2449.9, droppedString: false
            });
        },
        steps: [
            {
                title: 'Плавная остановка бурения и посадка колонны на клинья (Шаг 1, стр. 4-17)',
                desc: 'Плавно уберите обороты рукояткой «TDS RPM» до 0, дождитесь полной остановки вала на тахометре и нажмите «OFF». Затем выключите буровой насос и посадите колонну на клинья («ПОСАДИТЬ ПКР») при высоте СВП 1.5–1.8 м.',
                check: () => state.rpmSetpoint === 0 && Math.abs(state.actualRpm) <= 1 && state.direction === 'OFF' && !state.mudPumpOn && state.slipsSet
            },
            {
                title: 'Подготовка СВП и снятие тормозов перед работой зажимом',
                desc: 'Закройте верхний КШЦ («IBOP -> CLOSE»), верните штропы в центр («FLOAT»), откройте элеватор («BX ELEV -> OPEN»). Отключите автотормоз («BRAKE AUTO») и отпустите тормоз кнопкой «ON/OFF» (красная лампа должна погаснуть), чтобы разблокировать трубный зажим. НЕ включайте Stand Jump до срыва резьбы!',
                check: () => state.upperIbopClosed && state.linkTiltState === 'FLOAT' && state.bxElevatorState === 'OPEN' && !state.brakeAuto && !state.brakeEngaged && !state.standJump
            },
            {
                title: 'Раскрепление (срыв) замкового соединения с моментом (TORQUE)',
                desc: 'Зажмите замок кнопкой «TW CLAMP», выберите режим «TORQUE» и нажмите «REVERSE». Дождитесь срыва затянутой резьбы (момент вырастет до пика и сбросится), после чего нажмите «OFF» и разомкните «TW CLAMP».',
                check: () => !state.connectionTorqued && state.threadMakeUpPct > 0 && state.direction === 'OFF' && !state.twClampHeld
            },
            {
                title: 'Включение разгрузки резьбы (STAND JUMP) и развинчивание в SPIN',
                desc: 'Теперь, когда резьба сорвана, включите «STAND JUMP» и запустите отворот в режиме «SPIN» + «REVERSE» до полного выхода ниппеля из муфты (0%). После отвинчивания нажмите «OFF».',
                check: () => state.standJump && state.threadMakeUpPct <= 0 && state.direction === 'OFF'
            },
            {
                title: 'Подъем СВП наверх и подвод штропов к верховому рабочему (Шаг 2)',
                desc: 'Выключите «STAND JUMP», поднимите СВП буровой лебедкой на высоту 26.5–28.0 м и нажмите «TILT (ПОДВОД) ▶» один раз, чтобы подать штропы к верховому рабочему (+35°).',
                check: () => !state.standJump && state.blockHeight >= 26.0 && state.linkTiltState === 'DERRICK'
            },
            {
                title: 'Захват бурильной свечи элеватором BX и возврат в центр (Шаг 3)',
                desc: 'Нажмите «ARMED / CLOSE» на пульте элеватора BX (свеча будет захвачена, загорится желтая лампа), затем нажмите «FLOAT», чтобы вывести свечу на ось скважины.',
                check: () => state.standInElevator && state.linkTiltState === 'FLOAT'
            },
            {
                title: 'Посадка свечи в муфту, свинчивание (SPIN) и докрепление (TORQUE) (Шаг 4)',
                desc: 'Приспустите лебедку до высоты 26.0–26.6 м, включите «SPIN» + «FORWARD» до упора торцов (92%). Затем (при выключенном тормозе и автотормозе) зажмите «TW CLAMP» и включите «TORQUE» + «FORWARD» до 100% докрепления. Нажмите «OFF» и отпустите «TW CLAMP».',
                check: () => state.threadMakeUpPct >= 100 && state.connectionTorqued && state.direction === 'OFF' && !state.twClampHeld
            },
            {
                title: 'Возобновление циркуляции и плавный выход на бурение (Шаг 5)',
                desc: 'Включите «BRAKE AUTO», откройте КШЦ («IBOP -> OPEN»), запустите буровой насос, поднимите клинья («ПОДНЯТЬ ПКР»), включите «DRILL» + «FORWARD» и плавно наберите обороты «TDS RPM» (>40 об/мин).',
                check: () => state.brakeAuto && !state.upperIbopClosed && state.mudPumpOn && !state.slipsSet && state.mode === 'DRILL' && state.direction === 'FORWARD' && state.actualRpm > 40
            }
        ]
    },

    course3: {
        title: 'Курс 3: Проработка ствола скважины при подъеме (Backreaming, стр. 4-18)',
        setup: () => {
            Object.assign(state, {
                estop: false, hpuOn: true, tdsEnabled: true, hydSystemPsi: 2000, lubeOilPsi: 22,
                mode: 'DRILL', direction: 'OFF', brakeAuto: true, brakeEngaged: true,
                upperIbopClosed: true, lowerIbopClosed: false,
                linkTiltState: 'FLOAT', linkAngleDeg: 0, standJump: false,
                bxElevatorState: 'CLOSED', twClampHeld: false,
                rpmSetpoint: 0, actualRpm: 0, drillTorqueLimit: 25, makeupTorqueLimit: 32,
                blockHeight: 4.0, slipsSet: false, threadMakeUpPct: 100, connectionTorqued: true,
                mudPumpOn: false, holeDepth: 2450.0, bitDepth: 2435.0, droppedString: false
            });
        },
        steps: [
            {
                title: 'Подача промывки перед проработкой при подъеме',
                desc: 'Откройте верхний КШЦ («IBOP -> OPEN») и включите буровой насос для обеспечения непрерывной промывки ствола скважины.',
                check: () => !state.upperIbopClosed && state.mudPumpOn
            },
            {
                title: 'Плавный запуск вращения колонны (Режим DRILL)',
                desc: 'Выберите режим «DRILL», нажмите «FORWARD» и рукояткой «TDS RPM» плавно установите частоту вращения 60–110 об/мин.',
                check: () => state.mode === 'DRILL' && state.direction === 'FORWARD' && state.actualRpm >= 55
            },
            {
                title: 'Подъем колонны с одновременным вращением и промывкой (Шаг 1, стр. 4-18)',
                desc: 'Поднимайте СВП буровой лебедкой до высоты более 25.0 м (выход замка свечи над ротором), контролируя момент и давление на стояке.',
                check: () => state.blockHeight >= 25.0 && state.actualRpm >= 50 && state.mudPumpOn
            },
            {
                title: 'Плавная остановка вращения и промывки над ротором и посадка на ПКР',
                desc: 'Плавно снизьте обороты рукояткой «TDS RPM» до 0, дождитесь остановки вала и нажмите «OFF». Выключите буровой насос, закройте КШЦ («IBOP -> CLOSE») и посадите колонну на клинья («ПОСАДИТЬ ПКР»).',
                check: () => state.rpmSetpoint === 0 && Math.abs(state.actualRpm) <= 1 && state.direction === 'OFF' && !state.mudPumpOn && state.upperIbopClosed && state.slipsSet
            }
        ]
    },

    course4: {
        title: 'Курс 4: Управление скважиной при ГНВП на СПО (Глава 4, стр. 4-28)',
        setup: () => {
            Object.assign(state, {
                estop: false, hpuOn: true, tdsEnabled: true, hydSystemPsi: 2000, lubeOilPsi: 22,
                mode: 'SPIN', direction: 'OFF', brakeAuto: false, brakeEngaged: false,
                upperIbopClosed: false, lowerIbopClosed: false,
                linkTiltState: 'FLOAT', linkAngleDeg: 0, standJump: false,
                bxElevatorState: 'OPEN', twClampHeld: false,
                rpmSetpoint: 0, actualRpm: 0, drillTorqueLimit: 28, makeupTorqueLimit: 34,
                blockHeight: 5.5, slipsSet: true, threadMakeUpPct: 0, connectionTorqued: false,
                mudPumpOn: false, holeDepth: 2450.0, bitDepth: 2100.0, droppedString: false
            });
            state.faults.kick = true;
        },
        steps: [
            {
                title: 'ОБНАРУЖЕНО ГНВП! Посадка ствола СВП в муфту колонны (Шаг 1, стр. 4-28)',
                desc: 'Из скважины идет перелив раствора! Колонна на клиньях, КШЦ открыт для наворота против потока, тормоз отпущен. Быстро опустите СВП лебедкой до муфты замка в роторе (высота 1.4–1.8 м).',
                check: () => state.blockHeight >= 1.3 && state.blockHeight <= 1.9 && state.slipsSet
            },
            {
                title: 'Свинчивание и докрепление ствола СВП с бурильной колонной (Шаг 2)',
                desc: 'Включите «SPIN» + «FORWARD» до упора уступов (92%). Затем (при выключенном тормозе и автотормозе) зажмите «TW CLAMP» и включите «TORQUE» для докрепления (100%). После докрепления нажмите «OFF» и отпустите «TW CLAMP».',
                check: () => state.threadMakeUpPct >= 100 && state.connectionTorqued && state.direction === 'OFF' && !state.twClampHeld
            },
            {
                title: 'Дистанционное герметичное закрытие Верхнего КШЦ (Шаг 3)',
                desc: 'Немедленно закройте верхний КШЦ переключателем «IBOP -> CLOSE» на пульте бурильщика! Загорится желтая сигнальная лампа CLOSED, перелив через трубный канал прекратится.',
                check: () => state.upperIbopClosed
            },
            {
                title: 'Дублирующее закрытие ручного Нижнего КШЦ (Шаг 5, стр. 4-28)',
                desc: 'Нажмите кнопку «🔧 Ручной Нижний КШЦ» внизу экрана визуализации, чтобы вручную перекрыть нижний шаровой кран перед дальнейшими работами по герметизации устья.',
                check: () => state.lowerIbopClosed && state.upperIbopClosed
            }
        ]
    },

    course5: {
        title: 'Уровень 5 (PRO): Развинчивание предохранительного переводника (Стр. 4-19, рис. 4-13)',
        setup: () => {
            Object.assign(state, {
                estop: false, hpuOn: true, tdsEnabled: true, hydSystemPsi: 2000, lubeOilPsi: 22,
                mode: 'DRILL', direction: 'OFF', brakeAuto: true, brakeEngaged: true,
                upperIbopClosed: true, lowerIbopClosed: false,
                linkTiltState: 'FLOAT', linkAngleDeg: 0, standJump: false,
                bxElevatorState: 'OPEN', twClampHeld: false,
                rpmSetpoint: 0, actualRpm: 0, drillTorqueLimit: 28, makeupTorqueLimit: 35,
                blockHeight: 1.6, slipsSet: true, threadMakeUpPct: 100, connectionTorqued: true,
                mudPumpOn: false, holeDepth: 2450.0, bitDepth: 2448.0, droppedString: false
            });
        },
        steps: [
            {
                title: 'Подготовка и снятие автотормоза для работы трубным зажимом (Стр. 4-19)',
                desc: 'СВП установлена над ротором, фланцевая муфта ослаблена, стопорный палец вставлен в 1-е отверстие гасителя момента. Выключите «BRAKE AUTO» и отпустите тормоз кнопкой «ON/OFF» (погасите красную лампу), чтобы разблокировать зажим.',
                check: () => !state.brakeAuto && !state.brakeEngaged && state.linkTiltState === 'FLOAT'
            },
            {
                title: 'Захват переводника зажимом и срыв резьбы в режиме TORQUE + REVERSE',
                desc: 'Зажмите переводник кнопкой «TW CLAMP», выберите режим «TORQUE» и нажмите «REVERSE» для раскрепления резьбового соединения нижнего КШЦ и переводника. После срыва нажмите «OFF».',
                check: () => !state.connectionTorqued && state.direction === 'OFF'
            },
            {
                title: 'Полное развинчивание переводника в режиме SPIN и освобождение зажима',
                desc: 'Переключитесь в режим «SPIN» + «REVERSE» и вывинчивайте переводник до 0%. Затем нажмите «OFF» и после закрепления переводника разомкните «TW CLAMP».',
                check: () => state.threadMakeUpPct <= 0 && state.direction === 'OFF' && !state.twClampHeld
            }
        ]
    },

    course6: {
        title: 'Уровень 6 (PRO): Аварийная диагностика потери давления масла редуктора (Глава 6)',
        setup: () => {
            Object.assign(state, {
                estop: false, hpuOn: true, tdsEnabled: true, hydSystemPsi: 2000, lubeOilPsi: 5,
                mode: 'DRILL', direction: 'FORWARD', brakeAuto: true, brakeEngaged: false,
                upperIbopClosed: false, lowerIbopClosed: false,
                linkTiltState: 'DRILLBACK', linkAngleDeg: -25, standJump: false,
                bxElevatorState: 'CLOSED', twClampHeld: false,
                rpmSetpoint: 90, actualRpm: 0, drillTorqueLimit: 28, makeupTorqueLimit: 32,
                blockHeight: 2.8, slipsSet: false, threadMakeUpPct: 100, connectionTorqued: true,
                mudPumpOn: true, holeDepth: 2450.0, bitDepth: 2449.5, droppedString: false,
                alarmSilenced: false
            });
            state.faults.oilLoss = true;
        },
        steps: [
            {
                title: 'Квитирование звуковой сирены OIL PRESS LOSS (<10 PSI) и сброс оборотов',
                desc: 'Сработало реле PS-04 (падение давления масла ниже 10 PSI)! Нажмите «SILENCE / LAMP CHECK» для отключения сирены, уберите «TDS RPM» в 0 и переведите направление в «OFF».',
                check: () => state.alarmSilenced && state.rpmSetpoint === 0 && state.direction === 'OFF'
            },
            {
                title: 'Безопасная посадка колонны на клинья и устранение неисправности маслосистемы',
                desc: 'Остановите буровой насос, посадите колонну на клинья («ПОСАДИТЬ ПКР»), затем откройте меню «⚠ Неисправности» сверху тренажера и устраните отказ «Падение давл. масла (<10 PSI)».',
                check: () => !state.mudPumpOn && state.slipsSet && !state.faults.oilLoss && state.lubeOilPsi >= 18
            },
            {
                title: 'Штатный перезапуск промывки и бурения после ремонта',
                desc: 'Убедитесь, что КШЦ открыт, запустите буровой насос, поднимите ПКР, выберите «DRILL» + «FORWARD» и плавно наберите обороты «TDS RPM» более 60 об/мин.',
                check: () => state.mudPumpOn && !state.slipsSet && state.direction === 'FORWARD' && state.actualRpm >= 60
            }
        ]
    },

    course7: {
        title: 'Уровень 7 (PRO - Механик СВП): Диагностика контура SA и системы противовеса Stand Jump (Стр. 5-77, 5-88)',
        setup: () => {
            Object.assign(state, {
                estop: false, hpuOn: false, tdsEnabled: false, hydSystemPsi: 0, lubeOilPsi: 0,
                mode: 'DRILL', direction: 'OFF', brakeAuto: false, brakeEngaged: true,
                upperIbopClosed: true, lowerIbopClosed: false,
                linkTiltState: 'DRILLBACK', linkAngleDeg: -25, standJump: false,
                bxElevatorState: 'CLOSED', twClampHeld: false,
                rpmSetpoint: 0, actualRpm: 0, drillTorqueLimit: 28, makeupTorqueLimit: 32,
                blockHeight: 2.2, slipsSet: true, threadMakeUpPct: 88, connectionTorqued: false,
                mudPumpOn: false, holeDepth: 2450.0, bitDepth: 2448.0, droppedString: false
            });
        },
        steps: [
            {
                title: 'Опрессовка канала SA (2000 PSI) после зарядки азотного аккумулятора (55,2 бар / 800 PSI)',
                desc: 'Включите гидростанцию «HPU» и проконтролируйте выход клапана разгрузки UV1 на рабочее давление 2000 PSI в канале SA.',
                check: () => state.hpuOn && state.hydSystemPsi >= 1900
            },
            {
                title: 'Проверка контура отклонения штропов (SV8) и контура растормаживания суппортов (PC1 = 1500 PSI)',
                desc: 'Верните штропы в центр кнопкой «LINK TILT FLOAT» и отпустите дисковые тормоза кнопкой «BRAKE ON/OFF» (проверка сброса давления в порту B1 до 0 PSI).',
                check: () => state.linkTiltState === 'FLOAT' && !state.brakeEngaged
            },
            {
                title: 'Испытание стопорного устройства и трубного зажима (SV5, порт C5 = 1000 PSI) + клапана Stand Jump (SV9)',
                desc: 'Проверьте срабатывание зажима «TW CLAMP», затем разомкните его и включите «STAND JUMP» для проверки подъема давления в канале CB (+300 PSI на клапане SJR).',
                check: () => state.testedTwClampInCourse && !state.twClampHeld && state.standJump
            }
        ]
    },

    course8: {
        title: 'Уровень 8 (PRO - Энергетик ЧРП): Устранение отказа ABB ACS880 (Код 3220 — просадка шины DC) и проверка цепей',
        setup: () => {
            Object.assign(state, {
                estop: false, hpuOn: true, tdsEnabled: false, hydSystemPsi: 2000, lubeOilPsi: 0,
                mode: 'DRILL', direction: 'OFF', brakeAuto: true, brakeEngaged: true,
                upperIbopClosed: true, lowerIbopClosed: false,
                linkTiltState: 'FLOAT', linkAngleDeg: 0, standJump: false,
                bxElevatorState: 'CLOSED', twClampHeld: false,
                rpmSetpoint: 0, actualRpm: 0, drillTorqueLimit: 28, makeupTorqueLimit: 32,
                blockHeight: 3.0, slipsSet: true, threadMakeUpPct: 100, connectionTorqued: true,
                mudPumpOn: false, holeDepth: 2450.0, bitDepth: 2448.5, droppedString: false,
                alarmSilenced: false, completedLampCheck: false
            });
            state.faults.vfdFault = true;
        },
        steps: [
            {
                title: 'Квитирование аварии VFD FAULT (Код 3220: DC Link Undervoltage <461 В) и тест индикации WAGO',
                desc: 'Удерживайте «SILENCE / LAMP CHECK» (>1 сек) для квитирования сирены и проверки исправности всех выходных каналов модуля ввода/вывода WAGO 750 (узел DP1 #10).',
                check: () => state.alarmSilenced && state.completedLampCheck
            },
            {
                title: 'Восстановление предзаряда шины 780 В DC (плата PC01 / разъединитель DSW01) и пуск TDS ENABLE',
                desc: 'Откройте меню «⚠ Неисправности», снимите «Отказ инвертора ЧРП ABB 880» (замыкание DSW01 после предзаряда до 700 В) и активируйте привод кнопкой «TDS ENABLE».',
                check: () => !state.faults.vfdFault && state.tdsEnabled && state.lubeOilPsi >= 18
            },
            {
                title: 'Контрольный прогон электродвигателей Reliance и энкодеров Scancon 1024 имп/об без нагрузки',
                desc: 'Откройте верхний КШЦ («IBOP -> OPEN»), поднимите клинья ПКР, включите «DRILL» + «FORWARD» и проверьте плавный разгон ЧРП по 6-секундной рампе до 80–120 об/мин.',
                check: () => !state.upperIbopClosed && !state.slipsSet && state.direction === 'FORWARD' && state.actualRpm >= 75
            }
        ]
    },

    course9: {
        title: 'Уровень 9 (PRO - Экзамен): Полный цикл бурения и остановки вахты по регламенту 11395000-MAN',
        setup: () => {
            courses.course1.setup();
        },
        steps: [
            {
                title: 'Экзамен (Этап 1): Полный запуск систем СВП, промывки и выход на бурение с WOB > 6 т',
                desc: 'Самостоятельно выполните запуск HPU, TDS ENABLE, BRAKE AUTO, откройте КШЦ, включите насос, снимите колонну с ПКР и доведите нагрузку на долото WOB выше 6 т при 80+ об/мин.',
                check: () => state.hpuOn && state.tdsEnabled && !state.upperIbopClosed && state.mudPumpOn && !state.slipsSet && state.actualRpm >= 80 && state.wobTons >= 6.0
            },
            {
                title: 'Экзамен (Этап 2): Безопасная плавная остановка вала, прекращение циркуляции и посадка на ПКР',
                desc: 'Приподнимите инструмент над забоем, плавно выведите «TDS RPM» в 0, дождитесь полной остановки вала, нажмите «OFF», выключите насос, закройте КШЦ и посадите колонну на ПКР.',
                check: () => state.rpmSetpoint === 0 && Math.abs(state.actualRpm) <= 1 && state.direction === 'OFF' && !state.mudPumpOn && state.upperIbopClosed && state.slipsSet
            }
        ]
    },
    plus_singles: {
        title: 'PRO+ (SM00856 p. 1-11): Бурение одиночками (Singles)',
        setup: () => {
            courses.course1.setup();
            state.slipsSet = true;
            state.upperIbopClosed = true;
        },
        steps: [
            {
                title: 'Шаг 1 (Singles): Подготовка HPU, активация привода и открытие КШЦ',
                desc: 'Включите «HPU START», «TDS ENABLE», переведите тормоз в «BRAKE AUTO» и откройте верхний КШЦ (IBOP OPEN).',
                check: () => state.hpuOn && state.tdsEnabled && state.brakeMode === 'AUTO' && !state.upperIbopClosed
            },
            {
                title: 'Шаг 2 (Singles): Снятие с ПКР, запуск насоса и бурение одиночкой',
                desc: 'Снимите колонну с ПКР (SLIPS OUT), включите буровой насос, задайте вращение FORWARD >= 70 об/мин и доведите нагрузку WOB >= 5 т.',
                check: () => !state.slipsSet && state.mudPumpOn && state.direction === 'FORWARD' && state.actualRpm >= 70 && state.wobTons >= 5.0
            }
        ]
    },
    plus_triples: {
        title: 'PRO+ (SM00856 p. 1-12): Спуск и наращивание свечами (Triples)',
        setup: () => {
            courses.course1.setup();
            state.hpuOn = true;
            state.tdsEnabled = true;
            state.brakeMode = 'AUTO';
            state.slipsSet = true;
            state.upperIbopClosed = true;
        },
        steps: [
            {
                title: 'Шаг 1 (Triples): Докрепление замка свечи при удержании в ПКР',
                desc: 'При посаженной колонне на ПКР проверьте включение HPU и установите ограничитель момента Torque Limit >= 25 кфут·фунт для свинчивания свечи.',
                check: () => state.hpuOn && state.slipsSet && state.torqueLimit >= 25
            },
            {
                title: 'Шаг 2 (Triples): Открытие КШЦ, снятие с ПКР и подача промывки',
                desc: 'Откройте КШЦ, снимите колонну с ПКР и включите буровой насос для восстановления циркуляции перед спуском/бурением.',
                check: () => !state.upperIbopClosed && !state.slipsSet && state.mudPumpOn
            }
        ]
    },
    plus_backream: {
        title: 'PRO+ (SM00856 p. 1-13): Обратная проработка ствола (Backreaming)',
        setup: () => {
            courses.course1.setup();
            state.hpuOn = true;
            state.tdsEnabled = true;
            state.brakeMode = 'AUTO';
            state.upperIbopClosed = false;
            state.slipsSet = false;
            state.mudPumpOn = true;
        },
        steps: [
            {
                title: 'Шаг 1 (Backreaming): Установка режима вращения FORWARD и промывки',
                desc: 'При открытом КШЦ и включенном буровом насосе задайте вращение FORWARD на 60–110 об/мин без посадки на ПКР.',
                check: () => state.mudPumpOn && !state.slipsSet && state.direction === 'FORWARD' && state.actualRpm >= 60 && state.actualRpm <= 115
            },
            {
                title: 'Шаг 2 (Backreaming): Контроль нагрузки и завершение проработки',
                desc: 'Снизьте нагрузку на долото до WOB <= 1.5 т, затем плавно выведите обороты в 0 и переведите переключатель в OFF.',
                check: () => state.wobTons <= 1.5 && state.rpmSetpoint === 0 && state.direction === 'OFF'
            }
        ]
    }
};

// --- ЕДИНОЕ СОСТОЯНИЕ И БИЗНЕС-ЛОГИКА ПЛАТФОРМЫ (РЕГИСТРАЦИЯ, 1 ЧАС FREE, PRO И КОРПОРАТИВНЫЙ B2B) ---
