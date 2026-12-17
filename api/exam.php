<?php
declare(strict_types=1);
header('Content-Type: application/json; charset=UTF-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if (($_SERVER['REQUEST_METHOD'] ?? '') === 'OPTIONS') { http_response_code(204); exit; }
if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    http_response_code(405);
    echo json_encode(['ok'=>false,'error'=>'Method not allowed']); exit;
}

$raw = file_get_contents('php://input') ?: '{}';
$data = json_decode($raw, true) ?: [];
$action = $data['action'] ?? '';

$dataDir = __DIR__ . '/data';
if (!is_dir($dataDir)) @mkdir($dataDir, 0775, true);
$dbFile = $dataDir . '/users.sqlite';

try {
    $pdo = new PDO('sqlite:' . $dbFile);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    $pdo->exec('PRAGMA journal_mode = WAL;');
    $pdo->exec("CREATE TABLE IF NOT EXISTS exam_results (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        email TEXT NOT NULL,
        role TEXT NOT NULL,
        fio TEXT DEFAULT '',
        score INTEGER NOT NULL DEFAULT 0,
        total INTEGER NOT NULL DEFAULT 0,
        passed INTEGER NOT NULL DEFAULT 0,
        cert_number TEXT DEFAULT '',
        cert_issued_at TEXT DEFAULT '',
        updated_at TEXT NOT NULL,
        UNIQUE(email, role)
    )");
    try { $pdo->exec("ALTER TABLE exam_results ADD COLUMN fio TEXT DEFAULT ''"); } catch (Throwable $e) {}
    try { $pdo->exec("ALTER TABLE exam_results ADD COLUMN cert_number TEXT DEFAULT ''"); } catch (Throwable $e) {}
    try { $pdo->exec("ALTER TABLE exam_results ADD COLUMN cert_issued_at TEXT DEFAULT ''"); } catch (Throwable $e) {}
} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode(['ok'=>false,'error'=>'DB error: ' . $e->getMessage()]); exit;
}

// TASK-66: уникальный номер формата DS-{DRIL|MECH|ELEC}-{YEAR}-{8HEX}
function generateCertNumber(string $role, ?PDO $pdo = null): string {
    $codes = ['driller'=>'DRIL','mechanic'=>'MECH','electrician'=>'ELEC'];
    $code = $codes[$role] ?? 'CERT';
    $year = gmdate('Y');
    for ($i = 0; $i < 10; $i++) {
        $hex = strtoupper(bin2hex(random_bytes(4))); // 8 hex символов
        $num = "DS-{$code}-{$year}-{$hex}";
        if ($pdo !== null) {
            try {
                $chk = $pdo->prepare("SELECT 1 FROM exam_results WHERE cert_number = ? LIMIT 1");
                $chk->execute([$num]);
                if (!$chk->fetchColumn()) return $num;
                continue;
            } catch (Throwable $e) { return $num; }
        }
        return $num;
    }
    return "DS-{$code}-{$year}-" . strtoupper(bin2hex(random_bytes(4)));
}

