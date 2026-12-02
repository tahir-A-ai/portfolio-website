# Backend — Django API & admin

Django 5.2 + Django REST Framework. Serves the public JSON API used by the website and the admin panel (Unfold theme) used to manage content.

## Setup

```powershell
python -m venv .venv
.venv\Scripts\pip install -r requirements.txt
copy .env.example .env
.venv\Scripts\python -c "from django.core.management.utils import get_random_secret_key as k; print(k())"
#   paste the result into .env as DJANGO_SECRET_KEY='...'
.venv\Scripts\python manage.py migrate
.venv\Scripts\python manage.py seed_content
.venv\Scripts\python manage.py createsuperuser
.venv\Scripts\python manage.py runserver 127.0.0.1:8000
```

`manage.py` uses `config.settings.development`. WSGI/ASGI default to `config.settings.production`.

## Apps

| App | What it holds |
| --- | --- |
| `apps.blog` | `Post`: title, slug, type (essay/note/update), excerpt, Markdown body, optional cover image, draft/published status, publish date. Reading time is calculated. |
| `apps.projects` | `Project` plus inline `ProjectHighlight` ("What I did") and `ProjectMetric` (key numbers). Card illustration, featured flag, order. |
| `apps.contact` | `ContactMessage` with honeypot spam trap, per-IP rate limit and optional email notification. |
| `apps.core` | Health check, shared pagination, slug helper, `seed_content` command and seed data. |

## API

| Method | Path | Notes |
| --- | --- | --- |
| GET | `/api/health/` | `{"status": "ok"}` |
| GET | `/api/posts/` | Published posts, newest first. `?page=`, `?page_size=` (max 50), `?kind=essay\|note\|update` |
| GET | `/api/posts/<slug>/` | One published post with Markdown `body` and `previous` / `next` |
| GET | `/api/projects/` | Published projects, featured first, 4 per page |
| GET | `/api/projects/<slug>/` | One project |
| POST | `/api/contact/` | `{name, email, message, website}`; `website` is the honeypot and must be empty. Limited to `CONTACT_THROTTLE_RATE` (default 5/hour) per IP. |

Drafts and posts with a future publish date are never returned.

## Content

- `python manage.py seed_content` creates or updates the starter projects and the three draft posts in `apps/core/seed/`.
- `python manage.py seed_content --keep-existing` only adds missing items and never overwrites your edits.

## Email notifications

Messages are always saved. To also get an email for each one, set `CONTACT_NOTIFY_EMAIL`, `EMAIL_HOST_USER` and `EMAIL_HOST_PASSWORD` (a Gmail App Password) in `.env`.

## PostgreSQL

Set `DATABASE_URL=postgres://user:password@host:5432/dbname` in `.env`, install a driver (`pip install "psycopg[binary]"`), then run `migrate`.

## Tests

```powershell
.venv\Scripts\python manage.py test apps
```
