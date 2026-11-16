# Локальный запуск проекта

Проект находится в `~/MyProjects/piligrim30_newDisegn/piligrim30`.
Ниже описан локальный режим разработки: Django использует `core.dev_settings`
и SQLite, а Next.js работает с автоматическим обновлением страниц.
Docker, PostgreSQL и Redis для этого режима не нужны.

## Адреса

- Сайт: http://localhost:3000
- Админка Django: http://localhost:8001/admin/
- API настроек SEO: http://localhost:8001/api/v1/seo/configuration/

Нужны Python 3.12+ и Node.js 22.13+ с npm (production-образ использует Node 22). На текущем компьютере уже есть
Python-окружение `.local-preview/venv` и база `.local-preview/db.sqlite3`
в корне репозитория, рядом с папкой `piligrim30`.

## Если проект уже работает в фоне

Ранее запущенные локальные серверы работают как пользовательские службы systemd.
Проверить их состояние:

```bash
systemctl --user status piligrim-local-backend piligrim-local-frontend --no-pager
```

Перезапустить:

```bash
systemctl --user restart piligrim-local-backend piligrim-local-frontend
```

Посмотреть логи:

```bash
journalctl --user -u piligrim-local-backend -u piligrim-local-frontend -n 100 -f
```

Остановить:

```bash
systemctl --user stop piligrim-local-frontend piligrim-local-backend
```

Эти службы временные: автозапуск после перезагрузки не настроен. После остановки
они могут исчезнуть из systemd. Если появляется `Unit not found`, запустите
серверы в терминалах по инструкции ниже. Перед ручным запуском остановите
фоновые службы, чтобы освободить порты `3000` и `8001`.

## Подготовка

Выполните из папки проекта. Существующий `.env` сохранится:

```bash
cd ~/MyProjects/piligrim30_newDisegn/piligrim30
if [ ! -f .env ]; then
  cp .env.example .env
fi
```

При первом запуске или после изменения `package-lock.json` установите зависимости
фронтенда:

```bash
cd ~/MyProjects/piligrim30_newDisegn/piligrim30/frontend
npm ci
```

## Терминал 1: бэкенд

```bash
cd ~/MyProjects/piligrim30_newDisegn/piligrim30
export DJANGO_SETTINGS_MODULE=core.dev_settings
export PILIGRIM_DEV_DB="$(pwd)/../.local-preview/db.sqlite3"
cd backend

../../.local-preview/venv/bin/python manage.py migrate --noinput
../../.local-preview/venv/bin/python manage.py prepare_redesign --publish
../../.local-preview/venv/bin/python manage.py runserver 127.0.0.1:8001
```

Оставьте терминал открытым. Сначала дождитесь запуска Django, затем запускайте
фронтенд. `PILIGRIM_DEV_DB` сохраняет данные между запусками в существующей
локальной базе. Без этой переменной настройки используют другую базу в `/tmp`.

По умолчанию загруженные файлы хранятся в `/tmp/piligrim-redesign-media`.
Для постоянного хранения можно перед запуском Django задать
`PILIGRIM_DEV_MEDIA` с абсолютным путём к собственной папке. При смене пути
существующие файлы нужно перенести туда отдельно.

Если готового Python-окружения нет, установите инструмент `uv` и создайте окружение
по файлу зависимостей проекта:

```bash
cd ~/MyProjects/piligrim30_newDisegn/piligrim30/backend
uv sync --frozen
```

В этом случае во всех командах бэкенда замените
`../../.local-preview/venv/bin/python` на `uv run python`, сохранив переменные
`DJANGO_SETTINGS_MODULE` и `PILIGRIM_DEV_DB` из примера выше. Если папки
`.local-preview` ещё нет, создайте её в корне репозитория перед миграциями.
Новая SQLite-база создастся автоматически; существующий контент в неё не переносится.

## Терминал 2: фронтенд

```bash
cd ~/MyProjects/piligrim30_newDisegn/piligrim30/frontend
INTERNAL_API_URL=http://127.0.0.1:8001/api/v1 \
PILIGRIM_LOCAL_PREVIEW=1 \
npm run dev -- --webpack --hostname 127.0.0.1 --port 3000
```

Откройте http://localhost:3000. `INTERNAL_API_URL` задаёт адрес Django для
серверных запросов Next.js. `PILIGRIM_LOCAL_PREVIEW=1` включает локальное
проксирование `/api/` и `/media/`; также разрешает демонстрационные карточки
там, где они предусмотрены интерфейсом и нет опубликованного контента.

Для остановки серверов нажмите `Ctrl+C` в каждом терминале.

## Доступ в админку

Если локального администратора ещё нет, создайте его в отдельном терминале:

```bash
cd ~/MyProjects/piligrim30_newDisegn/piligrim30
export DJANGO_SETTINGS_MODULE=core.dev_settings
export PILIGRIM_DEV_DB="$(pwd)/../.local-preview/db.sqlite3"
cd backend
../../.local-preview/venv/bin/python manage.py createsuperuser
```

Затем войдите на http://localhost:8001/admin/.

Порядок изменения и публикации контента: [ADMIN_CONTENT.md](ADMIN_CONTENT.md).
Команда `prepare_redesign --publish` нужна для первой инициализации: уже
опубликованную главную и её черновики повторный запуск не меняет.

## Проверка и частые ошибки

Проверить API и главную страницу:

```bash
curl -I http://127.0.0.1:8001/api/v1/seo/configuration/
curl -I http://127.0.0.1:3000/
```

Оба адреса должны возвращать `200 OK`.

- **`ECONNREFUSED 127.0.0.1:8001`, `fetch failed`, главная возвращает 500.**
  Бэкенд недоступен. Проверьте терминал Django или логи фоновой службы,
  дождитесь успешного запуска на `8001` и обновите страницу. Главная запрашивает
  SEO-настройки у API, поэтому ей нужен работающий бэкенд.
- **`EADDRINUSE` или `port is already in use`.** Порт занят другим сервером.
  Остановите ранее запущенные фоновые службы или процесс в другом терминале.
  Не запускайте одновременно контейнеры и локальные серверы на одинаковых портах.
- **`No such file or directory` для Python.** Проверьте путь к окружению
  `.local-preview/venv` либо используйте вариант с `uv sync --frozen`.
- **Изменения админки не видны на сайте.** Проверьте, что админка и Django
  используют одну и ту же `PILIGRIM_DEV_DB`. Для главной страницы также нужна
  публикация изменений в CMS.

В этом режиме почта сохраняется в памяти, кеш работает в процессе Django,
а задачи Celery выполняются синхронно. Настройки предназначены для локальной
разработки; проверку реальной почты, Redis и фонового воркера выполняют отдельно.
