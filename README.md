# Правовой Пилигрим

## О проекте
Премиальный SEO-сайт для юридического проекта «Правовой Пилигрим» (г. Астрахань), специализирующегося на банкротстве физических лиц и списании долгов.

## Технологический стек
- **Backend:** Django + Django REST Framework + PostgreSQL + Redis
- **Frontend:** Next.js 16.4 (App Router) + Tailwind CSS + Framer Motion
- **Инфраструктура:** Docker Compose

## Как запустить локально

Пошаговая инструкция, включая Podman и запуск без Docker: [docs/LOCAL_START.md](docs/LOCAL_START.md).
При первом запуске через Docker:

```bash
cp --update=none .env.example .env
docker compose up --build
```

После готовности backend в другом терминале инициализируйте оформление новой базы:

```bash
docker compose exec backend uv run python manage.py prepare_redesign --publish
docker compose exec backend uv run python manage.py createsuperuser
```

Сайт: http://localhost:3000. API и админка: http://localhost:8001/admin/.
В существующей базе сначала сделайте резервную копию и следуйте инструкции релиза.

## Контент и выпуск

- [Редактирование контента в админке](docs/ADMIN_CONTENT.md)
- [SEO: возможности и настройка](docs/SEO.md)
- [Доработка SEO перед пушем](docs/SEO_RELEASE_2026-11-16.md)
- [Аудит готовности нового дизайна](docs/RELEASE_READINESS_2026-11-15.md)
- [Первый релиз на test.piligrim30.ru и откат](docs/TEST_RELEASE.md)
- [Общие правила обновления существующего сервера](docs/DEPLOYMENT.md)
