<?php
/**
 * register.php — регистрация покупателя + создание платежа Lava.top (TASK-65, Фазы 2/5).
 *
 * POST JSON: { email, plan, currency, name?, phone? }
 *  plan: personal_month | personal_year | pro_month | pro_year | edu | corp ...
 *
 * Алгоритм:
 *  1. Валидация email/плана;
 *  2. Регистрация пользователя в SQLite (api/data/users.sqlite, таблица users);
 *  3. Создание счёта через Lava.top API (если заданы LAVA_PUBLIC_ID/LAVA_SECRET_KEY)
 *     -> возврат payment_url для редиректа;
 *  4. Отправка приветственного письма (sendMailSafe) — best-effort, с осмысленной ошибкой.
 *
 * Ответ: { ok:true, payment_url, user_id, mail:'sent'|'mail-failed: ...' }
 *        или { ok:false, error:'...' }
 */

declare(strict_types=1);
header('Content-Type: application/json; charset=UTF-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if (($_SERVER['REQUEST_METHOD'] ?? '') === 'OPTIONS') { http_response_code(204); exit; }
if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    http_response_code(405);
    echo json_encode(['ok' => false, 'error' => 'Method not allowed']);
    exit;
}

$raw  = file_get_contents('php://input') ?: '{}';
$data = json_decode($raw, true) ?: [];

$email    = strtolower(trim((string)($data['email'] ?? '')));
$plan     = trim((string)($data['plan'] ?? ''));
$currency = strtoupper(trim((string)($data['currency'] ?? 'RUB')));
$name     = trim((string)($data['name'] ?? ''));
$phone    = trim((string)($data['phone'] ?? ''));

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    http_response_code(400);
    echo json_encode(['ok' => false, 'error' => 'Укажите корректный email.']);
    exit;
}

/* ---------- Планы и цены (копейки/рубли для Lava) ---------- */
const REG_PLANS = [
    'personal_month' => ['label' => 'DrillSim PRO — 1 месяц',  'rub' => 990,   'period' => 'month'],
    'personal_year'  => ['label' => 'DrillSim PRO — 1 год',    'rub' => 7990,  'period' => 'year'],
    'pro_month'      => ['label' => 'DrillSim PRO+ — 1 месяц', 'rub' => 1990,  'period' => 'month'],
    'pro_year'       => ['label' => 'DrillSim PRO+ — 1 год',   'rub' => 15990, 'period' => 'year'],
    'edu'            => ['label' => 'Учебный центр (семестр)','rub' => 29900, 'period' => 'semester'],
    'corp'           => ['label' => 'Корпоративная лицензия', 'rub' => 99000, 'period' => 'year'],
    // S7 TD Studio — единая подписка с сайтом и приложением (ключи S7TD-)
    's7_30d'         => ['label' => 'S7 TD Studio — 30 дней',  'rub' => 4900,  'period' => 'month'],
    's7_1y'          => ['label' => 'S7 TD Studio — 1 год',    'rub' => 29900, 'period' => 'year'],
];
if (!isset(REG_PLANS[$plan])) {
    http_response_code(400);
    echo json_encode(['ok' => false, 'error' => 'Неизвестный тарифный план.']);
    exit;
}
if (!in_array($currency, ['RUB', 'USD', 'KZT'], true)) $currency = 'RUB';
$planInfo = REG_PLANS[$plan];

/* ---------- База пользователей ---------- */
$dataDir = __DIR__ . '/data';
if (!is_dir($dataDir)) @mkdir($dataDir, 0775, true);
$dbFile = $dataDir . '/users.sqlite';

try {
    $pdo = new PDO('sqlite:' . $dbFile);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    $pdo->exec('PRAGMA journal_mode = WAL;');
    $pdo->exec("CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        email TEXT NOT NULL UNIQUE,
        name TEXT DEFAULT '',
        phone TEXT DEFAULT '',
        plan TEXT DEFAULT '',
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
    )");
} catch (Throwable $e) {
    error_log('[register] db: ' . $e->getMessage());
    http_response_code(500);
    echo json_encode(['ok' => false, 'error' => 'Ошибка базы данных на сервере.']);
    exit;
}

