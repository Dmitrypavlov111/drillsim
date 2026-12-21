<?php
/**
 * api/license-orders.php — ЕДИНЫЙ эндпоинт заказов/автовыдачи ключей для ВСЕХ продуктов:
 *   product=hydraulic -> HYDK1-YYYYMMDD-XXXX-XXXX-XXXX  (соль lic_hydraulic_salt)
 *   product=s7studio  -> S7TD -YYYYMMDD-XXXX-XXXX-XXXX  (секрет ds_license_secret)
 *   product=drillsim  -> DSK1 -YYYYMMDD-XXXX-XXXX-XXXX  (соль DRILLSIM_LICENSE_SALT / config lic_drillsim_salt)
 *
 * Жизненный цикл (одинаков для всех трёх, работает как единый организм):
 *   1) Сайт/приложение шлёт POST {product, plan(30d|1m|1y), email, hwid}
 *      -> создаётся заявка в SQLite + ссылка на оплату Lava.top;
 *   2) После оплаты Lava.top дергает GET/POST ?action=webhook&order_id=N (или по email)
 *      -> сервер АВТОМАТИЧЕСКИ генерирует КЛЮЧ ПОД УСТРОЙСТВО (hwid) со сроком из плана
 *         и отправляет его на email покупателя;
 *   3) Приложение тихо шлёт {action:"getkey", product, email, hwid}
 *      -> получает уже выданный ключ и активируется само.
 *
 * Размещение на хостинге: drillsim.ru/api/license-orders.php
 * URL вебхука в кабинете Lava.top: https://drillsim.ru/api/license-orders.php?action=webhook
 *
 * Алгоритмы подписи совместимы с приложениями (hydraulic_index.html SECRET_SALT,
 * S7 TD Studio APK/EXE, DrillSim license.php legacy).
 */

declare(strict_types=1);

header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
header('Content-Type: application/json; charset=utf-8');

if (($_SERVER['REQUEST_METHOD'] ?? '') === 'OPTIONS') { http_response_code(204); exit; }

/* ---------------- конфиг ---------------- */
$CFG = [];
$cfgFile = __DIR__ . '/config.php';
if (is_file($cfgFile)) {
    $__inc = include $cfgFile;
    if (is_array($__inc)) { $CFG = $__inc; }
}
$cfgGet = static function (string $k) use ($CFG): string {
    $v = getenv($k);
    if ($v === false || $v === '') { $v = $CFG[$k] ?? ''; }
    return $v === null ? '' : (string)$v;
};

$saltHydraulic = $cfgGet('lic_hydraulic_salt') ?: $cfgGet('LIC_HYDRAULIC_SALT');
$secretS7      = $cfgGet('ds_license_secret')  ?: ($cfgGet('DS_LICENSE_SECRET') ?: 'belochka');
$saltDrillsim  = $cfgGet('lic_drillsim_salt')  ?: (getenv('DRILLSIM_LICENSE_SALT') ?: '');
$lavaPublic    = $cfgGet('LAVA_PUBLIC_ID')     ?: $cfgGet('lava_public_id');
$lavaSecret    = $cfgGet('LAVA_SECRET_KEY')    ?: $cfgGet('lava_secret_key');

/* ---------------- продукты и планы (единый ключ: один продукт = доступ ко ВСЕМУ) ----------------
   product=drillsim — главный единый комплект «DrillSim PRO»: сайт + S7 TD Studio + Гидравлика.
   Выданный DSK1-ключ принимается всеми приложениями (см. license-activate.php / verifyKey).
   hydraulic / s7studio оставлены для совместимости со старыми заявками. */
