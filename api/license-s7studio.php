<?php
/**
 * api/license-s7studio.php — единый эндпоинт S7 TD Studio (ключи S7TD-YYYYMMDD-XXXX-XXXX-XXXX).
 *
 * Интеграция сайта drillsim.ru + приложений (APK/EXE/Web) в единую систему:
 *   1) Приложение шлёт POST {product:"s7studio", plan:"1m"|"1y", email, hwid}
 *      -> создаётся заявка в SQLite + ссылка на оплату Lava.top (без цен в UI);
 *   2) После оплаты Lava.top дергает webhook (?action=webhook)
 *      -> сервер АВТОМАТИЧЕСКИ генерирует ключ S7TD со сроком из купленного плана
 *         и отправляет его на email покупателя;
 *   3) Приложение при старте тихо шлёт {action:"getkey", email, hwid}
 *      -> получает уже выданный ключ и активируется само;
 *   4) Ручной ввод / активация: {action:"activate", key, hwid}
 *      -> HMAC-проверка подписи + срок действия.
 *
 * Алгоритм подписи КЛЮЧЕЙ совместим с api/license-activate.php (HYDK1-legacy):
 *   sig = first16( sha256( HWID|EXP|DS_LICENSE_SECRET ) )   (в формате XXXX-XXXX-XXXX-XXXX)
 * Секрет берётся из config.php ['ds_license_secret'] или env DS_LICENSE_SECRET
 * (fallback 'belochka' — как в приложениях, собраных DeepSeek; ЗАМЕНИТЕ НА СВОЙ!).
 *
 * Хранение заявок: api/data/s7studio.sqlite (та же папка, что users.sqlite).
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
    if (is_array($__inc)) $CFG = $__inc;
}
$cfgGet = static function (string $k) use ($CFG): string {
    $v = getenv($k);
    if ($v === false || $v === '') { $v = $CFG[$k] ?? ''; }
    return $v === null ? '' : (string)$v;
};

$secret = $cfgGet('ds_license_secret') ?: $cfgGet('DS_LICENSE_SECRET') ?: 'belochka';
$lavaPublic = $cfgGet('LAVA_PUBLIC_ID');
$lavaSecret = $cfgGet('LAVA_SECRET_KEY');

const S7PLANS = [
    '1m' => ['days' => 30,  'name' => 'S7 TD Studio · 30 дней'],
    '1y' => ['days' => 365, 'name' => 'S7 TD Studio · 1 год'],
];

function s7out(array $obj, int $code = 200): never
{
    http_response_code($code);
    echo json_encode($obj, JSON_UNESCAPED_UNICODE);
    exit;
}

/* ---------------- криптография ключей ----------------
 * ВНИМАНИЕ: приложения S7 TD Studio (APK/EXE/Web) генерируют HWID вида
 *   S7TD-XXXX-XXXX-XXXX  (12 hex-символов, 3 группы).
 * Ключ выдаётся в формате  S7TD-YYYYMMDD-XXXX-XXXX-XXXX  (sig = first12 sha256).
 */
function s7Sign(string $secret, string $hwid, string $expYmd): string
{
    $h = strtoupper(hash('sha256', $hwid . '|' . $expYmd . '|' . $secret));
    return sprintf('%s-%s-%s', substr($h, 0, 4), substr($h, 4, 4), substr($h, 8, 4));
}

function s7MakeKey(string $secret, string $hwid, int $days): string
{
    $exp = strtoupper(date('Ymd', time() + $days * 86400));
    return 'S7TD-' . $exp . '-' . s7Sign($secret, $hwid, $exp);
}

function s7VerifyKey(string $secret, string $key, string $hwid): bool
{
    $key  = strtoupper(trim($key));
    $hwid = strtoupper(trim($hwid));
    if (!preg_match('/^S7TD-(\d{8})-[0-9A-F]{4}-[0-9A-F]{4}-[0-9A-F]{4}$/', $key, $m)) {
        return false;
    }
    return hash_equals(s7Sign($secret, $hwid, $m[1]), substr($key, 14));
}

/* ---------------- SQLite заявок ---------------- */
$dbDir = __DIR__ . '/data';
if (!is_dir($dbDir)) { @mkdir($dbDir, 0775, true); }
try {
    $pdo = new PDO('sqlite:' . $dbDir . '/s7studio.sqlite', null, null, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    ]);
    $pdo->exec('PRAGMA journal_mode = WAL;');
    $pdo->exec("CREATE TABLE IF NOT EXISTS s7studio_orders (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        email TEXT NOT NULL,
        plan TEXT NOT NULL,
        hwid TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'pending',
        license_key TEXT NOT NULL DEFAULT '',
        created_at TEXT DEFAULT (datetime('now')),
        paid_at TEXT
    )");
    $pdo->exec('CREATE INDEX IF NOT EXISTS idx_s7_email_hwid ON s7studio_orders(email, hwid)');
} catch (Throwable $e) {
    error_log('[s7studio] db: ' . $e->getMessage());
    s7out(['ok' => false, 'error' => 'База данных заявок недоступна на сервере.'], 500);
}

