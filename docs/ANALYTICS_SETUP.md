# Aimantra website analytics setup

Production site: `https://aimantra-website-coral.vercel.app/`  
Admin analytics: `https://aimantra-website-coral.vercel.app/admin/analytics`

Google Analytics is configured only through environment variables, and it runs only in production.

## What is already in the codebase

- Lazy-loaded **GA4**, **Google Tag Manager**, and **Microsoft Clarity** (env-driven, non-blocking).
- SPA **page views** + interaction events (contact, careers, CTAs, nav, tel/mailto/WhatsApp).
- **Admin → Analytics** dashboard with date presets and previous-period comparison.
- Backend **`GET /api/admin/analytics/overview`** (superadmin session only) via the **GA4 Data API**.
- CRM lead counts always come from PostgreSQL (enquiries + job applications) — never mocked.
- `sitemap.xml` + `robots.txt` Sitemap line for Search Console.

## 1. Google Analytics 4 (collection)

1. Create a GA4 property at [analytics.google.com](https://analytics.google.com/).
2. Add a **Web** data stream for the live site.
3. Copy the **Measurement ID** (`G-XXXXXXXX`).
4. Set on the **Vercel production** client build:

   ```
   REACT_APP_GA_MEASUREMENT_ID=G-XXXXXXXX
   ```

5. Redeploy the frontend.
6. Open the live site, then in GA4 use **Admin → DebugView** (with [Google Analytics Debugger](https://chrome.google.com/webstore) or `?gtm_debug=x`) and **Reports → Realtime** to confirm `page_view` and custom events.

### Recommended GA4 custom events (already fired by the site)

| Event | When |
| --- | --- |
| `page_view` | Every public SPA route change |
| `generate_lead` | Contact form succeeds (API 2xx only) |
| `contact_form_start` | First field edit on contact form |
| `contact_form_error` | Contact API failure |
| `job_application_submit` | Career form succeeds |
| `cta_click` / `nav_click` | Navbar / hero CTAs |
| `project_view` / `service_view` | Project detail / services page |
| `whatsapp_click` / `phone_click` / `email_click` | `wa.me` / `tel:` / `mailto:` |
| `contact_page_view` / `career_page_view` | Route visits |

Mark `generate_lead` as a **key event** (conversion) in GA4.

## 2. Google Tag Manager (optional)

1. Create a container at [tagmanager.google.com](https://tagmanager.google.com/).
2. Set:

   ```
   REACT_APP_GTM_ID=GTM-XXXXXXX
   ```

3. In GTM, add a GA4 Configuration tag using the same Measurement ID, and map `dataLayer` events (`generate_lead`, `cta_click`, …) to GA4 Event tags if you prefer managing tags in GTM instead of (or in addition to) direct gtag.

The site pushes `{ event: "<name>", ...params }` to `dataLayer` and also sends via `gtag` when `REACT_APP_GA_MEASUREMENT_ID` is set.

## 3. Microsoft Clarity

1. Create a project at [clarity.microsoft.com](https://clarity.microsoft.com/).
2. Copy the project ID.
3. Set:

   ```
   REACT_APP_CLARITY_PROJECT_ID=<projectId>
   ```

   Optionally mirror on the API for the admin “Open Clarity” link:

   ```
   CLARITY_PROJECT_ID=<projectId>
   ```

4. Redeploy. Recordings, heatmaps, rage/dead clicks appear in the Clarity UI (linked from Admin → Analytics).

## 4. Google Search Console

1. Add the property (URL prefix or domain) at [search.google.com/search-console](https://search.google.com/search-console).
2. **HTML tag** verification: put the `content` token in:

   ```
   REACT_APP_GSC_VERIFICATION=<token>
   ```

   Redeploy; the site injects `<meta name="google-site-verification" …>`.
3. Submit sitemap: `https://aimantra-website-coral.vercel.app/sitemap.xml`.
4. After the custom domain is live, update `sitemap.xml` / `robots.txt` locs to that domain.

## 5. Admin dashboard (GA4 Data API)

Traffic charts need a **service account** with access to the property:

1. In Google Cloud Console, enable **Google Analytics Data API**.
2. Create a service account → download JSON key.
3. In GA4 **Admin → Property access management**, add the service account email as **Viewer**.
4. Set on the **production API** (`production.aimantra.co`) — never in the React bundle, and not in local `.env`:

   ```
   GA4_PROPERTY_ID=123456789
   GA4_CLIENT_EMAIL=analytics@your-gcp-project.iam.gserviceaccount.com
   GA4_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
   ```

5. Redeploy the API. Open `/admin/analytics` while signed in as superadmin.

Until these are set, the dashboard still shows **real CRM leads** and a clear “connect GA4” notice — it does **not** invent visitor numbers.

## 6. Privacy notes

- Scripts load after idle / timeout so they do not block rendering.
- Form message bodies and passwords are never sent to analytics.
- Opt-out: `localStorage.setItem("am-analytics-opt-out", "1")`.
- Admin routes do not load public trackers.

## 7. Quick verification checklist

- [ ] Env vars set on Vercel (client + server) and redeployed  
- [ ] Realtime page views in GA4  
- [ ] Contact success → `generate_lead` (failure must not)  
- [ ] tel/mailto clicks visible as events  
- [ ] Clarity recordings appearing within ~minutes  
- [ ] Search Console verified + sitemap submitted  
- [ ] `/admin/analytics` loads for superadmin; 401 when logged out  
- [ ] No duplicate page_view on a single route change  
