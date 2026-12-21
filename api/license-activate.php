<?php
/**
 * license-activate.php — активация лицензионного ключа по HWID (TASK-69, фаза 3).
 *
 * ФОРМАТ ОФЛАЙН-ТОКЕНА (см. также docs/LICENSING_SPEC.md, раздел 4):
 *
 *   DS-TOKEN-{hwid}-{expires_at}-{hmac}
 *
 *   где hmac = hex HMAC-SHA256( "DS-TOKEN-{hwid}-{expires_at}", соль ) ;
 *   соль: LICENSE_TOKEN_SALT из api/config.php ($CFG['lic_drillsim_salt']),
 *         fallback — licenseSalt() из api/license.php (env DRILLSIM_LICENSE_SALT);
 *   expires_at — unix ts окончания доступа (2147483647 для LIFETIME);
 *   внутри токена '-' в hwid заменяется на '_' (парсинг на клиенте однозначен).
 *
 * Поддерживаемые форматы ключей и их HMAC-валидация:
 *   DSK1-<EXP>-XXXX-XXXX-XXXX  — DrillSim PRO  (license.php: licenseKeyMatches / generateLicenseKey,
 *                                                соль lic_drillsim_salt / DRILLSIM_LICENSE_SALT)
 *   S7K1-*                     — Siemens S7    (соль/секрет: lic_s7_app_id + lic_s7_secret;
 *                                                подпись = first12(sha256(hwid|exp|appId|secret)))
 *   HYDK1-*                    — Hydraulic     (соль lic_hydraulic_salt;
 *                                                подпись = first12(sha256(hwid|exp|salt)))
 *
 * Запросы (POST, JSON):
 *   {action:'activate', key, hwid, email?}          -> {ok:true, token, expires_at, plan} | {ok:true, already:true, ...}
 *   {action:'check',    key, hwid, token}           -> {ok:true, valid:bool, expires_at, days_left}
 *
 * Таблица (SQLite api/data/users.sqlite, WAL):
 *   license_activations(id, license_key, hwid, email, activated_at, expires_at, status, UNIQUE(license_key,hwid))
 */

declare(strict_types=1);

require __DIR__ . '/license.php'; // generateLicenseKey(), licenseKeyMatches(), validateToken(), хелперы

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

/* -------- конфиг (api/config.php не в git) -------- */
$CFG = [];
$cfgFile = __DIR__ . '/config.php';
if (is_file($cfgFile)) {
    $__inc = include $cfgFile;
    if (is_array($__inc)) {
        $CFG = $__inc;
    }
}
$cfgGet = static function (string $k) use ($CFG): string {
    $v = $CFG[$k] ?? getenv($k);
    return $v === false || $v === null ? '' : (string)$v;
};

$dbPath  = $cfgGet('trial_db_path') ?: (__DIR__ . '/data/users.sqlite');
$errLog  = __DIR__ . '/data/trial_errors.log';

function licLogError(string $msg): void
{
    global $errLog;
    @file_put_contents($errLog,
        '[' . gmdate('Y-m-d H:i:s') . 'Z][license-activate] ' . str_replace("\n", ' ', $msg) . "\n",
        FILE_APPEND | LOCK_EX);
}

function licJson(array $data, int $status = 200): never
{
    http_response_code($status);
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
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
CREATE TABLE IF NOT EXISTS license_activations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    license_key TEXT NOT NULL,
    hwid TEXT NOT NULL,
    email TEXT DEFAULT '',
    activated_at TEXT NOT NULL,
    expires_at TEXT DEFAULT '',
    status TEXT NOT NULL DEFAULT 'active',
    UNIQUE(license_key, hwid)
);
SQL);
} catch (Throwable $e) {
    licLogError('db error: ' . $e->getMessage());
    licJson(['ok' => false, 'error' => 'db_unavailable'], 500);
}

