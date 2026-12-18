<?php
/**
 * smtp_mailer.php — лёгкий SMTP-мейлер для DrillSim PRO (TASK-65, Фаза 2).
 *
 * Не требует PHPMailer/Composer: говорит по SMTP напрямую (STARTTLS или AUTH LOGIN
 * поверх TLS на 465). Все параметры читаются из api/config.php (не в git) либо из
 * переменных окружения DRILLSIM_SMTP_*.
 *
 * Использование:
 *   require_once __DIR__ . '/smtp_mailer.php';
 *   $res = sendMailSafe($to, $subject, $html);   // ['ok'=>bool,'error'=>string]
 */

declare(strict_types=1);

/**
 * Прочитать конфиг SMTP. config.php может определить константы или задать массив $SMTP_CONFIG.
 */
function smtpConfig(): array
{
    $cfgFile = __DIR__ . '/config.php';
    $fromConfig = [];
    if (is_file($cfgFile)) {
        $__smtp = include $cfgFile; // config.php может вернуть массив
        if (is_array($__smtp) && isset($__smtp['smtp'])) {
            $fromConfig = $__smtp['smtp'];
        } elseif (is_array($__smtp)) {
            $fromConfig = $__smtp;
        }
    }

    $get = function (string $key, string $default = '') use ($fromConfig): string {
        $env = getenv('DRILLSIM_SMTP_' . strtoupper($key));
        if ($env !== false && $env !== '') return $env;
        if (defined('SMTP_' . strtoupper($key))) return constant('SMTP_' . strtoupper($key));
        if (isset($fromConfig[$key])) return (string)$fromConfig[$key];
        return $default;
    };

    return [
        'host'     => $get('host', 'smtp.beget.com'),
        'port'     => (int)$get('port', '465'),
        'secure'   => $get('secure', 'ssl'),          // ssl | tls
        'user'     => $get('user'),
        'pass'     => $get('pass'),
        'from'     => $get('from'),                    // адрес отправителя (должен совпадать с user на многих хостингах)
        'fromname' => $get('fromname', 'DrillSim PRO'),
        'admin'    => $get('admin'),                   // доп. получатель заявок (опционально)
    ];
}

/**
 * Отправка письма по SMTP. Возвращает true при успехе, бросает RuntimeException при ошибке.
 */
function smtpSend(string $to, string $subject, string $htmlBody, ?array $cfg = null): bool
{
    $cfg = $cfg ?? smtpConfig();
    if ($cfg['user'] === '' || $cfg['pass'] === '' || $cfg['from'] === '') {
        throw new RuntimeException('SMTP не настроен (smtp_mailer: пустой user/pass/from).');
    }

    $errno = 0; $errstr = '';
    $prefix = ($cfg['secure'] === 'ssl') ? 'ssl://' : '';
    $sock = @stream_socket_client($prefix . $cfg['host'] . ':' . $cfg['port'], $errno, $errstr, 15);
    if (!$sock) {
        throw new RuntimeException("Не удалось подключиться к SMTP {$cfg['host']}:{$cfg['port']} — {$errstr} ({$errno})");
    }
    stream_set_timeout($sock, 15);

    $read = function () use ($sock): string {
        $data = '';
        while (($line = fgets($sock, 515)) !== false) {
            $data .= $line;
            if (strlen($line) < 4 || $line[3] !== '-') break;
        }
        return $data;
    };
    $expect = function (string $resp, int $code) use ($read): string {
        if ((int)substr($resp, 0, 3) !== $code) {
            throw new RuntimeException('SMTP ошибка (ожидался ' . $code . '): ' . trim($resp));
        }
        return $resp;
    };
    $send = function (string $cmd) use ($sock, $read) {
        fwrite($sock, $cmd . "\r\n");
        return $read();
    };

    try {
        $expect($read(), 220);
        $host = php_uname('n') ?: 'drillsim.local';
        $expect($send("EHLO {$host}"), 250);

        if ($cfg['secure'] === 'tls') {
            $expect($send('STARTTLS'), 220);
            if (!@stream_socket_enable_crypto($sock, true, STREAM_CRYPTO_METHOD_TLS_CLIENT)) {
                throw new RuntimeException('Не удалось включить STARTTLS.');
            }
            $expect($send("EHLO {$host}"), 250);
        }

        $expect($send('AUTH LOGIN'), 334);
        $expect($send(base64_encode($cfg['user'])), 334);
        $expect($send(base64_encode($cfg['pass'])), 235);

        $expect($send('MAIL FROM:<' . $cfg['from'] . '>'), 250);
        $expect($send('RCPT TO:<' . $to . '>'), 250);
        $expect($send('DATA'), 354);

        $boundary = 'drillsim-' . bin2hex(random_bytes(8));
        $headers = [
            'Date: ' . gmdate('D, d M Y H:i:s +0000'),
            'From: ' . "=?UTF-8?B?" . base64_encode($cfg['fromname']) . "?= <{$cfg['from']}>",
            'To: <' . $to . '>',
            'Subject: =?UTF-8?B?' . base64_encode($subject) . '?=',
            'MIME-Version: 1.0',
            'Content-Type: text/html; charset=UTF-8',
            'Content-Transfer-Encoding: base64',
            'Message-ID: <' . bin2hex(random_bytes(12)) . '@drillsim>',
        ];
        $message = implode("\r\n", $headers) . "\r\n\r\n" . chunk_split(base64_encode($htmlBody), 76, "\r\n");
        // Экранирование точек в начале строк (dot-stuffing) не нужен: тело base64.
        $expect($send($message . "\r\n."), 250);
        $send('QUIT');
        return true;
    } finally {
        @fclose($sock);
    }
}

