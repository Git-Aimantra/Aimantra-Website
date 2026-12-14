# AiMantra website — marketing media & content requirements

This document tells marketing **exactly what images, videos, previews, and copy** the website needs so product data shows correctly on Home, About, Services, Projects, Careers, and Leadership.

Hand assets to engineering (or place them under `client/public/` and update paths in Admin / `work.js`). The CMS stores **URL paths**, not file uploads.

---

## 1. Rules that never change

| Rule | Why |
|------|-----|
| **Show real products only** | Screens, reels, and galleries must come from live sites. No stock AI dashboards, fake metrics, or invented UI. |
| **No invented claims** | No testimonials, client logos, or numbers (e.g. “50+ projects”) unless verified and approved. |
| **Factual alt text** | Describe what is on screen (“Tender Dashboard with pipeline stages”), not marketing slogans. |
| **WebP preferred for stills** | Use `.webp` for product screens; PNG only when the capture needs crisp UI chrome (BD/DPR ultrawide). |
| **MP4 for product reels** | Site players use `video/mp4` (muted, looping). Always ship a matching poster image. |
| **Private portals stay private** | Prefer approved product screens only. CIPL HRMS now uses approved dashboard / attendance / tickets captures (not raw employee PII). |

### How frames crop on the site

| Frame | Aspect ratio | Fit |
|-------|--------------|-----|
| Browser (default) | **16:10** | Cover (edges may crop) |
| Browser (ultrawide BD/DPR) | Custom (e.g. `1355 / 586`) | Contain (no crop) |
| Phone | **9:19.5** | Cover |
| CEO portrait | **4:5** | Cover |

**Capture tip:** For default browser frames, capture ~**1600×1000** (16:10). For phones, capture tall screenshots that survive centre-crop into ~9:19.5.

---

## 2. Where files live

```
client/public/
  media/              ← homepage cinematic hero film + posters
  work/               ← product desktops, mobiles, reels, posters
  work/cases/         ← optimized WebPs for BD / DPR case studies
  about/              ← AyurMuni gallery crops, Consult AI workflow
  leadership/         ← CEO portrait
  projects/           ← concept SVGs (demo layouts only)
  ayurmuni-preview/   ← interactive AyurMuni iframe build (do not hand-edit)
  logo-*.png/webp     ← brand logos + favicons at public root
```

**Path examples used in Admin / data files:** `/work/ayurmuni-desktop.webp`, `/leadership/ceo.jpg`.

---

## 3. Brand kit (global)

| Asset | Path | Spec | Used on |
|-------|------|------|---------|
| Horizontal logo | `/logo-horizontal.webp` + `.png` | **1037×193** | Navbar, footer, admin |
| Logo mark | `/logo-mark.png` | **218×218** | 404 / mark usages |
| Favicons / PWA | `favicon*.png`, `apple-touch-icon.png` | 16, 32, 48, 192, 512 | Browser tab, install |

Keep transparent backgrounds. Do not stretch the wordmark.

---

## 4. Homepage cinematic hero (background film)

**Folder:** `public/media/`  
**Full encode notes:** `public/media/CREDITS.md`

| Deliverable | Spec |
|-------------|------|
| 1080p WebM + MP4 | **1920×1080**, no audio, seamless loop |
| 720p WebM + MP4 | **1280×720**, no audio |
| Posters | 1920×1080 AVIF / WebP / JPG + 960×540 WebP / JPG |

**Art direction:** Abstract deep-blue glass / steel architecture; calm left side for headline; no people, UI, neon, or particles.

**Playback:** Phones (&lt;768px), reduced motion, Save-Data, and slow networks get the **poster only**.

---

## 5. Homepage product showreel

Used in the hero product stage (`HomeHero`).

| Slide | Still / poster | Video | Notes |
|-------|----------------|-------|-------|
| AyurMuni | `/work/ayurmuni-desktop.webp` | none (still hold) | Clear home hero of the live site |
| Consult AI | `/work/reel-consultai.webp` | `/work/reel-consultai.mp4` | Muted loop of the live product |

Replace both when either product’s public UI changes materially.

---

## 6. Product asset checklist (required for website data)

Every live product needs the set below. Missing items leave blank frames or broken case studies.

### 6.1 AyurMuni

| Asset | Path | Spec / notes |
|-------|------|--------------|
| Desktop hero | `/work/ayurmuni-desktop.webp` | ~**1600×1000**, 16:10 |
| Mobile | `/work/ayurmuni-mobile.webp` | Tall phone UI |
| Reel + poster | `/work/reel-ayurmuni.mp4` + `.webp` | Muted screen recording |
| Gallery / peeks | `/about/ayurmuni-01.jpg`, `03`, `04`, `07`, `08` | Section crops (~1180–1280 wide) |
| Interactive preview | `/ayurmuni-preview/` | Rebuild from AyurMuni repo (see §8) |
| Alt text | CMS `alt` / `mobileAlt` | What the screen shows |

