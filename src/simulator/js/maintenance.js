// =========================================================================
// maintenance.js — реконструирован из index.html (строки 10042–10791)
// ТО и справочные калькуляторы: карты ТО (PM checklists), калькуляторы моментов затяжки болтов (стандартные и DS00008), декодер кодов ошибок ЧРП ABB ACS880, температура смазки, износ.
// =========================================================================
function renderPmChecklist() {
    const container = document.getElementById('pmChecklistContainer');
    if (!container) return;
    const list = pmChecklistsData[activePmPeriod] || [];
    container.innerHTML = list.map(item => {
        const checked = completedPmChecks.has(item.id);
        return `
            <label class="flex items-start gap-3 p-3.5 rounded-2xl border cursor-pointer transition ${checked ? 'bg-emerald-950/30 border-emerald-500/50' : 'bg-slate-950 border-slate-800 hover:border-slate-600'}">
                <input type="checkbox" data-pm-id="${item.id}" ${checked ? 'checked' : ''} class="mt-1 w-4 h-4 accent-emerald-500 shrink-0">
                <div>
                    <div class="font-extrabold ${checked ? 'text-emerald-300 line-through' : 'text-white'}">${item.title}</div>
                    <div class="text-xs text-slate-400 mt-0.5 leading-relaxed">${item.desc}</div>
                </div>
            </label>
        `;
    }).join('');

    const totalAll = Object.values(pmChecklistsData).reduce((acc, arr) => acc + arr.length, 0);
    const cntEl = document.getElementById('lblPmCheckedCount');
    if (cntEl) cntEl.textContent = `${completedPmChecks.size} / ${totalAll}`;

    container.querySelectorAll('[data-pm-id]').forEach(chk => {
        chk.addEventListener('change', (e) => {
            const id = e.target.dataset.pmId;
            if (e.target.checked) completedPmChecks.add(id);
            else completedPmChecks.delete(id);
            audio.playClick(680, 0.05);
            renderPmChecklist();
        });
    });
}

document.querySelectorAll('.pm-period-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        activePmPeriod = btn.dataset.pmPeriod;
        document.querySelectorAll('.pm-period-btn').forEach(b => {
            b.className = b.dataset.pmPeriod === activePmPeriod
                ? 'pm-period-btn px-2.5 py-1 rounded-lg bg-amber-500 text-slate-950'
                : 'pm-period-btn px-2.5 py-1 rounded-lg bg-slate-800 text-slate-300 hover:text-white';
        });
        renderPmChecklist();
    });
});

// Интерактивный узел Washpipe 7500 PSI
let wpGreased = false;
let wpSeated = false;
document.getElementById('btnWpGrease').addEventListener('click', () => {
    wpGreased = true;
    wpSeated = false;
    audio.playHydraulicClunk();
    document.getElementById('washpipeStatusBadge').textContent = 'Шприцевание выполнено (Нужна обкатка!)';
    document.getElementById('washpipeStatusBadge').className = 'text-[11px] font-extrabold px-2.5 py-1 rounded-lg bg-cyan-500/20 text-cyan-300 border border-cyan-500/40';
    document.getElementById('washpipeActionLog').textContent = '💉 Внесено 4 хода молибденовой смазки NLGI 2/3. ВНИМАНИЕ: кромка нижней манжеты приподнята смазкой — выполните шаг 2 (прогон 50 об/мин при 0 PSI)!';
});

document.getElementById('btnWpSeatRun').addEventListener('click', () => {
    if (!wpGreased) {
        audio.playErrorBuzzer();
        document.getElementById('washpipeActionLog').textContent = '⚠️ Сначала выполните шаг 1 (прошприцуйте сальник 3–4 качками смазки NLGI 2/3)!';
        return;
    }
    wpSeated = true;
    audio.playClick(820, 0.1);
    document.getElementById('washpipeStatusBadge').textContent = '✅ Узел Washpipe готов (7500 PSI)';
    document.getElementById('washpipeStatusBadge').className = 'text-[11px] font-extrabold px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-300 border border-emerald-500/40';
    document.getElementById('washpipeActionLog').textContent = '✅ Ствол провернут 50 об/мин в течение 1 мин при 0 PSI в стояке. Манжеты сели в посадочные гнезда — разрешается пуск буровых насосов!';
});

document.getElementById('btnWpCheckPlay').addEventListener('click', () => {
    audio.playClick(700, 0.06);
    document.getElementById('washpipeActionLog').textContent = '📏 Замер индикатором часового типа: осевой люфт ствола вертлюга составляет 0,038 мм (норма по паспорту 0,025–0,050 мм / 0,001–0,002").';
});

