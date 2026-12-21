# AiMantra API

Django + Django REST Framework + PostgreSQL backend for the AiMantra site: CMS content and version history, contact enquiries and emails (Gmail SMTP), career applications with CV upload, image uploads and the superadmin session. See the root [README](../README.md) for the whole project.

## Run it

From this folder:

```bash
python -m venv .venv
.venv\Scripts\activate            # macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
copy .env.example .env            # macOS/Linux: cp .env.example .env, then fill in the values
python manage.py migrate          # create the tables
python manage.py db_seed          # site content, mail templates, superadmin
python manage.py runserver   # API on http://localhost:8000/api (health: /api/health)
```

## Commands

| Command | What it does |
|---------|--------------|
| `python manage.py migrate` | Apply the pending Django migrations (each app's `migrations/` folder) |
| `python manage.py makemigrations` | Create a migration after you change a model |
| `python manage.py db_seed` | Add missing content sections, the default mail templates and the superadmin; never overwrites edits |
| `python manage.py db_seed --reset` | Overwrite every section with the bundled content |
| `python manage.py create_superadmin` | Create the superadmin, or reset its password, from `SUPERADMIN_EMAIL` / `SUPERADMIN_PASSWORD` |
| `python manage.py content_export` | Rebuild `seed/content.json` from `client/src/data/defaults.js` (needs Node.js) |

A database change is a model change: edit the app's `models.py`, run `makemigrations`, then `migrate`.

## Layout

| Path | What it is |
|------|------------|
| `aimantra/` | Project package: `settings.py` (every environment variable), `urls.py`, `wsgi.py` |
| `common/` | Shared pieces: error handling, throttles, base views, the management commands |
| `accounts/` | Superadmin: login, logout, session (JWT cookie), password change |
| `content/` | CMS sections and version history; the public `/api/content` |
| `enquiries/` | Contact form, enquiries inbox, email sending |
| `careers/` | Career applications, CV upload and download |
| `media_library/` | Image uploads and storage (AWS S3, local disk or Supabase) |
| `site_settings/` | Mail templates and their preview |
| `dashboard/` | Dashboard counts |
| `seed/` | The bundled site content |

Each app owns its tables: the models are in `models.py` and the schema changes are in the app's `migrations/` folder. Environment variables are listed in [.env.example](.env.example).