const PRODUCTS = [
    'drillsim'  => ['prefix' => 'DSK1',  'hwid_re' => '/^[A-Z0-9][A-Z0-9_-]{6,40}$/',
                    'name' => 'DrillSim PRO (единый ключ: сайт + S7 TD Studio + Гидравлика)'],
    'pro'       => ['prefix' => 'DSK1',  'hwid_re' => '/^[A-Z0-9][A-Z0-9_-]{6,40}$/',
                    'name' => 'DrillSim PRO (единый ключ: сайт + S7 TD Studio + Гидравлика)'],
    'bundle'    => ['prefix' => 'DSK1',  'hwid_re' => '/^[A-Z0-9][A-Z0-9_-]{6,40}$/',
                    'name' => 'DrillSim PRO (единый ключ: сайт + S7 TD Studio + Гидравлика)'],
    'hydraulic' => ['prefix' => 'HYDK1', 'hwid_re' => '/^HYD-[0-9A-F]{4}-[0-9A-F]{4}-[0-9A-F]{4}$/',
                    'name' => 'TDS-11SA Гидравлика'],
    's7studio'  => ['prefix' => 'S7TD',  'hwid_re' => '/^S7TD-[0-9A-F]{4}-[0-9A-F]{4}-[0-9A-F]{4}$/',
                    'name' => 'S7 TD Studio'],
];
const PLANS = [
    '30d'    => ['days' => 30,  'label' => '30 дней'],
    '1m'     => ['days' => 30,  'label' => '30 дней'],
    'month'  => ['days' => 30,  'label' => '30 дней'],
    '1y'     => ['days' => 365, 'label' => '1 год'],
    'year'   => ['days' => 365, 'label' => '1 год'],
    // Корпоративный пакет: те же сроки, но выдаётся 1 Мастер-ключ Инструктора + 10 ключей бригады
    'corp30' => ['days' => 30,  'label' => 'Компания • 30 дней (10 ключей)', 'corporate' => true],
    'corp1y' => ['days' => 365, 'label' => 'Компания • 1 год (10 ключей)',   'corporate' => true],
];

function loOut(array $obj, int $code = 200): never
{
    http_response_code($code);
    echo json_encode($obj, JSON_UNESCAPED_UNICODE);
    exit;
}

/* ---------------- криптография ключей (совместима с приложениями) ---------------- */
function loSign(string $prefix, string $saltOrSecret, string $hwid, string $expYmd): string
{
    // Единый legacy-алгоритм для всех трёх продуктов:
    //   sig = first12( UPPER(sha256( HWID|EXP|SECRET )) )  -> XXXX-XXXX-XXXX
    $h = strtoupper(hash('sha256', $hwid . '|' . $expYmd . '|' . $saltOrSecret));
    return substr($h, 0, 4) . '-' . substr($h, 4, 4) . '-' . substr($h, 8, 4);
}

function loKeySalt(string $product): string
{
    global $saltHydraulic, $secretS7, $saltDrillsim;
    switch ($product) {
        case 'hydraulic': return $saltHydraulic;
        case 's7studio':  return $secretS7;
        case 'drillsim':  return $saltDrillsim;
    }
    return '';
}

function loMakeKey(string $product, string $hwid, int $days): array
{
    $salt = loKeySalt($product);
    if ($salt === '') {
        loOut(['ok' => false, 'error' => "На сервере не настроен секрет продукта «{$product}». Обратитесь в поддержку."], 500);
    }
    $prefix = PRODUCTS[$product]['prefix'];
    $exp = strtoupper(date('Ymd', time() + $days * 86400));
    $key = $prefix . '-' . $exp . '-' . loSign($prefix, $salt, $hwid, $exp);
    return [$key, $exp];
}

/* ---------------- корпоративный пакет: INST-мастер + 10 ролевых ключей бригады ----------------
   Алгоритм подписи — тот же legacy sha256(HWID|EXP|lic_drillsim_salt)[:12], что и у DSK1.
   Ключи вида <ROLE>-<SLUG>-<DSK1-ключ>; сайт (exams.js) распознаёт роль по префиксу,
   а подпись DSK1 проверяется сервером license-activate.php. */
function loSlugify(string $company): string
{
    $translit = ['А'=>'A','Б'=>'B','В'=>'V','Г'=>'G','Д'=>'D','Е'=>'E','Ж'=>'Z','З'=>'Z','И'=>'I','Й'=>'Y','К'=>'K','Л'=>'L','М'=>'M','Н'=>'N','О'=>'O','П'=>'P','Р'=>'R','С'=>'S','Т'=>'T','У'=>'U','Ф'=>'F','Х'=>'H','Ц'=>'C','Ч'=>'C','Ш'=>'S','Щ'=>'S','Э'=>'E','Ю'=>'U','Я'=>'A','Ё'=>'E'];
    $u = mb_strtoupper(preg_replace('/[^A-Za-zА-Яа-я0-9]/u', '', $company), 'UTF-8');
    $out = '';
    for ($i = 0, $n = mb_strlen($u, 'UTF-8'); $i < $n && strlen($out) < 7; $i++) {
        $ch = mb_substr($u, $i, 1, 'UTF-8');
        $out .= $translit[$ch] ?? (ctype_alnum($ch) ? $ch : '');
    }
    return $out !== '' ? $out : 'CORP';
}