// =========================================================================================
// УНИВЕРСАЛЬНЫЙ КАЛЬКУЛЯТОР ЗАТЯЖКИ БОЛТОВ ПО СТАНДАРТУ NOV VARCO DS00008 REV. F (DCF0045)
// =========================================================================================
// Данные: [sizeLabel, oilMin_ftlb, oilMax_ftlb, asMin_ftlb, asMax_ftlb, clamp_lb]
const NOV_DS00008_BOLT_DB = {
    gr8_unc: {
        spec: 'SAE Grade 8 (UNC Крупный шаг) • Tensile: 150 000 PSI • Proof: 120 000 PSI (DS00008 Лист 3 и 6)',
        rows: [
            ['1/4" - 20 UNC', 11.4, 12.6, 8.6, 9.5, 2860],
            ['5/16" - 18 UNC', 24, 26, 17.8, 19.7, 3720],
            ['3/8" - 16 UNC', 43, 47, 32, 35, 7000],
            ['7/16" - 14 UNC', 67, 74, 50, 55, 9550],
            ['1/2" - 13 UNC', 105, 116, 78, 87, 12750],
            ['9/16" - 12 UNC', 143, 158, 107, 118, 16100],
            ['5/8" - 11 UNC', 209, 231, 157, 173, 20350],
            ['3/4" - 10 UNC', 361, 399, 271, 299, 30100],
            ['7/8" - 9 UNC', 570, 630, 428, 473, 41600],
            ['1" - 8 UNC', 855, 945, 641, 709, 54500],
            ['1-1/8" - 7 UNC', 1216, 1344, 912, 1008, 68700],
            ['1-1/4" - 7 UNC', 1729, 1911, 1297, 1433, 87200],
            ['1-3/8" - 6 UNC', 2261, 2499, 1696, 1874, 104000],
            ['1-1/2" - 6 UNC', 3002, 3318, 2252, 2489, 126500]
        ]
    },
    gr5_unc: {
        spec: 'SAE Grade 5 (UNC Крупный шаг) • Tensile: 120 000 PSI (до 1") • Proof: 85 000 PSI (DS00008 Лист 2 и 5)',
        rows: [
            ['1/4" - 20 UNC', 7.6, 8.4, 5.7, 6.3, 2020],
            ['5/16" - 18 UNC', 16, 18, 12.1, 13.4, 3340],
            ['3/8" - 16 UNC', 29, 32, 21.4, 23.6, 4940],
            ['7/16" - 14 UNC', 48, 53, 36, 39, 6800],
            ['1/2" - 13 UNC', 71, 79, 53, 59, 9050],
            ['9/16" - 12 UNC', 105, 116, 78, 87, 11600],
            ['5/8" - 11 UNC', 143, 158, 107, 118, 14400],
            ['3/4" - 10 UNC', 247, 273, 185, 205, 21300],
            ['7/8" - 9 UNC', 409, 452, 306, 339, 29400],
            ['1" - 8 UNC', 608, 672, 456, 504, 38600],
            ['1-1/8" - 7 UNC', 760, 840, 570, 630, 42300],
            ['1-1/4" - 7 UNC', 1064, 1176, 798, 882, 53800],
            ['1-3/8" - 6 UNC', 1387, 1533, 1040, 1150, 64100],
            ['1-1/2" - 6 UNC', 1843, 2037, 1382, 1528, 78000]
        ]
    },
    shcs_unc: {
        spec: 'Винт под внутренний шестигранник ASTM A574 / Holo-Krome (UNC) • Tensile: 170 000 PSI • Proof: 136 000 PSI (DS00008 Лист 3 и 6)',
        rows: [
            ['1/4" - 20 UNC', 12, 14, 9.3, 10.2, 3240],
            ['5/16" - 18 UNC', 26, 28, 19, 21, 5340],
            ['3/8" - 16 UNC', 47, 51, 35, 39, 7920],
            ['7/16" - 14 UNC', 75, 83, 56, 62, 10850],
            ['1/2" - 13 UNC', 114, 126, 86, 95, 14450],
            ['9/16" - 12 UNC', 163, 181, 123, 135, 18500],
            ['5/8" - 11 UNC', 226, 250, 170, 187, 23000],
            ['3/4" - 10 UNC', 404, 446, 303, 335, 34000],
            ['7/8" - 9 UNC', 651, 719, 488, 539, 47000],
            ['1" - 8 UNC', 969, 1071, 727, 803, 61700],
            ['1-1/8" - 7 UNC', 1349, 1491, 1012, 1118, 77800],
            ['1-1/4" - 7 UNC', 1967, 2174, 1475, 1630, 98700],
            ['1-3/8" - 6 UNC', 2565, 2835, 1924, 2126, 117800],
            ['1-1/2" - 6 UNC', 3411, 3770, 2558, 2827, 143200]
        ]
    },
    ss_unc: {
        spec: 'Нержавеющий крепёж ASTM F593G/H (304/316 SS, UNC) • Tensile: 100 000 / 85 000 PSI (DS00008 Лист 4 и 7)',
        rows: [
            ['1/4" - 20 UNC', 5.7, 6.3, 4.3, 4.7, 1407],
            ['5/16" - 18 UNC', 11.4, 12.6, 8.6, 9.5, 2319],
            ['3/8" - 16 UNC', 20.0, 22.1, 15.0, 16.5, 3429],
            ['7/16" - 14 UNC', 32, 36, 24, 27, 4704],
            ['1/2" - 13 UNC', 49, 55, 37, 41, 6279],
            ['9/16" - 12 UNC', 72, 80, 54, 60, 8054],
            ['5/8" - 11 UNC', 99, 109, 74, 82, 10001],
            ['3/4" - 10 UNC', 122, 134, 91, 101, 10271],
            ['7/8" - 9 UNC', 197, 217, 147, 163, 14207],
            ['1" - 8 UNC', 295, 327, 222, 245, 18635],
            ['1-1/8" - 7 UNC', 418, 462, 314, 347, 23462],
            ['1-1/4" - 7 UNC', 590, 652, 442, 489, 29797],
            ['1-3/8" - 6 UNC', 773, 855, 580, 641, 35516],
            ['1-1/2" - 6 UNC', 1026, 1134, 770, 851, 43204]
        ]
    },
    gr2_unc: {
        spec: 'SAE Grade 2 (UNC) • 1/4"–3/4": Tensile 74 000 / Proof 55 000 PSI; от 7/8"–1-1/2" по стандарту SAE J429 прочность снижается до 60 000 / 33 000 PSI, поэтому момент для 7/8" ниже, чем для 3/4" (DS00008 Лист 2 и 5)',
        rows: [
            ['1/4" - 20 UNC', 5.7, 6.3, 4.3, 4.7, 1320],
            ['5/16" - 18 UNC', 10.5, 11.6, 7.8, 8.7, 2160],
            ['3/8" - 16 UNC', 19, 21, 14.3, 15.8, 3200],
            ['7/16" - 14 UNC', 29, 32, 21.4, 23.6, 4380],
            ['1/2" - 13 UNC', 48, 53, 36, 39, 5840],
            ['9/16" - 12 UNC', 67, 74, 50, 55, 7500],
            ['5/8" - 11 UNC', 95, 105, 71, 79, 9300],
            ['3/4" - 10 UNC', 166, 184, 125, 138, 13800],
            ['7/8" - 9 UNC', 157, 173, 118, 130, 11400],
            ['1" - 8 UNC', 238, 263, 178, 197, 15000],
            ['1-1/8" - 7 UNC', 333, 368, 249, 276, 18900],
            ['1-1/4" - 7 UNC', 475, 525, 356, 394, 24000],
            ['1-3/8" - 6 UNC', 627, 693, 470, 520, 28600],
            ['1-1/2" - 6 UNC', 827, 914, 620, 685, 34800]
        ]
    },
    gr8_unf: {
        spec: 'SAE Grade 8 (UNF Мелкий шаг) • Tensile: 150 000 PSI • Proof: 120 000 PSI (DS00008 Лист 3 и 6)',
        rows: [
            ['1/4" - 28 UNF', 13.3, 17.7, 10.0, 11.0, 3280],
            ['5/16" - 24 UNF', 24, 26, 17.8, 19.7, 5220],
            ['3/8" - 24 UNF', 48, 53, 36, 39, 7900],
            ['7/16" - 20 UNF', 75, 84, 57, 63, 10700],
            ['1/2" - 20 UNF', 114, 126, 86, 95, 14400],
            ['9/16" - 18 UNF', 162, 179, 121, 134, 18250],
            ['5/8" - 18 UNF', 228, 252, 171, 189, 23000],
            ['3/4" - 16 UNF', 399, 441, 299, 331, 33600],
            ['7/8" - 14 UNF', 627, 693, 470, 520, 45800],
            ['1" - 14 UNS/UNF', 950, 1050, 713, 788, 59700],
            ['1-1/8" - 12 UNF', 1368, 1512, 1026, 1134, 77000],
            ['1-1/4" - 12 UNF', 1900, 2100, 1425, 1575, 96600],
            ['1-3/8" - 12 UNF', 2584, 2856, 1938, 2142, 118400],
            ['1-1/2" - 12 UNF', 3382, 3738, 2537, 2804, 142200]
        ]
    },
    gr5_unf: {
        spec: 'SAE Grade 5 (UNF Мелкий шаг) • Tensile: 120 000 PSI • Proof: 85 000 PSI (DS00008 Лист 2 и 5)',
        rows: [
            ['1/4" - 28 UNF', 9.5, 10.5, 7.1, 7.9, 2320],
            ['5/16" - 24 UNF', 18, 20, 13.5, 15, 3700],
            ['3/8" - 24 UNF', 33, 37, 25, 28, 5600],
            ['7/16" - 20 UNF', 52, 58, 39, 43, 7550],
            ['1/2" - 20 UNF', 86, 95, 64, 71, 10700],
            ['9/16" - 18 UNF', 114, 126, 86, 95, 12950],
            ['5/8" - 18 UNF', 162, 179, 121, 134, 16300],
            ['3/4" - 16 UNF', 285, 315, 214, 236, 23800],
            ['7/8" - 14 UNF', 447, 494, 335, 370, 32400],
            ['1" - 14 UNS/UNF', 665, 735, 499, 551, 42200],
            ['1-1/8" - 12 UNF', 836, 924, 627, 693, 47500],
            ['1-1/4" - 12 UNF', 1178, 1302, 884, 977, 59600],
            ['1-3/8" - 12 UNF', 1596, 1764, 1197, 1323, 73000],
            ['1-1/2" - 12 UNF', 2090, 2310, 1568, 1733, 87700]
        ]
    },
    shcs_unf: {
        spec: 'Винт под внутренний шестигранник ASTM A574 / Holo-Krome (UNF) • Tensile: 170 000 PSI (DS00008 Лист 3 и 6)',
        rows: [
            ['1/4" - 28 UNF', 14, 16, 10.7, 11.8, 3750],
            ['5/16" - 24 UNF', 29, 32, 21, 24, 5920],
            ['3/8" - 24 UNF', 52, 58, 39, 43, 8050],
            ['7/16" - 20 UNF', 84, 92, 63, 69, 12150],
            ['1/2" - 20 UNF', 124, 137, 93, 102, 16250],
            ['9/16" - 18 UNF', 183, 203, 138, 152, 20700],
            ['5/8" - 18 UNF', 258, 286, 194, 214, 26200],
            ['3/4" - 16 UNF', 451, 499, 338, 374, 38000],
            ['7/8" - 14 UNF', 718, 794, 539, 595, 51900],
            ['1" - 14 UNS/UNF', 1064, 1176, 798, 882, 67600],
            ['1-1/8" - 12 UNF', 1511, 1670, 1133, 1252, 87000],
            ['1-1/4" - 12 UNF', 2180, 2410, 1635, 1807, 109400],
            ['1-3/8" - 12 UNF', 2926, 3234, 2195, 2426, 134000],
            ['1-1/2" - 12 UNF', 4769, 5271, 3577, 3953, 201000]
        ]
    },
    ss_unf: {
        spec: 'Нержавеющий крепёж ASTM F593G/H (304/316 SS, UNF) • Tensile: 100 000 / 85 000 PSI (DS00008 Лист 4 и 7)',
        rows: [
            ['1/4" - 28 UNF', 6.7, 7.4, 5.0, 5.5, 1611],
            ['5/16" - 24 UNF', 12.4, 13.7, 9.3, 10.2, 2567],
            ['3/8" - 24 UNF', 22.8, 25.2, 17.1, 18.9, 3885],
            ['7/16" - 20 UNF', 36, 40, 27, 30, 5252],
            ['1/2" - 20 UNF', 56, 62, 42, 46, 7076],
            ['9/16" - 18 UNF', 80, 88, 60, 66, 8983],
            ['5/8" - 18 UNF', 112, 124, 84, 93, 11328],
            ['3/4" - 16 UNF', 136, 150, 102, 113, 11470],
            ['7/8" - 14 UNF', 217, 239, 162, 180, 15652],
            ['1" - 14 UNS/UNF', 323, 357, 242, 268, 20387],
            ['1-1/8" - 12 UNF', 469, 519, 352, 389, 26322],
            ['1-1/4" - 12 UNF', 653, 721, 489, 541, 32995],
            ['1-3/8" - 12 UNF', 881, 973, 660, 730, 40436],
            ['1-1/2" - 12 UNF', 1154, 1276, 866, 957, 48616]
        ]
    },
    m_8_8: {
        spec: 'Метрический Класс 8.8 • Предел прочности: 830 МПа • Предел текучести: 600 МПа (DS00008 Лист 8 и 10)',
        rows: [
            ['M3 × 0.5', 0.9, 1.2, 0.7, 0.9, 489],
            ['M4 × 0.7', 2.1, 2.9, 1.6, 2.0, 854],
            ['M5 × 0.8', 4.3, 5.8, 3.2, 4.2, 1378],
            ['M6 × 1.0', 7.2, 9.9, 5.4, 7.0, 1954],
            ['M8 × 1.25', 17, 23, 13, 17, 3550],
            ['M10 × 1.5', 33, 47, 25, 32, 5617],
            ['M12 × 1.75', 57, 81, 43, 56, 8148],
            ['M14 × 2.0', 91, 129, 68, 89, 11141],
            ['M16 × 2.0', 141, 199, 106, 137, 15106],
            ['M18 × 2.5', 195, 278, 146, 190, 18600],
            ['M20 × 2.5', 274, 388, 206, 267, 23604],
            ['M22 × 2.5', 372, 524, 279, 363, 29174],
            ['M24 × 3.0', 472, 671, 354, 460, 33989],
            ['M27 × 3.0', 690, 974, 518, 673, 44186],
            ['M30 × 3.5', 934, 1325, 701, 911, 53911],
            ['M36 × 3.5/4.0', 1627, 2285, 1220, 1586, 78460],
            ['M42 × 4.5', 2599, 3681, 1949, 2534, 107634],
            ['M48 × 5.0', 3899, 5518, 2924, 3802, 141435]
        ]
    },
    m_10_9: {
        spec: 'Метрический Класс 10.9 • Предел прочности: 1040 МПа • Предел текучести: 830 МПа (DS00008 Лист 9 и 11)',
        rows: [
            ['M3 × 0.5', 1.3, 1.7, 1.0, 1.3, 676],
            ['M4 × 0.7', 3.1, 4.0, 2.3, 3.0, 1182],
            ['M5 × 0.8', 6.2, 8.0, 4.7, 6.0, 1906],
            ['M6 × 1.0', 10.6, 13.7, 8.0, 10.3, 2703],
            ['M8 × 1.25', 25, 33, 19, 24, 4910],
            ['M10 × 1.5', 50, 65, 38, 49, 7771],
            ['M12 × 1.75', 87, 112, 65, 85, 11271],
            ['M14 × 2.0', 138, 179, 104, 135, 15411],
            ['M16 × 2.0', 212, 275, 159, 207, 20897],
            ['M18 × 2.5', 297, 384, 223, 290, 25730],
            ['M20 × 2.5', 414, 537, 311, 404, 32652],
            ['M22 × 2.5', 557, 726, 418, 543, 40358],
            ['M24 × 3.0', 715, 929, 536, 697, 47019],
            ['M27 × 3.0', 1034, 1347, 776, 1008, 61125],
            ['M30 × 3.5', 1408, 1833, 1056, 1373, 74577],
            ['M36 × 4.0', 2421, 3161, 1816, 2360, 108536],
            ['M42 × 4.5', 3907, 5093, 2930, 3809, 148894],
            ['M48 × 5.0', 5853, 7633, 4390, 5707, 195652]
        ]
    },
    m_12_9: {
        spec: 'Метрический Класс 12.9 (Винты под шестигранник) • Предел прочности: 1220 МПа • Proof: 970 МПа (DS00008 Лист 9 и 11)',
        rows: [
            ['M3 × 0.5', 1.5, 2.0, 1.1, 1.5, 790],
            ['M4 × 0.7', 3.7, 4.7, 2.8, 3.6, 1381],
            ['M5 × 0.8', 7.3, 9.4, 5.5, 7.1, 2228],
            ['M6 × 1.0', 12, 16, 9.0, 11.7, 3159],
            ['M8 × 1.25', 29, 38, 22, 28, 5739],
            ['M10 × 1.5', 58, 76, 44, 57, 9082],
            ['M12 × 1.75', 101, 131, 76, 98, 13172],
            ['M14 × 2.0', 162, 210, 122, 158, 18011],
            ['M16 × 2.0', 247, 321, 185, 241, 24422],
            ['M18 × 2.5', 347, 449, 260, 338, 30070],
            ['M20 × 2.5', 483, 628, 362, 471, 38159],
            ['M22 × 2.5', 651, 848, 488, 635, 47165],
            ['M24 × 3.0', 836, 1086, 627, 815, 54950],
            ['M27 × 3.0', 1209, 1574, 907, 1179, 71435],
            ['M30 × 3.5', 1646, 2142, 1235, 1605, 87157],
            ['M36 × 4.0', 2829, 3695, 2122, 2758, 126843],
            ['M42 × 4.5', 4566, 5952, 3425, 4452, 174009],
            ['M48 × 5.0', 6840, 8921, 5130, 6669, 228654]
        ]
    },
    m_4_6: {
        spec: 'Метрический Класс 4.6 • Предел прочности: 400 МПа • Предел текучести: 225 МПа (DS00008 Лист 8 и 10)',
        rows: [
            ['M3 × 0.5', 0.4, 0.5, 0.3, 0.4, 183],
            ['M4 × 0.7', 0.9, 1.1, 0.7, 0.9, 320],
            ['M5 × 0.8', 1.7, 2.1, 1.3, 1.7, 516],
            ['M6 × 1.0', 2.9, 3.7, 2.2, 2.8, 732],
            ['M8 × 1.25', 6.9, 8.9, 5, 7, 1331],
            ['M10 × 1.5', 14, 17, 11, 14, 2106],
            ['M12 × 1.75', 24, 31, 18, 23, 3055],
            ['M14 × 2.0', 38, 48, 29, 37, 4177],
            ['M16 × 2.0', 57, 74, 43, 56, 5664],
            ['M18 × 2.5', 81, 104, 61, 79, 6975],
            ['M20 × 2.5', 112, 145, 84, 109, 8851],
            ['M24 × 3.0', 193, 251, 145, 188, 12746],
            ['M30 × 3.5', 381, 496, 286, 371, 20216],
            ['M36 × 3.5', 656, 857, 492, 640, 29422]
        ]
    }
};

