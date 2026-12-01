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
ARG1=""
ARG2=""

# Явные аргументы: --project <path> --docroot <path> --seed
# Или позиционные: 1-й аргумент = проект, 2-й = корень сайта.
while [ $# -gt 0 ]; do
    case "$1" in
        --seed) RUN_SEED=1; shift ;;
        --project) PROJECT_DIR="${2:?--project требует значение}"; shift 2 ;;
        --docroot) DOCROOT="${2:?--docroot требует значение}"; shift 2 ;;
        -*) echo "Неизвестный параметр: $1" >&2; exit 1 ;;
        *)
            if [ -z "$ARG1" ]; then ARG1="$1"
            elif [ -z "$ARG2" ]; then ARG2="$1"
            else echo "Слишком много позиционных аргументов: $1" >&2; exit 1; fi
            shift ;;
    esac
done

# Применяем позиционные аргументы (проект, затем корень сайта).
[ -n "${ARG1:-}" ] && PROJECT_DIR="$ARG1"
[ -n "${ARG2:-}" ] && DOCROOT="$ARG2"

PHP_BACKEND="$PROJECT_DIR/server/php/index.php"
DB_FILE="$PROJECT_DIR/server/data/db.json"
UPLOAD_DIR="$PROJECT_DIR/public/uploads"
DIST_DIR="$PROJECT_DIR/dist"

echo "=== Деплой PHP-бэкенда ==="
echo "Проект:      $PROJECT_DIR"
echo "Корень сайта: $DOCROOT"
echo

# 0. Документ-рут должен существовать. Если нет — создаём (если есть права).
if [ ! -d "$DOCROOT" ]; then
    echo "[i] Документ-рут не существует: $DOCROOT"
    if mkdir -p "$DOCROOT" 2>/dev/null; then
        echo "[ok] Документ-рут создан: $DOCROOT"
    else
        echo "[!] Не удалось создать $DOCROOT — проверьте права или путь." >&2
        echo "    В ISPmanager возможно нужно сначала создать каталог сайта." >&2
        exit 1
    fi
fi
# Проверка на запись.
if [ ! -w "$DOCROOT" ]; then
    echo "[!] Документ-рут недоступен для записи: $DOCROOT" >&2
    echo "    Проверьте права на каталог." >&2
    exit 1
fi
echo "[ok] Документ-рут доступен: $DOCROOT"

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

# 3b. Синхронизация статического контента из public/ в dist/.
#    Vite копирует public/ в корень dist/ при сборке. Большие ресурсы
#    (manual, images, PDF) не меняются между сборками — если их нет в dist/
#    (например, при дельтном обновлении без полной пересборки), скопируем
#    их из public/, чтобы не загружать их повторно.
PUBLIC_DIR="$PROJECT_DIR/public"
if [ -d "$PUBLIC_DIR" ]; then
    for item in manual images; do
        if [ -d "$PUBLIC_DIR/$item" ] && [ ! -d "$DIST_DIR/$item" ]; then
            echo "[i] Синхронизирую public/$item -> dist/$item"
            cp -a "$PUBLIC_DIR/$item" "$DIST_DIR/"
        fi
    done
    # PDF-справочник и другие файлы корня public/.
    if [ ! -f "$DIST_DIR/zc33s_catalog_s.pdf" ] && [ -f "$PUBLIC_DIR/zc33s_catalog_s.pdf" ]; then
        echo "[i] Синхронизирую public/zc33s_catalog_s.pdf -> dist/"
        cp -a "$PUBLIC_DIR/zc33s_catalog_s.pdf" "$DIST_DIR/"
    fi
fi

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

# 5b. Удаляем placeholder index.html из корня сайта (ISPmanager часто
#     создаёт дефолтную index.html). Иначе Apache отдаёт её вместо
#     PHP-wrapper-а на корневом пути /.
if [ -f "$DOCROOT/index.html" ]; then
    rm -f "$DOCROOT/index.html"
    echo "[i] Удалена placeholder index.html из корня сайта"
fi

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
echo "Сайт:     https://swiftsporttuning.ru/"
echo "Админка:  https://swiftsporttuning.ru/admin"
echo "Вход:     admin / (пароль из .env или seed: admin12345)"
