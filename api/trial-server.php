<?php
/**
 * trial-server.php — серверный триал-эндпоинт для БРАУЗЕРНОЙ версии DrillSim (TASK-69, фаза 2).
 *
 * ВАЖНО: не путать с api/trial.php (TASK-8) — тот используется APK/EXE-клиентами.
 * Этот эндпоинт синхронизирует локальный кэш браузера (localStorage.drillsim_lic_v1)
 * с серверной SQLite-базой, чтобы триал переживал очистку localStorage.
 *
 * Запросы (POST, JSON):
 *   {action:'start', email, hwid}  -> начать 7-дневный триал для email (идемпотентно)
 *   {action:'check'|'status', email} -> состояние триала по email
 *
 * Ответы (JSON):
 *   start:  {ok:true, already_started:bool, trial_start, trial_end, days_left}
 *   check:  {ok:true, has_trial:false} | {ok:true, has_trial:true, trial_start, trial_end, days_left, expired}
 */

declare(strict_types=1);

/* -------- CORS / transport -------- */
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['ok' => false, 'error' => 'method_not_allowed']);
    exit;
}

/* -------- конфиг (api/config.php не в git; если отсутствует — работаем по env/умолчанию) -------- */
$CFG = [];
$cfgFile = __DIR__ . '/config.php';
if (is_file($cfgFile)) {
    $__inc = include $cfgFile;          // config.php может возвращать массив
    if (is_array($__inc)) {
        $CFG = $__inc;
    }
    if (isset($CFG['trial_db_path'])) {
        $dbPath = (string)$CFG['trial_db_path'];
    } else {
        $dbPath = __DIR__ . '/data/users.sqlite';
    }
} else {
    $dbPath = getenv('DRILLSIM_TRIAL_DB') ?: (__DIR__ . '/data/users.sqlite');
}

$errLog = __DIR__ . '/data/trial_errors.log';
function trialLogError(string $msg): void
{
    global $errLog;
    @file_put_contents($errLog,
        '[' . gmdate('Y-m-d H:i:s') . 'Z] ' . str_replace("\n", ' ', $msg) . "\n",
        FILE_APPEND | LOCK_EX);
}

function trialJson(array $data, int $status = 200): never
{
    http_response_code($status);
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}

/* -------- тело запроса -------- */
$raw     = file_get_contents('php://input');
$body    = json_decode((string)$raw, true);
$action  = is_array($body) ? (string)($body['action'] ?? '') : '';
$email   = strtolower(trim(is_array($body) ? (string)($body['email'] ?? '') : ''));
$hwid    = trim(is_array($body) ? (string)($body['hwid'] ?? '') : '');

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    trialLogError('bad email: ' . json_encode(['email' => $email, 'action' => $action]));
    trialJson(['ok' => false, 'error' => 'invalid_email'], 400);
}

/* -------- SQLite (WAL) -------- */
try {
    $dir = dirname($dbPath);
    if (!is_dir($dir)) {
        mkdir($dir, 0775, true);
    }
    $pdo = new PDO('sqlite:' . $dbPath, null, null, [
        PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES   => false,
    ]);
    $pdo->exec('PRAGMA journal_mode = WAL;');
    $pdo->exec('PRAGMA busy_timeout = 5000;');
    $pdo->exec(<<<'SQL'
CREATE TABLE IF NOT EXISTS trials (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT NOT NULL,
    hwid TEXT NOT NULL DEFAULT '',
    trial_start TEXT NOT NULL,
    trial_end TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    UNIQUE(email)
);
SQL);
} catch (Throwable $e) {
    trialLogError('db error: ' . $e->getMessage());
    trialJson(['ok' => false, 'error' => 'db_unavailable'], 500);
}

function trialDaysLeft(string $trialEnd): int
{
    $endTs = strtotime($trialEnd);
    if ($endTs === false) {
        return 0;
    }
    return (int)floor(($endTs - time()) / 86400);
}

switch ($action) {

    /* ---------------- start ---------------- */
    case 'start':
        try {
            $st = $pdo->prepare('SELECT * FROM trials WHERE email = ? LIMIT 1');
            $st->execute([$email]);
            $row = $st->fetch();

            if ($row) {
                // Триал уже начат — даты НЕ перезаписываем (идемпотентность против сброса).
                trialJson([
                    'ok'              => true,
                    'already_started' => true,
                    'trial_start'     => $row['trial_start'],
                    'trial_end'       => $row['trial_end'],
                    'days_left'       => trialDaysLeft((string)$row['trial_end']),
                ]);
            }

            $now       = gmdate('Y-m-d H:i:s');
            $trialEnd  = gmdate('Y-m-d H:i:s', time() + 7 * 86400);
            $ins = $pdo->prepare(
                'INSERT INTO trials (email, hwid, trial_start, trial_end, updated_at)
                 VALUES (?, ?, ?, ?, ?)
                 ON CONFLICT(email) DO NOTHING'
            );
            // Обрезка hwid без зависимости от ext-mbstring (на хостинге может отсутствовать)
            $ins->execute([$email, substr($hwid, 0, 128), $now, $trialEnd, $now]);

            // На случай гонки двух параллельных start — перечитаем запись.
            $st = $pdo->prepare('SELECT * FROM trials WHERE email = ? LIMIT 1');
            $st->execute([$email]);
            $row = $st->fetch() ?: ['trial_start' => $now, 'trial_end' => $trialEnd];

            trialJson([
                'ok'              => true,
                'already_started' => ((string)$row['trial_start'] !== $now),
                'trial_start'     => $row['trial_start'],
                'trial_end'       => $row['trial_end'],
                'days_left'       => trialDaysLeft((string)$row['trial_end']),
            ]);
        } catch (Throwable $e) {
            trialLogError('start error: ' . $e->getMessage());
            trialJson(['ok' => false, 'error' => 'server_error'], 500);
        }
        break;

    /* ---------------- check / status ---------------- */
    case 'check':
    case 'status':
        try {
            $st = $pdo->prepare('SELECT * FROM trials WHERE email = ? LIMIT 1');
            $st->execute([$email]);
            $row = $st->fetch();

            if (!$row) {
                trialJson(['ok' => true, 'has_trial' => false]);
            }

            $daysLeft = trialDaysLeft((string)$row['trial_end']);
            trialJson([
                'ok'          => true,
                'has_trial'   => true,
                'trial_start' => $row['trial_start'],
                'trial_end'   => $row['trial_end'],
                'days_left'   => $daysLeft,
                'expired'     => $daysLeft < 0,
            ]);
        } catch (Throwable $e) {
            trialLogError('check error: ' . $e->getMessage());
            trialJson(['ok' => false, 'error' => 'server_error'], 500);
        }
        break;

    /* ---------------- unknown ---------------- */
    default:
        trialLogError('unknown action: ' . json_encode(['action' => $action, 'email' => $email]));
        trialJson(['ok' => false, 'error' => 'unknown_action',
                   'hint' => "Используйте action=start|check|status"], 400);
}
