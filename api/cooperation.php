<?php
/**
 * cooperation.php — приём заявок формы «Сотрудничество» (TASK-65, Фаза 1/2).
 *
 * POST JSON: { name, contact, type, other_text }
 * Сохраняет заявку в api/data/cooperation.json и отправляет письмо на почту (SMTP).
 * Ответ: { ok:true } или { ok:false, error:'...' }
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

/* -------- TASK-68: конфиг (api/config.php не в git, только читаем) -------- */
$cfgFile = __DIR__ . '/config.php';
$cfg = is_file($cfgFile) ? (array)(require $cfgFile) : [];
// Поддержка вложенного вида ['smtp' => [...]] если config.php возвращает такую структуру
if (empty($cfg['admin_email']) && empty($cfg['smtp_user']) && isset($cfg['smtp']) && is_array($cfg['smtp'])) {
    $s = $cfg['smtp'];
    $cfg += [
        'smtp_host'   => $s['host'] ?? '',
        'smtp_port'   => $s['port'] ?? '',
        'smtp_user'   => $s['user'] ?? '',
        'smtp_pass'   => $s['pass'] ?? '',
        'from_email'  => $s['from'] ?? '',
        'from_name'   => $s['fromname'] ?? '',
        'admin_email' => $s['admin'] ?? '',
    ];
}

$name    = trim((string)($data['name'] ?? ''));
$contact = trim((string)($data['contact'] ?? ''));
$type    = trim((string)($data['type'] ?? ''));
$other   = trim((string)($data['other_text'] ?? ''));

/* -------- Валидация -------- */
if ($name === '' || mb_strlen($name) > 200) {
    http_response_code(400);
    echo json_encode(['ok' => false, 'error' => 'Укажите имя (до 200 символов).']);
    exit;
}
if ($contact === '' || mb_strlen($contact) > 300) {
    http_response_code(400);
    echo json_encode(['ok' => false, 'error' => 'Укажите контакт (email или телефон).']);
    exit;
}
$allowedTypes = ['dealer', 'training', 'enterprise', 'edu', 'franchise', 'other'];
if (!in_array($type, $allowedTypes, true)) {
    http_response_code(400);
    echo json_encode(['ok' => false, 'error' => 'Некорректный тип сотрудничества.']);
    exit;
}
if ($type === 'other' && $other === '') {
    // мягко: разрешаем пустое описание, но обрежем
    $other = '';
}
if (mb_strlen($other) > 2000) { $other = mb_substr($other, 0, 2000); }

/* -------- Простейший rate-limit по IP (файловый) -------- */
$ip = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
$rateDir = __DIR__ . '/data';
if (!is_dir($rateDir)) @mkdir($rateDir, 0775, true);
$rateFile = $rateDir . '/coop_rate_' . preg_replace('/[^a-z0-9._-]/i', '_', $ip) . '.json';
$now = time();
$last = (int)@file_get_contents($rateFile);
if ($last && ($now - $last) < 5) { // TASK-68: 30 -> 5 сек (для удобства тестирования)
    http_response_code(429);
    echo json_encode(['ok' => false, 'error' => 'Слишком часто. Подождите немного.']);
    exit;
}
@file_put_contents($rateFile, (string)$now);

$typeLabels = [
    'dealer'    => 'Дилерство / продажа лицензий',
    'training'  => 'Учебный центр / обучение',
    'enterprise'=> 'Корпоративное обучение (предприятие)',
    'edu'       => 'Учебное заведение (колледж/вуз)',
    'franchise' => 'Франшиза',
    'other'     => 'Другое',
];

/* -------- Сохранение в JSON -------- */
$file = $rateDir . '/cooperation.json';
$entries = [];
if (is_file($file)) {
    $decoded = json_decode((string)file_get_contents($file), true);
    if (is_array($decoded)) $entries = $decoded;
}
$entry = [
    'ts'      => date('c'),
    'ip'      => $ip,
    'name'    => $name,
    'contact' => $contact,
    'type'    => $type,
    'type_label' => $typeLabels[$type] ?? $type,
    'other'   => $other,
];
$entries[] = $entry;
// Храним последние 1000 заявок
if (count($entries) > 1000) $entries = array_slice($entries, -1000);
$written = @file_put_contents($file, json_encode($entries, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT), LOCK_EX);
if ($written === false) {
    http_response_code(500);
    echo json_encode(['ok' => false, 'error' => 'Не удалось сохранить заявку на сервере.']);
    exit;
}

/* -------- Уведомление на почту (best-effort) -------- */
$mailNote = '';       // пусто => письмо отправлено; иначе — текст ошибки
$mailSent = false;
$mailError = '';
$sendRes = null;
$mailer = __DIR__ . '/smtp_mailer.php';
if (is_file($mailer)) {
    require_once $mailer;
    $subject = 'DrillSim: заявка о сотрудничестве — ' . $name;
    $html = '<h2>Новая заявка о сотрудничестве</h2>'
          . '<p><b>Имя:</b> ' . htmlspecialchars($name) . '<br>'
          . '<b>Контакт:</b> ' . htmlspecialchars($contact) . '<br>'
          . '<b>Тип:</b> ' . htmlspecialchars($entry['type_label']) . '<br>'
          . ($other !== '' ? '<b>Подробнее:</b> ' . nl2br(htmlspecialchars($other)) . '<br>' : '')
          . '<b>Дата:</b> ' . htmlspecialchars($entry['ts']) . '<br>'
          . '<b>IP:</b> ' . htmlspecialchars($ip) . '</p>';
    // TASK-68: получатель письма — из api/config.php (admin_email, fallback smtp_user)
    $to = trim((string)($cfg['admin_email'] ?? ''));
    if ($to === '') $to = trim((string)($cfg['smtp_user'] ?? ''));
    if (filter_var($to, FILTER_VALIDATE_EMAIL)) {
        // Сигнатура sendMailSafe(string $to, string $subject, string $htmlBody, ?string $ccAdmin = null)
        // 4-й параметр 'skip' подавляет копию админу (письмо и так идёт админу).
        $res = sendMailSafe($to, $subject, $html, 'skip');
        $sendRes = $res;
        if (!empty($res['ok'])) {
            $mailSent = true;
        } else {
            $mailNote = $res['error'] ?? 'unknown error';
            $mailError = $mailNote;
        }
    } else {
        $mailNote = 'email-получатель не настроен';
        $mailError = $mailNote;
    }
} else {
    $mailNote = 'smtp_mailer.php отсутствует';
    $mailError = $mailNote;
}

/* -------- Логирование результата отправки (TASK-67) -------- */
try {
    $mailLogLine = date('c') . ' | to=' . ($to ?? '') . ' | ok=' . (($sendRes['ok'] ?? false) ? '1' : '0')
                 . ' | err=' . (($sendRes['error'] ?? '') ?: $mailNote) . PHP_EOL;
    @file_put_contents($rateDir . '/cooperation_mail.log', $mailLogLine, FILE_APPEND | LOCK_EX);
} catch (Throwable $e) { /* лог не критичен */ }

/* -------- Добавляем mail_status в сохранённую заявку (переписываем последнюю запись) -------- */
$entry['mail_status'] = $mailNote === '' ? 'sent' : 'mail_error';
$entries[count($entries) - 1] = $entry;
@file_put_contents($file, json_encode($entries, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT), LOCK_EX);

echo json_encode([
    'ok'        => true,
    'mail_sent' => $mailSent,
    'mail_error'=> $mailError,
    'mail'      => $mailNote === '' ? 'sent' : ('mail-failed: ' . $mailNote),
], JSON_UNESCAPED_UNICODE);
