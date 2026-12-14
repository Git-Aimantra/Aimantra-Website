# AiMantra API (Express + PostgreSQL)

Node.js backend for the AiMantra marketing site: CMS content, contact enquiries, career applications, and admin auth.

Run everything from the **repo root** — see the root [README.md](../README.md).

| | |
|-|-|
| Dev server | `npm run server` → http://localhost:4000 |
| Health | `GET /api/health` (via site proxy) or `GET /health` on :4000 |
| Admin | http://localhost:3000/admin |

Public routes live in `src/routes/public.js`. Admin routes (cookie session) live in `src/routes/admin.js`.
