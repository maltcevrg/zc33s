<?php
/**
 * Точка входа PHP-бэкенда админ-панели (замена server/index.js).
 *
 * Обрабатывает:
 *   - /api/*          — JSON-API (auth, cards, articles, media, settings, health)
 *   - /uploads/*      — статика загруженных медиафайлов
 *   - APP_BASE/*      — собранный фронтенд (dist) + SPA-fallback
 *   - /               — редирект на APP_BASE/ (если APP_BASE !== '/')
 *
 * Запуск: web-сервер (ISPmanager) должен route /api/*, /uploads/* и все остальное
 * на этот файл. см. .htaccess. APP_BASE задаётся в config.php (по умолчанию '/').
 */
require_once __DIR__ . '/config.php';
require_once __DIR__ . '/helpers.php';
require_once __DIR__ . '/db.php';
require_once __DIR__ . '/auth.php';

// CORS (разрешён любой origin, как в Node-версии corsOrigin: '*').
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Headers: Authorization, Content-Type');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'OPTIONS') {
    http_response_code(204);
    exit;
}

// Кодируем путь (без query string).
$path = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH);
$path = '/' . ltrim($path, '/');

/* ----------------------------------------------------------------
 * 1. Lёгкий healthcheck.
 * ------------------------------------------------------------- */
if ($path === '/api/health') {
    json_response(['ok' => true, 'time' => now_iso()]);
}

/* ----------------------------------------------------------------
 * 2. Статика медиафайлов (загруженных через API).
 * ------------------------------------------------------------- */
if (strpos($path, UPLOAD_URL . '/') === 0) {
    $rel = substr($path, strlen(UPLOAD_URL) + 1);
    $file = UPLOAD_DIR . '/' . $rel;
    if (is_file($file)) {
        serve_static_file($file, 86400);
    }
    error_response('Файл не найден', 404);
}

/* ----------------------------------------------------------------
 * 3. API-маршруты.
 * ------------------------------------------------------------- */
if (strpos($path, '/api/') === 0) {
    route_api($path);
}

/* ----------------------------------------------------------------
 * 4. Собраный фронтенд (по APP_BASE) + SPA-fallback.
 * ------------------------------------------------------------- */
if (APP_BASE === '/') {
    // Сайт в корне домена: любой путь, не попавший в API/uploads выше,
    // относится к фронтенду.
    $isAppBase = true;
} else {
    $isAppBase = ($path === APP_BASE || $path === APP_BASE . '/'
        || strpos($path, APP_BASE . '/') === 0);
}

if ($isAppBase) {
    // Относительный путь внутри фронтенда.
    if (APP_BASE === '/') {
        $rel = $path;
    } else {
        $rel = substr($path, strlen(APP_BASE));
    }
    $rel = ltrim($rel, '/');
    // Физический файл (статика, assets, PDF-каталог).
    $file = FRONT_DIR . '/' . $rel;
    if ($rel !== '' && is_file($file)) {
        $cache = ($rel === 'index.html') ? 0 : 3600;
        serve_static_file($file, $cache);
    }
    // SPA-fallback: любая несуществующая路线 → index.html.
    $shell = FRONT_DIR . '/index.html';
    if (is_file($shell)) {
        serve_static_file($shell, 0);
    }
    error_response('Сборка не найдена. Выполните npm run build.', 404);
}

/* ----------------------------------------------------------------
 * 5. Корень → редирект на APP_BASE/ (если сайт в подкаталоге).
 * ------------------------------------------------------------- */
if ($path === '/' && APP_BASE !== '/') {
    header('Location: ' . APP_BASE . '/');
    http_response_code(302);
    exit;
}

error_response('Не найдено', 404);

/* ================================================================
 * API-маршрутизатор.
 * ================================================================ */
