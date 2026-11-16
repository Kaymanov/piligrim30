# Первый релиз нового дизайна на test.piligrim30.ru

Это инструкция для выполнения релиза, а не запись о выполненном деплое.
Подтверждённое состояние и результаты проверок: [отчёт](RELEASE_READINESS_2026-11-15.md).
Рабочий проект: `/opt/piligrim30`, Compose project `piligrim30`, база и media остаются на месте.
Основной домен и общий Xray/VPN в этот релиз не переключаются.

## 1. Исходники и образы

После коммита и пуша дождаться зелёного Release checks в GitHub Actions.
Собрать пакет из проверенного рабочего дерева:

```bash
python3 deploy/package-release.py \
  --base-ref f1b12d855efa80248538b88fcd5dc2e966d56f43 \
  --output ../.local-preview/releases/RELEASE_ID
```

Пакет включает `source.tar.gz`, `manifest.json`, `release-info.json`, `SHA256SUMS`.
Если HEAD сервера изменился, сначала повторить аудит и построить manifest от нового HEAD.
Передать пакет в отдельный каталог сервера, проверить SHA256SUMS и распаковать
исходники в его подкаталог `source`. Рабочую папку сайта на этом шаге не менять.
Проверить свободное место: при аудите свободно лишь около 4,8 ГБ. Старые рабочие
образы и volume не удалять ради сборки; при нехватке места сначала обеспечить место.

Дальнейшие примеры выполняются на сервере в одной bash-сессии. Подставить реальные
каталоги, release tag и каталог финальной резервной копии:

```bash
LIVE=/opt/piligrim30
RELEASE=/opt/piligrim-releases/RELEASE_ID
BACKUPS=/opt/piligrim-backups
export PILIGRIM_RELEASE_TAG=redesign-RELEASE_ID
old=(docker compose --project-directory "$LIVE" -p piligrim30 -f "$LIVE/docker-compose.yml")
new=(docker compose --project-directory "$LIVE" -p piligrim30 \
  -f "$LIVE/docker-compose.yml" -f "$RELEASE/source/deploy/compose.release.yml")
umask 077
(cd "$RELEASE" && sha256sum --check SHA256SUMS)
docker build --network host -f "$RELEASE/source/docker/backend/Dockerfile" \
  -t "piligrim30-backend:$PILIGRIM_RELEASE_TAG" "$RELEASE/source"
docker build --network host -f "$RELEASE/source/docker/frontend/Dockerfile" \
  -t "piligrim30-frontend:$PILIGRIM_RELEASE_TAG" "$RELEASE/source"
```

Не выводить `docker compose config` или содержимое `.env` в общий журнал.
Используется существующий `.env`; локальный файл поверх него не копируется.
Проверить `SITE_URL=https://test.piligrim30.ru`, DEBUG=false, secure cookies,
доверенные proxy CIDR, CSRF hosts и доступность внутренних адресов.
Сохранить точные ID старых backend/celery/frontend образов из `docker inspect`;
назначить им rollback-теги и подготовить аналогичный Compose overlay с этими тегами.

## 2. Бэкап и репетиция на копии базы

Создать приватный BACKUPS вне LIVE (права 0700). До установки выполнить:

```bash
bash "$RELEASE/source/deploy/backup.sh" "$LIVE" "$BACKUPS"
```

Скрипт напечатает путь копии, проверит pg_dump, архив кода/media/.env/Nginx и SHA-256.
В PostgreSQL создать **отдельную временную базу** и восстановить туда этот dump.
На новом backend-образе с временным POSTGRES_URL применить миграции и
`prepare_redesign --dry-run --publish`, затем `prepare_redesign --publish`.
Переменную подключения передавать приватным env-файлом 0600, не аргументом с паролем.
Временный контейнер не должен наследовать рабочие volume, Celery и боевой Redis.
Сравнить записи услуг/статей/кейсов/контактов и число старых заявок с исходной копией.
Не продолжать при ошибке восстановления, миграции или изменении старых данных.
Эта репетиция на реальном дампе VPS ещё не выполнена; локальные 59 тестов её не заменяют.

## 3. Переключение с контролем данных

Проверить, что действующий Nginx использует `.maintenance` именно этого проекта
и возвращает 503 при его наличии. Сохранить конфигурацию, выполнить `nginx -t`.
Не заменять конфигурацию Nginx/Xray целиком шаблоном из репозитория.

1. Включить обслуживание: создать `$LIVE/.maintenance`, проверить внешний 503.
2. Остановить celery_worker; дождаться завершения уже начатых запросов/задач.
3. Записать UTC-момент отсечения старых заявок и снять fingerprint через старый backend:

```bash
"${old[@]}" stop celery_worker
date -u +%Y-%m-%dT%H:%M:%SZ > "$RELEASE/legacy-leads-before.txt"
"${old[@]}" exec -T backend uv run python - \
  < "$RELEASE/source/deploy/data-fingerprint.py" > "$RELEASE/data-before.json"
"${old[@]}" stop backend
bash "$RELEASE/source/deploy/backup.sh" "$LIVE" "$BACKUPS"
```

Последняя копия — финальная: приложение уже не пишет в БД/media. PostgreSQL и Redis
остаются работающими. Сохранить напечатанный каталог копии в журнале релиза.
Frontend остановить перед заменой кода. Проверить новый ключ Django:

