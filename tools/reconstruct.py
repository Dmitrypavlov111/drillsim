#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Реконструкция монолитного index.html (DrillSim PRO) в модульную структуру
src/simulator/: отдельный CSS и JS-модули. Скрипт идемпотентен.

Использование:  python3 tools/reconstruct.py
"""
import re
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC_HTML = os.path.join(ROOT, "index.html")
OUT_DIR = os.path.join(ROOT, "src", "simulator")
CSS_DIR = os.path.join(OUT_DIR, "css")
JS_DIR = os.path.join(OUT_DIR, "js")

os.makedirs(CSS_DIR, exist_ok=True)
os.makedirs(JS_DIR, exist_ok=True)

html = open(SRC_HTML, encoding="utf-8").read()
lines = html.split("\n")  # 0-based


def slice_lines(start_1b, end_1b):
    """Код между строками (включительно), без тегов <script>/</script>."""
    chunk = lines[start_1b - 1 : end_1b]
    cleaned = []
    for l in chunk:
        s = l.strip()
        if s.startswith("<script") or s == "</script>":
            continue
        cleaned.append(l)
    return "\n".join(cleaned).strip("\n") + "\n"


def dedent_block(text):
    """Снимает базовый (минимальный ненулевой) отступ блока."""
    ls = [l for l in text.split("\n") if l.strip()]
    base = min((len(l) - len(l.lstrip()) for l in ls), default=0)
    return "\n".join(l[base:] if len(l) >= base else l for l in text.split("\n"))


# ---------------------------------------------------------------------------
# 1. CSS: <style> ... </style>
# ---------------------------------------------------------------------------
style_m = re.search(r"[ \t]*<style>\n([\s\S]*?)\n[ \t]*</style>", html)
assert style_m, "Блок <style> не найден"
css_body = dedent_block(style_m.group(1))
open(os.path.join(CSS_DIR, "main.css"), "w", encoding="utf-8").write(
    "/* DrillSim PRO — промышленная стилизация пульта NOV TDS-11SA.\n"
    "   Реконструировано из инлайн-блока <style> монолитного index.html. */\n\n"
    + css_body
)
print("css/main.css:", len(css_body.splitlines()), "строк")

# ---------------------------------------------------------------------------
# 2. JS-модули по строковым границам первого <script>
# ---------------------------------------------------------------------------
MODULES = [
    ("utils.js",        4012, 4068,  "Утилиты: экранирование HTML, безопасное хранилище (localStorage/iframe-safe), конфигурация мерчанта/платежных шлюзов."),
    ("audio-engine.js", 4069, 4176,  "RigAudioEngine — звуковой движок буровой на Web Audio API: гул мотора СВП, тревожная сирена, щелчки кнопок, гидравлический клац."),
    ("sim-state.js",    4177, 4267,  "Состояние симулятора верхнего привода TDS-11SA (state): аварии, органы управления, КШЦ, PH-75, уставки энкодеров, физика, скважина/лебёдка/насосы."),
    ("courses-data.js", 4268, 4692,  "Учебные курсы тренажёра по руководству SM00856 (courses): предпусковые проверки, спуск/подъём, работа со свечами, ТО, диагностика."),
    ("site-state.js",   4693, 4727,  "Единое состояние и бизнес-логика платформы (siteState): регистрация, 1 час FREE, PRO, корпоративный B2B; список PRO-курсов."),
    ("academy-data.js", 4728, 5974,  "Полная инженерная база модулей Академии (academyModules): теория, стенды и вопросы квизов по 11395000-MAN / SM00856; состояние лабораторных стендов (benchState); EXTRA_* блоки; экзамен мастера и OEM-модуль (academyModules.push)."),
    ("academy.js",      5975, 6652,  "Академия: каталог курсов, уроки (теория/стенд/тест), интерактивные стенды механика и электрика ЧРП, рендер и проверка квизов."),
    ("navigation.js",   6653, 6670,  "Форматирование времени (MM:SS) и выпадающее главное меню сайта."),
    ("tabs.js",         6671, 6738,  "Переключение вкладок сайта (home / sim / academy / docs…) с синхронизацией hash-роутинга."),
    ("payments.js",     6739, 7096,  "Монетизация: выбор способа оплаты, модальные окна тарифов PRO/B2B, счета для юрлиц, активация подписки, разблокировка планов, UI доступа."),
    ("merchant.js",     7097, 7251,  "Кабинет мерчанта: панель транзакций, юридическая оферта, журнал логов с фильтрацией (addLog / applyLogFilter)."),
    ("training.js",     7252, 7571,  "Педагогика тренажёра: подсветка ошибок (triggerMistake), предупреждение о жёлтых клиньях, курсы (startCourse), прогресс курса, синхронизация слайдеров/энкодеров."),
    ("controls.js",     7572, 8225,  "Органы управления пульта: режимы TDS (DRILL/SPIN/TORQUE), направление, трубный зажим PH-75, вращение трубы, лебёдка, hold-кнопки, меню неисправностей."),
    ("auth.js",         8226, 8666,  "Регистрация пользователей, локальные профили, экспорт/импорт конфигурации, проверка подписи сертификатов (window.__drillSimSignToken)."),
    ("certificate.js",  8667, 8964,  "Генерация и печать PNG-сертификата об аттестации (escHtml, downloadCertificateAsPng)."),
    ("simulation.js",   8965, 10041, "Физическое ядро: стрелочные приборы (drawAnalogGauge), модель updateSimulation(dt), консоль пульта (renderConsoleDOM), сцена вышки (drawRigScene), главный цикл requestAnimationFrame."),
    ("maintenance.js",  10042, 10791,"ТО и справочные калькуляторы: карты ТО (PM checklists), калькуляторы моментов затяжки болтов (стандартные и DS00008), декодер кодов ошибок ЧРП ABB ACS880, температура смазки, износ."),
    ("instructor.js",   10792, 11615,"Режим инструктора: free-beta UI, фиксация попыток ролевых экзаменов, дашборд инструктора и детализация попыток, экспорт ведомости аттестации."),
    ("exams.js",        11616, 12143,"Запуск ролевых экзаменов, вид по роли, сабвью инструментов, корпоративные ключи B2B (генерация/применение), экзамен мастера УКК."),
    ("i18n.js",         12144, 14131,"Локализация ru/en/az: перевод DOM-поддерева по словарю, каталог Академии, вкладка документов, курс-баннер."),
    ("plans-ui.js",     14132, 14367,"UI тарифа PRO+ и лицензионный гейт (openProPlusModal / updateProPlusUI / trObj)."),
    ("reference.js",    14368, 14854,"Справочники: карта гидроманифольда, режимы каталога запчастей, запчасти по интервалам ТО, каталог запчастей, SOP и ревизии."),
    ("cert-and-theme.js", 14855, 15222, "Карточка сертификата, богатые HTML-переводы, темы оформления (light/dark), история практики на симуляторе."),
]

for name, a, b, desc in MODULES:
    code = dedent_block(slice_lines(a, b))
    header = (
        "// =========================================================================\n"
        f"// {name} — реконструирован из index.html (строки {a}\u2013{b})\n"
        f"// {desc}\n"
        "// =========================================================================\n"
    )
    open(os.path.join(JS_DIR, name), "w", encoding="utf-8").write(header + code)
    print(f"js/{name}: {len(code.splitlines())} строк")

# ---------------------------------------------------------------------------
# 3. Остальные инлайн-скрипты
# ---------------------------------------------------------------------------
metrika = slice_lines(714, 723).strip() + "\n"
open(os.path.join(JS_DIR, "analytics-metrika.inline.js"), "w", encoding="utf-8").write(
    "// Яндекс.Метрика (counter 114419214) — оставлен инлайн-сниппетом в <head>,\n"
    "// т.к. требует ранней синхронной инициализации.\n" + metrika
)
print("js/analytics-metrika.inline.js: OK")

m_pwa = re.search(r"<script>\n(\s*// =+\n\s*// v37: PWA[\s\S]*?)</script>", html)
assert m_pwa, "PWA-скрипт не найден"
open(os.path.join(JS_DIR, "pwa-install.js"), "w", encoding="utf-8").write(
    dedent_block(m_pwa.group(1))
)
print("js/pwa-install.js: OK")

# 4. Хвостовые скрипты v42/v43 (лицензия, словари, cookie, форма заказа ключей)
TAIL_MODULES = [
    ("license-system.js", 15403, 15741, "v42: обязательная регистрация, 7-дневный триал, HWID и лицензионные ключи (initDrillSimLicenseSystem)."),
    ("i18n-final-patch.js", 15745, 15755, "v43: финальное пополнение словарей RU/EN/AZ (Email/Telegram, согласие с офертой)."),
    ("cookie-consent.js", 15772, 15785, "Баннер согласия на обработку cookie/аналитику."),
    ("key-order-form.js", 15788, 15834, "Автоматическая форма заказа корпоративных ключей (отправка на API drillsim.ru / formsubmit)."),
]
for name, a, b, desc in TAIL_MODULES:
    code = dedent_block(slice_lines(a, b))
    header = (
        "// =========================================================================\n"
        f"// {name} — реконструирован из index.html (строки {a}\u2013{b})\n"
        f"// {desc}\n"
        "// =========================================================================\n"
    )
    open(os.path.join(JS_DIR, name), "w", encoding="utf-8").write(header + code)
    print(f"js/{name}: {len(code.splitlines())} строк")

# ---------------------------------------------------------------------------
# 5. Хвостовые инлайн-скрипты (PWA / v42 / v43 / cookie / форма ключей)
#    тоже выносим из каркаса в отдельные файлы.
# ---------------------------------------------------------------------------
def replace_inline_block(shell_text, marker_regex, filename):
    """Находит <script>…</script>, чьё содержимое совпадает с marker_regex,
    и заменяет блок на внешний тег js/<filename>."""
    for m in re.finditer(r"[ \t]*<script>\n([\s\S]*?)\n[ \t]*</script>", shell_text):
        if marker_regex.search(m.group(1)):
            return shell_text.replace(
                m.group(0), f'    <script src="js/{filename}"></script>'
            ), m.group(1)
    return shell_text, None


STYLE_RE = re.compile(r"[ \t]*<style>\n[\s\S]*?\n[ \t]*</style>")
MAIN_SCRIPT_OPEN = "<script>"          # строка 3996 монолита

shell = html
style_m = STYLE_RE.search(shell)
assert style_m, "Блок <style> не найден"
shell = shell.replace(style_m.group(0),
                      '    <link rel="stylesheet" href="css/main.css">')

# Заменяем главный инлайн-скрипт на цепочку внешних модулей
slines = shell.split("\n")
open_idx = next(i for i, l in enumerate(slines)
                if l.strip() == MAIN_SCRIPT_OPEN and i > 3000)
close_idx = next(i for i in range(open_idx, len(slines))
                 if slines[i].strip() == "</script>")
module_tags = "\n".join(
    f'    <script src="js/{n}"></script>'
    for n, *_ in MODULES
)
tail_tags = "\n".join(
    f'    <script src="js/{n}"></script>'
    for n, *_ in TAIL_MODULES
)
replacement = module_tags + "\n" + tail_tags
slines[open_idx:close_idx + 1] = [replacement]
shell = "\n".join(slines)

# Оставшиеся инлайн-блоки выносим в файлы (сохраняем код как есть, без дедента —
# они были записаны в js/ с dedent, поэтому для точности перечитываем из js/)
for fname, marker in [
    ("pwa-install.js", r"// v37: PWA"),
    ("license-system.js", r"// v42: ОБЯЗАТЕЛЬНАЯ РЕГИСТРАЦИЯ"),
    ("i18n-final-patch.js", r"// v43: Финальное пополнение словарей"),
    ("cookie-consent.js", r"согласие.*cookie|cookie.*согласие|drillsim_cookie"),
    ("key-order-form.js", r"formsubmit|order-key|orderKeyForm"),
]:
    path_js = os.path.join(JS_DIR, fname)
    if not os.path.exists(path_js):
        continue
    shell, _ = replace_inline_block(
        shell, re.compile(marker, re.I | re.S), fname
    )

open(os.path.join(OUT_DIR, "index.html"), "w", encoding="utf-8").write(shell)
print("index.html (каркас):", len(shell.splitlines()), "строк,",
      len(shell.encode()) // 1024, "КБ (без инлайн JS/CSS)")

# Контрольная сборка: конкатенация всех модулей main-скрипта должна быть валидна
concat = "\n".join(
    open(os.path.join(JS_DIR, n), encoding="utf-8").read()
    for n, *_ in MODULES
)
open("/tmp/__recon_concat.js", "w", encoding="utf-8").write(concat)

print("\nРеконструкция завершена. Артефакты в", os.path.relpath(OUT_DIR, ROOT))
