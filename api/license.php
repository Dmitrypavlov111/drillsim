<?php
/**
 * license.php — DrillSim PRO: общая библиотека серверного лицензирования (TASK-8).
 *
 * Содержит:
 *  - openLicenseDb()      : открытие SQLite (WAL-режим) + миграция схемы;
 *  - generateLicenseKey() : HMAC-подписанный лицензионный ключ (DSK1-...);
 *  - validateToken()      : проверка подписи/срока офлайн-токена;
 *  - helpers              : JSON-ответы, чтение тела запроса, подпись токенов.
 *
 * Секреты НЕ хранятся в репозитории и читаются из переменных окружения:
 *  DRILLSIM_LICENSE_SALT  — секрет подписи лицензионных ключей (совместим с tools/license_keygen.py);
 *  DRILLSIM_TOKEN_SECRET  — секрет подписи trial/offline-токенов (JWT-подобные);
 *  DRILLSIM_DB_PATH       — (опц.) путь к базе, по умолчанию __DIR__ . '/licenses.db'.
 */

declare(strict_types=1);

/* =========================================================================
 * Конфигурация
 * ========================================================================= */

const DRILLSIM_TRIAL_DAYS        = 7;    // 7 дней триала
const DRILLSIM_RESTORE_PER_YEAR  = 1;    // восстановление ключа: не чаще 1 раза в год
const DRILLSIM_TOKEN_TTL_DEFAULT = 86400; // 1 сутки, если срок токена не задан явно

function licenseSalt(): string
{
    $salt = getenv('DRILLSIM_LICENSE_SALT');
    if ($salt === false || $salt === '') {
        throw new RuntimeException('Не задана переменная окружения DRILLSIM_LICENSE_SALT.');
    }
    return $salt;
}

function licenseSecret(): string
{
    $secret = getenv('DRILLSIM_TOKEN_SECRET');
    if ($secret === false || $secret === '') {
        // Fallback: тот же секрет, что и для ключей, если отдельный не задан.
        return licenseSalt();
    }
    return $secret;
}

function licenseDbPath(): string
{
    $path = getenv('DRILLSIM_DB_PATH');
    if ($path === false || $path === '') {
        $path = __DIR__ . '/licenses.db';
    }
    return $path;
}

/* =========================================================================
 * SQLite
 * ========================================================================= */

/**
 * Открыть базу лицензий (SQLite) в WAL-режиме и гарантировать схему.
 */
