# AyurMuni homepage preview

Isolated build of the **real** AyurMuni public homepage for the AiMantra
Navbar → Projects showcase.

## Source

Reads from the local AyurMuni website repo:

`Desktop/web/Ayurmuni-website` (three levels above `client/`)

## Build

From the AiMantra project root:

```bash
npm run build:ayurmuni-preview
```

Output: `public/ayurmuni-preview/` (served at `/ayurmuni-preview/index.html`).

## Notes

- No login wall — AyurMuni’s `/` route is already public.
- CSS and React are sandboxed inside a same-origin iframe.
- Preview interaction is disabled (`pointer-events: none`).
- Do not commit API secrets; only public `VITE_*` client env from AyurMuni is used.
