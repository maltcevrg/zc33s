#!/usr/bin/env bash
#
# Деплой PHP-бэкенда на виртуальный хостинг (ISPmanager).
#
# Стратегия: в корне сайта (document root) размещается тонкий wrapper
# index.php, который require-ет реальный бэкенд по абсолютному пути
# (тому, где лежит проект). Это работает даже если документ-рут сайта
# (/www/swiftsporttuning.ru) отличается от каталога проекта
# (/var/www/u3750251/data/zc33s).
#
# Использование:
#   bash scripts/deploy-php.sh [PROJECT_DIR] [DOCROOT] [--seed]
#
# По умолчанию:
#   PROJECT_DIR = текущий каталог (репозиторий)
#   DOCROOT     = /www/swiftsporttuning.ru
#   --seed      = выполнить php seed.php (если БД пуста)
#
set -euo pipefail

PROJECT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
DOCROOT="/www/swiftsporttuning.ru"
RUN_SEED=0

while [ $# -gt 0 ]; do
    case "$1" in
        --seed) RUN_SEED=1; shift ;;
        -*) echo "Неизвестный параметр: $1" >&2; exit 1 ;;
        *)
            if [ "$DOCROOT" = "/www/swiftsporttuning.ru" ] && [ "$1" != "$DOCROOT" ]; then
                DOCROOT="$1"; shift
            else
                PROJECT_DIR="$1"; shift
            fi
            ;;
    esac
done

PHP_BACKEND="$PROJECT_DIR/server/php/index.php"
DB_FILE="$PROJECT_DIR/server/data/db.json"
UPLOAD_DIR="$PROJECT_DIR/public/uploads"
DIST_DIR="$PROJECT_DIR/dist"

echo "=== Деплой PHP-бэкенда ==="
echo "Проект:      $PROJECT_DIR"
echo "Корень сайта: $DOCROOT"
echo

# 1. Проверка PHP-бэкенда.
if [ ! -f "$PHP_BACKEND" ]; then
    echo "[!] Не найден $PHP_BACKEND" >&2
    exit 1
fi
echo "[ok] PHP-бэкенд: $PHP_BACKEND"

# 2. Проверка PHP-интерпретатора.
if ! command -v php >/dev/null 2>&1; then
    echo "[!] PHP не найден в PATH." >&2
    echo "    Включите обработчик PHP для сайта в ISPmanager (уже есть PHP FastCGI 8.3)." >&2
    exit 1
fi
echo "[ok] PHP доступен: $(php -r 'echo PHP_VERSION;')"

# 3. Проверка собранного фронтенда.
if [ ! -f "$DIST_DIR/index.html" ]; then
    echo "[!] Не собран фронтенд: $DIST_DIR/index.html" >&2
    echo "    Выполните 'npm run build' и повторите." >&2
    exit 1
fi
echo "[ok] Фронтенд: $DIST_DIR"

# 4. Создание wrapper-файла index.php в корне сайта.
cat > "$DOCROOT/index.php" <<EOF
<?php
/**
 * Wrapper: перенаправляет все запросы в PHP-бэкенд по абсолютному пути.
 * Авто-сгенерирован scripts/deploy-php.sh.
 */
require '$PROJECT_DIR/server/php/index.php';
EOF
chmod 0644 "$DOCROOT/index.php"
echo "[ok] Wrapper записан: $DOCROOT/index.php"

# 5. Создание .htaccess (фронт-контроллер) в корне сайта.
cat > "$DOCROOT/.htaccess" <<'EOF'
# Фронт-контроллер PHP-бэкенда (авто-сгенерирован scripts/deploy-php.sh).
<IfModule mod_rewrite.c>
    RewriteEngine On
    RewriteBase /

    # Физически существующие файлы и каталоги — отдаём как есть.
    RewriteCond %{REQUEST_FILENAME} -f [OR]
    RewriteCond %{REQUEST_FILENAME} -d
    RewriteRule ^ - [L]

    # Все остальное → wrapper index.php (обрабатывает API, статику, SPA).
    RewriteRule ^ index.php [L]
</IfModule>
EOF
chmod 0644 "$DOCROOT/.htaccess"
echo "[ok] .htaccess записан: $DOCROOT/.htaccess"

# 6. Проверка БД.
if [ ! -f "$DB_FILE" ]; then
    if [ "$RUN_SEED" = "1" ]; then
        echo "[i] БД не найдена, выполняю seed..."
        php "$PROJECT_DIR/server/php/seed.php"
    else
        echo "[!] БД не найдена: $DB_FILE" >&2
        echo "    Запустите 'php $PROJECT_DIR/server/php/seed.php' для инициализации." >&2
    fi
else
    echo "[ok] БД: $DB_FILE"
fi

# 7. Проверка медиа-папки.
mkdir -p "$UPLOAD_DIR"
echo "[ok] Медиа-папка: $UPLOAD_DIR"

echo
echo "=== Деплой завершён ==="
echo "Сайт:     https://swiftsporttuning.ru/zc33s/"
echo "Админка:  https://swiftsporttuning.ru/zc33s/admin"
echo "Вход:     admin / (пароль из .env или seed: admin12345)"