function route_api($path) {
    $route = substr($path, strlen('/api'));

    // ---- auth ----
    if ($route === '/auth/login' && $_SERVER['REQUEST_METHOD'] === 'POST') {
        return api_auth_login();
    }
    if ($route === '/auth/me' && $_SERVER['REQUEST_METHOD'] === 'GET') {
        $u = require_auth();
        return json_response([
            'user' => ['id' => $u['sub'], 'username' => $u['username'], 'role' => $u['role']],
        ]);
    }
    if ($route === '/auth/change-password' && $_SERVER['REQUEST_METHOD'] === 'POST') {
        return api_auth_change_password();
    }

    // ---- cards ----
    if ($route === '/cards' && $_SERVER['REQUEST_METHOD'] === 'GET') {
        return api_cards_list();
    }
    if ($route === '/cards' && $_SERVER['REQUEST_METHOD'] === 'POST') {
        require_auth();
        return api_cards_create();
    }
    if (preg_match('#^/cards/([^/]+)$#', $route, $m) && $_SERVER['REQUEST_METHOD'] === 'GET') {
        return api_cards_get($m[1]);
    }
    if (preg_match('#^/cards/([^/]+)$#', $route, $m) && $_SERVER['REQUEST_METHOD'] === 'PUT') {
        require_auth();
        return api_cards_update($m[1]);
    }
    if (preg_match('#^/cards/([^/]+)$#', $route, $m) && $_SERVER['REQUEST_METHOD'] === 'DELETE') {
        require_auth();
        return api_cards_delete($m[1]);
    }

    // ---- articles ----
    if ($route === '/articles' && $_SERVER['REQUEST_METHOD'] === 'GET') {
        return api_articles_list();
    }
    if ($route === '/articles' && $_SERVER['REQUEST_METHOD'] === 'POST') {
        require_auth();
        return api_articles_create();
    }
    if (preg_match('#^/articles/([^/]+)$#', $route, $m) && $_SERVER['REQUEST_METHOD'] === 'GET') {
        return api_articles_get($m[1]);
    }
    if (preg_match('#^/articles/([^/]+)$#', $route, $m) && $_SERVER['REQUEST_METHOD'] === 'PUT') {
        require_auth();
        return api_articles_update($m[1]);
    }
    if (preg_match('#^/articles/([^/]+)$#', $route, $m) && $_SERVER['REQUEST_METHOD'] === 'DELETE') {
        require_auth();
        return api_articles_delete($m[1]);
    }

    // ---- media ----
    if ($route === '/media' && $_SERVER['REQUEST_METHOD'] === 'GET') {
        return api_media_list();
    }
    if ($route === '/media' && $_SERVER['REQUEST_METHOD'] === 'POST') {
        require_auth();
        return api_media_upload();
    }
    if (preg_match('#^/media/([^/]+)$#', $route, $m) && $_SERVER['REQUEST_METHOD'] === 'DELETE') {
        require_auth();
        return api_media_delete($m[1]);
    }

    // ---- settings ----
    if ($route === '/settings' && $_SERVER['REQUEST_METHOD'] === 'GET') {
        return json_response(['settings' => db_load()['settings']]);
    }
    if ($route === '/settings' && $_SERVER['REQUEST_METHOD'] === 'PUT') {
        return api_settings_update();
    }

    error_response('Маршрут не найден', 404);
}

/* ================================================================
 * AUTH
 * ================================================================ */
function api_auth_login() {
    // Первый вход на сервер без seed — создаём администратора из config.
    $data = db_load();
    if (count($data['users']) === 0) {
        $data['users'][] = [
            'id' => new_id(),
            'username' => ADMIN_USERNAME,
            'passwordHash' => password_hash(ADMIN_PASSWORD, PASSWORD_DEFAULT),
            'role' => 'admin',
            'createdAt' => now_iso(),
        ];
        db_save($data);
    }
    $body = read_json_body();
    $username = isset($body['username']) ? trim((string) $body['username']) : '';
    $password = isset($body['password']) ? (string) $body['password'] : '';
    if ($username === '' || $password === '') {
        error_response('Укажите имя пользователя и пароль', 400);
    }
    $user = find_by($data['users'], 'username', $username);
    if (!$user || !password_verify($password, $user['passwordHash'])) {
        error_response('Неверные учётные данные', 401);
    }
    $token = sign_token($user);
    json_response([
        'token' => $token,
        'user' => ['id' => $user['id'], 'username' => $user['username'], 'role' => $user['role']],
    ]);
}

