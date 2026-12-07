<?php
/**
 * api/license-endpoint.php — DrillSim PRO (TASK-8): эндпоинты лицензий.
 *
 *   POST /api/license/activate  {key, hwid}                         -> офлайн-токен
 *   POST /api/license/restore   {email, old_hwid, new_hwid}         -> новый ключ на email (1 раз в год)
 *
 * Размещается на хостинге как api/license.php (маршрут /api/license/*).
 * Локально для PHP built-in server файл называется license-endpoint.php,
 * т.к. lib-файл api/license.php уже занимает это имя; маршрутизация учитывает оба варианта.
 */

declare(strict_types=1);

require __DIR__ . '/license.php';

header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
if (($_SERVER['REQUEST_METHOD'] ?? '') === 'OPTIONS') {
    http_response_code(204);
    exit;
}
if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'POST') {
    jsonResponse(['ok' => false, 'error' => 'method_not_allowed'], 405);
}

/* --- определение действия из URL ---------------------------------------- */
$path = parse_url($_SERVER['REQUEST_URI'] ?? '', PHP_URL_PATH) ?: '';
$action = (string)($_GET['action'] ?? '');
if ($action === '' && preg_match('#/api/license/(activate|restore)(?:\.php)?$#', $path, $m)) {
    $action = $m[1];
} elseif ($action === '' && str_contains($path, 'restore')) {
    $action = 'restore';
} elseif ($action === '' && str_contains($path, 'activate')) {
    $action = 'activate';
}

$body = readRequestBody();

try {
    switch ($action) {
        case 'activate':
            handleLicenseActivate($body);
        case 'restore':
            handleLicenseRestore($body);
        default:
            jsonResponse(['ok' => false, 'error' => 'unknown_action',
                          'hint' => 'Используйте /api/license/activate или /api/license/restore'], 404);
    }
} catch (RuntimeException $e) {
    jsonResponse(['ok' => false, 'error' => 'server_config', 'message' => $e->getMessage()], 500);
}

/* =========================================================================
 * POST /api/license/activate
 * ========================================================================= */
