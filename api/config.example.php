<?php
/**
 * api/config.php — РЕАЛЬНЫЕ секреты сервера drillsim.ru (единый организм:
 * сайт + DrillSim PRO + TDS-11SA Гидравлика + S7 TD Studio).
 *
 * ВНИМАНИЕ: файл содержит секреты. На хостинге установите права 640/600,
 * в git репозитории он НЕ должен появляться (см. .gitignore).
 */
return [
    /* ---------- Почта (SMTP Яндекс) ---------- */
    'smtp_host'   => 'ssl://smtp.yandex.ru',
    'smtp_port'   => 465,
    'smtp_user'   => 'support@drillsim.ru',
    'smtp_pass'   => 'ssccowtbneadzwba',
    'from_email'  => 'support@drillsim.ru',
    'from_name'   => 'DrillSim PRO',
    'admin_email' => 'support@drillsim.ru',

    'admin_key'    => '50e9920b9ec6d1459272963e78146c3c',
    'code_ttl_sec' => 900,

    /* ---------- Секреты подписи лицензионных ключей ---------- */
    // DrillSim PRO (DSK1-)
    'lic_drillsim_salt'  => 'DRILLSIM-PRO-TDS11SA-V1-89A4F2C1E7',
    // S7 TD Studio (S7TD-) — единый секрет для сайта и приложений APK/EXE
    'ds_license_secret'  => 'belochka',
    'lic_s7_app_id'      => 'S7_TD_STUDIO_V1',
    'lic_s7_secret'      => 'belochka',
    // TDS-11SA Гидравлика (HYDK1-)
    'lic_hydraulic_salt' => 'DRILLSIM-HYD-TDS11SA-V1-74B9E3D2A5',

    /* ---------- Lava.top ---------- */
    'LAVA_PUBLIC_ID'     => 'cf528d4c-869b-4495-a5fe-5370e3b51f6a',
    'LAVA_SECRET_KEY'    => 'n4axuuzVCsYfn9m97rf1UTTSkfQSCz7zJ5mzeRP0BVBjVNFD1LhmKzRZie1t6TT8',
    'lava_public_id'     => 'cf528d4c-869b-4495-a5fe-5370e3b51f6a',
    'lava_secret_key'    => 'n4axuuzVCsYfn9m97rf1UTTSkfQSCz7zJ5mzeRP0BVBjVNFD1LhmKzRZie1t6TT8',
    'lava_webhook_key'   => '742bd3f131793bd6f22bcda7a99a79b8c448ec5b',
];