function api_auth_change_password() {
    $u = require_auth();
    $body = read_json_body();
    $newPassword = isset($body['newPassword']) ? (string) $body['newPassword'] : '';
    if ($newPassword === '' || strlen($newPassword) < 6) {
        error_response('Новый пароль должен быть не короче 6 символов', 400);
    }
    $data = db_load();
    $user = find_by($data['users'], 'id', $u['sub']);
    if (!$user) error_response('Пользователь не найден', 404);
    $currentPassword = isset($body['currentPassword']) ? (string) $body['currentPassword'] : '';
    if ($currentPassword !== '') {
        if (!password_verify($currentPassword, $user['passwordHash'])) {
            error_response('Текущий пароль неверен', 400);
        }
    }
    $user['passwordHash'] = password_hash($newPassword, PASSWORD_DEFAULT);
    // Найдём индекс и перезапишем.
    $idx = find_index($data['users'], 'id', $user['id']);
    if ($idx !== false) $data['users'][$idx] = $user;
    db_save($data);
    json_response(['ok' => true]);
}

/* ================================================================
 * CARDS
 * ================================================================ */
function api_cards_list() {
    $data = db_load();
    $cards = $data['cards'];
    $type = isset($_GET['type']) ? $_GET['type'] : null;
    if ($type && in_array($type, CARD_TYPES, true)) {
        $cards = array_values(array_filter($cards, function ($c) use ($type) {
            return ($c['type'] ?? '') === $type;
        }));
    }
    usort($cards, function ($a, $b) {
        $oa = $a['order'] ?? 999;
        $ob = $b['order'] ?? 999;
        if ($oa !== $ob) return $oa - $ob;
        return strcmp($a['slug'] ?? '', $b['slug'] ?? '');
    });
    json_response(['cards' => $cards]);
}

function api_cards_get($id) {
    $card = find_by(db_load()['cards'], 'id', $id);
    if (!$card) error_response('Карточка не найдена', 404);
    json_response(['card' => $card]);
}

function api_cards_create() {
    $data = db_load();
    $body = read_json_body();
    $type = $body['type'] ?? null;
    if (!in_array($type, CARD_TYPES, true)) {
        error_response('Неверный тип карточки', 400);
    }
    $header = trim((string) ($body['header'] ?? '')) ?: 'Новая карточка';
    $card = [
        'id' => new_id(),
        'type' => $type,
        'slug' => slugify($body['slug'] ?? $header, "$type-" . (count($data['cards']) + 1)),
        'header' => $header,
        'highlights' => $body['highlights'] ?? [],
        'summary' => $body['summary'] ?? '',
        'specs' => $body['specs'] ?? [],
        'power' => $body['power'] ?? '',
        'required' => $body['required'] ?? [],
        'recommended' => $body['recommended'] ?? [],
        'included' => $body['included'] ?? [],
        'variants' => $body['variants'] ?? [],
        'warranty' => $body['warranty'] ?? '',
        'tests' => $body['tests'] ?? [],
        'priceNote' => $body['priceNote'] ?? '',
        'price' => $body['price'] ?? '',
        'desc' => $body['desc'] ?? '',
        'order' => $body['order'] ?? 999,
        'en' => $body['en'] ?? [],
        'images' => $body['images'] ?? [],
        'createdAt' => now_iso(),
        'updatedAt' => now_iso(),
    ];
    $data['cards'][] = $card;
    db_save($data);
    json_response(['card' => $card], 201);
}

