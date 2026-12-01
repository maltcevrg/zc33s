<?php
/**
 * Авторизация: подпись и проверка JWT (замена server/auth.js).
 * Используется только HMAC-SHA256 — без внешних зависимостей.
 */
require_once __DIR__ . '/config.php';
require_once __DIR__ . '/helpers.php';

/** Подписывает payload в JWT (HS256). */
function sign_token($user) {
    // Заголовок в порядке jsonwebtoken (Node) для переносимости токенов.
    $header = ['alg' => 'HS256', 'typ' => 'JWT'];
    $payload = [
        'sub' => $user['id'],
        'username' => $user['username'],
        'role' => $user['role'],
        'iat' => time(),
        'exp' => time() + TOKEN_TTL,
    ];
    $h = b64url_encode(json_encode($header));
    $p = b64url_encode(json_encode($payload));
    $sig = hash_hmac('sha256', "$h.$p", JWT_SECRET, true);
    return "$h.$p." . b64url_encode($sig);
}

/** Проверяет JWT и возвращает payload или null. */
function verify_token($token) {
    if (!is_string($token)) return null;
    $parts = explode('.', $token);
    if (count($parts) !== 3) return null;
    list($h, $p, $s) = $parts;
    $expected = b64url_encode(hash_hmac('sha256', "$h.$p", JWT_SECRET, true));
    if (!hash_equals($expected, $s)) return null;
    $payload = json_decode(b64url_decode($p), true);
    if (!is_array($payload)) return null;
    if (isset($payload['exp']) && $payload['exp'] < time()) return null;
    return $payload;
}

/**
 * Требует валидный JWT в заголовке Authorization: Bearer <token>.
 * При успехе возвращает payload, при ошибке — отдаёт 401 и завершает.
 * @return array
 */
function require_auth() {
    $header = '';
    // На Apache+FastCGI заголовок Authorization часто бывает в
    // REDIRECT_HTTP_AUTHORIZATION или через getallheaders().
    if (isset($_SERVER['HTTP_AUTHORIZATION'])) {
        $header = $_SERVER['HTTP_AUTHORIZATION'];
    } elseif (isset($_SERVER['REDIRECT_HTTP_AUTHORIZATION'])) {
        $header = $_SERVER['REDIRECT_HTTP_AUTHORIZATION'];
    } elseif (function_exists('getallheaders')) {
        $all = getallheaders();
        $lower = array_change_key_case($all, CASE_LOWER);
        if (isset($lower['authorization'])) $header = $lower['authorization'];
    }
    $token = preg_match('/^Bearer\s+/i', $header) ? substr($header, 7) : null;
    $payload = $token ? verify_token($token) : null;
    if (!$payload) {
        error_response('Требуется авторизация', 401);
    }
    return $payload;
}
