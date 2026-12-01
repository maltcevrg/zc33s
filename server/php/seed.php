<?php
/**
 * Первичное заполнение базы данных (замена node server/seed.js).
 *  - учётная запись администратора;
 *  - карточки товаров из TuningCards/ и CustomCards/ (текст + изображения);
 *  - настройки сайта (значения уже в defaults db.php, которые соответствуют
 *    siteConfig.js — пустые поля заполняются из них).
 * Запуск: php server/php/seed.php (идемпотентен — не дублирует уже добавленное).
 */
require_once __DIR__ . '/config.php';
require_once __DIR__ . '/helpers.php';
require_once __DIR__ . '/db.php';

$IMG_EXT = ['jpg', 'jpeg', 'png', 'webp', 'gif', 'avif'];
$copiedImages = 0;

/**
 * Разбирает текст card.txt в модель (аналог server/utils/cardParser.js).
 */
function parse_card_text($text) {
    $FIELDS = ['HEADER', 'HIGHLIGHTS', 'SUMMARY', 'SPECS', 'POWER', 'REQUIRED',
        'RECOMMENDED', 'INCLUDED', 'VARIANTS', 'WARRANTY', 'TESTS', 'PRICE_NOTE',
        'PRICE', 'ORDER', 'DESC'];
    $LIST_FIELDS = ['HIGHLIGHTS', 'SPECS', 'REQUIRED', 'RECOMMENDED', 'INCLUDED', 'VARIANTS', 'TESTS'];

    $result = [];
    $lines = preg_split('/\r\n|\r|\n/', (string) $text);
    $current = null;
    $buffer = [];
    $flush = function () use (&$current, &$buffer, &$result, $LIST_FIELDS) {
        if ($current === null) return;
        $value = rtrim(implode("\n", $buffer));
        $key = strtolower($current);
        if (in_array($current, $LIST_FIELDS, true)) {
            $result[$key] = array_values(array_filter(array_map('trim', preg_split('/\n/', $value)), function ($s) {
                return $s !== '';
            }));
        } elseif ($current === 'ORDER') {
            $n = (int) $value;
            $result['order'] = is_numeric($value) ? $n : null;
        } else {
            $result[$key] = $value;
        }
        $buffer = [];
    };

    foreach ($lines as $line) {
        if (preg_match('/^([A-Z_]+)\s*-\s*(.*)$/', $line, $m) && in_array($m[1], $FIELDS, true)) {
            $flush();
            $current = $m[1];
            $buffer = [$m[2]];
        } elseif ($current !== null) {
            $buffer[] = $line;
        }
    }
    $flush();
    return $result;
}

/** Импортирует карточки из каталога (TuningCards/CustomCards). */
function import_cards_from($directory, $type) {
    global $IMG_EXT, $copiedImages;
    $base = PROJECT_ROOT . '/' . $directory;
    if (!is_dir($base)) return;

    $folders = array_values(array_filter(scandir($base), function ($f) use ($base) {
        return is_dir($base . '/' . $f);
    }));
    sort($folders);

    foreach ($folders as $folderName) {
        $folderPath = $base . '/' . $folderName;
        // Текстовая карточка.
        $text = '';
        foreach (scandir($folderPath) as $entry) {
            if (is_file($folderPath . '/' . $entry) && strtolower(pathinfo($entry, PATHINFO_EXTENSION)) === 'txt') {
                $text = file_get_contents($folderPath . '/' . $entry);
                break;
            }
        }
        $parsed = parse_card_text($text);

        // Копируем изображения в публичную медиабиблиотеку.
        $images = [];
        $imgDir = $folderPath . '/images';
        if (is_dir($imgDir)) {
            $files = array_values(array_filter(scandir($imgDir), function ($f) use ($imgDir, $IMG_EXT) {
                return is_file($imgDir . '/' . $f) && in_array(strtolower(pathinfo($f, PATHINFO_EXTENSION)), $IMG_EXT, true);
            }));
            sort($files);
            foreach ($files as $idx => $file) {
                $ext = strtolower(pathinfo($file, PATHINFO_EXTENSION));
                $newName = slugify($folderName) . '-' . $type . '-' . ($idx + 1) . '.' . $ext;
                $target = UPLOAD_DIR . '/' . $newName;
                if (!is_dir(UPLOAD_DIR)) @mkdir(UPLOAD_DIR, 0775, true);
                if (copy($imgDir . '/' . $file, $target)) {
                    $copiedImages++;
                    $images[] = [
                        'id' => new_id(),
                        'url' => UPLOAD_URL . '/' . $newName,
                        'alt' => $parsed['header'] ?? $folderName,
                        'order' => $idx + 1,
                    ];
                }
            }
        }

        $data = db_load();
        $data['cards'][] = [
            'id' => new_id(),
            'type' => $type,
            'slug' => slugify($folderName, "$type-" . (count($data['cards']) + 1)),
            'header' => $parsed['header'] ?? $folderName,
            'highlights' => $parsed['highlights'] ?? [],
            'summary' => $parsed['summary'] ?? '',
            'specs' => $parsed['specs'] ?? [],
            'power' => $parsed['power'] ?? '',
            'required' => $parsed['required'] ?? [],
            'recommended' => $parsed['recommended'] ?? [],
            'included' => $parsed['included'] ?? [],
            'variants' => $parsed['variants'] ?? [],
            'warranty' => $parsed['warranty'] ?? '',
            'tests' => $parsed['tests'] ?? [],
            'priceNote' => $parsed['price_note'] ?? '',
            'price' => $parsed['price'] ?? '',
            'desc' => $parsed['desc'] ?? '',
            'order' => $parsed['order'] ?? 999,
            'en' => [],
            'images' => $images,
            'createdAt' => now_iso(),
            'updatedAt' => now_iso(),
        ];
        db_save($data);
    }
}

echo "Запуск заполнения базы данных...\n";

// 1. Администратор по умолчанию.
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
    echo "Создан администратор: " . ADMIN_USERNAME . " / " . ADMIN_PASSWORD . "\n";
} else {
    echo "Администратор уже есть (" . count($data['users']) . "), пропускаем.\n";
}

// 2. Карточки товаров.
$data = db_load();
if (count($data['cards']) === 0) {
    import_cards_from('TuningCards', 'tuning');
    import_cards_from('CustomCards', 'custom');
    $data = db_load();
    echo "Импортировано карточек: " . count($data['cards']) . ", изображений: $copiedImages\n";
} else {
    echo "Карточки уже есть (" . count($data['cards']) . "), пропускаем импорт.\n";
}

// 3. Настройки сайта (пустые поля уже заполнены defaults в db.php).
echo "Настройки сайта заполнены значениями по умолчанию.\n";

db_save(db_load());
echo "Заполнение базы данных завершено.\n";