function api_cards_update($id) {
    $data = db_load();
    $card = find_by($data['cards'], 'id', $id);
    if (!$card) error_response('Карточка не найдена', 404);
    $body = read_json_body();
    $fields = [
        'type', 'slug', 'header', 'highlights', 'summary', 'specs', 'power',
        'required', 'recommended', 'included', 'variants', 'warranty', 'tests',
        'priceNote', 'price', 'desc', 'order', 'en', 'images',
    ];
    foreach ($fields as $f) {
        if (array_key_exists($f, $body)) $card[$f] = $body[$f];
    }
    if (!empty($body['header'])) $card['header'] = trim((string) $body['header']);
    if (!empty($body['slug'])) $card['slug'] = slugify($body['slug'], $card['slug']);
    if (!in_array($card['type'], CARD_TYPES, true)) $card['type'] = 'custom';
    $card['updatedAt'] = now_iso();
    $idx = find_index($data['cards'], 'id', $id);
    if ($idx !== false) $data['cards'][$idx] = $card;
    db_save($data);
    json_response(['card' => $card]);
}

function api_cards_delete($id) {
    $data = db_load();
    $idx = find_index($data['cards'], 'id', $id);
    if ($idx === false) error_response('Карточка не найдена', 404);
    array_splice($data['cards'], $idx, 1);
    db_save($data);
    json_response(['ok' => true]);
}

/* ================================================================
 * ARTICLES
 * ================================================================ */
function api_articles_list() {
    $data = db_load();
    $list = $data['articles'];
    $status = isset($_GET['status']) ? $_GET['status'] : null;
    if ($status !== null) {
        $list = array_values(array_filter($list, function ($a) use ($status) {
            return ($a['status'] ?? '') === $status;
        }));
    }
    usort($list, function ($a, $b) {
        return strcmp($b['updatedAt'] ?? '', $a['updatedAt'] ?? '');
    });
    json_response(['articles' => $list]);
}

function api_articles_get($slug) {
    $article = null;
    $data = db_load();
    foreach ($data['articles'] as $a) {
        if (($a['slug'] ?? '') === $slug || ($a['id'] ?? '') === $slug) {
            $article = $a;
            break;
        }
    }
    if (!$article) error_response('Статья не найдена', 404);
    json_response(['article' => $article]);
}

function api_articles_create() {
    $data = db_load();
    $body = read_json_body();
    $title = trim((string) ($body['ru']['title'] ?? $body['title'] ?? '')) ?: 'Новая статья';
    $article = [
        'id' => new_id(),
        'slug' => slugify($body['slug'] ?? $title, 'article-' . (count($data['articles']) + 1)),
        'category' => $body['category'] ?? 'general',
        'status' => $body['status'] ?? 'draft',
        'ru' => [
            'title' => $title,
            'excerpt' => $body['ru']['excerpt'] ?? '',
            'body' => $body['ru']['body'] ?? '',
        ],
        'en' => [
            'title' => $body['en']['title'] ?? '',
            'excerpt' => $body['en']['excerpt'] ?? '',
            'body' => $body['en']['body'] ?? '',
        ],
        'createdAt' => now_iso(),
        'updatedAt' => now_iso(),
    ];
    $data['articles'][] = $article;
    db_save($data);
    json_response(['article' => $article], 201);
}

function api_articles_update($id) {
    $data = db_load();
    $article = find_by($data['articles'], 'id', $id);
    if (!$article) error_response('Статья не найдена', 404);
    $body = read_json_body();
    if (!empty($body['slug'])) $article['slug'] = slugify($body['slug'], $article['slug']);
    if (!empty($body['category'])) $article['category'] = $body['category'];
    if (!empty($body['status'])) $article['status'] = $body['status'];
    if (isset($body['ru']) && is_array($body['ru'])) {
        $article['ru'] = array_merge($article['ru'] ?? [], $body['ru']);
    }
    if (isset($body['en']) && is_array($body['en'])) {
        $article['en'] = array_merge($article['en'] ?? [], $body['en']);
    }
    $article['updatedAt'] = now_iso();
    $idx = find_index($data['articles'], 'id', $id);
    if ($idx !== false) $data['articles'][$idx] = $article;
    db_save($data);
    json_response(['article' => $article]);
}

function api_articles_delete($id) {
    $data = db_load();
    $idx = find_index($data['articles'], 'id', $id);
    if ($idx === false) error_response('Статья не найдена', 404);
    array_splice($data['articles'], $idx, 1);
    db_save($data);
    json_response(['ok' => true]);
}

/* ================================================================
 * MEDIA
 * ================================================================ */
