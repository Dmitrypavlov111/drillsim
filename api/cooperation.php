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
if ($last && ($now - $last) < 30) {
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
$mailNote = '';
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
    $to = smtpConfig()['admin'] ?: smtpConfig()['user'];
    if ($to) {
        $res = sendMailSafe($to, $subject, $html, 'skip');
        if (!$res['ok']) $mailNote = $res['error'];
    } else {
        $mailNote = 'email-получатель не настроен';
    }
} else {
    $mailNote = 'smtp_mailer.php отсутствует';
}

echo json_encode([
    'ok'    => true,
    'mail'  => $mailNote === '' ? 'sent' : ('mail-failed: ' . $mailNote),
], JSON_UNESCAPED_UNICODE);
