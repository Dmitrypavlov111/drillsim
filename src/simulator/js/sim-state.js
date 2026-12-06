// =========================================================================
// sim-state.js — реконструирован из index.html (строки 4177–4267)
// Состояние симулятора верхнего привода TDS-11SA (state): аварии, органы управления, КШЦ, PH-75, уставки энкодеров, физика, скважина/лебёдка/насосы.
// =========================================================================
const state = {
    // Электропитание и аварии
    estop: false,
    hpuOn: false,
    tdsEnabled: false,
    lampCheckActive: false,
    meterTestActive: false,      // FC82 T21: 4s full-scale meter test (250 RPM / 60 kft·lb)
    alarmSilenced: false,
    alarmSilenceTimer: 0,        // FC81 T2: 5-minute (300s) alarm silence timer
    ltFloatTimer: 5.0,           // FC68 T8: 5s FLOAT delay before PH-75 rotation enable (M3.6)
    blowerLeftOn: false,         // FC54 T15: 2s start delay
    blowerRightOn: false,        // FC54 T16: 4s start delay
    blowerStartTimer: 0,
    hpExceedTimer: 0,            // FC36 T39: 60s timer above 810 HP -> 5 RPM/s ramp down
    hpLimiterActive: false,      // FC36 M36.0
    successfulTorque: false,     // FC37 M2.7: requires return to OFF/DRILL before re-torque
    twJogTimer: 0,               // FC64 T14: 3s shot-pin alignment jog (200ms ON / 300ms OFF)
    brakeFaultLatch: false,      // FC61 M0.2: brake latch on VFD fault / E-STOP

    // Неисправности (Глава 4 и 6)
    faults: {
        oilLoss: false,
        blowerLoss: false,
        overtemp: false,
        vfdFault: false,
        kick: false
    },

    // Органы управления СВП
    mode: 'DRILL',           // 'DRILL' | 'SPIN' | 'TORQUE'
    direction: 'OFF',        // 'FORWARD' | 'OFF' | 'REVERSE'
    twAuto: false,           // Автоматический режим трубного зажима
    twClampHeld: false,      // Зажатие трубного зажима PH-75
    brakeAuto: false,        // Автоматический режим тормоза
    brakeEngaged: true,      // Фактическое состояние дисковых тормозов (true = ЗАЖАТ)

    // КШЦ (IBOP)
    upperIbopClosed: true,   // Дистанционный верхний КШЦ (желтая лампа когда закрыт)
    lowerIbopClosed: false,  // Ручной нижний КШЦ на стволе

    // Манипулятор PH-75, штропы, противовес и элеватор BX
    linkTiltState: 'FLOAT',  // 'FLOAT' (0°) | 'DERRICK' (+35°) | 'MOUSEHOLE' (+55°) | 'DRILLBACK' (-25°)
    linkAngleDeg: 0,
    phAngleDeg: 0,           // Угол поворота вертлюжной головки PH-75
    standJump: false,        // Режим разгрузки резьбы Counterbalance Stand Jump
    bxElevatorState: 'CLOSED', // 'CLOSED' | 'ARMED' | 'OPEN'

    // Уставки энкодеров пульта
    drillTorqueLimit: 28.0,  // тыс. фут-фунтов (макс. 50)
    makeupTorqueLimit: 32.0, // тыс. фут-фунтов (макс. 55)
    rpmSetpoint: 0,          // уставка об/мин (0 - 228)
    torqueSetView: 'NONE',   // 'NONE' | 'DRILL' | 'MAKEUP' (показ уставки на моментомере)
    torquePreviewTimer: 0,   // кратковременный показ уставки при вращении ручки энкодера

    // Текущие физические показатели
    actualRpm: 0,
    actualTorque: 0,         // тыс. фут-фунтов
    torqueReason: 'Привод остановлен (тормоз зажат)',
    lastJointMakeupTrq: 30.0,// фактический момент затяжки замка для расчета срыва (раскрепления)
    spinStalled: false,      // останов в режиме SPIN при смыкании уступов замка
    spindleAngle: 0,         // для анимации вращения ствола
    lubeOilPsi: 0,           // норма 18-24 PSI (мин 10 PSI)
    hydSystemPsi: 0,         // норма 2000 PSI (SA канал)

    // Скважина, лебедка, насосы и клинья ПКР
    blockHeight: 6.5,        // высота низа ствола СВП над полом буровой (1.2 м - 29.5 м)
    stumpHeight: 1.5,        // высота муфты колонны в роторе (1.5 м)
    standTopHeight: 26.5,    // высота верхней муфты свечи при наращивании
    holeDepth: 2450.0,
    bitDepth: 2449.2,
    slackOffMeters: 0.0,     // величина разгрузки на долото после касания забоя
    slipsSet: true,          // ПКР посажены в роторе
    threadMakeUpPct: 100,    // 0% = отвинчен, 100% = свинчен и докреплен
    connectionTorqued: true, // докреплен ли замок моментом
    standInElevator: false,  // захвачена ли новая свеча элеватором
    standAvailable: true,    // есть ли свеча на подсвечнике
    mudPumpOn: false,
    mudPumpSpm: 80,
    standpipePsi: 0,
    hookloadTons: 16.0,      // собственный вес СВП ~16 т, вес колонны ~130 т
    wobTons: 0.0,
    droppedString: false,

    // Курсы
    activeCourse: 'course1',
    courseStepIndex: 0,
    completedLampCheck: false,
    testedTwClampInCourse: false
};

// --- УЧЕБНЫЕ КУРСЫ ПО РУКОВОДСТВУ SM00856 ---