function api_media_list() {
    $media = db_load()['media'];
    usort($media, function ($a, $b) {
        return strcmp($b['createdAt'] ?? '', $a['createdAt'] ?? '');
    });
    json_response(['media' => $media]);
}

function api_media_upload() {
    if (empty($_FILES['file'])) {
        error_response('Файл не получен', 400);
    }
    $file = $_FILES['file'];
    if ($file['error'] !== UPLOAD_ERR_OK) {
        error_response('Ошибка загрузки файла', 400);
    }
    $mime = $file['type'] ?? '';
    if (!preg_match('#^image/#', $mime)) {
        error_response('Можно загружать только изображения', 400);
    }
    if ($file['size'] > 10 * 1024 * 1024) {
        error_response('Файл слишком большой (макс. 10 МБ)', 400);
    }
    $ext = strtolower(pathinfo($file['name'], PATHINFO_EXTENSION));
    if ($ext === '' || !in_array($ext, IMAGE_EXTS, true)) $ext = 'jpg';
    $filename = new_id() . '.' . $ext;
    $target = UPLOAD_DIR . '/' . $filename;
    if (!is_dir(UPLOAD_DIR)) @mkdir(UPLOAD_DIR, 0775, true);
    if (!move_uploaded_file($file['tmp_name'], $target)) {
        error_response('Не удалось сохранить файл', 500);
    }
    $record = [
        'id' => new_id(),
        'filename' => $filename,
        'originalName' => $file['name'],
        'url' => UPLOAD_URL . '/' . $filename,
        'mime' => $mime,
        'size' => $file['size'],
        'alt' => isset($_POST['alt']) ? (string) $_POST['alt'] : '',
        'createdAt' => now_iso(),
    ];
    $data = db_load();
    $data['media'][] = $record;
    db_save($data);
    json_response(['media' => $record], 201);
}

function api_media_delete($id) {
    $data = db_load();
    $idx = find_index($data['media'], 'id', $id);
    if ($idx === false) error_response('Файл не найден', 404);
    $record = $data['media'][$idx];
    $filePath = UPLOAD_DIR . '/' . ($record['filename'] ?? '');
    if (is_file($filePath)) @unlink($filePath);
    array_splice($data['media'], $idx, 1);
    db_save($data);
    json_response(['ok' => true]);
}

/* ================================================================
 * SETTINGS
 * ================================================================ */
function api_settings_update() {
    require_auth();
    $data = db_load();
    $body = read_json_body();
    foreach (SETTING_KEYS as $key) {
        if (array_key_exists($key, $body)) {
            $data['settings'][$key] = $body[$key];
        }
    }
    db_save($data);
    json_response(['settings' => $data['settings']]);
}

/* ================================================================
 * Static file serving
 * ================================================================ */
function serve_static_file($file, $maxAge) {
    if (!is_file($file)) {
        error_response('Файл не найден', 404);
    }
    $ext = strtolower(pathinfo($file, PATHINFO_EXTENSION));
    $types = [
        'html' => 'text/html; charset=utf-8',
        'js' => 'application/javascript; charset=utf-8',
        'mjs' => 'application/javascript; charset=utf-8',
        'css' => 'text/css; charset=utf-8',
        'json' => 'application/json; charset=utf-8',
        'png' => 'image/png',
        'jpg' => 'image/jpeg',
        'jpeg' => 'image/jpeg',
        'gif' => 'image/gif',
        'webp' => 'image/webp',
        'avif' => 'image/avif',
        'svg' => 'image/svg+xml',
        'ico' => 'image/x-icon',
        'woff' => 'font/woff',
        'woff2' => 'font/woff2',
        'ttf' => 'font/ttf',
        'pdf' => 'application/pdf',
        'map' => 'application/json; charset=utf-8',
    ];
    $mime = $types[$ext] ?? 'application/octet-stream';
    header('Content-Type: ' . $mime);
    if ($maxAge > 0) header('Cache-Control: public, max-age=' . $maxAge);
    else header('Cache-Control: no-cache');
    readfile($file);
    exit;
}
