<?php
/**
 * Конфигурация PHP-бэкенда админ-панели (замена server/index.js + server/config.js).
 * Значения переопределяются через переменные окружения (ISPmanager) или файл .env.
 */

// Загружаем .env, если он есть (в корне проекта или рядом с php-каталогом).
function zc33s_load_env() {
    $candidates = [
        dirname(dirname(__FILE__)) . '/.env',   // корень проекта (как Node)
        dirname(__FILE__) . '/.env',            // рядом с php-файлами
    ];
    foreach ($candidates as $envFile) {
        if (!is_file($envFile)) continue;
        foreach (file($envFile, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES) as $line) {
            $line = trim($line);
            if ($line === '' || $line[0] === '#') continue;
            if (strpos($line, '=') === false) continue;
            list($k, $v) = explode('=', $line, 2);
            $k = trim($k);
            $v = trim($v);
            $v = trim($v, "\"'");
            if (getenv($k) === false) putenv("$k=$v");
        }
        break;
    }
}
zc33s_load_env();

// Корень проекта (server/php/config.php → server/php → server → корень).
// Совпадает с layout Node-версии, поэтому PHP и Node могут использовать
// одну db.json и один uploads/.
define('PROJECT_ROOT', dirname(dirname(dirname(__FILE__))));

// Базовый префикс сайта (frontend лежит в FRONT_DIR и отдаётся по APP_BASE).
// '/' — сайт в корне домена; '/zc33s' — в подкаталоге.
define('APP_BASE', getenv('APP_BASE') ?: '/');

// Файл базы данных (JSON). По умолчанию server/data/db.json (как в Node-версии).
define('DB_FILE', getenv('DB_FILE') ?: PROJECT_ROOT . '/server/data/db.json');

// Папка загруженных медиафайлов и их публичный URL.
define('UPLOAD_DIR', getenv('UPLOAD_DIR') ?: PROJECT_ROOT . '/public/uploads');
define('UPLOAD_URL', getenv('UPLOAD_URL') ?: '/uploads');

// Корень собранного фронтенда (vite build → index.html + assets).
define('FRONT_DIR', getenv('FRONT_DIR') ?: PROJECT_ROOT . '/dist');

// Секрет подписи JWT и учётные записи администратора (по умолчанию).
define('JWT_SECRET', getenv('JWT_SECRET') ?: 'zc33s-admin-dev-secret-change-me');
define('ADMIN_USERNAME', getenv('ADMIN_USERNAME') ?: 'admin');
define('ADMIN_PASSWORD', getenv('ADMIN_PASSWORD') ?: 'admin12345');

// Время жизни токена (12 часов, как в Node-версии).
define('TOKEN_TTL', 12 * 3600);

// Допустимые типы карточек.
define('CARD_TYPES', ['tuning', 'custom']);

// Ключи настроек, которые разрешено изменять через API.
define('SETTING_KEYS', [
    'telegramUrl', 'ctaLabel', 'catalogDisclaimer', 'privacyNote',
    'priceLabel', 'priceFallback', 'priceNote', 'productPriceNote',
    'importantNote', 'importantTitle', 'powerNote', 'powerCalcNote',
    'powerTestNote', 'powerTestTitle', 'consultationsTitle',
    'siteTitle', 'siteDescription', 'ogImage',
]);

// Расширения, считающиеся изображениями.
define('IMAGE_EXTS', ['jpg', 'jpeg', 'png', 'webp', 'gif', 'avif']);
