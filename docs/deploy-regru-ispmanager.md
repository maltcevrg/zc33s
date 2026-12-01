# Развёртывание на reg.ru (панель ISPmanager)

Сайт и админ-панель — это приложение с бэкендом и базой данных. Фронтенд — собранный
Vite (`dist/`), бэкенд — JSON-API. Доступны **два бэкенда**:

- **PHP** (рекомендуется для этого хостинга) — `server/php/`. Размещается как
  обычный PHP-сайт через документ-рут и `.htaccess`. **Не требует Node.js.**
- **Node.js** (Express) — `server/index.js`. Для хостинга с модулем Node.js.

> На этом хостинге (виртуальный хостинг ISPmanager) **нет Node.js**, поэтому
> основной путь — **PHP-бэкенд**. Фронтенд и API-интерфейс у обоих бэкендов одинаковы,
> поэтому выбор бэкенда не влияет на функциональность админ-панели.

> **Важно: не пытайтесь запускать `npm run build` на сервере.** На хостинге нет
> современного Node.js (системный Node старый и не поддерживает ESM/Vite), и сборка
> Vite падает (WebAssembly OOM, нет swap). Сборку делайте **локально** (или где есть
> Node 22) и переносите готовый `dist/`. Скрипт `scripts/deploy-php.sh` проверяет
> наличие `dist/`, но не собирает его.

## Что нужно на сервере

Обязательные файлы проекта (без `node_modules` и `.git`):

- `package.json`, `package-lock.json`, `vite.config.js`
- `server/` (весь каталог: `php/`, `data/db.json`, `utils/`)
- `dist/` (собранный фронтенд — `npm run build`)
- `public/` (с фото и PDF-каталогом, `uploads/` для медиа)
- `src/`, `images/`, `TuningCards/`, `CustomCards/`

`node_modules/` не нужен на сервере, если используется **PHP-бэкенд** (браузер и PHP
обслуживают всё без Node). Node нужен только для сборки `dist/` и, если выбрали
Node-бэкенд, для его запуска.

## Путь А: PHP-бэкенд (рекомендуется, не нужен Node на сервере)

### Подготовка (один раз)

1. Соберите фронтенд **один раз** (локально или где есть Node 22):
   ```bash
   npm run build      # создаёт dist/
   ```
2. Скопируйте проект на сервер в каталог, например `/var/www/u3750251/data/zc33s`
   (Файловый менеджер или git). `dist/`, `server/`, `public/` должны лежать там.

   **Лёгкий вариант (рекомендуется при обновлении):** большие статические ресурсы
   (`dist/manual/`, `dist/images/`, `dist/zc33s_catalog_s.pdf`) — это копии `public/`,
   которые не меняются между сборками и уже есть в репозитории. Заливайте только
   изменённую часть сборки (HTML-оболочки + JS/CSS bundles, обычно ~5 МБ), а тяжёлые
   каталоги скопирует на сервере после `git pull` — скрипт `scripts/deploy-php.sh`
   автоматически синхронизирует `public/manual`, `public/images` и PDF в `dist/`,
   если их там нет.
3. Создайте БД и заполните её (именно так заполняется `server/data/db.json`):
   ```bash
   php server/php/seed.php
   ```
   Это создаёт администратора (`admin` / `admin12345` по умолчанию), импортирует
   карточки из `TuningCards/` и `CustomCards/` (с изображениями) и заполнит настройки.

### Запуск

Панель ISPmanager отдаёт сайт как обычный PHP-сайт. В свойствах сайта:

- **Обработчик:** PHP (у вас уже включён FastCGI Apache, PHP 8.3).
- **Документ-рут (корневая директория):** каталог сайта, например `/www/swiftsporttuning.ru`.

Разместите в документ-руте два файла (скрипт `scripts/deploy-php.sh` делает это
автоматически, см. ниже):

- **`index.php`** — тонкий wrapper, который `require`-ет бэкенд по абсолютному пути:
  ```php
  <?php require '/var/www/u3750251/data/zc33s/server/php/index.php';
  ```
- **`.htaccess`** — фронт-контроллер:
  ```apache
  <IfModule mod_rewrite.c>
      RewriteEngine On
      RewriteBase /
      RewriteCond %{REQUEST_FILENAME} -f [OR]
      RewriteCond %{REQUEST_FILENAME} -d
      RewriteRule ^ - [L]
      RewriteRule ^ index.php [L]
  </IfModule>
  ```

**Автоматическая настройка** — запустите скрипт из проекта:
```bash
bash scripts/deploy-php.sh /var/www/u3750251/data/zc33s /www/swiftsporttuning.ru --seed
```
Он проверит `dist/` и `db.json`, создаст `index.php`-wrapper и `.htaccess` в корне сайта,
по необходимости запустит seed.

### Секреты

Задайте `JWT_SECRET` и пароль администратора через файл `.env` в корне проекта
(или переменные окружения сайта в ISPmanager). Скопируйте пример:
```bash
cp .env.example .env
# отредактируйте .env: JWT_SECRET=<длинная случайная строка>, ADMIN_PASSWORD=<пароль>
```

### Проверка

- Сайт: `https://swiftsporttuning.ru/`
- Админка: `https://swiftsporttuning.ru/admin`
- Вход: `admin` / пароль из `.env` (по умолчанию `admin12345`).

### Обновление

1. `git pull`
2. Пересоберите фронтенд: `npm run build`
3. Замените файлы (или снова `bash scripts/deploy-php.sh ...`).
4. **Не удаляйте `server/data/db.json`** — это ваши данные.

## Путь Б: Node.js-бэкенд (если хостинг поддерживает Node)

Требуется **Node.js 22+** на сервере и включенный модуль Node.js в ISPmanager.

1. В терминале:
   ```bash
   npm ci
   npm run build
   npm run seed
   ```
2. В ISPmanager включите **Node.js** для сайта и настройте приложение:
   - **Версия Node.js:** 22.x
   - **Файл запуска:** `server/index.js` (или `npm run serve`)
   - **Порт:** `3001`
   - **Переменные окружения:** `JWT_SECRET`, `ADMIN_PASSWORD`, `NODE_ENV=production`
3. Нажмите **«Старт»**. Панель проксирует домен на порт процесса.

## После запуска (любой бэкенд)

- Войдите в админку (`/admin`) и проверьте разделы.
- База данных — `server/data/db.json` (в `.gitignore`). **Делайте бэкап**, не затирайте
  при обновлении кода.
- Публичные страницы карточек откатываются на встроенные данные, если API недоступен.
- Сайт размещён в **корне домена** (`base: '/'`). Если нужен подкаталог
  (например, `/zc33s/`), измените `base` в `vite.config.js` на `'/zc33s/'` и `APP_BASE`
  в бэкенде, затем пересоберите.

## Примечания

- PHP-бэкенд читает `server/data/db.json` и `public/uploads/` по абсолютным путям из
  `server/php/config.php` (переопределяются переменными `DB_FILE`, `UPLOAD_DIR`,
  `FRONT_DIR` в `.env`).
- Если документ-рут сайта совпадает с корнем проекта (проект в `/www/swiftsporttuning.ru`),
  wrapper не нужен — достаточно `.htaccess` в корне проекта.
- bcrypt-хэш пароля администратора совместен между Node (`bcryptjs`) и PHP
  (`password_verify`), поэтому БД можно переиспользовать без перезаседания.
