# AiMantra website

Monorepo layout:

| Folder | Stack | Role |
|--------|-------|------|
| `client/` | React (Create React App) | Marketing site, plus the superadmin panel at `/admin` |
| `server/` | Python, Django + Django REST Framework, PostgreSQL | Content API, contact enquiries and emails, career applications, uploads |
| `api/` | Vercel serverless entry | Wraps the Django app (WSGI, `api/index.py`) so Vercel serves it at `/api` |

## Quick start (local)

Needs Node.js 18.18+ (for the React site), Python 3.12+ (for the API) and a PostgreSQL database (a free Neon or Supabase database works, or a local Postgres).

```bash
npm install                        # installs client/
cd server
python -m venv .venv
.venv\Scripts\activate             # macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
copy .env.example .env             # macOS/Linux: cp .env.example .env, then fill in DATABASE_URL, JWT_SECRET, SUPERADMIN_*
python manage.py db_migrate        # creates the tables
python manage.py db_seed           # imports the current site content + creates the superadmin
python manage.py runserver    # the API on :8000 (leave it running)
```

In a second terminal, from the repo root: `npm run client` (the site on :3000).

- Site: http://localhost:3000
- Admin panel: http://localhost:3000/admin
- API health check: http://localhost:3000/api/health

The site proxies `/api` to the API in development (`client/src/setupProxy.js`), so it uses the same paths as production. If the API is down, the site still renders: it falls back to the content bundled in `client/src/data`.

### Commands

Run the `python manage.py` commands from `server/` with the virtual environment active.

| Command | What it does |
|---------|--------------|
| `python manage.py runserver` | The API on port 8000 (restarts on code changes) |
| `python manage.py db_migrate` | Apply pending database migrations (`server/sql`) |
| `python manage.py db_seed` | Insert any content sections that are missing, the default email templates, and the superadmin if it doesn't exist. Never overwrites saved content |
| `python manage.py db_seed --reset` | Overwrite **all** content sections with the bundled content (undoes admin edits) |
| `python manage.py create_superadmin` | Create the superadmin, or reset its password, from `SUPERADMIN_EMAIL` / `SUPERADMIN_PASSWORD` |
| `python manage.py content_export` | Rebuild `server/seed/content.json` from `client/src/data/defaults.js` after changing bundled content in code |
| `npm run client` | The React dev server (from the repo root) |
| `npm run build` | Production build of the site (from the repo root) |

New database changes go in a new `NNNN_name.sql` file in `server/sql/`; `python manage.py db_migrate` applies it.

## Setting up the services

### 1. Database: Neon or Supabase