function populateBoltSizeOptions() {
    const gradeSel = document.getElementById('boltGradeSelect');
    const sizeSel = document.getElementById('boltSizeSelect');
    if (!gradeSel || !sizeSel) return;
    const gradeData = NOV_DS00008_BOLT_DB[gradeSel.value] || NOV_DS00008_BOLT_DB.gr8_unc;
    const prevSize = sizeSel.value;
    sizeSel.innerHTML = gradeData.rows.map((r, idx) => `<option value="${idx}">${r[0]}</option>`).join('');
    // По умолчанию выбираем ходовой размер 5/8"-11 или M12
    const defaultIdx = gradeData.rows.findIndex(r => r[0].startsWith('5/8') || r[0].startsWith('M12'));
    if (prevSize && gradeData.rows[Number(prevSize)]) {
        sizeSel.value = prevSize;
    } else if (defaultIdx !== -1) {
        sizeSel.value = String(defaultIdx);
    }
}

function fmtNum(val) {
    return val >= 20 ? Math.round(val).toLocaleString('ru-RU') : val.toFixed(1);
}

function renderStandardBoltTorqueCalc() {
    const gradeSel = document.getElementById('boltGradeSelect');
    const sizeSel = document.getElementById('boltSizeSelect');
    const lubeSel = document.getElementById('boltLubeSelect');
    if (!gradeSel || !sizeSel || !lubeSel) return;

    const gradeData = NOV_DS00008_BOLT_DB[gradeSel.value] || NOV_DS00008_BOLT_DB.gr8_unc;
    const rowIdx = Math.min(gradeData.rows.length - 1, Math.max(0, parseInt(sizeSel.value, 10) || 0));
    const row = gradeData.rows[rowIdx];
    const [sizeName, oilMin, oilMax, asMin, asMax, clampLb] = row;
    const lubeMode = lubeSel.value;

    let minFtLb = oilMin;
    let maxFtLb = oilMax;
    let lubeNote = '';

    const __blang = (typeof siteState !== 'undefined' && siteState.lang) ? siteState.lang : 'ru';
    if (lubeMode === 'antiseize') {
        minFtLb = asMin;
        maxFtLb = asMax;
        lubeNote = ({
            ru: '🧪 <b>Антизадирная паста (Anti-Seize / Molykote, K ≈ 0,15 по NOV DS00008 Rev. F / DCF0045 Rev. B):</b> снижает трение в резьбе примерно на 25% относительно машинного масла — превышение момента ведет к обрыву шпильки! Рекомендуется наносить на резьбу и под головку болта (справочно; на буровой сверяйтесь с действующим РЭ).',
            en: '🧪 <b>Anti-Seize Compound (Molykote, K ≈ 0.15 per NOV DS00008 Rev. F / DCF0045 Rev. B):</b> reduces thread friction by ~25% vs. light oil — over-torquing can yield or snap the stud! Apply to threads and under-head bearing face (reference only; verify against current rig OEM manual).',
            az: '🧪 <b>Anti-Seize pastası (Molykote, K ≈ 0.15, NOV DS00008 Rev. F / DCF0045 Rev. B):</b> maşın yağına nisbətən yiv sürtünməsini ~25% azaldır — momenti aşmaq şpilkanın qırılmasına səbəb ola bilər! Yivə və başlıq altına çəkin (sorğu məqsədli; zavod təlimatı ilə yoxlayın).'
        })[__blang] || '';
    } else {
        minFtLb = oilMin;
        maxFtLb = oilMax;
        lubeNote = ({
            ru: '🛢 <b>Машинное масло (Light Machine Oil, K ≈ 0,20 для дюймовых и ~0,21–0,22 для метрических по NOV DS00008 Rev. F / DCF0045 Rev. B):</b> базовый заводской режим сборки болтов и шпилек NOV Varco (справочно; на буровой сверяйтесь с действующим РЭ).',
            en: '🛢 <b>Light Machine Oil (K ≈ 0.20 inch / ~0.21–0.22 metric per NOV DS00008 Rev. F / DCF0045 Rev. B):</b> standard NOV Varco factory assembly condition for bolts and studs (reference only; verify against current rig OEM manual).',
            az: '🛢 <b>Maşın yağı (Light Machine Oil, düym üçün K ≈ 0.20, metrik üçün ~0.21–0.22, NOV DS00008 Rev. F / DCF0045 Rev. B):</b> NOV Varco bolt və şpilkalarının əsas zavod yığım rejimi (sorğu məqsədli; zavod təlimatı ilə yoxlayın).'
        })[__blang] || '';
    }

    const avgFtLb = (minFtLb + maxFtLb) / 2;
    const minNm = minFtLb * 1.35582;
    const maxNm = maxFtLb * 1.35582;
    const avgNm = avgFtLb * 1.35582;
    const clampKn = (clampLb * 0.00444822).toFixed(1);

    const elNm = document.getElementById('lblBoltTorqueNm');
    const elNmAvg = document.getElementById('lblBoltTorqueNmAvg');
    const elFt = document.getElementById('lblBoltTorqueFtLb');
    const elFtAvg = document.getElementById('lblBoltTorqueFtLbAvg');
    const elClamp = document.getElementById('lblBoltClampForce');
    const elSpec = document.getElementById('lblBoltGradeSpec');
    const elBanner = document.getElementById('boltCalcNoteBanner');
    const elTable = document.getElementById('boltFullTableBody');

    const __uNm = __blang === 'ru' ? 'Н·м' : 'N·m';
    const __uKn = __blang === 'ru' ? 'кН' : 'kN';
    const __lblNom = __blang === 'ru' ? 'Номинал' : 'Nominal';
    const __lblSize = { ru: 'размер', en: 'size', az: 'ölçü' }[__blang] || 'размер';
    if (elNm) elNm.textContent = `${fmtNum(minNm)} – ${fmtNum(maxNm)} ${__uNm}`;
    if (elNmAvg) elNmAvg.textContent = `${__lblNom}: ${fmtNum(avgNm)} ${__uNm} (${__lblSize} ${sizeName})`;
    if (elFt) elFt.textContent = `${fmtNum(minFtLb)} – ${fmtNum(maxFtLb)} ft·lbf`;
    if (elFtAvg) elFtAvg.textContent = `${__lblNom}: ${fmtNum(avgFtLb)} ft·lbf`;
    if (elClamp) elClamp.textContent = `${clampLb.toLocaleString(__blang === 'en' ? 'en-US' : 'ru-RU')} lb (${clampKn} ${__uKn})`;
    if (elSpec) elSpec.textContent = gradeData.spec;
    if (elBanner) elBanner.innerHTML = lubeNote;

    if (elTable) {
        elTable.innerHTML = gradeData.rows.map((r, i) => {
            const [sz, oMin, oMax, aMin, aMax, cLb] = r;
            const isSel = i === rowIdx;
            return `<tr class="${isSel ? 'bg-amber-500/20 text-amber-200 font-black' : 'hover:bg-slate-900'}">
                <td class="py-1.5 pr-3 font-bold text-white">${sz}</td>
                <td class="py-1.5 pr-3 text-emerald-300">${fmtNum(oMin)}–${fmtNum(oMax)} ft·lb <span class="text-slate-400">(${fmtNum(oMin*1.3558)}–${fmtNum(oMax*1.3558)} Н·м)</span></td>
                <td class="py-1.5 pr-3 text-cyan-300">${fmtNum(aMin)}–${fmtNum(aMax)} ft·lb <span class="text-slate-400">(${fmtNum(aMin*1.3558)}–${fmtNum(aMax*1.3558)} Н·м)</span></td>
                <td class="py-1.5 text-slate-300">${cLb.toLocaleString('ru-RU')} lb</td>
            </tr>`;
        }).join('');
    }
}

