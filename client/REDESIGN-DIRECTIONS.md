# AiMantra redesign: audit and three directions

## What made the previous site look ordinary

Taken from a walk-through of every route at 1440 px and 390 px (3 Dec 2026).

1. **The hero showed a made-up dashboard instead of real work.** The home hero was a mock admin panel with generic pills ("Performance", "Scalable", "Proven") and a rotating word whose descenders were clipped. Nothing in it showed what AiMantra has actually built.
2. **A modal covered the hero on the first visit.** The "Night view" dark-mode nudge sat over the headline and call to action for every new visitor.
3. **Every section used the same pattern.** A pill eyebrow, a centred title, then a grid of rounded cards with icon tiles, repeated on Home, About, Services, Projects and HRMS. The rhythm never changed, so nothing stood out.
4. **Pastel washes everywhere.** A fixed full-page gradient background, glow blobs, dot grids and grain sat behind every page, so the pages had no clear light/dark rhythm and no depth.
5. **Typography had no system.** Components set Syne, DM Sans, Space Mono and Georgia inline, then a global `!important` rule forced Plus Jakarta Sans over all of them. Weights and sizes were chosen per component; the About page asked for Inter.
6. **Invented credibility.** Counters showed "50+ projects", "98 % client satisfaction" and "25+ team members"; the HRMS page had fictional testimonials ("Rajesh Kumar, TechNova"), a fake client-logo strip and made-up impact numbers. Contact showed "100+ projects delivered". This works against trust, which is the brief's first priority.
7. **Real work was hard to find.** The Projects page was a sticky scroll carousel that left a viewport-high blank area on desktop. The real products (AyurMuni, Consult AI, HRMS, BD Portal, DPR) were mixed in with three "demo" placeholder SVGs.
8. **Generic AI imagery.** The background videos and the footer image (floating glass crystals, a fake "250+ projects" dashboard) read as stock AI art, not as a software studio's own work.
9. **Interaction was decorative.** Particle fields, an orbit of tech logos, typewriter headlines, marquees and cursor-following orbs added motion but no information.

## Direction A: "Ink & Light", a cinematic product studio (chosen)

- **Concept:** The site behaves like a premium product launch. Deep ink "stage" chapters show the work at cinema scale. Warm paper chapters carry the story and the reading. The site alternates between them deliberately, like Apple product pages and Linear's marketing site.
- **Typography:** One family across the site. Inter Tight for display and Inter for text (same design family, which resolves the serif/Inter split). A system monospace is used only for small index labels ("01 / Work"). The scale is restrained: the hero tops out around 72 px and section titles around 52 px.
- **Colour and dark/light:** Ink #07090D and warm paper #F5F4F0. Logo blue #0876BD is the primary accent, and logo red #E5242C is used only as a small "signal" mark. Dark chapters (hero, services, closing CTA, footer) alternate with light chapters (approach, work, industries, process, leadership). The theme toggle swaps paper for night without breaking that rhythm.
- **Layout system:** A 12-column grid with a 1320 px max width. Layouts are asymmetric: the headline spans eight columns and the supporting copy sits in a four-column rail. Work is shown in large spreads that alternate sides, and the enterprise portals sit in a three-up row. The services section is a list with a sticky preview. Sections are separated by hairline rules, not cards.
- **Motion language:** "Measured reveal". Content rises 16 px and images unmask once. In the hero the product stage straightens out of a slight 3D tilt as you scroll. The approach statement brightens word by word with scroll progress. The process rail fills as you read it. Hover is quiet: screenshots zoom about 3 %, arrows slide and underlines draw. There is no scroll hijacking, and everything turns off under `prefers-reduced-motion`.
- **Hero idea:** A dark stage with a large browser frame playing a real showreel recorded from ayurmuni.com and Consult AI. It is flanked by the AyurMuni phone view and the CIPL HRMS portal. The headline reads , with the proof right underneath: five products live in production.
- **How it changes the identity:** AiMantra stops presenting as "an IT company with icons" and presents as a studio whose proof is its shipped products.

## Direction B: "Ledger", Swiss engineering index

- **Concept:** Transparency and precision. The site reads like a well-set engineering document, with visible grid rules, numbered indexes and tables.
- **Typography:** A neo-grotesk for everything, with heavy use of tabular numerals and monospace metadata (domain, sector, stack).
- **Colour:** Light only: white, graphite and blue ink, with red used only for "live" status markers. There are no dark chapters.
- **Layout:** A strict 12-column grid with hairlines always visible. The home page is an index of projects, and hovering a row shows its screenshot next to the cursor (the Awwwards studio pattern).
- **Motion:** Almost none. Rules draw in, rows slide, and the image preview follows the cursor.
- **Hero idea:** A table of the five live products with domain, sector and status, previewed on hover.
- **Identity shift:** It feels rigorous and credible, but cool and austere. It risks feeling like a document rather than giving the "wow" first impression the CEO asked for, and it has no natural place for cinematic video.

## Direction C: "Mantra", warm Indian modernism

- **Concept:** It leans into the name. Craft, calm and rootedness (Gurugram, AyurMuni's Ayurveda heritage), expressed with modern restraint.
- **Typography:** A soft high-contrast serif for display (Fraunces-style) with a humanist sans for text.
- **Colour:** Sand, ivory, deep indigo and terracotta, mapped from the logo's red. Paper grain throughout.
- **Layout:** Centred, generous and symmetrical compositions. Geometry derived from the logo's pinwheel mark frames sections.
- **Motion:** Slow rotations of the mark, gentle fades, and the pinwheel unfolding as a section divider.
- **Hero idea:** The logo mark unfolds into a frame that reveals a real product screen.
- **Identity shift:** It is distinctive and human, but it reads closer to a wellness or culture brand than a software company. It would also re-introduce the serif/sans split that the brief asks to resolve.

## Decision

**Direction A, "Ink & Light".** It is the only direction that meets every expectation in the brief together: a cinematic hero with real video, sophisticated dark/light combinations, large project visuals, and scroll-based motion that stays readable and accessible. It also puts the trust signal (real, live products) at the centre of the identity instead of decorative claims. Two ideas from B are kept, the numbered section index and the clean project index on /projects, because they add precision without the austerity.
