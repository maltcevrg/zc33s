<?php
/**
 * Слой базы данных: файловая JSON-БД (замена lowdb в server/db.js).
 * Сохраняет данные в data/db.json с блокировкой файла для избежания
 * разрывов при одновременной записи.
 */
require_once __DIR__ . '/config.php';

/**
 * Загружает БД из файла (или создаёт с defaults, если файла нет).
 * @return array
 */
function db_load() {
    $defaults = [
        'users' => [],
        'settings' => [
            'telegramUrl' => 'https://t.me/+1hplL5z7qHo4Nzdi',
            'ctaLabel' => 'Обсудить конфигурацию',
            'catalogDisclaimer' =>
                'Сайт является информационным каталогом проекта Swift Sport Tuning. Технические характеристики, описания, варианты конфигураций и ориентировочные цены приведены для предварительного ознакомления. Сайт не оформляет заказы и не принимает платежи. Кнопка связи предназначена для консультаций.',
            'privacyNote' => '',
            'priceLabel' => 'Ориентировочная стоимость',
            'priceFallback' => 'Справочная цена не указана',
            'priceNote' => '',
            'productPriceNote' => '',
            'importantNote' => '',
            'importantTitle' => 'Важно',
            'powerNote' => '',
            'powerCalcNote' => '',
            'powerTestNote' => '',
            'powerTestTitle' => 'Результат тестового автомобиля',
            'siteTitle' => 'Swift Sport Tuning',
            'siteDescription' => 'Тюнинг, компоненты и база знаний по Suzuki Swift Sport ZC33S.',
            'ogImage' => '/images/main_page-1920.jpg',
            'consultationsTitle' => 'Консультации и информация о компонентах',
        ],
        'cards' => [],
        'articles' => [],
        'media' => [],
        '_initialized' => true,
    ];

    if (!is_file(DB_FILE)) {
        return $defaults;
    }
    $raw = file_get_contents(DB_FILE);
    $data = json_decode($raw, true);
    if (!is_array($data)) return $defaults;
    // Убедимся, что все ключи присутствуют (для новых полей).
    foreach ($defaults as $k => $v) {
        if (!array_key_exists($k, $data)) $data[$k] = $v;
    }
    return $data;
}

/**
 * Сохраняет БД в файл с блокировкой.
 * @param array $data
 */
function db_save($data) {
    $dir = dirname(DB_FILE);
    if (!is_dir($dir)) @mkdir($dir, 0775, true);
    $fp = fopen(DB_FILE, 'c');
    if (!$fp) {
        http_response_code(500);
        echo json_encode(['error' => 'Не удалось записать базу данных'], JSON_UNESCAPED_UNICODE);
        exit;
    }
    if (flock($fp, LOCK_EX)) {
        ftruncate($fp, 0);
        rewind($fp);
        fwrite($fp, json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_PRETTY_PRINT));
        flock($fp, LOCK_UN);
    }
    fclose($fp);
}