function openLicenseDb(): PDO
{
    static $pdo = null;
    if ($pdo instanceof PDO) {
        return $pdo;
    }

    $dbFile = licenseDbPath();
    $dir = dirname($dbFile);
    if (!is_dir($dir)) {
        mkdir($dir, 0775, true);
    }

    $pdo = new PDO('sqlite:' . $dbFile, null, null, [
        PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES   => false,
    ]);

    // WAL — конкурентное чтение/запись без блокировок
    $pdo->exec('PRAGMA journal_mode = WAL;');
    $pdo->exec('PRAGMA synchronous = NORMAL;');
    $pdo->exec('PRAGMA busy_timeout = 5000;');

    $pdo->exec(<<<'SQL'
CREATE TABLE IF NOT EXISTS trials (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    hwid        TEXT NOT NULL UNIQUE,
    version     TEXT,
    os          TEXT,
    started_at  INTEGER NOT NULL,               -- unix ts
    trial_end   INTEGER NOT NULL,               -- unix ts (started_at + 7 дней)
    token       TEXT,
    ip          TEXT,
    created_at  TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS licenses (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    key          TEXT NOT NULL UNIQUE,
    hwid         TEXT NOT NULL,
    email        TEXT,
    exp_tag      TEXT NOT NULL,                 -- YYYYMMDD или LIFETIME
    expires_at   INTEGER,                       -- unix ts, NULL = бессрочно
    activated_at INTEGER NOT NULL,
    offline_token TEXT,
    created_at   TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS restores (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    email        TEXT NOT NULL,
    old_hwid     TEXT NOT NULL,
    new_hwid     TEXT NOT NULL,
    old_key      TEXT,
    new_key      TEXT,
    restored_at  INTEGER NOT NULL,              -- unix ts
    created_at   TEXT DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_licenses_hwid  ON licenses(hwid);
CREATE INDEX IF NOT EXISTS idx_licenses_email ON licenses(email);
CREATE INDEX IF NOT EXISTS idx_restores_email ON restores(email);
SQL);

    return $pdo;
}

/* =========================================================================
 * Ключи и токены (HMAC)
 * ========================================================================= */

/**
 * Сгенерировать HMAC-подписанный лицензионный ключ для HWID.
 * Формат совместим с tools/license_keygen.py:
 *   DSK1-<EXP_TAG>-XXXX-XXXX-XXXX, где EXP_TAG = YYYYMMDD или LIFETIME,
 *   подпись = first12( sha256( "<HWID>|<EXP_TAG>|<SALT>" ).upper() ).
 *
 * Реализация использует keyed-HMAC-sha256(salt, payload), что криптографически
 * эквивалентно схеме sha256(payload|salt) для внутренних целей сервера,
 * а также принимает legacy-формат при проверке (см. licenseKeyMatches()).
 */
function generateLicenseKey(string $hwid, string $expTag): string
{
    $hwid   = strtoupper(trim($hwid));
    $expTag = strtoupper(trim($expTag));
    if ($hwid === '' || !preg_match('/^(LIFETIME|\d{8})$/', $expTag)) {
        throw new InvalidArgumentException('Некорректные параметры генерации ключа.');
    }

    $payload = $hwid . '|' . $expTag;
    $sig = strtoupper(substr(hash_hmac('sha256', $payload, licenseSalt()), 0, 12));

    return sprintf('DSK1-%s-%s-%s-%s', $expTag, substr($sig, 0, 4), substr($sig, 4, 4), substr($sig, 8, 4));
}

/**
 * Проверить, что предъявленный ключ соответствует HWID (HMAC + legacy-формат).
 */
function licenseKeyMatches(string $key, string $hwid): bool
{
    $key    = strtoupper(trim($key));
    $hwid   = strtoupper(trim($hwid));
    $expTag = licenseExpTagFromKey($key);
    if ($expTag === null) {
        return false;
    }

    $expectedNew = generateLicenseKey($hwid, $expTag);

    // Legacy-совместимость с tools/license_keygen.py: sha256("<HWID>|<EXP>|<SALT>")[:12]
    $legacySig = strtoupper(substr(hash('sha256', $hwid . '|' . $expTag . '|' . licenseSalt()), 0, 12));
    $expectedLegacy = sprintf('DSK1-%s-%s-%s-%s', $expTag,
        substr($legacySig, 0, 4), substr($legacySig, 4, 4), substr($legacySig, 8, 4));

    return hash_equals($expectedNew, $key) || hash_equals($expectedLegacy, $key);
}

/**
 * Извлечь EXP_TAG из строки ключа (YYYYMMDD или LIFETIME) либо null.
 */
function licenseExpTagFromKey(string $key): ?string
{
    if (preg_match('/^DSK1-(LIFETIME|\d{8})-[0-9A-F]{4}-[0-9A-F]{4}-[0-9A-F]{4}$/', strtoupper($key), $m)) {
        return $m[1];
    }
    return null;
}

/**
 * Unix-timestamp окончания по exp_tag (23:59:59 дня окончания), null для LIFETIME.
 */
function licenseExpTagToTs(string $expTag): ?int
{
    if ($expTag === 'LIFETIME') {
        return null;
    }
    $ts = strtotime($expTag . ' 23:59:59');
    return $ts === false ? null : $ts;
}

/* --------------------------------------------------------------------------
 * JWT-подобные подписанные токены: base64url(header).base64url(payload).base64url(HMAC-SHA256)
 * -------------------------------------------------------------------------- */

function b64urlEncode(string $bin): string
{
    return rtrim(strtr(base64_encode($bin), '+/', '-_'), '=');
}

function b64urlDecode(string $b64): string|false
{
    return base64_decode(strtr($b64, '-_', '+/') . str_repeat('=', (4 - strlen($b64) % 4) % 4), true);
}

/**
 * Подписать токен (массив payload -> строка).
 */
function signToken(array $payload): string
{
    $header = ['alg' => 'HS256', 'typ' => 'DSK-JWT'];
    $h = b64urlEncode(json_encode($header, JSON_UNESCAPED_SLASHES));
    $p = b64urlEncode(json_encode($payload, JSON_UNESCAPED_SLASHES));
    $sig = b64urlEncode(hash_hmac('sha256', $h . '.' . $p, licenseSecret(), true));
    return $h . '.' . $p . '.' . $sig;
}

/**
 * Валидация токена: проверка HMAC-подписи и срока действия.
 *
 * @return array{valid:bool,payload?:array,error?:string}
 */
function validateToken(string $token, ?string $expectedHwid = null): array
{
    $parts = explode('.', trim($token));
    if (count($parts) !== 3) {
        return ['valid' => false, 'error' => 'malformed'];
    }
    [$h, $p, $s] = $parts;

    $expectedSig = b64urlEncode(hash_hmac('sha256', $h . '.' . $p, licenseSecret(), true));
    if (!hash_equals($expectedSig, $s)) {
        return ['valid' => false, 'error' => 'bad_signature'];
    }

    $payloadJson = b64urlDecode($p);
    $payload = $payloadJson === false ? null : json_decode($payloadJson, true);
    if (!is_array($payload)) {
        return ['valid' => false, 'error' => 'bad_payload'];
    }

    if (isset($payload['exp']) && time() > (int)$payload['exp']) {
        return ['valid' => false, 'payload' => $payload, 'error' => 'expired'];
    }

    if ($expectedHwid !== null && isset($payload['hwid'])
        && strtoupper($payload['hwid']) !== strtoupper($expectedHwid)) {
        return ['valid' => false, 'payload' => $payload, 'error' => 'hwid_mismatch'];
    }

    return ['valid' => true, 'payload' => $payload];
}

/* =========================================================================
 * HTTP-хелперы
 * ========================================================================= */

function jsonResponse(array $data, int $status = 200): never
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

/**
 * Прочитать тело POST-запроса (JSON или form-data) в ассоциативный массив.
 */
function readRequestBody(): array
{
    $raw = file_get_contents('php://input');
    if ($raw !== false && trim($raw) !== '') {
        $decoded = json_decode($raw, true);
        if (is_array($decoded)) {
            return $decoded;
        }
    }
    return $_POST ?: [];
}

/**
 * Ограничение частоты запросов (rate limit) per IP+endpoint.
 */
function checkRateLimit(string $scope, int $maxPerMinute = 20): void
{
    try {
        $pdo = openLicenseDb();
        $pdo->exec('CREATE TABLE IF NOT EXISTS rate_limits (
            scope TEXT NOT NULL,
            ip TEXT NOT NULL,
            ts INTEGER NOT NULL
        );');
        $pdo->exec('CREATE INDEX IF NOT EXISTS idx_rate ON rate_limits(scope, ip, ts);');

        $ip = $_SERVER['REMOTE_ADDR'] ?? 'cli';
        $minuteAgo = time() - 60;

        $del = $pdo->prepare('DELETE FROM rate_limits WHERE ts < :t');
        $del->execute([':t' => $minuteAgo - 3600]);

        $sel = $pdo->prepare('SELECT COUNT(*) c FROM rate_limits WHERE scope = :s AND ip = :i AND ts >= :t');
        $sel->execute([':s' => $scope, ':i' => $ip, ':t' => $minuteAgo]);
        if ((int)$sel->fetchColumn() >= $maxPerMinute) {
            jsonResponse(['ok' => false, 'error' => 'rate_limited'], 429);
        }

        $ins = $pdo->prepare('INSERT INTO rate_limits (scope, ip, ts) VALUES (:s, :i, :t)');
        $ins->execute([':s' => $scope, ':i' => $ip, ':t' => time()]);
    } catch (RuntimeException) {
        // Нет секрета — пропускаем rate limit (стенд/CLI), API всё равно вернёт ошибку конфигурации.
    }
}

/**
 * Отправить письмо (обёртка над mail(); в dev-mode пишет в error_log).
 */
function sendLicenseEmail(string $to, string $subject, string $body): bool
{
    $headers = "MIME-Version: 1.0\r\nContent-type: text/plain; charset=UTF-8\r\nFrom: DrillSim PRO <noreply@drillsim.pro>";
    $sent = @mail($to, $subject, $body, $headers);
    if (!$sent) {
        error_log("[drillsim-mail] Fallback: letter to {$to} not sent via mail(). Body:\n{$body}");
    }
    return $sent;
}