function loMakeCorpKeys(string $company, int $days): array
{
    global $saltDrillsim;
    if ($saltDrillsim === '') {
        loOut(['ok' => false, 'error' => 'На сервере не настроен секрет lic_drillsim_salt для корпоративных ключей.'], 500);
    }
    $slug = loSlugify($company);
    $exp  = strtoupper(date('Ymd', time() + $days * 86400));
    $roles = [
        ['INST', 'Мастер-ключ Инструктора УКК'],
        ['DRL',  'Бурильщик / Помбура'],
        ['MECH', 'Механик СВП'],
        ['ELEC', 'Электрик ЧРП и КИПиА'],
        ['SUP',  'Супервайзер / Мастер БУ'],
    ];
    // 1 мастер + 10 бригадных ключей (2 бурильщика, 3 механика, 3 электрика, 2 супервайзера)
    $plan10 = [['DRL'],['DRL'],['MECH'],['MECH'],['MECH'],['ELEC'],['ELEC'],['ELEC'],['SUP'],['SUP']];
    $keys = [];
    foreach ($roles as $ri => [$role, $title]) {
        $n = $role === 'INST' ? 1 : count(array_filter($plan10, fn($p) => $p[0] === $role));
        for ($j = 1; $j <= $n; $j++) {
            $tag = sprintf('%02d', $role === 'INST' ? 99 : $j);
            $hwidPart = $role . '-' . $slug . '-' . $tag;                    // псевдо-HWID для подписи
            $sig = strtoupper(substr(hash('sha256', $hwidPart . '|' . $exp . '|' . $saltDrillsim), 0, 12));
            $dsk = 'DSK1-' . $exp . '-' . substr($sig, 0, 4) . '-' . substr($sig, 4, 4) . '-' . substr($sig, 8, 4);
            $keys[] = ['key' => $hwidPart . '-' . $dsk, 'role' => $role, 'title' => $title];
        }
    }
    return [$keys, $exp];
}

/* ---------------- SQLite заявок (единая таблица на все продукты) ---------------- */
$dataDir = __DIR__ . '/data';
if (!is_dir($dataDir)) { @mkdir($dataDir, 0775, true); }
try {
    $pdo = new PDO('sqlite:' . $dataDir . '/orders.sqlite', null, null, [
        PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    ]);
    $pdo->exec('PRAGMA journal_mode = WAL;');
    $pdo->exec('PRAGMA busy_timeout = 5000;');
    $pdo->exec("CREATE TABLE IF NOT EXISTS key_orders (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        product TEXT NOT NULL,
        email TEXT NOT NULL,
        plan TEXT NOT NULL,
        hwid TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'pending',
        license_key TEXT NOT NULL DEFAULT '',
        company TEXT NOT NULL DEFAULT '',
        created_at TEXT DEFAULT (datetime('now')),
        paid_at TEXT
    )");
    $pdo->exec('CREATE INDEX IF NOT EXISTS idx_ko_lookup ON key_orders(product, email, hwid, status)');
} catch (Throwable $e) {
    error_log('[license-orders] db: ' . $e->getMessage());
    loOut(['ok' => false, 'error' => 'База данных заявок недоступна на сервере.'], 500);
}
// Миграция старых БД без колонки company
try { $pdo->exec("ALTER TABLE key_orders ADD COLUMN company TEXT NOT NULL DEFAULT ''"); } catch (Throwable $e) { /* уже есть */ }

/* ---------------- маршрутизация ---------------- */
$action = (string)($_GET['action'] ?? '');
$body = json_decode((string)file_get_contents('php://input'), true);
if (!is_array($body)) { $body = $_POST ?: []; }
if ($action === '') { $action = (string)($body['action'] ?? 'request'); }

