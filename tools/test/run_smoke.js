// Runtim-smoke реконструированной сборки в jsdom.
// Запуск: BUNDLE=/path/bundle.js SHELL=/path/index.html node run_smoke.js
const fs = require("fs");
const path = require("path");
const { JSDOM, VirtualConsole } = require("jsdom");

const BUNDLE = process.env.BUNDLE || path.join(__dirname, "bundle.js");
const SHELL = process.env.SHELL || "../../src/simulator/index.html";

const errors = [];
const vc = new VirtualConsole();
vc.on("jsdomError", (e) => errors.push("jsdomError: " + (e.message || String(e)).slice(0, 200)));

const dom = new JSDOM(fs.readFileSync(SHELL, "utf8"), {
  runScripts: "outside-only",
  pretendToBeVisual: false,
  virtualConsole: vc,
  url: "https://drillsim.ru/",
});
const w = dom.window;

// --- заглушки браузерных API, недоступных в jsdom ---
w.requestAnimationFrame = () => 0; // останавливаем бесконечный цикл симуляции
w.cancelAnimationFrame = () => {};
w.HTMLCanvasElement.prototype.getContext = function () {
  return new Proxy({ measureText: () => ({ width: 10 }), canvas: this }, {
    get(t, p) { if (p in t) return t[p]; return () => undefined; },
    set() { return true; },
  });
};
w.AudioContext = w.webkitAudioContext = function () { return {}; };
w.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({}), text: () => Promise.resolve("") });

let failures = 0;
function check(name, cond) {
  console.log((cond ? "PASS" : "FAIL") + "  " + name);
  if (!cond) failures++;
}

try {
  w.eval(fs.readFileSync(BUNDLE, "utf8"));
} catch (e) {
  console.log("FAIL  загрузка bundle: " + e.message);
  process.exit(1);
}

check("academyModules — модули Академии", Array.isArray(w.academyModules) && w.academyModules.length >= 14);
check("courses — учебные курсы тренажёра", w.courses && Object.keys(w.courses).length >= 10);
check("state — состояние симулятора TDS-11SA", w.state && Object.keys(w.state).length > 50);
check("siteState — бизнес-состояние платформы", !!w.siteState);
check("benchState — лабораторные стенды", !!w.benchState);
check("switchSiteTab — роутер вкладок", typeof w.switchSiteTab === "function");
check("updateSimulation — физическая модель", typeof w.updateSimulation === "function");
check("drawAnalogGauge — стрелочные приборы", typeof w.drawAnalogGauge === "function");
check("renderCoursesCatalog — каталог курсов", typeof w.renderCoursesCatalog === "function");
check("downloadCertificateAsPng — сертификат", typeof w.downloadCertificateAsPng === "function");

try {
  ["sim", "academy", "docs", "profile", "home"].forEach((t) => w.switchSiteTab(t));
  check("переключение 5 вкладок без исключений", true);
} catch (e) {
  check("переключение 5 вкладок без исключений (" + e.message + ")", false);
}
try {
  w.renderCoursesCatalog();
  check("рендер каталога курсов", true);
} catch (e) {
  check("рендер каталога курсов (" + e.message + ")", false);
}

check("ноль runtime-ошибок jsdom (ошибок: " + errors.length + ")", errors.length === 0);
errors.slice(0, 5).forEach((e) => console.log("   - " + e));

console.log(failures === 0 ? "\nSMOKE OK" : "\nSMOKE FAILED");
process.exit(failures === 0 ? 0 : 1);