/* -------- тело запроса -------- */
$body   = json_decode((string)file_get_contents('php://input'), true);
$action = is_array($body) ? (string)($body['action'] ?? '') : '';
$key    = strtoupper(trim(is_array($body) ? (string)($body['key'] ?? '') : ''));
$hwid   = strtoupper(trim(is_array($body) ? (string)($body['hwid'] ?? '') : ''));
$email  = strtolower(trim(is_array($body) ? (string)($body['email'] ?? '') : ''));
$tokenIn = trim(is_array($body) ? (string)($body['token'] ?? '') : '');

/* =========================================================================
 * Валидация ключа по префиксу + HMAC
 * ========================================================================= */
function licExpTagFromKey(string $key): ?string
{
    if (preg_match('/^(?:DSK1|S7K1|HYDK1|S7TD)-(LIFETIME|\d{8})-[0-9A-F]{4}-[0-9A-F]{4}(?:-[0-9A-F]{4})?$/', $key, $m)) {
        return $m[1];
    }
    return null;
}

function licTokenSalt(): string
{
    global $CFG;
    $salt = (string)($CFG['lic_drillsim_salt'] ?? ($CFG['LICENSE_TOKEN_SALT'] ?? ''));
    if ($salt === '') {
        $salt = getenv('LICENSE_TOKEN_SALT') ?: '';
    }
    if ($salt === '') {
        try {
            $salt = licenseSalt();      // env DRILLSIM_LICENSE_SALT (api/license.php)
        } catch (Throwable $e) {
            $salt = '';
        }
    }
    return $salt;
}

/**
 * Проверить HMAC-подпись ключа. Возвращает ['plan'=>string,'exp_tag'=>string] или null.
 */