document.getElementById('boltGradeSelect')?.addEventListener('change', () => {
    populateBoltSizeOptions();
    renderStandardBoltTorqueCalc();
});
document.getElementById('boltSizeSelect')?.addEventListener('change', renderStandardBoltTorqueCalc);
document.getElementById('boltLubeSelect')?.addEventListener('change', renderStandardBoltTorqueCalc);
populateBoltSizeOptions();
renderStandardBoltTorqueCalc();

// Калькулятор моментов затяжки специальных узлов СВП (без гайки Washpipe)
const torqueSpecsDB = {
    collar: {
        torque: '251 ± 7 Н·м (185 ± 5 фут·фунт)',
        lube: 'Паста с дисульфидом молибдена Molykote Gn (резьба и скосы)',
        pattern: 'Строго ПОСЛЕДОВАТЕЛЬНО ПО КРУГУ (по ч.с. или против ч.с., НЕ крест-накрест!) в несколько проходов (Стр. 5-47).',
        note: 'Фиксирующие винты фланцевых муфт одноразовые — повторное использование при разборке КШЦ и переводника запрещено!'
    },
    upper_brg: {
        torque: '339 – 366 Н·м (250 – 270 фут·фунт)',
        lube: 'Штатная резьбовая смазка + контровка проволокой AISI 302/304',
        pattern: 'Равномерная затяжка после подбора регулировочных прокладок под осевой люфт ствола 0,025–0,050 мм (Стр. 5-27).',
        note: 'Контровочной проволокой стопорить не более 3 болтов в группе.'
    },
    vfd_bus_flex: {
        torque: 'Гибкая шина: 55 Н·м • Жесткая шина: 45 Н·м (Болты М12)',
        lube: 'Сухое чистое контактное соединение (16525241-MAN стр. 77)',
        pattern: 'Контроль динамометрическим ключом при обесточенной общей шине DC и разомкнутом разъединителе DSW01.',
        note: 'Неправильный момент затяжки шин М12 ведет к локальному перегреву в силовом шкафу 1170 А.'
    },
    vfd_fuse_stud: {
        torque: 'Гайка на шпильке предохранителя: 46 Н·м • Ввертывание шпильки: 7 Н·м',
        lube: 'Без смазки (чистый контакт предохранителей F05–F12 1000 А 1250 В)',
        pattern: 'После замены предохранителя проверить взвод микровыключателя контроля цепи RL04 (16525241-MAN стр. 77).',
        note: 'При срабатывании бойка предохранителя загорается красная лампа PL02 и отключается разъединитель DSW01.'
    },
    nc50_sub: {
        torque: 'По таблице бурильных замков NC50 (обычно 32 000 – 38 000 фут·фунт)',
        lube: 'Медно-свинцовая или цинковая смазка для бурильных замков API',
        pattern: 'Докрепление в режиме TORQUE + FORWARD при зажатом ключе TW CLAMP, затем установка нижней фланцевой муфты (251 Н·м).',
        note: 'Для развинчивания переводника стопорный палец вставляется в 1-е (нижнее) отверстие гасителя момента (Рис. 4-13).'
    }
};