**Gallery labels used on site:** Home, Care programmes, Doctors, Health concerns, Featured brands, Medicines.

### 6.2 Consult AI

| Asset | Path | Spec / notes |
|-------|------|--------------|
| Desktop | `/work/consultai-desktop.webp` | ~**1600×1000** |
| Mobile | `/work/consultai-mobile.webp` | Phone view |
| Reel + poster | `/work/reel-consultai.mp4` + `.webp` | Also powers home showreel |
| Workflow diagram | `/about/consultai-workflow.webp` | **1301×358** (wide banner) |
| Alt text | CMS | Landing + mobile descriptions |

Workflow steps shown on site: Discover tenders → Examine specifications → Evaluate bid documentation & costing → Expert consultation → Value engineering → Analytics.

### 6.3 CIPL HRMS

| Asset | Path | Spec / notes |
|-------|------|--------------|
| Dashboard (desktop) | `/work/hrms-dashboard.png` | ~1460×672 — attendance calendar + performance |
| Attendance | `/work/hrms-attendance.png` | ~1501×672 — My Attendance history |
| Tickets | `/work/hrms-tickets.png` | ~1489×672 — Raise a Ticket Request |
| Mobile | `/work/hrms-mobile.webp` | Sign-in on phone |
| Ratio | `1460 / 672` | Shared frame for screen switcher |
| Reel | — | Not used |

### 6.4 Business Development Portal

| Asset | Path | Spec / notes |
|-------|------|--------------|
| Desktop (list) | `/work/bd-tender-dashboard.png` | Ultrawide **~1355×586** |
| Mobile | `/work/bd-mobile.webp` | Sign-in / phone |
| Search screen | `/work/bd-search-tender.png` | **~1358×512** |
| Case WebPs | `/work/cases/bd-dashboard.webp`, `bd-search.webp`, `bd-signin.webp` | Same content, WebP for project page |
| Reel + poster | `/work/reel-bd.mp4` + `.webp` | Play slower on site (`reelRate` 0.65) |
| Ratios | `1355 / 586` (dashboard), `1358 / 512` (search) | Prevents cropping |

### 6.5 DPR Portal

| Asset | Path | Spec / notes |
|-------|------|--------------|
| Dashboard | `/work/dpr-project-dashboard.png` | **~1485×672** |
| Railways details | `/work/dpr-railways-project-details.png` | **~1513×672** |
| Letters register | `/work/dpr-letters-register.png` | **~1485×672** |
| Sign-in | `/work/dpr-signin.webp` | ~750×670 |
| Case WebPs | `/work/cases/dpr-dashboard.webp`, `dpr-railways.webp`, `dpr-letters.webp` | project page variants |
| Mobile | optional | Not required today |

---

## 7. Videos — capture & delivery standards

| Requirement | Spec |
|-------------|------|
| Format | **MP4** (H.264), muted, no voiceover required |
| Poster | Matching **WebP** (or JPG) — first meaningful frame |
| Length | Short loop (~8–20 s); UI must stay readable |
| Content | Real navigation / scrolling of the live product |
| File size | Prefer under ~5–8 MB for product reels; hero film has separate encodes |
| Naming | `reel-{product}.mp4` + `reel-{product}.webp` |

Slow, dense dashboards (BD) may need slower playback — tell engineering so they can set `reelRate`.

---

## 8. Preview section (AyurMuni interactive)

| Item | Detail |
|------|--------|
| Live URL on site | `/ayurmuni-preview/index.html` |
| What it is | Sandboxed iframe of the **real** AyurMuni public homepage |
| Where it appears | Projects showcase / AyurMuni project page “Motion / Try interactive preview” |
| How to update | Rebuild from the AyurMuni website repo — **do not** paste random images into this folder |

```bash
# From AiMantra project root (requires local AyurMuni repo)
npm run build:ayurmuni-preview
```

Source notes: `ayurmuni-preview-src/README.md`.

Marketing’s job: ensure AyurMuni’s public homepage looks correct (hero, nav, key sections). Engineering rebuilds the preview bundle.

---

## 9. Leadership (CEO)

| Field | Value |
|-------|--------|
| File | `/leadership/ceo.jpg` |
| Orientation | Portrait |
| Size | **~900×1120** or larger (site crops to **4:5**) |
| CMS | Admin → Site → `ceo_image`, plus name, role, quote, body |
| Alt | Auto-built as `"{name}, {role} of AiMantra"` |

