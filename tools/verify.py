#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Автоматическая проверка реконструкции (tools/reconstruct.py).

Проверяет:
  1. Синтаксис всех JS-модулей (node --check) и их конкатенации в исходном порядке.
  2. Полноту покрытия: весь код инлайн-скриптов монолита распределён по модулям.
  3. Каркас src/simulator/index.html подключает все модули и не содержит инлайн-логики.
  4. Базовый рантайм-смоук через jsdom (если установлен в tools/test):
     загрузка bundle, globals (academyModules/courses/state), switchSiteTab, renderCoursesCatalog.

Использование:  python3 tools/verify.py
"""
import os
import re
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SIM = os.path.join(ROOT, "src", "simulator")
JS = os.path.join(SIM, "js")

ok = True


def fail(msg):
    global ok
    ok = False
    print("FAIL:", msg)


def info(msg):
    print("  ", msg)


# ---------- читаем манифест модулей из reconstruct.py ----------
rsrc = open(os.path.join(ROOT, "tools", "reconstruct.py"), encoding="utf-8").read()
MODULES = eval("[" + re.search(r"MODULES = \[(.*?)\n\]", rsrc, re.S).group(1) + "]")
TAIL_MODULES = eval("[" + re.search(r"TAIL_MODULES = \[(.*?)\n\]", rsrc, re.S).group(1) + "]")
ORDER = [n for n, *_ in MODULES] + ["pwa-install.js"] + [n for n, *_ in TAIL_MODULES]

html = open(os.path.join(ROOT, "index.html"), encoding="utf-8").read()
lines = html.split("\n")

# ---------- 1. Синтаксис ----------
print("[1] node --check по всем модулям…")
for name in ORDER:
    p = os.path.join(JS, name)
    if not os.path.exists(p):
        fail(f"отсутствует {name}")
        continue
    r = subprocess.run(["node", "--check", p], capture_output=True, text=True)
    if r.returncode != 0:
        fail(f"синтаксис {name}: {r.stderr.strip().splitlines()[:2]}")
info(f"проверено {len(ORDER)} файлов")

# ---------- 2. Полнота покрытия ----------
print("[2] Полнота: код скриптов монолита == код модулей…")


def slice_lines(a, b):
    out = []
    for l in lines[a - 1:b]:
        s = l.strip()
        if s.startswith("<script") or s == "</script>":
            continue
        out.append(l)
    return "\n".join(out)


def dedent(t):
    ls = [l for l in t.split("\n") if l.strip()]
    base = min((len(l) - len(l.lstrip()) for l in ls), default=0)
    return "\n".join(l[base:] if len(l) >= base else l for l in t.split("\n"))


def strip_comments(t):
    t = re.sub(r"/\*[\s\S]*?\*/", "", t)
    t = "\n".join(re.sub(r"(?<!:)//.*$", "", l) for l in t.split("\n"))
    return re.sub(r"\s+", "", t)


expected_main = "\n".join(dedent(slice_lines(a, b)) for _, a, b, _ in MODULES)
actual_main = "\n".join(
    open(os.path.join(JS, n), encoding="utf-8").read() for n, *_ in MODULES
)
if strip_comments(expected_main) != strip_comments(actual_main):
    fail("несовпадение main-блока (MODULES)")
else:
    info("main-блок: полное совпадение с index.html")

expected_tail = "\n".join(dedent(slice_lines(a, b)) for _, a, b, _ in TAIL_MODULES)
actual_tail = "\n".join(
    open(os.path.join(JS, n), encoding="utf-8").read() for n, *_ in TAIL_MODULES
)
if strip_comments(expected_tail) != strip_comments(actual_tail):
    fail("несовпадение хвостовых модулей (TAIL_MODULES)")
else:
    info("хвостовые модули: полное совпадение")

m_pwa = re.search(r"<script>\n(\s*// =+\n\s*// v37: PWA[\s\S]*?)</script>", html)
if not m_pwa:
    fail("PWA-скрипт не найден в монолите")
elif strip_comments(dedent(m_pwa.group(1))) != strip_comments(
    open(os.path.join(JS, "pwa-install.js"), encoding="utf-8").read()
):
    fail("несовпадение pwa-install.js")
else:
    info("pwa-install.js: полное совпадение")

# ---------- 3. Каркас ----------
print("[3] Каркас src/simulator/index.html…")
shell = open(os.path.join(SIM, "index.html"), encoding="utf-8").read()
for name in ORDER:
    if f'<script src="js/{name}"></script>' not in shell:
        fail(f"каркас не подключает {name}")
if 'href="css/main.css"' not in shell:
    fail("каркас не подключает css/main.css")
big_inline = [
    m for m in re.finditer(r"<script>([\s\S]*?)</script>", shell)
    if len(m.group(1).strip()) > 4000 and "ym(" not in m.group(1)[:50]
]
if big_inline:
    fail(f"в каркасе остались крупные инлайн-скрипты ({len(big_inline)})")
else:
    info(f"все {len(ORDER)} модулей подключены, инлайн-логики нет; "
         f"размер каркаса {len(shell.encode()) // 1024} КБ (монолит: {len(html.encode()) // 1024} КБ)")

# ---------- 4. Runtim-smoke (jsdom) ----------
print("[4] Runtim-smoke (jsdom)…")
test_dir = os.path.join(ROOT, "tools", "test")
bundle = "\n;\n".join(
    open(os.path.join(JS, n), encoding="utf-8").read() for n in ORDER
)
os.makedirs("/tmp/drillsim-verify", exist_ok=True)
open("/tmp/drillsim-verify/bundle.js", "w", encoding="utf-8").write(bundle)
runner = os.path.join(test_dir, "run_smoke.js")
if os.path.exists(runner):
    env = dict(os.environ, BUNDLE="/tmp/drillsim-verify/bundle.js",
               SHELL=os.path.join(SIM, "index.html"))
    r = subprocess.run(["node", runner], capture_output=True, text=True,
                       cwd=test_dir, env=env, timeout=120)
    print(r.stdout.strip())
    if r.returncode != 0:
        fail("smoke-test вернул ненулевой код: " + r.stderr.strip()[:300])
else:
    info("пропущен: нет tools/test/run_smoke.js (npm i jsdom в tools/test)")

print("\n" + ("ВСЕ ПРОВЕРКИ ПРОЙДЕНЫ ✔" if ok else "ЕСТЬ ОШИБКИ ✘"))
sys.exit(0 if ok else 1)