/**
 * TASK-67: Fallback по портам/шифрованиям.
 * Если основной конфиг (например, порт 465 / implicit SSL) не сработал,
 * пробуем альтернативные варианты: 587 STARTTLS и 465 ssl:// через tcp-обёртку.
 * Возвращает true при успехе; если все попытки неудачны — бросает последнюю ошибку.
 */
function smtpSendWithFallback(string $to, string $subject, string $htmlBody, array $cfg): bool
{
    $attempts = [$cfg];

    // Вариант 1: порт 587 + STARTTLS (если основной конфиг не такой)
    if (!((int)$cfg['port'] === 587 && $cfg['secure'] === 'tls')) {
        $alt = $cfg;
        $alt['port'] = 587;
        $alt['secure'] = 'tls';
        $attempts[] = $alt;
    }

    // Вариант 2: порт 465 + implicit ssl через явную tcp:// обёртку stream context
    if (!((int)$cfg['port'] === 465 && $cfg['secure'] === 'ssl')) {
        $alt = $cfg;
        $alt['port'] = 465;
        $alt['secure'] = 'ssl';
        $attempts[] = $alt;
    }

    $lastError = null;
    foreach ($attempts as $i => $attempt) {
        try {
            if ($i > 0 && $attempt['secure'] === 'ssl') {
                // Явный stream context с SNI/peer_name для ssl:// подключений
                $ctx = stream_context_create(['ssl' => [
                    'verify_peer'      => false,
                    'verify_peer_name' => false,
                    'SNI_enabled'      => true,
                    'peer_name'        => $attempt['host'],
                ]]);
                return smtpSendTcp($to, $subject, $htmlBody, $attempt, $ctx);
            }
            return smtpSend($to, $subject, $htmlBody, $attempt);
        } catch (Throwable $e) {
            $lastError = $e;
            error_log('[smtp_mailer] attempt#' . $i . ' (' . $attempt['host'] . ':' . $attempt['port']
                . '/' . $attempt['secure'] . ') failed: ' . $e->getMessage());
        }
    }
    throw $lastError ?? new RuntimeException('SMTP: все попытки отправки исчерпаны.');
}

/**
 * Выполняет SMTP-сессию (AUTH LOGIN + письмо) поверх уже открытого (и зашифрованного) сокета.
 */
function smtpSession($sock, string $to, string $subject, string $htmlBody, array $cfg): bool
{
    $read = function () use ($sock): string {
        $data = '';
        while (($line = fgets($sock, 515)) !== false) {
            $data .= $line;
            if (strlen($line) < 4 || $line[3] !== '-') break;
        }
        return $data;
    };
    $expect = function (string $resp, int $code) use ($read): string {
        if ((int)substr($resp, 0, 3) !== $code) {
            throw new RuntimeException('SMTP ошибка (ожидался ' . $code . '): ' . trim($resp));
        }
        return $resp;
    };
    $send = function (string $cmd) use ($sock, $read) {
        fwrite($sock, $cmd . "\r\n");
        return $read();
    };

    try {
        $expect($read(), 220);
        $host = php_uname('n') ?: 'drillsim.local';
        $expect($send("EHLO {$host}"), 250);

        $expect($send('AUTH LOGIN'), 334);
        $expect($send(base64_encode($cfg['user'])), 334);
        $expect($send(base64_encode($cfg['pass'])), 235);

        $expect($send('MAIL FROM:<' . $cfg['from'] . '>'), 250);
        $expect($send('RCPT TO:<' . $to . '>'), 250);
        $expect($send('DATA'), 354);

        $headers = [
            'Date: ' . gmdate('D, d M Y H:i:s +0000'),
            'From: ' . "=?UTF-8?B?" . base64_encode($cfg['fromname']) . "?= <{$cfg['from']}>",
            'To: <' . $to . '>',
            'Subject: =?UTF-8?B?' . base64_encode($subject) . '?=',
            'MIME-Version: 1.0',
            'Content-Type: text/html; charset=UTF-8',
            'Content-Transfer-Encoding: base64',
            'Message-ID: <' . bin2hex(random_bytes(12)) . '@drillsim>',
        ];
        $message = implode("\r\n", $headers) . "\r\n\r\n" . chunk_split(base64_encode($htmlBody), 76, "\r\n");
        $expect($send($message . "\r\n."), 250);
        $send('QUIT');
        return true;
    } finally {
        @fclose($sock);
    }
}