**Neon** (https://neon.tech)
1. Create a project (pick the region closest to your Vercel region, e.g. Singapore/Mumbai for India).
2. On the project dashboard press **Connect**, keep the default database and role, and turn on **Connection pooling**.
3. Copy the connection string (it looks like `postgresql://USER:PASSWORD@ep-xxxx-pooler.REGION.aws.neon.tech/neondb?sslmode=require`). That is `DATABASE_URL`.

**Supabase** (https://supabase.com)
1. Create a project and set a database password (save it in your password manager).
2. Press **Connect** at the top of the project, open **Connection string**, and choose **Transaction pooler** (port 6543) for Vercel.
3. Copy it and put your database password in place of `[YOUR-PASSWORD]`. That is `DATABASE_URL`.

Then, from your computer, with `DATABASE_URL` in `server/.env`: `python manage.py db_migrate` and `python manage.py db_seed` (from `server/`). Run migrations from your computer (or CI), not from Vercel.

### 2. Gmail app password (for the enquiry emails)

1. Use the Google account that should send the emails (a Google Workspace address such as info@yourdomain works too).
2. Turn on **2-Step Verification**: https://myaccount.google.com/security
3. Open https://myaccount.google.com/apppasswords, name it "AiMantra website", and press **Create**.
4. Copy the 16-character password. Put the address in `GMAIL_USER` and the password in `GMAIL_APP_PASSWORD` (spaces don't matter).
5. Set `ADMIN_NOTIFY_EMAIL` to the inbox that should receive new-enquiry notifications.

If the app passwords page says the setting isn't available, 2-Step Verification is off, or a Workspace admin has blocked app passwords.

On each contact form submission the API saves the enquiry first, then sends you a notification and sends the visitor a branded thank-you. If an email fails, the enquiry is still saved and the failure shows on the enquiry in the admin panel. Edit the thank-you subject and text under **Admin > Mail templates**.

### 3. Image uploads

- Local development: `STORAGE_DRIVER=local` saves files in `server/uploads` (git-ignored).
- Production (Vercel can't keep files on disk): **AWS S3**, set up the same way as the AyurMuni backend. Create a bucket and an IAM user with `s3:PutObject`, `s3:GetObject` and `s3:DeleteObject` on it. Public files (everything except `private/`) must be readable through a bucket policy or CloudFront. Then set `USE_S3=true`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_STORAGE_BUCKET_NAME` and `AWS_S3_REGION_NAME` (default `ap-south-1`). Optional: `AWS_S3_CUSTOM_DOMAIN` (a CloudFront domain for the returned URLs). CVs go under `private/` and are only given out as 5-minute signed links.
- Alternative: **Supabase Storage** with `STORAGE_DRIVER=supabase`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_BUCKET`, `SUPABASE_PRIVATE_BUCKET`. `USE_S3=true` takes priority over `STORAGE_DRIVER`.

**Upload API** (superadmin session required): `POST /api/admin/uploads`, multipart form with `file` (JPG, PNG, WebP, AVIF or GIF) and an optional `dir` folder such as `team` or `blog/covers` (default `media`). It stores the file and returns `201 {"id", "url", "key", "filename", "size"}`, where `url` is the public AWS URL (for example `https://<bucket>.s3.ap-south-1.amazonaws.com/team/2026/12/photo-3f9a1c0d2b7e.png`).

Uploads are limited to 4 MB (Vercel's request limit is 4.5 MB). Videos are too big to upload through the admin panel: put them in `client/public/media` or on a CDN and paste the path into the field.

### 4. The superadmin account

Set `SUPERADMIN_EMAIL` and `SUPERADMIN_PASSWORD` (10+ characters) in `server/.env` and run `python manage.py db_seed` (creates it only if it doesn't exist) or `python manage.py create_superadmin` (creates it, or resets the password and signs out old sessions). After that you can delete `SUPERADMIN_PASSWORD` from the file, and change the password in the admin panel under **Password**.

## Environment variables

All server variables are documented in [server/.env.example](server/.env.example).

| Variable | Local (`server/.env`) | Vercel (Project Settings > Environment Variables) |
|----------|---------------------------|---------------------------------------------------|
| `DATABASE_URL` | Your Neon/Supabase string or a local Postgres | Pooled Neon/Supabase string |
| `JWT_SECRET` | Any long random string | A **different** long random string |
| `SITE_ORIGIN` | `http://localhost:3000` | `https://yourdomain.com,https://www.yourdomain.com` (add the `*.vercel.app` URL if you use it) |
| `PUBLIC_SITE_URL` | `http://localhost:3000` | `https://yourdomain.com` |
| `GMAIL_USER`, `GMAIL_APP_PASSWORD`, `ADMIN_NOTIFY_EMAIL` | Optional (or `MAIL_TRANSPORT=console` to only log emails) | Required for emails |
| `USE_S3` and the `AWS_*` keys | `USE_S3=false` (files go to `server/uploads`) | `USE_S3=true` with the AWS keys |
| `SUPERADMIN_EMAIL`, `SUPERADMIN_PASSWORD` | Only to create the account | Not needed |

The React app needs no variables: it calls `/api` on the same domain. If an old `REACT_APP_API_BASE_URL` or `REACT_APP_CONTACT_ENDPOINT` pointing at a removed `/mantra` backend is still set on Vercel, delete it.

## Deploying on Vercel

The root `vercel.json` builds the React site from `client/` and deploys `api/index.py` (the Django REST Framework app) as one Python serverless function for every `/api/*` route; Vercel installs `requirements.txt` for it. Keep the Vercel project's **Root Directory** at the repository root (not `client`), otherwise the API is not deployed.

1. Create the database, run `python manage.py db_migrate` and `python manage.py db_seed` (from `server/`) against it from your computer.
2. Add the environment variables above in Vercel (Production, and Preview if you use it).
3. Deploy. Check `https://yourdomain.com/api/health`, then sign in at `https://yourdomain.com/admin`.

Content changes made in the admin panel show on the live site within about a minute (the content response is cached for 60 seconds at the edge).

## Admin panel

`/admin` (lazy-loaded, separate from the public layout):

- **Dashboard**: enquiry and application counts, recent enquiries, mail and storage status.
- **Content**: every section of the site (hero, approach statement, services, industries, process, founder, why choose us, FAQ, projects, careers, contact page, footer, site and contact details). Lists can be added to, removed from and reordered; images can be uploaded with a preview; any section can be edited as JSON or restored to the original content.
- **Enquiries**: all contact form submissions, search, read/unread, email status, delete.
- **Applications**: career applications with CV download.
- **Mail templates**: the visitor thank-you email and the notification subject, with a preview.
- **Password**: change the admin password.

## Marketing media & content

Image, video, preview, and copy requirements for every section that shows product data on the site:

→ **[client/MARKETING-ASSETS.md](client/MARKETING-ASSETS.md)**