function renderTorqueCalc() {
    const sel = document.getElementById('torqueCalcSelect');
    const box = document.getElementById('torqueCalcDisplay');
    if (!sel || !box) return;
    const item = torqueSpecsDB[sel.value];
    box.innerHTML = `
        <div class="flex justify-between items-center border-b border-slate-800 pb-2">
            <span class="text-slate-400">Момент затяжки:</span>
            <span class="text-sm font-black mono text-emerald-400">${item.torque}</span>
        </div>
        <div><span class="text-slate-400 font-bold">Смазка / Состав:</span> <span class="text-white">${item.lube}</span></div>
        <div><span class="text-slate-400 font-bold">Схема и порядок:</span> <span class="text-amber-300">${item.pattern}</span></div>
        <div class="text-slate-300 bg-slate-900 p-2.5 rounded-xl border border-slate-800">💡 ${item.note}</div>
    `;
}
document.getElementById('torqueCalcSelect').addEventListener('change', renderTorqueCalc);

// --- ЛОГИКА ВКЛАДКИ «7. ПОИСК НЕИСПРАВНОСТЕЙ И ДЕКОДЕР ABB ACS880» ---
const tsSymptomsDB = {
    brake_stall: {
        cause: 'Зажаты дисковые тормоза электродвигателей СВП (горит красная лампа BRAKE ON, в порту B1 давление 1500 PSI) при выключенном режиме автотормоза BRAKE AUTO.',
        check: 'На пульте новой модификации выбор направления (FORWARD/REVERSE) и подача задания скорости разрешены при зажатом тормозе: ЧРП ABB ACS880 в режиме DTC подает ток на статор, стрелка моментомера растет до уставки DRILL LIMIT, но суппорты удерживают вал (0 об/мин).',
        fix: 'Нажмите кнопку «BRAKE AUTO» (для автоматического растормаживания при пуске вращения) или отпустите тормоз вручную кнопкой «ON/OFF» (сброс давления в порту B1 через клапан SV1 до 0 PSI).'
    },
    clamp_lock: {
        cause: 'Сработала одна из трех аппаратных блокировок трубного зажима PH-75 (Стр. 4-10 SM00856) или заклинил клапан SV5 / стопорный штифт.',
        check: '1) Проверьте, не включен ли автотормоз (BRAKE AUTO) и не зажат ли ручной тормоз (красная лампа BRAKE ON). 2) Проверьте, горит ли зеленая лампа «LINK TILT FLOAT» (штропы в центре). 3) Проверьте давление в порту C5 (клапан AR5 = 1000 PSI) и B5 (400 PSI).',
        fix: 'Отключите «BRAKE AUTO», отпустите тормоз кнопкой «ON/OFF», верните штропы в центр кнопкой «LINK TILT FLOAT» и повторно нажмите «TW CLAMP».'
    },
    cb_lift: {
        cause: 'Завышена уставка редукционного клапана противовеса PCC в порту CB (>1650 PSI) либо залип под током клапан SV9 системы Stand Jump.',
        check: 'Подключите манометры к контрольным портам CB и B9 на главном манифольде. При выключенном Stand Jump в порту B9 должно быть строго 0 PSI (Стр. 6-8).',
        fix: 'Если в B9 = 0 PSI, а штроп все равно отрывается от крюка — плавно поверните винт клапана PCC против часовой стрелки, снизив давление в CB на 1,7 бар (25 PSI) после касания штропом рога крюка (~1600 PSI).'
    },
    ibop_slow: {
        cause: 'Утечка азота из гидроаккумулятора C4 (0,5 л, норма предзарядки 800 PSI / 55,2 бар) или разрегулировано реле давления PS-03 (вход WAGO 10DI12.4).',
        check: 'Переведите кран MV в SHUTDOWN, дождитесь сброса жидкости из C4 и проверьте азотную зарядку аккумулятора C4. Проверьте срабатывание реле PS-03 на пороге 102 бар (1500 PSI, Рис. 5-48).',
        fix: 'Дозарядите гидроаккумулятор C4 сухим азотом до 55,2 бар (800 PSI) и отрегулируйте винт реле PS-03.'
    },
    oil_press: {
        cause: 'Давление в контуре смазки редуктора ниже 10 PSI (разомкнут контакт реле PS-04 на входе WAGO 10DI12.5): забит масляный фильтр, холодное вязкое масло или разрегулирован клапан RV2 (порт PF).',
        check: 'Проверьте манометром давление гидромотора маслонасоса в порту PF (норма клапана RV2 = 400 PSI / 27,6 бар) и давление смазки на входе редуктора (норма 18–24 PSI).',
        fix: 'При температуре ниже -6 °C используйте синтетическое масло AGMA 3 EP (ISO 100) с прогревом на малых оборотах; настройте клапан RV2 на 400 PSI; проверьте кабель TD-N06 на реле PS-04.'
    },
    links_drift: {
        cause: 'Разрегулированы или засорены тормозные клапаны удержания нагрузки (load-holding valves) на гидроцилиндрах отклонения штропов (порты C1 и C2).',
        check: 'Подключите два манометра к портам C1 и C2 цилиндров штропов. Остаточное давление удержания после возврата переключателя в нейтраль должно составлять 103 бар (1500 PSI, стр. 5-95).',
        fix: 'Поворачивайте регулировочные винты тормозных клапанов попарно ПРОТИВ часовой стрелки по 1/4 оборота для ПОВЫШЕНИЯ давления удержания до 1500 PSI.'
    }
};

