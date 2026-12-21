# 🔧 ПОЛНАЯ ИНСТРУКЦИЯ: drillsim.ru + DrillSim PRO + TDS-11SA Гидравлика + S7 TD Studio

**Единый организм.** Один сервер выдаёт ключи для всех трёх продуктов после оплаты на Lava.top.
Дата подготовки: 21.12.2026.

---

## 1. КАКИЕ ФАЙЛЫ ЗАЛИВАТЬ НА ХОСТИНГ (reg.ru)

Скачайте репозиторий `Dmitrypavlov111/drillsim` (ветка `main`, Code → Download ZIP)
или только изменённые файлы. Загружать в корень сайта (`www/` или `htdocs/`):

| Файл в репозитории | Куда на хостинге | Статус |
|---|---|---|
| `src/simulator/index.html` | `/index.html` (главный файл сайта!) | ✏️ ОБНОВЛЁН: формы заказа S7/Gidravlika/DrillSim на `/api/license-orders.php`, без цен, без «Бессрочно». Корневой `index.html` в репо УДАЛЁН — не ориентируйтесь на него |
| `hydraulic_index.html` | `/hydraulic_index.html` | ✔️ как есть (страница симулятора гидравлики) |
| `api/license-orders.php` | `/api/license-orders.php` | 🆕 НОВЫЙ — главный файл автовыдачи ключей |
| `api/register.php` | `/api/register.php` | ✏️ ОБНОВЛЁН (тарифы s7_30d / s7_1y) |
| `api/license-activate.php` | `/api/license-activate.php` | ✏️ понимает ключи S7TD- |
| `api/license-s7studio.php` | `/api/license-s7studio.php` | ✔️ legacy-эндпоинт S7 (совместим) |
| `api/smtp_mailer.php` | `/api/smtp_mailer.php` | ✔️ отправка писем через Яндекс.SMTP |
| `api/config.example.php` | НЕ заливать (шаблон) | — |
| `DrillSim_PRO.apk` / `.exe` | `/DrillSim_PRO.apk`, `/DrillSim_PRO.exe` | ✔️ бинарники для скачивания |
| `S7_TD_Studio.apk` / `.exe` | `/S7_TD_Studio.apk`, `/S7_TD_Studio.exe` | ✔️ бинарники для скачивания |
| `S7TDStudioManualRU.pdf` | `/S7TDStudioManualRU.pdf` | ✔️ инструкция |

### ⚠️ ГЛАВНОЕ: файл `api/config.php` (его нет в git — он с секретами)

Создайте на хостинге файл `/api/config.php` со всем содержимым из
`api/config.example.php` (он в репозитории) — просто переименуйте и проверьте значения:

```php
<?php return [
    'smtp_host'   => 'ssl://smtp.yandex.ru',
    'smtp_port'   => 465,
    'smtp_user'   => 'support@drillsim.ru',
    'smtp_pass'   => 'ssccowtbneadzwba',          // пароль приложения Яндекса
    'from_email'  => 'support@drillsim.ru',
    'from_name'   => 'DrillSim PRO',
    'admin_email' => 'support@drillsim.ru',
    'admin_key'   => '50e9920b9ec6d1459272963e78146c3c',
    'code_ttl_sec'=> 900,
    'lic_drillsim_salt'  => 'DRILLSIM-PRO-TDS11SA-V1-89A4F2C1E7',  // ключи DSK1-
    'ds_license_secret'  => 'belochka',                            // ключи S7TD- (сайт+APK+EXE)
    'lic_s7_app_id'      => 'S7_TD_STUDIO_V1',
    'lic_s7_secret'      => 'belochka',
    'lic_hydraulic_salt' => 'DRILLSIM-HYD-TDS11SA-V1-74B9E3D2A5',  // ключи HYDK1-
    'LAVA_PUBLIC_ID'     => 'cf528d4c-869b-4495-a5fe-5370e3b51f6a',
    'LAVA_SECRET_KEY'    => 'n4axuuzVCsYfn9m97rf1UTTSkfQSCz7zJ5mzeRP0BVBjVNFD1LhmKzRZie1t6TT8',
    'lava_webhook_key'   => '742bd3f131793bd6f22bcda7a99a79b8c448ec5b',
];
```

