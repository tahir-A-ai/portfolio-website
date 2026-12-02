# Tahir Ali — Portfolio

Personal portfolio with a blog and a contact form.

| Part | Stack | Folder |
| --- | --- | --- |
| Website | Next.js 16 (App Router, TypeScript), CSS Modules, WebGL hero | [`frontend/`](frontend/README.md) |
| API & admin | Django 5.2, Django REST Framework, Unfold admin, SQLite (PostgreSQL-ready) | [`backend/`](backend/README.md) |

Blog posts, projects and contact messages live in the Django database and are managed from the admin panel. The website reads them through a small JSON API.

## Project structure

```
Portfolio Website/
├── backend/                 Django project (API + admin)
│   ├── config/              settings (base / development / production), URLs, WSGI/ASGI
│   ├── apps/
│   │   ├── blog/            Post model, API, admin
│   │   ├── projects/        Project, highlights and key numbers
│   │   ├── contact/         Contact messages, spam protection, email notifications
│   │   └── core/            health check, pagination, seed content and command
│   ├── requirements.txt
│   └── .env.example
├── frontend/                Next.js website
│   ├── src/
│   │   ├── app/             routes: /, /blog, /blog/[slug], 404
│   │   ├── components/      layout, home sections, projects, blog, contact, ui
│   │   └── lib/             API clients, types, static content, WebGL shader
│   ├── tests/               Playwright end-to-end and visual tests
│   ├── public/resume/       downloadable résumé
│   └── .env.example
└── Context/                 source CVs (not used by the site)
```

## Run it locally

Requirements: Python 3.11+, Node.js 20+.

**1. Backend** (first time)

```powershell
cd backend
python -m venv .venv
.venv\Scripts\pip install -r requirements.txt
copy .env.example .env            # then set DJANGO_SECRET_KEY
.venv\Scripts\python manage.py migrate
.venv\Scripts\python manage.py seed_content      # starter projects + 3 draft posts
.venv\Scripts\python manage.py createsuperuser
```

**2. Frontend** (first time)

```powershell
cd frontend
npm install
copy .env.example .env.local
```

**3. Start both** (two terminals)

```powershell
# terminal 1
cd backend;  .venv\Scripts\python manage.py runserver 127.0.0.1:8000

# terminal 2
cd frontend; npm run dev
```

- Website: http://localhost:3000
- Admin panel: http://127.0.0.1:8000/admin/
- API: http://127.0.0.1:8000/api/

## Publishing a blog post

1. Open the admin panel → **Blog posts** → **Add**.
2. Write the body in Markdown, pick a type (Essay, Note or Update), set **Status: Published**.
3. Save. The post appears on the site within about a minute (pages are cached and refresh every minute).

Projects work the same way under **Projects**. Featured projects show first; the rest load with **More projects**. Contact form messages arrive under **Contact messages**.

## Tests

```powershell
# backend
cd backend;  .venv\Scripts\python manage.py test apps

# frontend (both servers running)
cd frontend
npm run lint
npm run typecheck
npm run test:e2e           # Chrome, Microsoft Edge and a mobile viewport
npm run test:visual        # screenshots of every section → tests/visual/captures/
```