try {
    $stmt = $pdo->prepare("INSERT INTO users (email, name, phone, plan, created_at, updated_at)
                           VALUES (:e, :n, :p, :pl, datetime('now'), datetime('now'))
                           ON CONFLICT(email) DO UPDATE SET
                             name=COALESCE(NULLIF(excluded.name,''), users.name),
                             phone=COALESCE(NULLIF(excluded.phone,''), users.phone),
                             plan=excluded.plan,
                             updated_at=datetime('now')");
    $stmt->execute([':e' => $email, ':n' => $name, ':p' => $phone, ':pl' => $plan]);
    $userId = (int)$pdo->lastInsertId();
    if ($userId <= 0) {
        $q = $pdo->prepare('SELECT id FROM users WHERE email = ?');
        $q->execute([$email]);
        $userId = (int)$q->fetchColumn();
    }
} catch (Throwable $e) {
    error_log('[register] insert: ' . $e->getMessage());
    http_response_code(500);
    echo json_encode(['ok' => false, 'error' => 'Не удалось сохранить пользователя.']);
    exit;
}

/* ---------- Платёж Lava.top ---------- */
$paymentUrl = '';
$lavaError  = '';
$lavaPublic = getenv('LAVA_PUBLIC_ID') ?: (defined('LAVA_PUBLIC_ID') ? LAVA_PUBLIC_ID : '');
$lavaSecret = getenv('LAVA_SECRET_KEY') ?: (defined('LAVA_SECRET_KEY') ? LAVA_SECRET_KEY : '');
if (!$lavaPublic || !$lavaSecret) {
    // попробуем достать из config.php (не в git)
    $cfgFile = __DIR__ . '/config.php';
    if (is_file($cfgFile)) {
        $__cfg = include $cfgFile;
        if (is_array($__cfg)) {
            $lavaPublic = $lavaPublic ?: ($__cfg['lava_public_id'] ?? '');
            $lavaSecret = $lavaSecret ?: ($__cfg['lava_secret_key'] ?? '');
        }
    }
}

if ($lavaPublic && $lavaSecret) {
    $invoiceId = 'drillsim-' . $userId . '-' . time();
    $payload = json_encode([
        'publicId'     => $lavaPublic,
        'invoiceId'    => $invoiceId,
        'amount'       => (int)($planInfo['rub'] * 100), // копейки
        'currency'     => $currency,
        'description'  => $planInfo['label'],
        'products'     => [[
            'name'     => $planInfo['label'],
            'price'    => (int)($planInfo['rub'] * 100),
            'quantity' => 1,
        ]],
        'additionalData' => ['email' => $email, 'plan' => $plan],
        'successUrl'   => 'https://drillsim.ru/?paid=1&plan=' . urlencode($plan),
        'cancelUrl'    => 'https://drillsim.ru/?paid=0',
        'failedUrl'    => 'https://drillsim.ru/?paid=0',
    ], JSON_UNESCAPED_UNICODE);

    $ch = curl_init('https://api.lava.top/merchant/invoices/create/' . rawurlencode($lavaPublic));
    curl_setopt_array($ch, [
        CURLOPT_POST => true,
        CURLOPT_POSTFIELDS => $payload,
        CURLOPT_HTTPHEADER => [
            'Content-Type: application/json',
            'Authorization: Bearer ' . $lavaSecret,
        ],
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_TIMEOUT => 20,
    ]);
    $resp = curl_exec($ch);
    $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    $curlErr = curl_error($ch);
    curl_close($ch);

    if ($resp === false) {
        $lavaError = 'Lava.top недоступен: ' . $curlErr;
    } else {
        $j = json_decode((string)$resp, true);
        $url = $j['url'] ?? ($j['paymentUrl'] ?? ($j['data']['url'] ?? ''));
        if (is_string($url) && $url !== '') {
            $paymentUrl = $url;
        } else {
            $lavaError = 'Lava.top вернул ошибку (HTTP ' . $httpCode . '): '
                . mb_substr(preg_replace('/\s+/', ' ', (string)$resp), 0, 200);
        }
    }
    if ($lavaError !== '') error_log('[register] lava: ' . $lavaError);
} else {
    $lavaError = 'Платёжные ключи Lava.top не настроены на сервере (LAVA_PUBLIC_ID / LAVA_SECRET_KEY).';
}

/* ---------- Приветственное письмо (best-effort, осмысленная ошибка) ---------- */
$mailStatus = 'skipped';
$mailer = __DIR__ . '/smtp_mailer.php';
if (is_file($mailer)) {
    require_once $mailer;
    $subject = 'DrillSim PRO: ваш аккаунт и оплата';
    $html = '<h2>Здравствуйте' . ($name ? ', ' . htmlspecialchars($name) : '') . '!</h2>'
          . '<p>Вы выбрали тариф: <b>' . htmlspecialchars($planInfo['label']) . '</b> — '
          . $planInfo['rub'] . ' ₽.</p>';
    if ($paymentUrl !== '') {
        $html .= '<p><a href="' . htmlspecialchars($paymentUrl) . '" style="display:inline-block;padding:12px 24px;background:#059669;color:#fff;border-radius:8px;text-decoration:none">Перейти к оплате</a></p>';
    }
    $html .= '<p>Если кнопка не работает, скопируйте ссылку: ' . htmlspecialchars($paymentUrl ?: '(ссылка будет выслана отдельно)') . '</p>'
          . '<p style="color:#888;font-size:12px">DrillSim PRO — тренажёр бурового оборудования.</p>';
    $res = sendMailSafe($email, $subject, $html);
    $mailStatus = $res['ok'] ? 'sent' : ('mail-failed: ' . $res['error']);
} else {
    $mailStatus = 'mail-failed: smtp_mailer.php отсутствует';
}

/* ---------- Итог ---------- */
if ($paymentUrl === '') {
    // Пользователь создан, но платить пока некуда — честно сообщаем.
    http_response_code(503);
    echo json_encode([
        'ok'    => false,
        'error' => $lavaError ?: 'Не удалось создать счёт на оплату. Попробуйте позже.',
        'user_created' => true,
        'mail'  => $mailStatus,
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

echo json_encode([
    'ok'          => true,
    'payment_url' => $paymentUrl,
    'user_id'     => $userId,
    'mail'        => $mailStatus,
], JSON_UNESCAPED_UNICODE);