switch ($action) {

case 'webhook':
    /* Колбэк Lava.top после успешной оплаты.
       Порядок поиска заявки: external_id/order_id (из URL или тела) -> invoiceId -> email. */
    $pay = $_POST;
    if (!$pay) { parse_str(file_get_contents('php://input') ?: '', $pay); }
    if (!is_array($pay) || !$pay) { $pay = json_decode((string)file_get_contents('php://input'), true) ?: []; }

    // Проверка подписи Lava.top (если задан LAVA_SECRET_KEY)
    if ($lavaSecret !== '') {
        $sig = $_SERVER['HTTP_MERCHANT_SIGNATURE'] ?? ($pay['merchant-signature'] ?? ($pay['signature'] ?? ''));
        if ($sig !== '') {
            $expected = hash_hmac('sha256', (($pay['id'] ?? '') . ':' . ($pay['amount'] ?? '')), $lavaSecret);
            if (!hash_equals($expected, (string)$sig)) {
                loOut(['ok' => false, 'error' => 'bad signature'], 403);
            }
        }
    }

    $extId = (int)($_GET['order_id'] ?? ($pay['external_id'] ?? ($pay['invoiceId'] ?? 0)));
    $mail  = strtolower(trim((string)($pay['email'] ?? ($body['email'] ?? ''))));
    if ($extId <= 0 && $mail === '') { loOut(['ok' => false, 'error' => 'no order ref'], 400); }

    if ($extId > 0) {
        $st = $pdo->prepare("SELECT * FROM key_orders WHERE id=? AND status='pending' LIMIT 1");
        $st->execute([$extId]);
        $order = $st->fetch();
    } else {
        $order = false;
    }
    if (!$order && $mail !== '') {
        $st = $pdo->prepare("SELECT * FROM key_orders WHERE email=? AND status='pending' ORDER BY id DESC LIMIT 1");
        $st->execute([$mail]);
        $order = $st->fetch();
    }
    if (!$order) { loOut(['ok' => false, 'error' => 'order not found or already paid']); }

    $product = (string)$order['product'];
    $days    = PLANS[$order['plan']]['days'] ?? 30;
    $isCorp  = !empty(PLANS[$order['plan']]['corporate']);

    if ($isCorp) {
        /* Корпоративный пакет: 1 Мастер-ключ INST + 10 ролевых ключей бригады */
        $company = trim((string)($order['company'] ?? '')) ?: 'DrillSim Company';
        [$corpKeys, $exp] = loMakeCorpKeys($company, $days);
        $master = '';
        foreach ($corpKeys as $ck) { if ($ck['role'] === 'INST') { $master = $ck['key']; break; } }
        $keyList = implode("\n", array_map(fn($c) => $c['title'] . ': ' . $c['key'], $corpKeys));
        $licField = $master; // в license_key храним мастер-ключ (getkey вернёт весь пакет ниже)
        $upd = $pdo->prepare("UPDATE key_orders SET status='paid', license_key=?, paid_at=datetime('now') WHERE id=?");
        $upd->execute([$licField, $order['id']]);

        $subject  = 'Корпоративные ключи DrillSim PRO — ' . $company . ' — drillsim.ru';
        $bodyHtml = '<div style="font-family:Arial,sans-serif;font-size:15px;color:#0f172a">'
                  . '<h2 style="color:#f59e0b">Спасибо за корпоративную подписку!</h2>'
                  . '<p>Компания: <b>' . htmlspecialchars($company, ENT_QUOTES) . '</b><br>Действует до: <b>' . date('d.m.Y', strtotime($exp)) . '</b></p>'
                  . '<p>Ваш пакет из <b>11 ключей</b> (Мастер-ключ Инструктора + 10 ключей бригады):</p>'
                  . '<pre style="background:#0f172a;color:#22d3ee;font-family:monospace;font-size:13px;padding:14px;border-radius:10px;white-space:pre-wrap">'
                  .   htmlspecialchars($keyList, ENT_QUOTES) . '</pre>'
                  . '<p>Мастер-ключ введите в «Кабинет инструктора», ключи бригады раздайте сотрудникам на странице входа по ключу компании.</p>'
                  . '<p><a href=\"https://drillsim.ru\" style=\"color:#f59e0b\">drillsim.ru</a></p></div>';
        $sent = false;
        if (is_file(__DIR__ . '/smtp_mailer.php')) {
            require_once __DIR__ . '/smtp_mailer.php';
            if (function_exists('sendMailSafe')) {
                $r = sendMailSafe($order['email'], $subject, $bodyHtml, 'skip');
                $sent = !empty($r['ok']);
            }
        }
        if (!$sent) {
            $bodyTxt = "Корпоративная подписка DrillSim PRO (" . $company . ", до " . date('d.m.Y', strtotime($exp)) . ").\n\n" . $keyList;
            $sent = @mail($order['email'], $subject, $bodyTxt,
                "MIME-Version: 1.0\r\nContent-type: text/plain; charset=UTF-8\r\nFrom: DrillSim PRO <support@drillsim.ru>");
        }
        if (!$sent) { error_log("[license-orders] CORP MAIL FAILED to {$order['email']}:\n$keyList"); }
        loOut(['ok' => true, 'sent_to' => $order['email'], 'corporate' => true, 'keys_issued' => count($corpKeys), 'product' => $product]);
    }

    [$key, $exp] = loMakeKey($product, (string)$order['hwid'], $days);   // <<< АВТОВЫДАЧА

    $upd = $pdo->prepare("UPDATE key_orders SET status='paid', license_key=?, paid_at=datetime('now') WHERE id=?");
    $upd->execute([$key, $order['id']]);

    $prodName = PRODUCTS[$product]['name'] ?? $product;
    $subject  = 'Ваш ключ ' . $prodName . ' — drillsim.ru';
    $bodyHtml = '<div style="font-family:Arial,sans-serif;font-size:15px;color:#0f172a">'
              . '<h2 style="color:#f59e0b">Спасибо за подписку!</h2>'
              . '<p>Лицензионный ключ <b>' . htmlspecialchars($prodName, ENT_QUOTES) . '</b>:</p>'
              . '<p style="background:#0f172a;color:#22d3ee;font-family:monospace;font-size:18px;padding:14px;border-radius:10px;letter-spacing:1px">'
              .   htmlspecialchars($key, ENT_QUOTES) . '</p>'
              . '<p>Привязан к устройству: <b>' . htmlspecialchars((string)$order['hwid'], ENT_QUOTES) . '</b><br>'
              . 'Действует до: <b>' . date('d.m.Y', strtotime($exp)) . '</b></p>'
              . '<p>Откройте приложение → «Активация» → вставьте ключ.<br>'
              . 'Если покупка сделана на этом же устройстве — приложение подхватит ключ автоматически.</p>'
              . '<p><a href="https://drillsim.ru" style="color:#f59e0b">drillsim.ru</a></p></div>';
    $sent = false;
    if (is_file(__DIR__ . '/smtp_mailer.php')) {
        require_once __DIR__ . '/smtp_mailer.php';
        if (function_exists('sendMailSafe')) {
            $r = sendMailSafe($order['email'], $subject, $bodyHtml, 'skip');
            $sent = !empty($r['ok']);
            if (!$sent) { error_log('[license-orders] smtp: ' . ($r['error'] ?? '?')); }
        }
    }
    if (!$sent) {
        $bodyTxt = "Спасибо за подписку! Ваш ключ $prodName: $key (устройство {$order['hwid']}, до "
                 . date('d.m.Y', strtotime($exp)) . "). Скачать: https://drillsim.ru";
        $sent = @mail($order['email'], $subject, $bodyTxt,
            "MIME-Version: 1.0\r\nContent-type: text/plain; charset=UTF-8\r\nFrom: DrillSim PRO <support@drillsim.ru>");
    }
    if (!$sent) { error_log("[license-orders] MAIL FAILED to {$order['email']}:\n$key"); }
    loOut(['ok' => true, 'sent_to' => $order['email'], 'key_issued' => true, 'product' => $product]);

case 'getkey':
    $mail    = strtolower(trim((string)($body['email'] ?? '')));
    $hwid    = strtoupper(trim((string)($body['hwid'] ?? '')));
    $product = strtolower(trim((string)($body['product'] ?? 's7studio')));
    if ($mail === '' || $hwid === '') { loOut(['ok' => false, 'error' => 'email и hwid обязательны'], 400); }
    if (!isset(PRODUCTS[$product]))  { loOut(['ok' => false, 'error' => 'Неизвестный продукт'], 400); }
    $st = $pdo->prepare("SELECT license_key FROM key_orders
                         WHERE product=? AND email=? AND hwid=? AND status='paid' AND license_key<>''
                         ORDER BY id DESC LIMIT 1");
    $st->execute([$product, $mail, $hwid]);
    $row = $st->fetch();
    if ($row) {
        $key = (string)$row['license_key'];
        $expTagLo = (preg_match('/-(\d{8})-[0-9A-F]{4}-[0-9A-F]{4}-[0-9A-F]{4}$/', $key, $mx)) ? $mx[1] : substr($key, 6, 8);
        $expTs = strtotime($expTagLo . ' 23:59:59');
        if ($expTs !== false && $expTs < time()) {
            loOut(['ok' => false, 'error' => 'Срок подписки истёк — продлите на drillsim.ru']);
        }
        // Корпоративный пакет: возвращаем все 11 ключей (мастер INST хранится в license_key)
        if (preg_match('/^INST-/', $key)) {
            $company = trim((string)($row['company'] ?? ''));
            $days = PLANS[$row['plan']]['days'] ?? 30;
            [$corpKeys, $exp] = loMakeCorpKeys($company, $days);
            loOut(['ok' => true, 'key' => $key, 'corporate' => true, 'keys' => $corpKeys,
                   'expires' => date('Y-m-d', strtotime($exp)), 'product' => $product]);
        }
        loOut(['ok' => true, 'key' => $key, 'product' => $product]);
    }
    loOut(['ok' => false, 'error' => 'Ключ ещё не выдан. Оформите подписку.']);

case 'request':
default:
    if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'POST') { loOut(['ok' => false, 'error' => 'method_not_allowed'], 405); }
    $product = strtolower(trim((string)($body['product'] ?? '')));
    $mail    = strtolower(trim((string)($body['email'] ?? '')));
    $plan    = strtolower(trim((string)($body['plan'] ?? '30d')));
    $hwid    = strtoupper(trim((string)($body['hwid'] ?? '')));
    $company = trim((string)($body['company'] ?? ($body['fio'] ?? '')));
    $isCorpPlan = !empty(PLANS[$plan]['corporate']);

    if (!isset(PRODUCTS[$product])) { loOut(['ok' => false, 'error' => 'Неизвестный продукт (drillsim | hydraulic | s7studio)'], 400); }
    if (!filter_var($mail, FILTER_VALIDATE_EMAIL)) { loOut(['ok' => false, 'error' => 'Некорректный e-mail'], 400); }
    if (!isset(PLANS[$plan])) { loOut(['ok' => false, 'error' => 'Неизвестный тариф (30d, 1y, corp30 или corp1y)'], 400); }
    if (!$isCorpPlan && !preg_match(PRODUCTS[$product]['hwid_re'], $hwid)) {
        loOut(['ok' => false, 'error' => 'Некорректный ID устройства для «' . PRODUCTS[$product]['name'] . '»'], 400);
    }
    if ($isCorpPlan && $company === '') {
        loOut(['ok' => false, 'error' => 'Для корпоративного пакета укажите название компании'], 400);
    }
    if ($isCorpPlan) { $product = 'drillsim'; $hwid = substr('CORP-' . preg_replace('/[^A-Z0-9]/', '', strtoupper($company)), 0, 41); }

    // Уже есть оплаченный активный ключ на это устройство?
    $st = $pdo->prepare("SELECT license_key FROM key_orders
                         WHERE product=? AND email=? AND hwid=? AND status='paid' AND license_key<>''
                         ORDER BY id DESC LIMIT 1");
    $st->execute([$product, $mail, $hwid]);
    $row = $st->fetch();
    if ($row) {
        $key = (string)$row['license_key'];
        $expTagLo = (preg_match('/-(\d{8})-[0-9A-F]{4}-[0-9A-F]{4}-[0-9A-F]{4}$/', $key, $mx)) ? $mx[1] : substr($key, 6, 8);
        $expTs = strtotime($expTagLo . ' 23:59:59');
        if ($expTs === false || $expTs >= time()) {
            loOut(['ok' => true, 'key' => $key, 'message' => 'Ключ уже выдан ранее и ещё действует']);
        }
    }

    $ins = $pdo->prepare('INSERT INTO key_orders (product, email, plan, hwid, company, status) VALUES (?,?,?,?,?,\'pending\')');
    $ins->execute([$product, $mail, $plan, $hwid, $company]);
    $orderId = (int)$pdo->lastInsertId();

    $prodName = PRODUCTS[$product]['name'];
    $planLabel = PLANS[$plan]['label'];
    $payUrl = '';
    if ($lavaPublic !== '') {
        $payUrl = 'https://lava.top/pay/' . rawurlencode($lavaPublic)
                . '?email=' . rawurlencode($mail)
                . '&external_id=' . $orderId
                . '&comment=' . rawurlencode($prodName . ' · ' . $planLabel);
    }
    loOut([
        'ok'          => $payUrl !== '',
        'order_id'    => $orderId,
        'payment_url' => $payUrl,
        'error'       => $payUrl !== '' ? null : 'На сервере не настроена оплата Lava.top (LAVA_PUBLIC_ID). Свяжитесь с поддержкой.',
        'message'     => 'Оплатите подписку по ссылке — ключ придёт на ' . $mail . ' автоматически.',
    ], $payUrl !== '' ? 200 : 503);
}