function licValidateKey(string $key, string $hwid): ?array
{
    global $CFG;

    // Корпоративные ключи DrillSim: <ROLE>-<SLUG>-<NN>-DSK1-<EXP>-XXXX-XXXX-XXXX
    // (проверяем ДО универсального разбора — у них другой префикс)
    if (preg_match('/^(INST|DRL|MECH|ELEC|SUP)-([A-Z0-9]+-\d{2})-(DSK1-(LIFETIME|\d{8})-[0-9A-F]{4}-[0-9A-F]{4}-[0-9A-F]{4})$/', $key, $mc)) {
        $altSaltC = (string)($CFG['lic_drillsim_salt'] ?? '');
        if ($altSaltC !== '') {
            $hwidPart = $mc[1] . '-' . $mc[2];                       // псевдо-HWID вида ROLE-SLUG-NN
            $expTagC  = $mc[4];                                       // YYYYMMDD или LIFETIME
            $sigC = strtoupper(substr(hash('sha256', $hwidPart . '|' . $expTagC . '|' . $altSaltC), 0, 12));
            $expectedC = 'DSK1-' . $expTagC . '-' . substr($sigC, 0, 4) . '-' . substr($sigC, 4, 4) . '-' . substr($sigC, 8, 4);
            if (hash_equals($expectedC, $mc[3])) {
                return ['plan' => 'drillsim_corp', 'exp_tag' => $expTagC];
            }
        }
        return null;
    }

    // Универсальный разбор: <PREFIX>-<EXP>-XXXX-XXXX[-XXXX] (DSK1/S7K1/HYDK1/S7TD)
    if (!preg_match('/^(DSK1|S7K1|HYDK1|S7TD)-(LIFETIME|\d{8})-[0-9A-F]{4}-[0-9A-F]{4}(?:-[0-9A-F]{4})?$/', $key, $m)) {
        return null;
    }
    $prefix = $m[1];
    $expTag = $m[2];

    if ($prefix === 'S7TD') {
        // Ключи S7 TD Studio (единый сайт+приложение формат):
        //   S7TD-YYYYMMDD-XXXX-XXXX-XXXX  (hwid = S7TD-XXXX-XXXX-XXXX приложения)
        // Подпись совместима с api/license-s7studio.php и legacy HYDK1:
        //   first16( sha256( HWID|EXP|ds_license_secret ) )
        $salt = (string)($CFG['ds_license_secret'] ?: getenv('ds_license_secret') ?: getenv('DS_LICENSE_SECRET') ?: 'belochka');
        if (!preg_match('/^S7TD-(\d{8})-([0-9A-F]{4}-[0-9A-F]{4}-[0-9A-F]{4})$/', $key, $mm)) {
            return null;
        }
        $sig = strtoupper(substr(hash('sha256', $hwid . '|' . $mm[1] . '|' . $salt), 0, 12));
        $expected = 'S7TD-' . $mm[1] . '-' . substr($sig, 0, 4) . '-' . substr($sig, 4, 4) . '-' . substr($sig, 8, 4);
        if (hash_equals($expected, $key)) {
            return ['plan' => 's7studio', 'exp_tag' => $expTag];
        }
        return null;
    }

    if ($prefix === 'DSK1') {
        // Корпоративные ключи DrillSim: <ROLE>-<SLUG>-<NN>-DSK1-<EXP>-XXXX-XXXX-XXXX
        if (preg_match('/^(INST|DRL|MECH|ELEC|SUP)-([A-Z0-9]+-\d{2})-(DSK1-\d{8}-[0-9A-F]{4}-[0-9A-F]{4}-[0-9A-F]{4})$/', $key, $mc)) {
            $altSaltC = (string)($CFG['lic_drillsim_salt'] ?? '');
            if ($altSaltC !== '') {
                $hwidPart = $mc[1] . '-' . $mc[2];                       // псевдо-HWID вида ROLE-SLUG-NN
                $expTagC  = $mc[3];                                       // DSK1-YYYYMMDD-...
                if (preg_match('/^DSK1-(\d{8})/', $expTagC, $me)) {
                    $sigC = strtoupper(substr(hash('sha256', $hwidPart . '|' . $me[1] . '|' . $altSaltC), 0, 12));
                    $expectedC = 'DSK1-' . $me[1] . '-' . substr($sigC, 0, 4) . '-' . substr($sigC, 4, 4) . '-' . substr($sigC, 8, 4);
                    if (hash_equals($expectedC, $expTagC)) {
                        return ['plan' => 'drillsim_corp', 'exp_tag' => $me[1]];
                    }
                }
            }
            return null;
        }
        // Основной формат DrillSim — используем готовую проверку из license.php
        // (HMAC-sha256 с солью + legacy sha256(hwid|exp|salt), совместимо с tools/license_keygen.py).
        try {
            if (licenseKeyMatches($key, $hwid)) {
                return ['plan' => 'drillsim_pro', 'exp_tag' => $expTag];
            }
        } catch (Throwable $e) {
            licLogError('DSK1 validate: ' . $e->getMessage());
        }
        // Резервная соль из config.php (lic_drillsim_salt), если задана отдельная от env
        $altSalt = (string)($CFG['lic_drillsim_salt'] ?? '');
        if ($altSalt !== '') {
            foreach ([
                hash_hmac('sha256', $hwid . '|' . $expTag, $altSalt),
                hash('sha256', $hwid . '|' . $expTag . '|' . $altSalt),
            ] as $h) {
                $sig = strtoupper(substr($h, 0, 12));
                $expected = sprintf('DSK1-%s-%s-%s-%s', $expTag, substr($sig, 0, 4), substr($sig, 4, 4), substr($sig, 8, 4));
                if (hash_equals($expected, $key)) {
                    return ['plan' => 'drillsim_pro', 'exp_tag' => $expTag];
                }
            }
        }
        return null;
    }

    if ($prefix === 'S7K1') {
        $appId  = (string)($CFG['lic_s7_app_id']  ?: getenv('lic_s7_app_id'));
        $secret = (string)($CFG['lic_s7_secret']  ?: getenv('lic_s7_secret'));
        if ($appId === '' || $secret === '') {
            licLogError('S7 salts not configured');
            return null;
        }
        // Кандидаты подписи (точный алгоритм keygen задаётся на сервере/в config.php):
        $payloads = [
            $hwid . '|' . $expTag . '|' . $appId . '|' . $secret,   // legacy-стиль (как DSK1)
            $hwid . '|' . $expTag . '|' . $secret,                  // секрет как соль
        ];
        foreach ($payloads as $i => $p) {
            $h = $i === 0 ? hash('sha256', $p) : hash_hmac('sha256', $hwid . '|' . $expTag, $secret);
            $sig = strtoupper(substr($h, 0, 12));
            $expected = sprintf('S7K1-%s-%s-%s-%s', $expTag, substr($sig, 0, 4), substr($sig, 4, 4), substr($sig, 8, 4));
            if (hash_equals($expected, $key)) {
                return ['plan' => 's7', 'exp_tag' => $expTag];
            }
        }
        return null;
    }

    if ($prefix === 'HYDK1') {
        $salt = (string)($CFG['lic_hydraulic_salt'] ?: getenv('lic_hydraulic_salt'));
        if ($salt === '') {
            licLogError('hydraulic salt not configured');
            return null;
        }
        // Кандидаты подписи (точный алгоритм keygen задаётся на сервере/в config.php):
        $cands = [
            hash('sha256', $hwid . '|' . $expTag . '|' . $salt),   // legacy-стиль (как DSK1)
            hash_hmac('sha256', $hwid . '|' . $expTag, $salt),     // keyed HMAC
        ];
        foreach ($cands as $h) {
            $sig = strtoupper(substr($h, 0, 12));
            $expected = sprintf('HYDK1-%s-%s-%s-%s', $expTag, substr($sig, 0, 4), substr($sig, 4, 4), substr($sig, 8, 4));
            if (hash_equals($expected, $key)) {
                return ['plan' => 'hydraulic', 'exp_tag' => $expTag];
            }
        }
        return null;
    }

    return null;
}

