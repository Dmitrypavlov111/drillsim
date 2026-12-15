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
$email  = strtolower(trim((string)($data['email'] ?? '')));

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    http_response_code(400);
    echo json_encode(['ok'=>false,'error'=>'Invalid email']); exit;
}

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
        score INTEGER NOT NULL DEFAULT 0,
        total INTEGER NOT NULL DEFAULT 0,
        passed INTEGER NOT NULL DEFAULT 0,
        updated_at TEXT NOT NULL,
        UNIQUE(email, role)
    )");
} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode(['ok'=>false,'error'=>'DB error: ' . $e->getMessage()]); exit;
}

if ($action === 'save') {
    $role   = trim((string)($data['role'] ?? ''));
    $score  = (int)($data['score'] ?? 0);
    $total  = (int)($data['total'] ?? 0);
    $passed = !empty($data['passed']) ? 1 : 0;
    if (!in_array($role, ['driller','mechanic','electrician'], true)) {
        http_response_code(400);
        echo json_encode(['ok'=>false,'error'=>'Invalid role']); exit;
    }
    $stmt = $pdo->prepare("INSERT INTO exam_results (email, role, score, total, passed, updated_at)
        VALUES (?, ?, ?, ?, ?, ?)
        ON CONFLICT(email, role) DO UPDATE SET
            score = excluded.score,
            total = excluded.total,
            passed = CASE WHEN excluded.passed = 1 THEN 1 ELSE exam_results.passed END,
            updated_at = excluded.updated_at");
    $stmt->execute([$email, $role, $score, $total, $passed, gmdate('Y-m-d H:i:s')]);
    echo json_encode(['ok'=>true]); exit;
}

if ($action === 'status') {
    $stmt = $pdo->prepare("SELECT role, score, total, passed, updated_at FROM exam_results WHERE email = ?");
    $stmt->execute([$email]);
    $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);
    $result = [];
    foreach ($rows as $r) {
        $result[$r['role']] = [
            'score' => (int)$r['score'],
            'total' => (int)$r['total'],
            'passed' => (bool)$r['passed'],
            'updated_at' => $r['updated_at']
        ];
    }
    echo json_encode(['ok'=>true,'results'=>$result]); exit;
}

http_response_code(400);
echo json_encode(['ok'=>false,'error'=>'Unknown action']);
