<?php
/**
 * api/trial.php — DrillSim PRO (TASK-8): эндпоинты триала.
 *
 *   POST /api/trial/start  {hwid, version, os}          -> trial_end + подписанный токен
 *   POST /api/trial/check  {hwid, token}                -> valid, days_left
 *
 * Маршрутизация по пути запроса; поддерживается также ?action=start|check.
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
if ($action === '' && preg_match('#/api/trial/(start|check)(?:\.php)?$#', $path, $m)) {
    $action = $m[1];
} elseif ($action === '' && str_contains($path, 'check')) {
    $action = 'check';
} elseif ($action === '' && str_contains($path, 'start')) {
    $action = 'start';
}

$body = readRequestBody();

try {
    switch ($action) {
        case 'start':
            handleTrialStart($body);
        case 'check':
            handleTrialCheck($body);
        default:
            jsonResponse(['ok' => false, 'error' => 'unknown_action',
                          'hint' => 'Используйте /api/trial/start или /api/trial/check'], 404);
    }
} catch (RuntimeException $e) {
    jsonResponse(['ok' => false, 'error' => 'server_config', 'message' => $e->getMessage()], 500);
}

/* =========================================================================
 * POST /api/trial/start
 * ========================================================================= */
function handleTrialStart(array $body): never
{
    checkRateLimit('trial_start', 30);

    $hwid    = strtoupper(trim((string)($body['hwid'] ?? '')));
    $version = trim((string)($body['version'] ?? ''));
    $os      = trim((string)($body['os'] ?? ''));

    if ($hwid === '' || !preg_match('/^[A-Z0-9\-_]{8,64}$/', $hwid)) {
        jsonResponse(['ok' => false, 'error' => 'invalid_hwid'], 400);
    }

    $pdo   = openLicenseDb();
    $now   = time();
    $end   = $now + DRILLSIM_TRIAL_DAYS * 86400;
    $ip    = $_SERVER['REMOTE_ADDR'] ?? null;

    // Идемпотентность: повторный старт с тем же HWID возвращает исходный триал
    $sel = $pdo->prepare('SELECT started_at, trial_end, token FROM trials WHERE hwid = :h');
    $sel->execute([':h' => $hwid]);
    $row = $sel->fetch();

    if ($row) {
        $trialEnd  = (int)$row['trial_end'];
        $startedAt = (int)$row['started_at'];
        $token     = (string)$row['token'];
        // Пересоздаём токен, если он отсутствует или просрочен, но триал ещё активен
        if ($token === '' || validateToken($token, $hwid)['valid'] === false) {
            if ($now < $trialEnd) {
                $token = signTrialToken($hwid, $startedAt, $trialEnd);
                $upd = $pdo->prepare('UPDATE trials SET token = :t WHERE hwid = :h');
                $upd->execute([':t' => $token, ':h' => $hwid]);
            } else {
                $token = '';
            }
        }
        jsonResponse([
            'ok'         => true,
            'reused'     => true,
            'hwid'       => $hwid,
            'started_at' => date('c', $startedAt),
            'trial_end'  => date('c', $trialEnd),
            'trial_end_ts' => $trialEnd,
            'days_left'  => max(0, (int)ceil(($trialEnd - $now) / 86400)),
            'token'      => $token,
        ]);
    }

    $token = signTrialToken($hwid, $now, $end);
    $ins = $pdo->prepare('INSERT INTO trials (hwid, version, os, started_at, trial_end, token, ip)
                          VALUES (:h, :v, :o, :s, :e, :t, :i)');
    $ins->execute([
        ':h' => $hwid, ':v' => $version, ':o' => $os,
        ':s' => $now,  ':e' => $end,     ':t' => $token, ':i' => $ip,
    ]);

    jsonResponse([
        'ok'           => true,
        'reused'       => false,
        'hwid'         => $hwid,
        'started_at'   => date('c', $now),
        'trial_end'    => date('c', $end),
        'trial_end_ts' => $end,
        'days_left'    => DRILLSIM_TRIAL_DAYS,
        'token'        => $token,
    ], 201);
}

function signTrialToken(string $hwid, int $startedAt, int $trialEnd): string
{
    return signToken([
        'typ'    => 'trial',
        'hwid'   => $hwid,
        'iat'    => $startedAt,
        'nbf'    => $startedAt,
        'exp'    => $trialEnd,
        'trial_end' => $trialEnd,
    ]);
}

/* =========================================================================
 * POST /api/trial/check
 * ========================================================================= */
function handleTrialCheck(array $body): never
{
    checkRateLimit('trial_check', 60);

    $hwid  = strtoupper(trim((string)($body['hwid'] ?? '')));
    $token = trim((string)($body['token'] ?? ''));

    if ($hwid === '' || $token === '') {
        jsonResponse(['ok' => false, 'error' => 'missing_params', 'detail' => 'hwid и token обязательны'], 400);
    }

    $v = validateToken($token, $hwid);
    if (!$v['valid']) {
        jsonResponse([
            'ok'        => true,
            'valid'     => false,
            'days_left' => 0,
            'reason'    => $v['error'] ?? 'invalid_token',
        ]);
    }

    $payload   = $v['payload'];
    $trialEnd  = (int)($payload['trial_end'] ?? $payload['exp'] ?? 0);
    $now       = time();
    $daysLeft  = max(0, (int)ceil(($trialEnd - $now) / 86400));

    // Сверка с серверной базой (триал мог быть отозван/продлён на сервере)
    $pdo = openLicenseDb();
    $sel = $pdo->prepare('SELECT trial_end FROM trials WHERE hwid = :h');
    $sel->execute([':h' => $hwid]);
    $row = $sel->fetch();
    if ($row) {
        $trialEnd = (int)$row['trial_end'];
        $daysLeft = max(0, (int)ceil(($trialEnd - $now) / 86400));
    }

    jsonResponse([
        'ok'        => true,
        'valid'     => $now < $trialEnd,
        'days_left' => $daysLeft,
        'trial_end' => date('c', $trialEnd),
    ]);
}