/**
 * Тот же smtpSend, но соединение открывается явно через tcp:// с fallback-контекстом,
 * а TLS включается вручную (для случая, когда ssl:// поток не создаётся напрямую).
 */
function smtpSendTcp(string $to, string $subject, string $htmlBody, array $cfg, $context): bool
{
    $errno = 0; $errstr = '';
    $sock = @stream_socket_client('tcp://' . $cfg['host'] . ':' . $cfg['port'], $errno, $errstr, 15, STREAM_CLIENT_CONNECT, $context);
    if (!$sock) {
        throw new RuntimeException("Не удалось подключиться (tcp) к SMTP {$cfg['host']}:{$cfg['port']} — {$errstr} ({$errno})");
    }
    stream_set_timeout($sock, 15);
    if (!@stream_socket_enable_crypto($sock, true, STREAM_CRYPTO_METHOD_SSLv23_CLIENT)) {
        @fclose($sock);
        throw new RuntimeException("Не удалось включить TLS(SSL) на {$cfg['host']}:{$cfg['port']}");
    }
    return smtpSession($sock, $to, $subject, $htmlBody, $cfg);
}

/**
 * Безопасная обёртка: никогда не бросает наружу, возвращает массив ['ok'=>bool,'error'=>string].
 * @return array{ok:bool,error:string}
 */
function sendMailSafe(string $to, string $subject, string $htmlBody, ?string $ccAdmin = null): array
{
    try {
        if (!filter_var($to, FILTER_VALIDATE_EMAIL)) {
            return ['ok' => false, 'error' => 'Некорректный email получателя.'];
        }
        $cfg = smtpConfig();
        // TASK-68: если в api/config.php заданы плоские ключи smtp_host/smtp_user/...,
        // они имеют приоритет (на Рег.ру getenv() пустой).
        if (is_file(__DIR__ . '/config.php')) {
            $__flat = (array)(require __DIR__ . '/config.php');
            if (!empty($__flat['smtp_host']))  $cfg['host']     = (string)$__flat['smtp_host'];
            if (!empty($__flat['smtp_port']))  $cfg['port']     = (int)$__flat['smtp_port'];
            if (!empty($__flat['smtp_secure']))$cfg['secure']   = (string)$__flat['smtp_secure'];
            if (!empty($__flat['smtp_user']))  $cfg['user']     = (string)$__flat['smtp_user'];
            if (!empty($__flat['smtp_pass']))  $cfg['pass']     = (string)$__flat['smtp_pass'];
            if (!empty($__flat['from_email'])) $cfg['from']     = (string)$__flat['from_email'];
            if (!empty($__flat['from_name']))  $cfg['fromname'] = (string)$__flat['from_name'];
            if (!empty($__flat['admin_email']))$cfg['admin']    = (string)$__flat['admin_email'];
        }
        smtpSendWithFallback($to, $subject, $htmlBody, $cfg);
        if ($ccAdmin && $ccAdmin !== 'skip' && $cfg['admin'] && strcasecmp($ccAdmin, $cfg['admin']) !== 0) {
            // Копию админу — best effort, не влияет на результат
            try { smtpSend($cfg['admin'], '[DrillSim] ' . $subject, $htmlBody, $cfg); } catch (Throwable $e) {}
        }
        return ['ok' => true, 'error' => ''];
    } catch (Throwable $e) {
        error_log('[smtp_mailer] ' . $e->getMessage());
        return ['ok' => false, 'error' => 'Не удалось отправить письмо: ' . $e->getMessage()];
    }
}