function renderTsSymptom() {
    const sel = document.getElementById('tsSymptomSelect');
    const out = document.getElementById('tsSymptomResult');
    if (!sel || !out) return;
    const d = tsSymptomsDB[sel.value];
    out.innerHTML = `
        <div><span class="text-rose-400 font-extrabold uppercase text-xs">Причина отказа:</span><p class="text-slate-200 mt-0.5">${d.cause}</p></div>
        <div><span class="text-amber-300 font-extrabold uppercase text-xs">Что проверить по приборам и портам:</span><p class="text-slate-300 mt-0.5">${d.check}</p></div>
        <div class="bg-emerald-950/40 border border-emerald-500/40 rounded-xl p-3"><span class="text-emerald-300 font-extrabold uppercase text-xs">Алгоритм устранения:</span><p class="text-emerald-100 mt-0.5">${d.fix}</p></div>
    `;
}
document.getElementById('tsSymptomSelect').addEventListener('change', renderTsSymptom);

// Декодер аварий ЧРП ABB ACS880
const vfdCodesInfo = {
    '2340': { title: 'Код 2340: Short circuit (Короткое замыкание в силовой цепи)', action: 'Мегомметром на 1000 В проверьте изоляцию силовых кабелей 444 MCM обоих буровых двигателей (должна быть ≥1 МОм, экран 360° заземлен с двух сторон) и прозвоните IGBT-мост указанного в субкоде модуля R8i.' },
    '2310': { title: 'Код 2310: Overcurrent (Мгновенная перегрузка по току)', action: 'Проверьте механическое заклинивание ствола/редуктора, корректность обратной связи энкодера Scancon 1024 имп/об (модуль FEN-31) и настройки группы 99 (732 А, 575 В).' },
    '2330': { title: 'Код 2330: Earth fault (Замыкание / утечка на землю за 200 мкс)', action: 'Суммирующий трансформатор тока зафиксировал небаланс токов фаз U, V, W. Проверьте распаечную коробку двигателя на попадание влаги и целостность изоляции статора.' },
    '3210': { title: 'Код 3210: DC link overvoltage (Перенапряжение шины DC > 1210 В)', action: 'Генераторный выброс энергии при слишком резком торможении тяжелой колонны. Проверьте работу тормозных прерывателей/резисторов и время рампы замедления (параметр 23.13 = 6 с).' },
    '3220': { title: 'Код 3220: DC link undervoltage (Просадка шины DC < 461 В)', action: 'Потеря питания от общей шины выпрямителей буровой, просадка ДГУ или перегорание предохранителей F05–F12 (при падении ниже 350 В DC размыкается главный разъединитель DSW01).' },
    '4210': { title: 'Код 4210: IGBT overtemperature (Перегрев кристаллов IGBT > 125 °C)', action: 'Проверьте вращение вентиляторов силовых модулей R8i, чистоту радиаторов и температуру в помещении ЧРП (выше +40 °C требуется снижение тока 1% на 1 °C).' },
    'INV_DISABLE': { title: 'Отказ INV DISABLE (Блокировка инвертора контролем разъединителя)', action: 'Введите сервисный пароль в параметр 96.02 = 00170708 и переведите параметр 95.09 (Fuse switch ctrl) в положение OFF (0) согласно карте 16990758-IDX!' }
};

const vfdSubInfo = {
    '0000_0101': 'Канал 1 платы BCU (Силовой модуль R8i №1) • Повреждена / перегружена ФАЗА U (верхний/нижний ключ IGBT)',
    '0000_0102': 'Канал 1 платы BCU (Силовой модуль R8i №1) • Повреждена / перегружена ФАЗА V',
    '0000_0203': 'Канал 2 платы BCU (Ведомый силовой модуль R8i №2) • Повреждена / перегружена ФАЗА W'
};