Also used on Careers visuals and About founder thumb.

---

## 10. Services visuals

Services Explorer / Services page reuse **product** screens:

| Service type | Typical visual | Frame |
|--------------|----------------|-------|
| Website / web app | Desktop product shot | Browser 16:10 |
| Mobile experience | Phone product shot | Phone 9:19.5 |
| Custom software | Desktop / ultrawide portal | Browser (custom ratio if needed) |

**CMS fields (Admin → Services):** `image` (path), `url` (fake address bar), `phone` (true = phone frame), plus title / copy / bullet points / `proof` (linked project id).

When a product screenshot is replaced, update the matching service `image` path if it points at the old file.

---

## 11. Copy marketing must supply with each project

Media alone is not enough. Admin / data also need:

| Field | Purpose |
|-------|---------|
| `name`, `sector`, `type`, `year` | Cards and indexes |
| `summary` | Short factual overview |
| `built[]` | Feature bullets from the real product |
| `services[]` | What AiMantra delivered |
| `url` / `host` | Live link + browser chrome |
| `alt` / `mobileAlt` | Accessibility |
| project page chapters | Challenge / approach / solution (Projects detail) — factual only |

**Admin → Projects** edits: desktop, mobile, reel, poster, alt, mobileAlt + text fields.  
Multi-screen arrays (`screens`), workflow, and ratios may need Admin → Content → Projects / engineering for full fidelity.

---

## 12. Other pages (quick map)

| Page / section | Media needed? |
|----------------|---------------|
| Home — Statement, Process, Capabilities | Text only (CMS content blocks) |
| About — hero | BD desktop + AyurMuni mobile + CEO |
| About — work index | Each project’s `desktop` |
| Careers | Hardcoded product stills + CEO (roles are text in CMS) |
| Contact | Map iframe / SVG — no custom photo required |
| Concept demos | `/projects/ecommerce.svg`, `healthcare.svg`, `business.svg` (labelled as demonstrations) |

---

## 13. Delivery checklist (hand-off to engineering)

Use this when a product ships or UI changes:

- [ ] Desktop still (WebP, ~1600×1000 or documented ultrawide size)
- [ ] Mobile still (if product has a mobile/public phone UI)
- [ ] Reel MP4 + poster WebP (if motion is needed)
- [ ] Extra project-detail screens (BD/DPR/AyurMuni gallery/workflow as applicable)
- [ ] Exact pixel width × height noted for ultrawide shots
- [ ] Suggested filenames matching §6
- [ ] Alt text for desktop and mobile
- [ ] Updated factual summary / built list if features changed
- [ ] AyurMuni only: confirm homepage ready for preview rebuild
- [ ] Confirm no private / PII data in screenshots (employee names, salaries, customer data)

### Suggested capture settings

| Capture | Recommended |
|---------|-------------|
| Desktop browser | Full page or main viewport; hide personal bookmarks; zoom 100% |
| Ultrawide portals | Capture full useful width; do not letterbox into 16:9 |
| Phone | Real device or accurate simulator; status bar OK if clean |
| Sensitive data | Use demo/seed accounts or redact before delivery |

---

## 14. Formats at a glance

| Type | Preferred formats | Notes |
|------|-------------------|-------|
| Product UI still | WebP (PNG if needed) | Transparent logos separate |
| project page stills | WebP under `/work/cases/` | Keep same composition as source PNG |
| Gallery crops | JPG or WebP | AyurMuni section peeks |
| Product reel | MP4 + WebP poster | Muted |
| Hero film | WebM + MP4 + multi posters | See `media/CREDITS.md` |
| CEO | JPG | Portrait 4:5-friendly |
| Concepts | SVG | Demo only |

---

## 15. Related docs

| Doc | Audience |
|-----|----------|
| `public/media/CREDITS.md` | Hero film encodes & art direction |
| `public/leadership/README.txt` | CEO photo drop-in |
| `ayurmuni-preview-src/README.md` | Preview build pipeline |
| `REDESIGN-DIRECTIONS.md` | Visual philosophy (real work, no fake proof) |
| `src/data/work.js` | Current project media paths (source of truth for static fallback) |
| `src/screens/Projects/projectContent.js` | project-detail galleries & preview URL |

---

## 16. Quick “minimum set” for a new product on the site

1. Desktop WebP (~1600×1000)  
2. Mobile WebP (if applicable)  
3. One-line factual summary + 4–6 “built” bullets  
4. Live URL  
5. Alt text  
6. Optional: reel + poster  
7. Optional: 2–4 extra screens for a project page  

Without (1)–(5), the project cannot display correctly across Home Work, About index, Services proof, and Projects.