/* =========================================================================
 * Генерация / проверка офлайн-токена  DS-TOKEN-{hwid}-{expires_at}-{hmac}
 * ========================================================================= */
function licGenerateToken(string $hwid, int $expiresTs, string $key): string
{
    $salt = licTokenSalt();
    $hwidPart = str_replace('-', '_', $hwid);       // дефисы в hwid экранируем
    $payload  = 'DS-TOKEN-' . $hwidPart . '-' . $expiresTs;
    // hmac = HMAC-SHA256(payload, salt) — соответствует docs/LICENSING_SPEC.md;
    // ключ (`$key`) участвует через derived-соль, чтобы токен был привязан к лицензии.
    $derived  = hash_hmac('sha256', $salt, $key, true);
    $hmac     = hash_hmac('sha256', $payload, $derived, false);
    return $payload . '-' . $hmac;
}

/**
 * Разобрать и проверить токен: структура, HMAC, hwid.
 * @return array{ok:bool, expires_at?:int, error?:string}
 */
function licParseToken(string $token, string $hwid, string $key): array
{
    if (!str_starts_with($token, 'DS-TOKEN-')) {
        return ['ok' => false, 'error' => 'malformed'];
    }
    $rest = substr($token, strlen('DS-TOKEN-'));
    if (strlen($rest) < 65) {
        return ['ok' => false, 'error' => 'malformed'];
    }
    $hmac     = substr($rest, -64);
    $payload  = 'DS-TOKEN-' . substr($rest, 0, -65); // без последнего дефиса
    $parts    = explode('-', $payload);
    $expiresTs = (int)end($parts);

    $salt = licTokenSalt();
    $derived = hash_hmac('sha256', $salt, $key, true);
    $expected = hash_hmac('sha256', $payload, $derived, false);
    if (!hash_equals($expected, $hmac)) {
        return ['ok' => false, 'error' => 'bad_signature'];
    }
    if (str_replace('-', '_', $hwid) . '-' . $expiresTs !== substr($payload, strlen('DS-TOKEN-'))) {
        return ['ok' => false, 'error' => 'hwid_mismatch'];
    }
    return ['ok' => true, 'expires_at' => $expiresTs];
}