if ($action === 'save') {
    $email = strtolower(trim((string)($data['email'] ?? '')));
    $role  = trim((string)($data['role'] ?? ''));
    $fio   = mb_substr(trim((string)($data['fio'] ?? '')), 0, 200);
    $score = (int)($data['score'] ?? 0);
    $total = (int)($data['total'] ?? 0);
    $passed = !empty($data['passed']) ? 1 : 0;

    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        http_response_code(400); echo json_encode(['ok'=>false,'error'=>'Invalid email']); exit;
    }
    if (!in_array($role, ['driller','mechanic','electrician'], true)) {
        http_response_code(400); echo json_encode(['ok'=>false,'error'=>'Invalid role']); exit;
    }

    $now = gmdate('Y-m-d H:i:s');
    $certNumber = $passed ? generateCertNumber($role, $pdo) : '';

    $stmt = $pdo->prepare("INSERT INTO exam_results (email, role, fio, score, total, passed, cert_number, cert_issued_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(email, role) DO UPDATE SET
            fio = CASE WHEN excluded.fio != '' THEN excluded.fio ELSE exam_results.fio END,
            score = excluded.score,
            total = excluded.total,
            passed = CASE WHEN excluded.passed = 1 THEN 1 ELSE exam_results.passed END,
            cert_number = CASE WHEN (exam_results.cert_number IS NULL OR exam_results.cert_number = '') AND excluded.passed = 1 THEN excluded.cert_number ELSE exam_results.cert_number END,
            cert_issued_at = CASE WHEN (exam_results.cert_issued_at IS NULL OR exam_results.cert_issued_at = '') AND excluded.passed = 1 THEN excluded.cert_issued_at ELSE exam_results.cert_issued_at END,
            updated_at = excluded.updated_at");
    $stmt->execute([$email, $role, $fio, $score, $total, $passed, $passed ? $certNumber : '', $passed ? $now : '', $now]);

    echo json_encode(['ok'=>true, 'cert_number' => $passed ? $certNumber : '']); exit;
}

if ($action === 'status') {
    $email = strtolower(trim((string)($data['email'] ?? '')));
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        http_response_code(400); echo json_encode(['ok'=>false,'error'=>'Invalid email']); exit;
    }

    $stmt = $pdo->prepare("SELECT id, role, fio, score, total, passed, cert_number, cert_issued_at, updated_at FROM exam_results WHERE email = ?");
    $stmt->execute([$email]);
    $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);

    $result = [];
    foreach ($rows as $r) {
        if ($r['passed'] && empty($r['cert_number'])) {
            $num = generateCertNumber($r['role'], $pdo);
            $upd = $pdo->prepare("UPDATE exam_results SET cert_number = ?, cert_issued_at = COALESCE(NULLIF(cert_issued_at,''), ?) WHERE id = ?");
            $upd->execute([$num, $r['updated_at'], $r['id']]);
            $r['cert_number'] = $num;
            if (empty($r['cert_issued_at'])) $r['cert_issued_at'] = $r['updated_at'];
        }
        $result[$r['role']] = [
            'score' => (int)$r['score'],
            'total' => (int)$r['total'],
            'passed' => (bool)$r['passed'],
            'fio' => $r['fio'] ?? '',
            'cert_number' => $r['cert_number'] ?? '',
            'cert_issued_at' => $r['cert_issued_at'] ?? '',
            'updated_at' => $r['updated_at']
        ];
    }
    echo json_encode(['ok'=>true,'results'=>$result]); exit;
}

if ($action === 'verify') {
    $cert = trim((string)($data['cert'] ?? ''));
    if ($cert === '') {
        http_response_code(400); echo json_encode(['ok'=>false,'error'=>'Certificate number is required']); exit;
    }

    $stmt = $pdo->prepare("SELECT email, role, fio, score, total, passed, cert_number, cert_issued_at, updated_at FROM exam_results WHERE cert_number = ? AND passed = 1 LIMIT 1");
    $stmt->execute([$cert]);
    $row = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$row) {
        echo json_encode(['ok'=>false,'error'=>'Certificate not found']); exit;
    }

    $roleTitles = [
        'driller' => 'Бурильщик СВП',
        'mechanic' => 'Механик СВП',
        'electrician' => 'Электрик ЧРП'
    ];

    echo json_encode(['ok'=>true, 'cert' => [
        'number' => $row['cert_number'],
        'fio' => $row['fio'] ?: 'Выпускник DrillSim',
        'role' => $row['role'],
        'role_title' => $roleTitles[$row['role']] ?? $row['role'],
        'issued_at' => $row['cert_issued_at'] ?: $row['updated_at'],
        'score' => (int)$row['score'],
        'total' => (int)$row['total']
    ]]); exit;
}

http_response_code(400);
echo json_encode(['ok'=>false,'error'=>'Unknown action']);