```bash
python3 "$RELEASE/source/deploy/rotate-django-secret.py" --env-file "$LIVE/.env"
python3 "$RELEASE/source/deploy/rotate-django-secret.py" --env-file "$LIVE/.env" \
  --backup-root "$BACKUPS" --apply
"${old[@]}" stop frontend
python3 "$RELEASE/source/deploy/apply-code.py" "$LIVE" "$RELEASE/source" \
  "$RELEASE/manifest.json" "$RELEASE/rollback-code"
"${new[@]}" run --rm --no-deps backend uv run python manage.py migrate --noinput
"${new[@]}" run --rm --no-deps backend uv run python manage.py prepare_redesign --dry-run --publish
"${new[@]}" run --rm --no-deps backend uv run python manage.py prepare_redesign --publish
"${new[@]}" up -d --no-deps --no-build backend celery_worker frontend
```

Смена ключа требуется из-за обнаруженного W009; скрипт сохраняет приватную копию
и не выводит значение. Сессии могут потребовать повторного входа. Пароли БД/почты,
API-ключи и остальные настройки не заменяются.
Новые обязательные столбцы имеют DB-defaults для совместимости со старым кодом.
Entrypoint повторяет `migrate` безопасно и собирает Django static.

Сравнить данные **до намеренного удаления старых заявок**:

```bash
docker cp "$RELEASE/data-before.json" piligrim_backend:/tmp/redesign-data-before.json
"${new[@]}" exec -T backend uv run python /app/deploy/data-fingerprint.py \
  --baseline /tmp/redesign-data-before.json > "$RELEASE/data-after.json"
```

Ненулевой exit code требует проверки и останавливает релиз. Сравниваются прежние
столбцы таблиц и медиа; новые homepage/служебные Django-записи допустимы.

После успешного сравнения старых данных создать первоначальные SEO-настройки:

```bash
"${new[@]}" exec -T backend uv run python manage.py prepare_seo --dry-run
"${new[@]}" exec -T backend uv run python manage.py prepare_seo
```

Это намеренно добавляет одну SEOConfiguration из существующих контактов и не
перезаписывает настройки редактора. На тестовом домене индексация и счётчики
по-прежнему закрыты окружением, даже если поля аналитики заполнены.

## 4. Старые заявки и приёмка

Владелец подтвердил, что старые заявки не нужны. После успешного сравнения и
проверенного бэкапа выполнить сначала подсчёт, затем отдельную очистку:

```bash
LEAD_CUTOFF=$(cat "$RELEASE/legacy-leads-before.txt")
"${new[@]}" exec -T backend uv run python manage.py clear_legacy_leads --before "$LEAD_CUTOFF"
"${new[@]}" exec -T backend uv run python manage.py clear_legacy_leads --before "$LEAD_CUTOFF" --apply
```

Команда удаляет только заявки, созданные раньше cutoff. Новые заявки сохраняются.
Разница fingerprint таблицы leads после этого ожидаема и должна совпасть с отчётом очистки.

Под обслуживанием проверить напрямую локальные 3000/8001: главную, услугу,
статью, кейс, изображение, админку, форму CSRF и логи. Проверить `check --deploy`:
W009 должен исчезнуть; W008 компенсируется реальным HTTP → HTTPS Nginx,
HSTS (W004) требует отдельного решения для HTTPS-контура.
Через админку проверить черновик → preview → publish, изменение опубликованной
услуги/документа и SEO. Не публиковать временные тестовые тексты на VPS.

После успешной внутренней проверки удалить только созданный файл `.maintenance`
и повторить приёмку через HTTPS: robots `Disallow: /`, meta noindex, canonical
основного домена (canonical на тесте также указывает на piligrim30.ru), sitemap, реальный 404, внутренний 301/302 с query, админка,
заявка с согласиями, отказ запроса без CSRF. Порты 3000/8001 недоступны извне.
Зафиксировать release tag, образы, версию главной и результаты в приватном журнале.

## 5. Откат

При ошибке оставить/вернуть обслуживание и остановить только приложения.
Вернуть старые файлы из `rollback-code/previous-code.tar.gz`; удалить только пути,
у которых `before: null` в сохранённом manifest. Вернуть точные старые образы
через подготовленный rollback overlay, сохранив project name/volume/mounts.

**Сохранить текущую БД с добавочными миграциями и DB-defaults, новые заявки,
media и новый Django SECRET_KEY.** Откат старого кода проверен на запись заявок
после миграции. Бэкап всей БД нужен для аварийного восстановления, но его нельзя
автоматически восстановить поверх новых заявок. Старый .env целиком не возвращать:
это вернёт слабый ключ и может затереть новые настройки.

Не выполнять `down -v`, `flush`, `git reset --hard`, `git clean`, `rsync --delete`
или обратные миграции на рабочей БД. После отката повторить приёмку и снять обслуживание.

## Локальные проверки перед следующим релизом

Дополнительная браузерная SEO-проверка описана в [SEO_RELEASE_2026-11-16.md](SEO_RELEASE_2026-11-16.md).

GitHub workflow проверяет PostgreSQL + Redis, миграции, Django tests, helper tests,
TypeScript, ESLint, npm audit, production build и границы пакета исходников.
Для полного браузерного прогона подготовлены `deploy/release-smoke-fixtures.py`
и `frontend/scripts/release-admin-smoke.mjs`. Они рассчитаны только на изолированную
PostgreSQL `piligrim_release_test` на `127.0.0.1:55445` и production-контейнеры
за локальным Nginx `127.0.0.1:3106`. Fixture запускается через `manage.py shell`
с передачей файла на stdin; smoke — через Node с установленным Playwright/Chromium
(при необходимости путь модуля задаётся `PLAYWRIGHT_MODULE`).
Fixture намеренно проверяет имя/адрес/порт БД и отказывается работать с VPS.
