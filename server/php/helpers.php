<?php
/**
 * Общие вспомогательные функции: ответы, чтение JSON, идентификаторы,
 * base64url для JWT, slugify.
 */

/** Отдаёт JSON-ответ и завершает скрипт. */
function json_response($data, $status = 200) {
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

/** Отдаёт JSON-ошибку и завершает скрипт. */
function error_response($message, $status = 400) {
    json_response(['error' => $message], $status);
}

/** Читает JSON-тело запроса в виде массива. */
function read_json_body() {
    $raw = file_get_contents('php://input');
    if ($raw === '' || $raw === false) return [];
    $data = json_decode($raw, true);
    return is_array($data) ? $data : [];
}

/** Текущее время в ISO-8601 (как new Date().toISOString()). */
function now_iso() {
    return date('c', time());
}

/** Генерирует короткий уникальный идентификатор (как newId() в Node). */
function new_id() {
    return strtoupper(bin2hex(random_bytes(4)) . substr(bin2hex(random_bytes(3)), 0, 4));
}

/** Находит элемент в массиве по значению ключа. */
function find_by($arr, $key, $val) {
    foreach ($arr as $item) {
        if (($item[$key] ?? null) === $val) return $item;
    }
    return null;
}

/** Находит индекс элемента в массиве по значению ключа. */
function find_index($arr, $key, $val) {
    foreach ($arr as $i => $item) {
        if (($item[$key] ?? null) === $val) return $i;
    }
    return false;
}

/** Base64URL-encode (для JWT). */
function b64url_encode($data) {
    return rtrim(strtr(base64_encode($data), '+/', '-_'), '=');
}

/** Base64URL-decode (для JWT). */
function b64url_decode($str) {
    $str = strtr($str, '-_', '+/');
    switch (strlen($str) % 4) {
        case 2: $str .= '=='; break;
        case 3: $str .= '='; break;
    }
    return base64_decode($str);
}

/**
 * Приведение строки к безопасному slug (кириллица транслитерируется).
 * Воспроизводит server/utils/slugify.js.
 */
function slugify($input, $fallback = 'item') {
    $ru = [
        'а' => 'a', 'б' => 'b', 'в' => 'v', 'г' => 'g', 'д' => 'd', 'е' => 'e',
        'ё' => 'e', 'ж' => 'zh', 'з' => 'z', 'и' => 'i', 'й' => 'j', 'к' => 'k',
        'л' => 'l', 'м' => 'm', 'н' => 'n', 'о' => 'o', 'п' => 'p', 'р' => 'r',
        'с' => 's', 'т' => 't', 'у' => 'u', 'ф' => 'f', 'х' => 'h', 'ц' => 'c',
        'ч' => 'ch', 'ш' => 'sh', 'щ' => 'sch', 'ъ' => '', 'ы' => 'y', 'ь' => '',
        'э' => 'e', 'ю' => 'yu', 'я' => 'ya',
    ];
    $s = strtolower(trim((string) $input));
    $s = strtr($s, $ru);
    $s = preg_replace('/[^a-z0-9]+/', '-', $s);
    $s = trim($s, '-');
    return $s !== '' ? $s : $fallback;
}