function handleLicenseActivate(array $body): never
{
    checkRateLimit('license_activate', 20);

    $key  = strtoupper(trim((string)($body['key'] ?? '')));
    $hwid = strtoupper(trim((string)($body['hwid'] ?? '')));

    if ($key === '' || $hwid === '') {
        jsonResponse(['ok' => false, 'error' => 'missing_params', 'detail' => 'key и hwid обязательны'], 400);
    }

    // 1. Проверка HMAC-подписи ключа
    if (!licenseKeyMatches($key, $hwid)) {
        jsonResponse(['ok' => false, 'error' => 'invalid_key'], 403);
    }

    $expTag = licenseExpTagFromKey($key);
    $expiresAt = licenseExpTagToTs($expTag);
    if ($expiresAt !== null && time() > $expiresAt) {
        jsonResponse(['ok' => false, 'error' => 'license_expired', 'expires_at' => date('c', $expiresAt)], 403);
    }

    // 2. Запись в licenses
    $pdo = openLicenseDb();
    $now = time();

    $sel = $pdo->prepare('SELECT id FROM licenses WHERE key = :k');
    $sel->execute([':k' => $key]);
    if (!$sel->fetch()) {
        $ins = $pdo->prepare('INSERT INTO licenses (key, hwid, exp_tag, expires_at, activated_at)
                              VALUES (:k, :h, :e, :x, :a)');
        $ins->execute([':k' => $key, ':h' => $hwid, ':e' => $expTag,
                       ':x' => $expiresAt, ':a' => $now]);
    }

    // 3. Офлайн-токен (подписан, с привязкой к HWID и сроком лицензии)
    $offlineToken = signToken([
        'typ'        => 'license',
        'hwid'       => $hwid,
        'key_id'     => substr(hash('sha256', $key), 0, 16),
        'iat'        => $now,
        'exp'        => $expiresAt ?? ($now + 3650 * 86400), // бессрочные: перепроверка раз в ~10 лет
        'expires_at' => $expiresAt,
        'lifetime'   => $expTag === 'LIFETIME',
    ]);

    $upd = $pdo->prepare('UPDATE licenses SET offline_token = :t WHERE key = :k');
    $upd->execute([':t' => $offlineToken, ':k' => $key]);

    jsonResponse([
        'ok'           => true,
        'activated'    => true,
        'hwid'         => $hwid,
        'lifetime'     => $expTag === 'LIFETIME',
        'expires_at'   => $expiresAt ? date('c', $expiresAt) : null,
        'offline_token'=> $offlineToken,
    ]);
}

/* =========================================================================
 * POST /api/license/restore
 * ========================================================================= */
function handleLicenseRestore(array $body): never
{
    checkRateLimit('license_restore', 10);

    $email   = strtolower(trim((string)($body['email'] ?? '')));
    $oldHwid = strtoupper(trim((string)($body['old_hwid'] ?? '')));
    $newHwid = strtoupper(trim((string)($body['new_hwid'] ?? '')));

    if (!filter_var($email, FILTER_VALIDATE_EMAIL) || $oldHwid === '' || $newHwid === '') {
        jsonResponse(['ok' => false, 'error' => 'invalid_params',
                      'detail' => 'Требуется корректный email, old_hwid и new_hwid'], 400);
    }
    if ($oldHwid === $newHwid) {
        jsonResponse(['ok' => false, 'error' => 'same_hwid',
                      'detail' => 'Новый HWID должен отличаться от старого'], 400);
    }

    $pdo = openLicenseDb();

    // 1. Ищем активную лицензию пользователя (email + старый HWID)
    $sel = $pdo->prepare('SELECT key, exp_tag, expires_at FROM licenses
                          WHERE lower(email) = :e AND hwid = :h
                          ORDER BY activated_at DESC LIMIT 1');
    $sel->execute([':e' => $email, ':h' => $oldHwid]);
    $license = $sel->fetch();

    if (!$license) {
        // Без email-привязки восстановление невозможно (защита от перебора HWID)
        jsonResponse(['ok' => false, 'error' => 'not_found',
                      'detail' => 'Лицензия не найдена. Укажите email, привязанный к ключу, или свяжитесь с поддержкой.'], 404);
    }

    // 2. Лимит: не чаще DRILLSIM_RESTORE_PER_YEAR раза в год
    $yearAgo = time() - 365 * 86400;
    $cnt = $pdo->prepare('SELECT COUNT(*) FROM restores
                          WHERE lower(email) = :e AND restored_at >= :t');
    $cnt->execute([':e' => $email, ':t' => $yearAgo]);
    if ((int)$cnt->fetchColumn() >= DRILLSIM_RESTORE_PER_YEAR) {
        jsonResponse(['ok' => false, 'error' => 'restore_limit_exceeded',
                      'detail' => 'Восстановление доступно не чаще 1 раза в год. Обратитесь в поддержку.'], 429);
    }

    // 3. Генерируем новый ключ, привязанный к новому HWID (срок сохраняется)
    $newKey = generateLicenseKey($newHwid, (string)$license['exp_tag']);
    $now    = time();

    $pdo->beginTransaction();
    try {
        $ins = $pdo->prepare('INSERT INTO licenses (key, hwid, email, exp_tag, expires_at, activated_at)
                              VALUES (:k, :h, :e, :x, :t, :a)');
        $ins->execute([
            ':k' => $newKey, ':h' => $newHwid, ':e' => $email,
            ':x' => $license['exp_tag'], ':t' => $license['expires_at'], ':a' => $now,
        ]);

        // Старый ключ помечаем восстановленным (hwid -> RESTORED:<new_hwid>, перестает валидироваться)
        $rev = $pdo->prepare('UPDATE licenses SET hwid = :rh WHERE key = :k AND hwid = :oh');
        $rev->execute([':rh' => 'RESTORED:' . $newHwid, ':k' => $license['key'], ':oh' => $oldHwid]);

        $rec = $pdo->prepare('INSERT INTO restores (email, old_hwid, new_hwid, old_key, new_key, restored_at)
                              VALUES (:e, :o, :n, :ok, :nk, :t)');
        $rec->execute([
            ':e' => $email, ':o' => $oldHwid, ':n' => $newHwid,
            ':ok' => $license['key'], ':nk' => $newKey, ':t' => $now,
        ]);
        $pdo->commit();
    } catch (Throwable $ex) {
        $pdo->rollBack();
        throw $ex;
    }

    // 4. Отправка нового ключа на email
    $mailBody = "Здравствуйте!\n\n"
        . "Ваш лицензионный ключ DrillSim PRO восстановлен для нового устройства.\n\n"
        . "Старый HWID: {$oldHwid}\n"
        . "Новый HWID:  {$newHwid}\n"
        . "Новый ключ:  {$newKey}\n"
        . ($license['expires_at'] ? "Действует до: " . date('d.m.Y', (int)$license['expires_at']) . "\n" : "Тип: бессрочная лицензия\n")
        . "\nСтарый ключ отозван. Активируйте новый ключ в окне «Активация».\n\n"
        . "С уважением,\nКоманда DrillSim PRO\nsupport@drillsim.pro";

    $mailSent = sendLicenseEmail($email, 'Восстановление лицензионного ключа DrillSim PRO', $mailBody);

    jsonResponse([
        'ok'         => true,
        'restored'   => true,
        'email_sent' => $mailSent,
        'new_key'    => $newKey,          // показываем ключ и на странице — почта может не дойти
        'expires_at' => $license['expires_at'] ? date('c', (int)$license['expires_at']) : null,
        'note'       => 'Новый ключ отправлен на указанный email.',
    ]);
}
