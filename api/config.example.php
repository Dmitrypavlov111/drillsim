<?php
/**
 * api/config.php — секреты сервера (НЕ кладите в git!). Скопируйте этот файл
 * в config.php и заполните значениями из личного кабинета Lava.top.
 */
return [
    // Единый секрет подписи ключей S7TD- (сайт + APK + EXE). ОБЯЗАТЕЛЬНО замените 'belochka'!
    // После смены секрета старые ключи перестанут работать — перевыпустите их.
    'ds_license_secret'  => 'belochka',

    // Lava.top: Public ID магазина и Secret Key (ЛК → Интеграции)
    'LAVA_PUBLIC_ID'     => '',
    'LAVA_SECRET_KEY'    => '',

    // Соли для остальных продуктов (гидравлика HYDK1, DrillSim DSK1)
    'lic_hydraulic_salt' => '',
    'lic_drillsim_salt'  => '',
];