/* ---------------- маршрутизация ---------------- */
$action = (string)($_GET['action'] ?? '');
$body = json_decode((string)file_get_contents('php://input'), true);
if (!is_array($body)) { $body = $_POST ?: []; }
$action = $action !== '' ? $action : (string)($body['action'] ?? ($body['product'] ?? 'request'));
if ($action === 's7studio') { $action = 'request'; }

switch ($action) {

case 'webhook':
    /* Колбэк Lava.top. URL в кабинете: https://drillsim.ru/api/license-s7studio.php?action=webhook
       external_id = id заявки; если не пришёл — ищем pending-заявку по email. */
    $pay = $_POST;
    if (!$pay) { parse_str(file_get_contents('php://input') ?: '', $pay); }
    if (!$pay) { $pay = json_decode((string)file_get_contents('php://input'), true) ?: []; }

    if ($lavaSecret !== '') {
        $sig = $_SERVER['HTTP_MERCHANT_SIGNATURE'] ?? ($pay['merchant-signature'] ?? ($pay['signature'] ?? ''));
        $expected = hash_hmac('sha256', (($pay['id'] ?? '') . ':' . ($pay['amount'] ?? '')), $lavaSecret);
        if ($sig !== '' && !hash_equals($expected, (string)$sig)) {
            // Lava допускает и простую сверку; при неверной подписи — отказ
            s7out(['ok' => false, 'error' => 'bad signature'], 403);
        }
    }

    $extId = (int)($pay['external_id'] ?? ($pay['invoiceId'] ?? 0));
    $mail  = strtolower(trim((string)($pay['email'] ?? '')));
    if ($extId <= 0 && $mail === '') { s7out(['ok' => false, 'error' => 'no order ref'], 400); }

    $st = $pdo->prepare("SELECT * FROM s7studio_orders
                          WHERE status='pending' AND (id = :id OR (:em <> '' AND email = :em2))
                          ORDER BY (id = :id3) DESC, id DESC LIMIT 1");
    $st->execute([':id' => $extId, ':em' => $mail, ':em2' => $mail, ':id3' => $extId]);
    $order = $st->fetch();
    if (!$order) { s7out(['ok' => false, 'error' => 'order not found or already paid']); }

    $days = S7PLANS[$order['plan']]['days'] ?? 30;
    $key  = s7MakeKey($secret, $order['hwid'], $days);   // <<< АВТОВЫДАЧА КЛЮЧА ПОСЛЕ ОПЛАТЫ
    $upd  = $pdo->prepare("UPDATE s7studio_orders SET status='paid', license_key=?, paid_at=datetime('now') WHERE id=?");
    $upd->execute([$key, $order['id']]);

    $subject = 'Ваш ключ S7 TD Studio — drillsim.ru';
    $bodyTxt = "Спасибо за подписку!\n\nЛицензионный ключ S7 TD Studio:\n\n{$key}\n\n"
             . "Привязан к устройству: {$order['hwid']}\n"
             . "Действует до: " . date('d.m.Y', strtotime("+{$days} days")) . "\n\n"
             . "Откройте приложение → «Активация» → вставьте ключ.\n"
             . "Если покупка сделана на этом же устройстве — приложение подхватит ключ автоматически.\n\n"
             . "Скачать: Android — https://drillsim.ru/S7_TD_Studio.apk ; Windows — https://drillsim.ru/S7_TD_Studio.exe\n";
    $sent = @mail($order['email'], $subject, $bodyTxt,
        "MIME-Version: 1.0\r\nContent-type: text/plain; charset=UTF-8\r\nFrom: DrillSim PRO <noreply@drillsim.ru>");
    if (!$sent) { error_log("[s7studio] mail fallback to {$order['email']}:\n$key"); }
    s7out(['ok' => true, 'sent_to' => $order['email'], 'key_issued' => true]);
    // no break (s7out exits)

case 'getkey':
    $mail = strtolower(trim((string)($body['email'] ?? '')));
    $hwid = strtoupper(trim((string)($body['hwid'] ?? '')));
    if ($mail === '' || $hwid === '') { s7out(['ok' => false, 'error' => 'email и hwid обязательны'], 400); }
    $st = $pdo->prepare("SELECT license_key FROM s7studio_orders
                         WHERE email=? AND hwid=? AND status='paid' AND license_key<>''
                         ORDER BY id DESC LIMIT 1");
    $st->execute([$mail, $hwid]);
    $row = $st->fetch();
    if ($row) {
        $key = (string)$row['license_key'];
        $expTs = strtotime(substr($key, 5, 4) . '-' . substr($key, 9, 2) . '-' . substr($key, 11, 2) . ' 23:59:59');
        if ($expTs !== false && $expTs < time()) {
            s7out(['ok' => false, 'error' => 'Срок подписки истёк — продлите на drillsim.ru']);
        }
        s7out(['ok' => true, 'key' => $key]);
    }
    s7out(['ok' => false, 'error' => 'Ключ ещё не выдан. Оформите подписку.']);
    // no break

case 'activate':
    $key  = strtoupper(trim((string)($body['key'] ?? '')));
    $hwid = strtoupper(trim((string)($body['hwid'] ?? '')));
    if (!s7VerifyKey($secret, $key, $hwid)) {
        s7out(['ok' => false, 'error' => 'Ключ недействителен для этого устройства'], 403);
    }
    $expTs = strtotime(substr($key, 5, 4) . '-' . substr($key, 9, 2) . '-' . substr($key, 11, 2) . ' 23:59:59');
    if ($expTs < time()) {
        s7out(['ok' => false, 'error' => 'Срок действия ключа истёк. Продлите подписку на drillsim.ru'], 403);
    }
    // Дедупликация: одна лицензия = одно устройство (по hwid внутри подписи ключа)
    try {
        $pdo->exec('CREATE TABLE IF NOT EXISTS s7studio_activations (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            license_key TEXT NOT NULL,
            hwid TEXT NOT NULL,
            activated_at TEXT DEFAULT (datetime(\'now\')),
            UNIQUE(license_key, hwid))');
        $st = $pdo->prepare("SELECT id FROM s7studio_activations WHERE license_key=? AND hwid=? LIMIT 1");
        $st->execute([$key, $hwid]);
        if (!$st->fetch()) {
            $pdo->prepare('INSERT INTO s7studio_activations (license_key, hwid) VALUES (?,?)')
                ->execute([$key, $hwid]);
        }
    } catch (Throwable $e) { /* журнал активаций не критичен */ }
    s7out(['ok' => true, 'token' => bin2hex(random_bytes(16)), 'expires_at' => $expTs, 'plan' => 's7studio']);
    // no break

case 'request':
default:
    if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'POST') { s7out(['ok' => false, 'error' => 'method_not_allowed'], 405); }
    $mail = strtolower(trim((string)($body['email'] ?? '')));
    $plan = trim((string)($body['plan'] ?? '1m'));
    $hwid = strtoupper(trim((string)($body['hwid'] ?? '')));
    if (!filter_var($mail, FILTER_VALIDATE_EMAIL)) { s7out(['ok' => false, 'error' => 'Некорректный e-mail'], 400); }
    if (!isset(S7PLANS[$plan])) { s7out(['ok' => false, 'error' => 'Неизвестный план (1m или 1y)'], 400); }
    if (!preg_match('/^S7TD-[0-9A-F]{4}-[0-9A-F]{4}-[0-9A-F]{4}$/i', $hwid)) {
        s7out(['ok' => false, 'error' => 'Некорректный HWID устройства'], 400);
    }

    // уже есть оплаченный ключ на это устройство?
    $st = $pdo->prepare("SELECT license_key FROM s7studio_orders
                         WHERE email=? AND hwid=? AND status='paid' AND license_key<>''
                         ORDER BY id DESC LIMIT 1");
    $st->execute([$mail, $hwid]);
    $row = $st->fetch();
    if ($row) { s7out(['ok' => true, 'key' => $row['license_key'], 'message' => 'Ключ уже выдан ранее']); }

    $ins = $pdo->prepare('INSERT INTO s7studio_orders (email, plan, hwid, status) VALUES (?,?,?,\'pending\')');
    $ins->execute([$mail, $plan, $hwid]);
    $orderId = (int)$pdo->lastInsertId();

    $payUrl = '';
    if ($lavaPublic !== '') {
        $payUrl = 'https://lava.top/pay/' . rawurlencode($lavaPublic)
                . '?email=' . rawurlencode($mail)
                . '&external_id=' . $orderId
                . '&comment=' . rawurlencode(S7PLANS[$plan]['name']);
    }
    s7out([
        'ok'          => $payUrl !== '',
        'order_id'    => $orderId,
        'payment_url' => $payUrl,
        'error'       => $payUrl !== '' ? null : 'На сервере не настроена оплата Lava.top (LAVA_PUBLIC_ID). Свяжитесь с поддержкой.',
        'message'     => 'Оплатите подписку по ссылке — ключ придёт на ' . $mail . ' автоматически.',
    ], $payUrl !== '' ? 200 : 503);
}