/* =========================================================================
 * Маршрутизация действий
 * ========================================================================= */
switch ($action) {

    /* ---------------- activate ---------------- */
    case 'activate':
        if ($hwid === '') {
            licJson(['ok' => false, 'error' => 'HWID обязателен'], 400);
        }
        if (!preg_match('/^(DSK1-|S7K1-|HYDK1-|S7TD-|(INST|DRL|MECH|ELEC|SUP)-[A-Z0-9]+-\d{2}-DSK1-)/', $key)) {
            licJson(['ok' => false, 'error' => 'Некорректный формат ключа (DSK1-, S7K1-, HYDK1-, S7TD- или корпоративный ROLE-...-DSK1-)'], 400);
        }

        try {
            // 1) Ключ уже активирован на ДРУГОМ устройстве (сверяем в обоих представлениях hwid:
            //    как есть и с экранированием '-' -> '_', т.к. в токене используется последнее).
            //    ИСКЛЮЧЕНИЕ — единый ключ DrillSim PRO (DSK1-): по условиям подписки один купленный
            //    DSK1-ключ активирует ВСЕ продукты (сайт, S7 TD Studio, Гидравлика) покупателя,
            //    поэтому блокировка «другое устройство» для него не применяется (лимит устройств
            //    задаётся тарифом; корпоративные ROLE-ключи — каждый на своё устройство).
            $isUnified = strncmp($key, 'DSK1-', 5) === 0;
            if (!$isUnified) {
                $hwidTok = str_replace('-', '_', $hwid);
                $st = $pdo->prepare("SELECT hwid FROM license_activations WHERE license_key = ? AND status = 'active' LIMIT 5");
                $st->execute([$key]);
                foreach ($st->fetchAll() as $r) {
                    $stored = (string)$r['hwid'];
                    if ($stored !== $hwid && $stored !== $hwidTok && str_replace('-', '_', $stored) !== $hwidTok) {
                        licJson(['ok' => false, 'error' => 'Ключ уже активирован на другом устройстве'], 409);
                    }
                }
            }

            // 2) HMAC-валидация ключа именно для этого hwid (DSK1-ключи привязаны к hwid).
            //    Для S7K1/HYDK1 — проверка подписи по солям из config.php (см. licValidateKey).
            $v = licValidateKey($key, $hwid);
            if ($v === null) {
                // Корпоративные ключи (<ROLE>-...-DSK1-...) подписаны на псевдо-HWID роли:
                // валидируем подпись без привязки к hwid устройства сотрудника.
                $v = licValidateKey($key, '');
            }
            if ($v === null && strncmp($key, 'DSK1-', 5) === 0) {
                // ЕДИНЫЙ ключ DrillSim PRO: куплен на одном устройстве (например, ПК),
                // активируется на всех продуктах и устройствах покупателя (сайт, S7 TD Studio,
                // Гидравлика). Подпись проверяется по исходному hwid из заказа; привязка
                // "ключ+устройство" при этом остаётся уникальной записью в БД.
                foreach (glob(__DIR__ . '/data/*.sqlite') ?: [] as $dbFile) {
                    try {
                        $pdoU = new PDO('sqlite:' . $dbFile, null, null, [PDO::ATTR_TIMEOUT => 3]);
                        $stU = $pdoU->prepare("SELECT hwid FROM key_orders WHERE status='paid' AND license_key=? LIMIT 1");
                        $stU->execute([$key]);
                        $origHwid = (string)($stU->fetchColumn() ?: '');
                        $pdoU = null;
                        if ($origHwid !== '' && str_replace('-', '_', $origHwid) !== str_replace('-', '_', $hwid)) {
                            $v = licValidateKey($key, $origHwid);
                            if ($v !== null) { $v['unified'] = true; break; }
                        }
                    } catch (Throwable $e) { /* в этой базе таблицы заказов нет — идём дальше */ }
                }
            }
            if ($v === null) {
                licLogError('invalid key for hwid: key=' . $key . ' hwid=' . $hwid);
                licJson(['ok' => false, 'error' => 'Лицензионный ключ недействителен для этого устройства'], 403);
            }

            $expiresTs = $v['exp_tag'] === 'LIFETIME' ? 2147483647
                : (int)strtotime($v['exp_tag'] . ' 23:59:59');
            $expiresStr = gmdate('Y-m-d H:i:s', $expiresTs);
            $now        = gmdate('Y-m-d H:i:s');
            $token      = licGenerateToken($hwid, $expiresTs, $key);

            $existing = null;
            $st = $pdo->prepare('SELECT * FROM license_activations WHERE license_key = ? AND hwid = ? LIMIT 1');
            $st->execute([$key, $hwid]);
            $existing = $st->fetch();

            if ($existing) {
                // Повторная активация на том же устройстве — ok, already:true
                licJson([
                    'ok'         => true,
                    'already'    => true,
                    'token'      => $token,
                    'expires_at' => $expiresTs,
                    'plan'       => $v['plan'],
                ]);
            }

            $ins = $pdo->prepare(
                'INSERT INTO license_activations (license_key, hwid, email, activated_at, expires_at, status)
                 VALUES (?, ?, ?, ?, ?, "active")
                 ON CONFLICT(license_key, hwid) DO NOTHING'
            );
            $ins->execute([$key, $hwid, $email, $now, $expiresStr]);

            licJson([
                'ok'         => true,
                'token'      => $token,
                'expires_at' => $expiresTs,
                'plan'       => $v['plan'],
            ]);
        } catch (Throwable $e) {
            licLogError('activate error: ' . $e->getMessage());
            licJson(['ok' => false, 'error' => 'server_error'], 500);
        }
        break;

    /* ---------------- check ---------------- */
    case 'check':
        if ($key === '' || $hwid === '' || $tokenIn === '') {
            licJson(['ok' => false, 'error' => 'Требуются key, hwid, token'], 400);
        }
        try {
            $st = $pdo->prepare("SELECT * FROM license_activations WHERE license_key = ? AND hwid = ? AND status = 'active' LIMIT 1");
            $st->execute([$key, $hwid]);
            $row = $st->fetch();
            if (!$row) {
                licJson(['ok' => true, 'valid' => false, 'error' => 'not_activated', 'expires_at' => null, 'days_left' => 0]);
            }

            $p = licParseToken($tokenIn, $hwid, $key);
            if (!$p['ok']) {
                licLogError('check bad token: ' . $p['error']);
                licJson(['ok' => true, 'valid' => false, 'error' => $p['error'],
                         'expires_at' => null, 'days_left' => 0]);
            }

            $expiresTs = (int)$p['expires_at'];
            $valid     = time() <= $expiresTs;
            $daysLeft  = $expiresTs >= 2147483647 ? -1 : (int)floor(($expiresTs - time()) / 86400);
            licJson([
                'ok'         => true,
                'valid'      => $valid,
                'expires_at' => $expiresTs,
                'days_left'  => $daysLeft,   // -1 = бессрочно
            ]);
        } catch (Throwable $e) {
            licLogError('check error: ' . $e->getMessage());
            licJson(['ok' => false, 'error' => 'server_error'], 500);
        }
        break;

    /* ---------------- unknown ---------------- */
    default:
        licJson(['ok' => false, 'error' => 'unknown_action', 'hint' => 'action=activate|check'], 400);
}
