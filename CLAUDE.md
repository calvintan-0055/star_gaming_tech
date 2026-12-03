# Project Rules — Star Gaming Tech

## 1. Source of Truth & Stack
- Read `PLAN.md` before writing code; treat its sitemap, copy structure, color tokens, and technical constraints as the source of truth.
- **Tech stack:** Pure HTML, CSS, and vanilla JS only. No frameworks, no build step, and zero runtime CDN links in HTML/CSS (scripts, styles or fonts). Self-hosted, minified vendor libraries committed to `assets/js/vendor/` are allowed (see §5).
- **Shared layout:** Keep header and footer markup in `partials/` and sync them identically into each HTML file.
- **Skills:** Use the `advanced-web-design` skill for typography hierarchy, spacing rhythm, and micro-interactions, constrained by the rules below.

## 2. Art Direction (Overrides Generic Card Defaults)
- **Aesthetic:** High-precision B2B infrastructure (institutional fintech / aerospace telemetry). Plain, confident, technical—never casino hype or generic dark SaaS.
- **Architectural hairline grids:** Override the `12px` card radius in `PLAN.md`. Use sharp `2px–4px` radii (keep `999px` only for small filter chips/pills) and `1px` structural grid lines (`--line`) to divide sections and columns edge-to-edge instead of floating boxes.
- **Typography & telemetry layer:** Pair the geometric heading font and body font with a crisp self-hosted monospace font (or clean system monospace stack until woff2 files are added) for eyebrows, section indices (e.g. `01 / MODELS`), latency metrics, and `dash-mock` data. Always apply `font-variant-numeric: tabular-nums` to numbers and stats.
- **Star gold (`#FFC83D`) restraint:** Reserve `--accent` strictly for primary CTAs, active states, and fine `1px` orbital/constellation SVG line art. Never use gold for background gradients, glowing shadows, or decorative icons.
- **Layout:** Stick to the `1200px` container and 12-column grid, favoring asymmetric, left-aligned editorial compositions with generous negative space.
- **Image Selection:** Never draw scenic backgrounds, planets, or landscapes using SVG or Canvas. Use real photographic assets from assets/img/ with a subtle dark gradient overlay for text legibility.

## 3. Hard Bans (No "AI-Slop")
- **No** ambient radial glow blobs, colored blur meshes or decorative background gradients behind hero text, sections or cards.
  - **Allowed, controlled lighting only:** (1) crisp `1px` specular top-edge highlights (`inset 0 1px 0`) on cards, panels, tables and the `dash-mock`; (2) subtle gold/blue hover glows (≤ `24px` blur, ≤ `0.25` alpha) on interactive components such as primary CTAs, tabs, rows and cards; (3) one tight focal spotlight (small radial, ≤ `0.16` alpha, fading to transparent well inside its container) behind a centerpiece visual: the `dash-mock`, the orbital core, the active 5-layer stack plane, or a CTA band. Never behind body text, never page-wide, never animated.
- **No** generic icons sitting inside tinted circles or rounded-square badges.
- **No** floating drop-shadow cards or glassmorphism panels.
- **No** centered-everything symmetrical hero and section layouts.
- **No** generic `translateY(-4px)` card hover bounces—use crisp border-color shifts, hairline reveals, or subtle opacity/transform transitions instead.

## 4. Motion & Accessibility
- Keep motion fast and purposeful. Simple state changes (hover, focus, toggles, `dash-mock` ticks) stay in CSS; page choreography (reveals, path drawing, smooth scroll) may use GSAP + Lenis per §5.
- Animate only `transform`, `opacity` and `clip-path`. Content must be fully visible and legible without JS: hide elements for a reveal only from JS, never in static CSS.
- Respect `prefers-reduced-motion: reduce`: disable CSS animations and transitions, and skip GSAP timelines, ScrollTriggers and Lenis entirely (check `matchMedia` before initialising).
- Maintain ≥ 4.5:1 contrast for body text and clear `:focus-visible` states on all interactive elements.

## 5. Vendored Libraries & High-Craft Motion
- **No runtime CDNs, local vendor files allowed:** Keep zero external CDN links in HTML/CSS, but self-hosted minified libraries in `assets/js/vendor/` (GSAP + plugins, Lenis) are explicitly allowed. Pin exact versions and record each file's source and version in `assets/js/vendor/README.md`; don't edit vendor files by hand.
- **Choreographed Motion:** Upgrade from basic fade-ups to purposeful GSAP choreography: masked `SplitText` hero/heading reveals, `ScrollTrigger` staggered hairline/section reveals, `DrawSVG` orbital/constellation path drawing, and `Lenis` smooth scrolling (all cleanly disabled under `prefers-reduced-motion`).