# Hero film: credits and specs

`hero-glass-1080.webm`, `hero-glass-1080.mp4`, `hero-glass-720.webm`, `hero-glass-720.mp4`, `hero-glass-poster*`

- **Source:** new footage generated for AiMantra on 4 Dec 2026 with Grok Imagine
  (Grok Bot's built-in video generation, text-to-video, requested 1080p / 16:9 / 10 s).
  It is not the previous hero film and not stock footage; no third-party licence applies
  because it was made for this site.
  - Raw output: H.264 High, 1920x1056, 24 fps, 10.04 s, about 3.4 Mb/s, with an AAC audio track (removed).
  - 1920x1056 is 24 px short of 1080. It was scaled uniformly (Lanczos) to 1964x1080 and
    centre-cropped to 1920x1080, so there is no stretching.
- **Stock candidates reviewed and rejected (Pexels, free Pexels licence):**
  glass facades and twilight buildings (6775051, 37498227, 39695967, 38303467, 6775059),
  blue-hour skylines (39414261, 40380857, 38735892, 10597763), museum and atrium interiors
  (35251011, 32537398, 34440344, 4605387), concrete architecture (6076828, 40414143),
  blue silk (7677237, 7677238), abstract 3D waves, tunnels and particles (12137226, 32399073,
  34163065, 12546765, 34327541, 16458947), ferrofluid (16296848). Reasons: centred subjects with
  no clean left-side space for the headline, daylight or green tones outside the logo palette,
  visible people, brand logos on buildings, neon/particle "digital" looks, vertical framing,
  or very short clips. Mixkit's blue abstract clips were 720p previews under a restricted licence.
  Pixabay blocked automated downloads.
- **Loop:** the 10 s clip is followed by itself reversed (a boomerang), giving a 20.04 s loop.
  The turnaround and the loop point are frame-continuous (mean frame difference about 0.5,
  the same as ordinary consecutive frames), so no crossfade ghosting.
- **Grade:** a light lift only, to move the darkest blue in the lower-left toward the logo's
  deep blue: `curves=b='0/0.035 0.25/0.30 0.5/0.53 1/1':g='0/0.01 0.5/0.5 1/1'`.
- **Encodes (no audio):**
  - WebM VP9, 1920x1080, CRF 26: about 1.6 MB (served first on desktop)
  - MP4 H.264 High, 1920x1080, CRF 23, faststart: about 3.3 MB (fallback)
  - WebM VP9, 1280x720, CRF 36: about 0.34 MB
  - MP4 H.264, 1280x720, CRF 24, faststart: about 1.2 MB (tablets and small laptops)
  - Posters: 1920x1080 AVIF / WebP / JPG and 960x540 WebP / JPG, frame at 7 s of the loop
- **Art direction:** abstract architectural render of curved, deep-blue tinted glass panels
  with brushed-steel planes and one thin crimson edge line on the right. Slow camera move.
  The left half is a smooth, darker blue gradient: clean space behind the headline.
  No neon, particles, UI or people.
- **Playback rules:** see `src/screens/Home/HeroFilm.jsx`. Phones (<768px), reduced motion,
  Save-Data and 2G/3G get the still poster only. Sources are attached after the page load
  and chosen by viewport. The film fades in from the poster on `canplay` and pauses when it
  is off-screen or the tab is hidden.