function renderVfdDecoder() {
    const cSel = document.getElementById('vfdDecoderCode');
    const sSel = document.getElementById('vfdDecoderSub');
    const out = document.getElementById('vfdDecoderOutput');
    if (!cSel || !sSel || !out) return;
    const info = vfdCodesInfo[cSel.value];
    const sub = vfdSubInfo[sSel.value];
    out.innerHTML = `
        <div class="font-extrabold text-cyan-300 text-sm">${info.title}</div>
        <div class="mono text-amber-300 bg-slate-900 p-2 rounded-lg border border-slate-800">Расшифровка субкода [XXXY YYZZ]: ${sub}</div>
        <div class="text-slate-300"><b class="text-white">Действия электромеханика по 16525241-MAN:</b> ${info.action}</div>
    `;
}
document.getElementById('vfdDecoderCode').addEventListener('change', renderVfdDecoder);
document.getElementById('vfdDecoderSub').addEventListener('change', renderVfdDecoder);


// =========================================================================================
// 1. ИНТЕРАКТИВНЫЙ СЕЛЕКТОР МАСЕЛ РЕДУКТОРА, ГСУ И ПЛАСТИЧНЫХ СМАЗОК ПО ТЕМПЕРАТУРЕ (SM00856 Стр. 5-59)
// =========================================================================================
function renderLubeTempSelector() {
    const slider = document.getElementById('sliderAmbientTemp');
    const valLbl = document.getElementById('valAmbientTemp');
    const outBox = document.getElementById('lubeSelectorOutput');
    if (!slider || !valLbl || !outBox) return;

    const tempC = parseInt(slider.value, 10);
    const tempF = Math.round((tempC * 9) / 5 + 32);
    valLbl.textContent = `${tempC > 0 ? '+' + tempC : tempC} °C (${tempF} °F)`;

    document.querySelectorAll('.temp-preset-btn').forEach(btn => {
        const p = parseInt(btn.dataset.tempPreset, 10);
        btn.className = (Math.abs(tempC - p) <= 4)
            ? 'temp-preset-btn py-1.5 rounded-lg bg-emerald-600 text-white border border-emerald-400 transition'
            : 'temp-preset-btn py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 transition';
    });

    const lang = siteState.lang || 'ru';
    let gearOil = '';
    let gearSpec = '';
    let hydOil = '';
    let preheatNote = '';

    if (tempC > 21) {
        gearOil = 'AGMA 6 EP (ISO VG 320)';
        gearSpec = lang === 'en'
            ? 'Warm/Hot climate (> +21 °C / +70 °F): Mineral EP gear oil with extreme-pressure sulfur-phosphorus additives (56.8 L / 15 gal).'
            : (lang === 'az'
                ? 'İsti iqlim (> +21 °C): Yüksək təzyiq (EP) aşqarlı mineral reduktor yağı (həcm: 56,8 l / 15 qallon).'
                : (lang === 'kz'
                    ? 'Жылы/ыстық климат (> +21 °C): EP қоспалары бар минералды редуктор майы (көлемі: 56,8 л / 15 галлон).'
                    : 'Теплый/жаркий климат (> +21 °C / +70 °F): Минеральное редукторное масло с противозадирными присадками EP (объем картера 56,8 л / 15 галлонов).'));
        hydOil = 'ISO VG 46 / VG 68 (NAS 7 / ISO 4406 16/13)';
        preheatNote = lang === 'en'
            ? 'Standard startup without preheating. Monitor oil cooler airflow.'
            : (lang === 'az'
                ? 'Qızdırmasız ştat rejimində işə salma. Yağ soyuducusunun hava axınını yoxlayın.'
                : (lang === 'kz'
                    ? 'Алдын ала қыздырусыз штаттық іске қосу. Май салқындатқыштың ауа ағынын бақылаңыз.'
                    : 'Штатный запуск без предварительного прогрева. Контролируйте чистоту сот маслоохладителя.'));
    } else if (tempC >= 7) {
        gearOil = 'AGMA 4 EP (ISO VG 150)';
        gearSpec = lang === 'en'
            ? 'Moderate climate (+7 .. +30 °C / +45 .. +85 °F): Standard mineral or semi-synthetic EP gear oil (56.8 L).'
            : (lang === 'az'
                ? 'Mülayim iqlim (+7 .. +30 °C): Standart EP reduktor yağı (həcm: 56,8 l).'
                : (lang === 'kz'
                    ? 'Қоңыржай климат (+7 .. +30 °C): Стандартты EP редуктор майы (көлемі: 56,8 л).'
                    : 'Умеренный климат (+7 .. +30 °C / +45 .. +85 °F): Штатное редукторное масло EP средней вязкости (объем 56,8 л).'));
        hydOil = 'ISO VG 32 / VG 46 (SM00081R — ISO 4406 16/13)';
        preheatNote = lang === 'en'
            ? 'Normal startup. Verify lube oil pressure >10 PSI (18–24 PSI nominal) within 5 seconds of TDS ENABLE.'
            : (lang === 'az'
                ? 'Normal işə salma. TDS ENABLE-dən sonra yağ təzyiqinin >10 PSI (norma 18–24 PSI) olduğunu yoxlayın.'
                : (lang === 'kz'
                    ? 'Қалыпты іске қосу. TDS ENABLE қосылғаннан кейін май қысымы >10 PSI (норма 18–24 PSI) екенін тексеріңіз.'
                    : 'Штатный запуск. Проверьте выход давления смазки на 18–24 PSI (порог тревоги PS-04 < 10 PSI).'));
    } else if (tempC >= -6) {
        gearOil = 'Synthetic AGMA 3 EP (ISO VG 100)';
        gearSpec = lang === 'en'
            ? 'Cold weather (-6 .. +16 °C / +20 .. +60 °F): Full synthetic PAO EP gear oil (pour point ≤ -40 °C, 56.8 L).'
            : (lang === 'az'
                ? 'Soyuq hava (-6 .. +16 °C): Tam sintetik PAO EP reduktor yağı (donma nöqtəsi ≤ -40 °C, 56,8 l).'
                : (lang === 'kz'
                    ? 'Суық ауа райы (-6 .. +16 °C): Толық синтетикалық PAO EP редуктор майы (қату температурасы ≤ -40 °C, 56,8 л).'
                    : 'Холодный период (-6 .. +16 °C / +20 .. +60 °F): Синтетическое ПАО-масло AGMA 3 EP с температурой застывания не выше -40 °C (56,8 л).'));
        hydOil = 'ISO VG 22 / Low-Temp VG 32 (NAS 7)';
        preheatNote = lang === 'en'
            ? 'If below 0 °C: turn ON the Driller Console WAGO internal heater before energizing 24V PLC I/O!'
            : (lang === 'az'
                ? '0 °C-dən aşağı olduqda: 24V WAGO PLC-ni işə salmazdan əvvəl pultun daxili qızdırıcısını yandırın!'
                : (lang === 'kz'
                    ? '0 °C-тан төмен болса: 24В WAGO ПЛК қосар алдында пульттің ішкі жылытқышын қосыңыз!'
                    : 'При температуре около 0 °C и ниже: обязательно включите обогреватель внутри пульта бурильщика (модуль WAGO работает от 0 °C)!'));
    } else {
        gearOil = 'Arctic Synthetic AGMA 2/3 EP (ISO VG 68 / 100)';
        gearSpec = lang === 'en'
            ? 'Arctic Cold (< -6 °C down to -60 °C per 11457000-REP): Arctic PAO synthetic gear oil + mandatory slow-RPM circulation warm-up.'
            : (lang === 'az'
                ? 'Arktik şaxta (< -6 °C .. -60 °C, 11457000-REP): Arktik sintetik PAO yağı + aşağı dövrlərlə məcburi qızdırma.'
                : (lang === 'kz'
                    ? 'Арктикалық аяз (< -6 °C .. -60 °C, 11457000-REP): Арктикалық синтетикалық PAO майы + төмен айналымда міндетті қыздыру.'
                    : 'Экстремальный холод (< -6 °C до -60 °C по бюллетеню 11457000-REP): Арктическое синтетическое масло ПАО + обязательный прогрев на малых оборотах.'));
        hydOil = 'Arctic Aviation/Hyd Fluid ISO VG 15 / VG 22 (Pour point ≤ -55 °C)';
        preheatNote = lang === 'en'
            ? '⚠️ ARCTIC PROTOCOL (11457000-REP): Below -40 °C, lower TDS below heated windwalls, turn ON motor anti-condensation heaters (ONLY while motors are stopped!), warm up HPU & gearbox at 15–20 RPM before applying drilling load.'
            : (lang === 'az'
                ? '⚠️ ARKTİK REQLAMENT (11457000-REP): -40 °C-dən aşağı olduqda YİS-i küləkdən qorunan qızdırılan zonaya endirin, mühərrik qızdırıcılarını (yalnız mühərrik dayandıqda!) қоsun və 15–20 dövr/dəq ilə qızdırın.'
                : (lang === 'kz'
                    ? '⚠️ АРКТИКАЛЫҚ РЕГЛАМЕНТ (11457000-REP): -40 °C-тан төмен болғанда ЖЖЖ-ны жылытылатын желден қорғау аймағынан төмен түсіріңіз, қозғалтқыш жылытқыштарын қосыңыз және 15–20 айн/мин жылдамдықпен қыздырыңыз.'
                    : '⚠️ АРКТИЧЕСКИЙ РЕГЛАМЕНТ (11457000-REP): При -40..-60 °C опустите СВП ниже ветрозащиты с обогревом, включите обогреватели двигателей TD-HTR (строго при остановленных двигателях!) и прогрейте редуктор на 15–20 об/мин.'));
    }

    const labels = {
        ru: {
            gTitle: 'Масло главного редуктора (56,8 л):',
            hTitle: 'Гидрожидкость ГСУ (HPU, 2000 PSI):',
            mGrease: 'Подшипники двигателей AC (раз в квартал):',
            mGreaseVal: 'Только Chevron Black Pearl EP2 (ручной шприц: 2×5 = 10 качков буровые + 2×3 = 6 качков обдув/HPU)',
            wpGrease: 'Сальник Washpipe 7500 PSI (каждые 10 ч):',
            wpGreaseVal: 'Молибденовая безмыльная NLGI 2/3 (3–4 качка + прогон 50 об/мин 1 мин при 0 PSI)'
        },
        en: {
            gTitle: 'Main Gearbox Oil (56.8 L / 15 gal):',
            hTitle: 'HPU Hydraulic Fluid (2000 PSI):',
            mGrease: 'AC Motor Bearings (Quarterly):',
            mGreaseVal: 'Chevron Black Pearl EP2 ONLY (hand grease gun: 2×5 = 10 strokes drilling motors + 2×3 = 6 strokes blower/HPU)',
            wpGrease: 'Washpipe Packing 7500 PSI (Every 10 hrs):',
            wpGreaseVal: 'Non-soap Moly Grease NLGI 2/3 (3–4 strokes + 50 RPM run for 1 min at 0 PSI)'
        },
        az: {
            gTitle: 'Əsas reduktor yağı (56,8 l / 15 qallon):',
            hTitle: 'HPU Hidravlik mayesi (2000 PSI):',
            mGrease: 'AC mühərrik yastıqları (Rüblük):',
            mGreaseVal: 'Yalnız Chevron Black Pearl EP2 (əl şprisi: qazma mühərrikləri 2×5 = 10 vurğu + üfürmə/HPU 2×3 = 6 vurğu)',
            wpGrease: 'Washpipe kipkəci 7500 PSI (Hər 10 saatdan bir):',
            wpGreaseVal: 'Molibdenli sabunsuz sürtkü NLGI 2/3 (3–4 vurğu + 0 PSI-də 1 dəq 50 dövr/dəq fırlanma)'
        },
        kz: {
            gTitle: 'Бас редуктор майы (56,8 л / 15 галлон):',
            hTitle: 'ГСҚ гидравликалық сұйықтығы (2000 PSI):',
            mGrease: 'АС қозғалтқыш мойынтіректері (Тоқсан сайын):',
            mGreaseVal: 'Тек Chevron Black Pearl EP2 (қол шприці: бұрғылау қозғалтқыштары 2×5 = 10 басу + үрлеу/ГСҚ 2×3 = 6 басу)',
            wpGrease: 'Washpipe тығыздағышы 7500 PSI (Әр 10 сағат сайын):',
            wpGreaseVal: 'Молибденді сабынсыз жағармай NLGI 2/3 (3–4 басу + 0 PSI кезінде 1 мин 50 айн/мин айналдыру)'
        }
    }[lang] || {};

    outBox.innerHTML = `
        <div class="flex flex-wrap justify-between items-center border-b border-slate-800 pb-2 gap-1">
            <span class="text-slate-400 font-bold">${labels.gTitle}</span>
            <span class="text-xs sm:text-sm font-black mono text-emerald-400">${gearOil}</span>
        </div>
        <div class="text-slate-300">${gearSpec}</div>
        <div class="flex flex-wrap justify-between items-center border-t border-slate-800/80 pt-2 gap-1">
            <span class="text-slate-400 font-bold">${labels.hTitle}</span>
            <span class="font-bold mono text-cyan-300">${hydOil}</span>
        </div>
        <div class="border-t border-slate-800/80 pt-2">
            <span class="text-slate-400 font-bold">${labels.mGrease}</span>
            <span class="text-amber-300 font-semibold"> ${labels.mGreaseVal}</span>
        </div>
        <div>
            <span class="text-slate-400 font-bold">${labels.wpGrease}</span>
            <span class="text-slate-200"> ${labels.wpGreaseVal}</span>
        </div>
        <div class="bg-slate-900 border border-slate-800 rounded-xl p-2.5 text-amber-200 font-medium">
            🌡 ${preheatNote}
        </div>
    `;
}

const sliderAmbEl = document.getElementById('sliderAmbientTemp');
if (sliderAmbEl) {
    sliderAmbEl.addEventListener('input', renderLubeTempSelector);
}
document.querySelectorAll('.temp-preset-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        const s = document.getElementById('sliderAmbientTemp');
        if (s) {
            s.value = btn.dataset.tempPreset;
            renderLubeTempSelector();
            audio.playClick(640, 0.05);
        }
    });
});

// =========================================================================================
// 2. УПРАВЛЕНИЕ СКРЫТИЕМ РАЗДЕЛА ПОДПИСКИ ДЛЯ БЕСПЛАТНОГО ТЕСТИРОВАНИЯ (FREE BETA MODE)
// =========================================================================================