Права на файл: **640** (не читайте через браузер! Проверьте:
`https://drillsim.ru/api/config.php` должен вернуть пустой листок или 403).

### Права на папку данных
На хостинге создайте папку `/api/data/` и дайте права **775** (или 755, если PHP работает
от пользователя веб-сервера). Внутри сервер сам создаст `orders.sqlite` — базу заявок
и выданных ключей. Файлы `*.sqlite` в git не попадают (уже в `.gitignore`).

---

## 2. НАСТРОЙКА LAVA.TOP (личный кабинет https://app.lava.top)

### Шаг 2.1 — Проверить API-ключи
Раздел **«Настройки → API»**:
- Public ID = `cf528d4c-869b-4495-a5fe-5370e3b51f6a`
- Secret Key = `n4axuu...6TT8` (тот же, что в config.php)
Если меняли — обновите обе строки в `api/config.php`.

### Шаг 2.2 — Товары (раздел «Товары» → «Добавить товар»)
⚠️ **Единый ключ = единая подписка.** Купив DrillSim PRO, человек получает доступ ко ВСЕМУ:
сайт-тренажёр + S7 TD Studio + TDS-11SA Гидравлика на весь срок подписки. Отдельные товары
для гидравлики и S7 больше НЕ нужны. Создайте только 4 товара (цена указывается здесь, на сайте цен нет):

| Название товара | Цена | Что получает покупатель |
|---|---|---|
| `DrillSim PRO — 1 месяц` | 2 490 ₽ | 1 ключ DSK1 на сайт + S7 TD Studio + Гидравлику, срок 30 дней |
| `DrillSim PRO — 1 год` | 15 990 ₽ | тот же ключ, срок 365 дней |
| `DrillSim PRO — Компания 1 месяц` | по вашему прайсу | мастер-ключ INST + 10 бригадных ключей, срок 30 дней |
| `DrillSim PRO — Компания 1 год` | по вашему прайсу | то же, срок 365 дней |

В описании каждого товара укажите: «Единая подписка: тренажёр drillsim.ru + приложение S7 TD Studio + симулятор TDS-11SA Гидравлика. Ключ выдаётся автоматически на email после оплаты».

### Шаг 2.3 — Вебхук (раздел «Настройки → Интеграции → Уведомления / Webhook»)
- **URL:** `https://drillsim.ru/api/license-orders.php?action=webhook`
- **Метод:** POST (форма)
- **Событие:** `invoice.paid` (платёж успешно завершён)
- Сохраните. Lava.top может отправить тестовый запрос — это нормально.

Как это работает после оплаты:
1. Lava.top дергает webhook с `email` плательщика и `external_id` заявки;
2. сервер находит заявку `pending`, генерирует ключ под HWID устройства
   (HYDK1-… / S7TD-… / DSK1-…), помечает `paid`;
3. отправляет письмо с ключом на email покупателя (SMTP Яндекса);
4. приложение на том же устройстве само подтягивает ключ через `action=getkey`.

### Шаг 2.4 — Форма оплаты
Быстрая ссылка на оплату (генерируется автоматически при заказе на сайте):
`https://lava.top/pay/cf528d4c-869b-4495-a5fe-5370e3b51f6a?email=...&external_id=...`
Ручная настройка не нужна — сайт сам формирует ссылку.

---

## 3. ПРОВЕРКА ПОСЛЕ ЗАЛИВКИ (5 минут)

Откройте в браузере / выполните в терминале:

```bash
# 1. Эндпоинт жив?
curl -s https://drillsim.ru/api/license-orders.php
# ожидаем JSON с ошибкой method_not_allowed — значит файл работает

# 2. Создать тестовую заявку (свой HWID можно посмотреть в приложении на экране Активации)
curl -s -X POST https://drillsim.ru/api/license-orders.php \
  -H 'Content-Type: application/json' \
  -d '{"action":"request","product":"s7studio","email":"ВАШ@email.ru","plan":"30d","hwid":"S7TD-ABCD-1234-5678"}'
# ожидаем: {"ok":true,"order_id":N,"payment_url":"https://lava.top/pay/..."}

# 3. Имитировать оплату (вместо N — номер из шага 2):
curl -s -X POST "https://drillsim.ru/api/license-orders.php?action=webhook&order_id=N"
# ожидаем: {"ok":true,"key_issued":true,...} + письмо с ключом на почту

# 4. Приложение забирает ключ само:
curl -s -X POST https://drillsim.ru/api/license-orders.php \
  -H 'Content-Type: application/json' \
  -d '{"action":"getkey","product":"s7studio","email":"ВАШ@email.ru","hwid":"S7TD-ABCD-1234-5678"}'
# ожидаем: {"ok":true,"key":"S7TD-YYYYMMDD-XXXX-XXXX-XXXX"}
```

# 5. Корпоративный пакет (10 ключей) — заявка без HWID:
curl -s -X POST https://drillsim.ru/api/license-orders.php \
  -H 'Content-Type: application/json' \
  -d '{"action":"request","product":"drillsim","email":"ВАШ@email.ru","plan":"corp1y","company":"ООО Бурсервис"}'
# после оплаты webhook пришлёт письмо с 11 ключами: INST-… (мастер Инструктора УКК)
# + 10 бригадных: DRL-… x2, MECH-… x3, ELEC-… x3, SUP-… x2. Каждый сотрудник вводит СВОЙ ключ.

⚠️ После проверки удалите тестовые заявки из базы:
`/api/data/orders.sqlite` удалить (создастся заново) или очистить таблицу `key_orders`.

Форматы HWID:
- Гидравлика: `HYD-XXXX-XXXX-XXXX` (виден в симуляторе на экране активации)
- S7 TD Studio: `S7TD-XXXX-XXXX-XXXX` (экран «Активация» в APK/EXE)
- DrillSim PRO: любой `DSP-…` / ID устройства

---

## 4. ПРИЛОЖЕНИЯ (APK / EXE) — пересборка НЕ требуется

Все сборки уже проверяют ключи тем же алгоритмом, что выдаёт сервер:
`sig = first12(sha256(HWID|ДДММГГГГ|секрет))`, секрет `belochka` для S7TD,
соль `DRILLSIM-HYD-…` для HYDK1. Ссылки на скачивание на сайте ведут на файлы
из п.1. Пользователь: скачал → установил → увидел HWID → купил на сайте →
получил ключ на email → вставил (или приложение подтянуло само).

---

## 5. БЕЗОПАСНОСТЬ — СДЕЛАТЬ ОБЯЗАТЕЛЬНО

1. **Отозвать все засвеченные токены GitHub** (Settings → Developer settings →
   Tokens → Delete). Они публиковались в чате.
2. Секрет `belochka` и пароли SMTP были в чате — после запуска сайта замените:
   - в кабинете Яндекса перевыпустите пароль приложения SMTP → обновите config.php;
   - смените `ds_license_secret` на случайную строку → **потребуется пересборка APK/EXE**
     (сообщите, соберу);
   - в Lava.top перегенерируйте Secret Key → обновите config.php.
3. Включите HTTPS (на reg.ru обычно сертификат Let's Encrypt бесплатно).

---

## 6. ЧАСТО ВОПРОСЫ

**— Купил, а письмо не пришло?**
Проверьте спам. Если пусто — смотрите лог ошибок PHP на хостинге
(`[license-orders] MAIL FAILED ...`) — там будет продублирован ключ.
Значит проблема SMTP: проверьте `smtp_pass` в config.php.

**— Можно ли купить не со своего устройства?**
Да, но ключ привязан к HWID, указанному в заявке. Приложение на другом
устройстве его не примет — нужно оформлять заказ с того устройства (там HWID
подставляется автоматически) или вписать HWID вручную.

**— Продление подписки?**
Новый заказ → новый ключ с новой датой. Старый ключ просто перестаёт
действовать по сроку.

**— Как посмотреть продажи/ключи?**
База `/api/data/orders.sqlite`, таблица `key_orders`
(product, email, plan, hwid, status, license_key, paid_at).
Через phpMyAdmin reg.ru её не открыть — используйте файловый менеджер + SQLite
или напишите мне, добавлю админ-страницу с паролем `admin_key`.
