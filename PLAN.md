# Star Gaming Tech — Website Plan

B2B marketing site for an iGaming platform provider (White Label, Turnkey, Game API).
Pure HTML + CSS + JS. No framework, no build step. English only. Deploys to GitHub Pages.

Reference: [techdrivemy.com](https://techdrivemy.com/). We borrow its **structure** (page map, section order,
sales logic). We do **not** copy its copy, layout, brand or visuals.

Updated: 2026-12-02

---

## 0. Workflow

| Phase | Output | Status |
|---|---|---|
| A. Plan | This file: sitemap, page sections, components, content slots | ✅ Draft |
| B. Figma | Design system + key pages (desktop 1440, tablet 834, mobile 390) | ⏳ Boss |
| C. Build | Static pages in this repo, matching Figma | ⏳ |
| D. Launch | SEO, legal, forms, deploy, domain | ⏳ |

---

## 1. Positioning

| Item | Draft (confirm with client) |
|---|---|
| Brand | Star Gaming Tech (short: SGT) |
| Who buys | Operators, agents/affiliates turning operator, crypto casino founders, existing operators migrating platforms |
| Region | Asia-Pacific |
| Promise | One in-house platform. Three ways to launch. Live fast, stay online. |
| Tone | Plain, confident, technical. No casino hype, no "jackpot" imagery. |
| Main CTA | **Book a demo** |
| Fast CTA | **Email us** (`info@stargamingtech.com`) |

How we differ from the reference (so it is not a copy):

1. **Own brand look** — "star" motif: dark navy + one bright accent, constellation/orbit line art. Reference is generic dark-tech.
2. **Model picker** — a 3-question quiz on Home that recommends White Label / Turnkey / API. Reference only has a compare table.
3. **Launch timeline** — visual week-by-week bar per model. Reference shows plain text.
4. **Live-style back-office mock** — an animated dashboard card in the hero (pure CSS/JS, fake data).
5. **About page** — trust page the reference lacks.

---

## 2. Sitemap

```
/                               Home
/solutions/white-label.html     White Label
/solutions/turnkey.html         Turnkey
/solutions/game-api.html        Game API & Aggregation
/solutions/compare.html         Compare models (+ model picker)
/platform/index.html            Platform overview (5 layers)
/platform/frontend.html         Front-End & Apps
/platform/back-office.html      Back Office & Agents
/platform/payments.html         Payments
/platform/infrastructure.html   Infrastructure & Security
/platform/growth.html           Operations & Growth (CRM, BI)
/games.html                     Game portfolio (filterable)
/about.html                     About us
/demo.html                      Book a demo form
/contact.html                   Contact: general message form (?subject=licence etc.)
/legal/privacy.html             Privacy policy
/legal/terms.html               Terms of use
/legal/cookies.html             Cookie policy
/legal/responsible-gaming.html  Responsible gaming statement
/404.html                       Not found
```

19 pages. Priority for Figma: **Home → White Label → Platform layer page → Games → Contact → Compare**.
Other pages reuse those templates.

### Main navigation

```
[Logo]  Solutions ▾   Platform ▾   Games   About        [Email] [Book a demo]
```

- **Solutions ▾** mega menu: White Label · Turnkey · Game API · Compare models
- **Platform ▾** mega menu: 5 layers, each with icon + one-line description
- Mobile (< 900px): hamburger → full-screen drawer, accordions for dropdowns, CTAs pinned at bottom
- Header turns solid + gains shadow on scroll

### Footer

4 columns: Solutions · Platform · Company (About, Contact) · Legal.
Bottom row: logo, short tagline, email, `© 2026 Star Gaming Tech`,
**18+ and responsible gaming note**.

---

## 3. Home page — section by section

| # | Section | Content | Component |
|---|---|---|---|
| 1 | **Hero** | Eyebrow: `White Label · Turnkey · Game API`. H1 (draft): "Launch your iGaming brand on a platform we built ourselves." Sub: 1–2 lines. CTAs: Book a demo / See the platform. Right side: animated back-office mock. | `hero`, `dash-mock` |
| 2 | **Trust bar** | 4 stats: `100% in-house` · `[[PROVIDER_COUNT]]+ providers` · `[[GAME_COUNT]]+ games` · `[[UPTIME]] uptime`. Count-up on scroll. | `stat-strip` |
| 3 | **Three models** | 3 cards: White Label / Turnkey / Game API. Each: who it's for, time to launch, licence needed?, link. | `model-card` ×3 |
| 4 | **Model picker** | "Not sure which fits?" 3 questions → recommended model + why. | `model-quiz` |
| 5 | **Platform layers** | 5 layers as a stacked diagram (hover/tap shows detail) linking to each platform page. | `layer-stack` |
| 6 | **Game content** | Category chips (Live Casino, Slots, Sports, Lottery, Fishing, Esports, Card) + scrolling provider logo marquee. Link to Games. | `chip-row`, `logo-marquee` |
| 7 | **Infrastructure** | Left: heading + text. Right: 4 feature tiles (DDoS, CDN, route optimisation, failover). Optional world-map dots. | `feature-grid` |
| 8 | **Why us** | 4 reasons, short title + one line each. Our wording. | `reason-grid` |
| 9 | **Launch process** | 4 steps on a timeline: Discover → Configure → Test → Go live. | `step-timeline` |
| 10 | **FAQ** | 6–8 questions, accordion. | `faq` |
| 11 | **Final CTA band** | "Ready to launch?" + Book a demo + Email us. | `cta-band` |

---

## 4. Other page templates

### 4.1 Solution page (White Label / Turnkey / Game API)

1. Hero: model name, one-line pitch, 2 key facts (launch time, licence), CTA
2. Who it's for (3 personas)
3. What's included (checklist grid, 8–12 items)
4. What you control vs what we handle (two-column split)
5. Launch timeline bar (weeks)
6. ~~Pricing model explained~~ removed 2026-12-03: pricing is discussed on calls only
7. Related platform layers (3 cards)
8. Model-specific FAQ (4–5)
9. CTA band

### 4.2 Compare page

- Sticky-header comparison table: licence, time to launch, branding, data ownership, customisation, payments, support (no pricing row)
- Model picker (same component as Home)
- CTA band

### 4.3 Platform layer page (×5)

1. Hero with layer icon + screenshot/mock
2. Feature blocks (alternating image/text, 3–4 blocks)
3. Feature checklist grid
4. "Works with" — links to the other 4 layers
5. CTA band

Platform overview page (`/platform/index.html`) = big layer diagram + 5 summary cards.

### 4.4 Games page

- Hero with counts
- Filter bar: category chips + search box (JS, client-side)
- Provider grid: logo, name, categories, game count (data from `assets/data/providers.json`)
- "Need a provider not listed?" note + CTA

### 4.5 About

- Story / mission, timeline (founded → milestones), team areas (engineering, ops, support), office locations, licences held (`[[LICENCE]]`), values

### 4.6 Contact / Book a demo

- Left: form — name, company, email, country, model of interest (select), monthly budget band (select), message, consent checkbox
- Right: email, response time promise, office address
- Success and error states designed
- Form backend: `[[FORM_ENDPOINT]]` (Formspree / Web3Forms / Cloudflare Worker — to decide)

### 4.7 Legal pages

Simple text template: title, updated date, table of contents, body.

### 4.8 404

Brand illustration (lost star), links to Home / Solutions / Contact.

---

## 5. Design system (for Figma)

### Colour (approved 2026-12-02: navy + star gold; client gave no brand assets)

We also design the logo: wordmark "STAR GAMING TECH" + a simple star/orbit mark in gold. Needs favicon, mono and light-on-dark versions.

| Token | Use | Draft |
|---|---|---|
| `--bg` | Page background | `#070B1A` deep navy |
| `--bg-2` | Raised sections | `#0D142E` |
| `--surface` | Framed objects, panels | `#151E42` |
| `--surface-hover` | Hover / selected fill | `#1B2650` |
| `--line` | Hairlines | `rgba(200,212,255,.09)` |
| `--line-strong` | Framed objects, inputs | `rgba(200,212,255,.16)` |
| `--text-strong` | Headings, key metrics | `#FFFFFF` |
| `--text` | Body text | `#E8ECF8` |
| `--text-2` | Muted | `#A9B4D6` |
| `--accent` | Primary CTAs, active tabs/layers, callout borders | `#FFC83D` star gold |
| `--accent-2` | Links, secondary highlights, data bars, connectors | `#5B8CFF` electric blue |
| `--ok` | Live status, uptime, "Included" | `#34D399` emerald |
| `--warn` / `--err` | States | amber / red |

Dark theme only for v1. Keep contrast ≥ 4.5:1 for body text.

Updated 2026-12-03 (polish pass 1): the navy ladder `--bg` → `--bg-2` → `--surface` → `--surface-hover` now
steps evenly in OKLCH lightness (.155 / .192 / .229 / .266) at the same hue, with chroma held low so
raised surfaces read as lighter navy, not purple-blue. Hairlines are a cool white tint instead of pure white.
A 2% SVG grain sits over the page for tactile depth.

Updated 2026-12-03 (pass 3): brighter text (headings and metrics in white), wider surface steps so
alternating sections separate, emerald status colour, and controlled lighting per CLAUDE.md §3:
1px specular top edges, gold/blue hover glows, and one tight spotlight per centerpiece visual.

### Type

- Headings: **Sora** (geometric, variable 100–800), **self-hosted woff2**
- Body: **IBM Plex Sans** (variable 100–700, with italic), self-hosted, system fallback
- Mono: **JetBrains Mono** (variable 100–800) for eyebrows, section labels, stats and `dash-mock`
- Files: Latin-subset variable woff2 from Fontsource v5.3.0 (SIL OFL 1.1) in `assets/fonts/` — see the README there
- Updated 2026-12-03: replaced Space Grotesk + Inter
- Scale: 56 / 40 / 32 / 24 / 20 / 16 / 14 (desktop); hero H1 drops to 36 on mobile
- Display headings: line-height 0.96–1.08, tracking −0.025em to −0.04em. Mono labels: 11–12px uppercase, tracking 0.1–0.14em.
  Numbers always `tabular-nums`. Body measure 55–65ch.

### Layout

- Container 1200px, 12-col grid, 24px gutter
- Section spacing: 120px desktop / 72px mobile
- Radius: 12 (cards), 999 (chips, pills)
- Breakpoints: 1200 / 900 / 600

### Components to design in Figma

`header` (default + scrolled + mobile drawer) · `mega-menu` · `button` (primary, secondary, ghost, email) ·
`hero` · `dash-mock` · `stat-strip` · `model-card` · `model-quiz` (3 states) · `layer-stack` ·
`chip` (default/active) · `logo-marquee` · `feature-tile` · `reason-card` · `step-timeline` ·
`faq` (closed/open) · `cta-band` · `compare-table` · `provider-card` · `form-field` (default/focus/error) ·
`toast` (success/error) · `footer` · `breadcrumb` · `cookie-banner`.

### Motion

Fast and purposeful. CSS for state changes; GSAP + ScrollTrigger / SplitText / DrawSVG and Lenis
(self-hosted in `assets/js/vendor/`) for page choreography. All motion off when `prefers-reduced-motion`.

---

## 6. Repo structure (Phase C)

```
star_gaming_tech/
├─ index.html
├─ solutions/   white-label.html, turnkey.html, game-api.html, compare.html
├─ platform/    index.html, frontend.html, back-office.html, payments.html, infrastructure.html, growth.html
├─ games.html  about.html  contact.html  demo.html  404.html
├─ legal/       privacy.html, terms.html, cookies.html, responsible-gaming.html
├─ assets/
│  ├─ css/      tokens.css, base.css, components.css, pages.css
│  ├─ js/       main.js (nav, reveal, count-up), quiz.js, games.js, form.js
│  ├─ data/     providers.json
│  ├─ fonts/    *.woff2
│  └─ img/      brand/, icons/ (SVG sprite), providers/, og/
├─ robots.txt  sitemap.xml  site.webmanifest  favicon.ico  .nojekyll
├─ .github/workflows/pages.yml   (GitHub Pages deploy)
├─ .editorconfig  .gitignore  README.md  PLAN.md  STATUS.md
```

Rules:
- Header and footer live in each HTML file (good for SEO, works without JS). Keep them identical; one place to copy from: `partials/` folder (not deployed).
- No CDN fonts or scripts (speed + China/APAC reach).
- Every page: unique `<title>`, meta description, canonical, Open Graph, one H1.
- Local preview: `python -m http.server 8080 --bind 127.0.0.1`.

---

## 7. Content slots to get from client

| Slot | Needed for | Blocking? |
|---|---|---|
| Logo + brand colours | Figma | Done — we design them (navy + gold) |
| `[[PROVIDER_COUNT]]`, `[[GAME_COUNT]]`, `[[UPTIME]]`, `[[MITIGATION_CAPACITY]]`, `[[RESPONSE_SLA]]` | Home, Platform | No (placeholders) |
| Licence held (jurisdiction, number) | About | Decided 2026-12-04: not published. About links to contact.html?subject=licence ("Request our licence details") |
| Real provider list (+ logo permission) | Games | No |
| Back-office screenshots | Hero, Platform | No (we mock) |
| Contact: address | — | Decided 2026-12-04: no office address on the site |
| Legal entity, registration no., email | Legal pages, About, footer | Done 2026-12-03: STAR GAMING TECHNOLOGY SDN. BHD., 201401012248 (1088328-A), info@stargamingtech.com (also used for privacy, security and compliance contacts until role addresses are given) |
| Form destination | Contact | Yes, before launch |
| Domain | Deploy | Done 2026-12-04: stargamingtech.com (DNS pending; served from GitHub Pages default URL until then) |

---

## 8. Decisions (2026-12-02)

| Question | Decision |
|---|---|
| Languages | English only for now (structure kept i18n-ready) |
| Brand | Navy + star gold; we design the logo (no client assets) |
| Careers page | Not in v1 |
| Hosting | GitHub Pages |
| Markets page | Removed (2026-12-03): no dedicated market from client; copy targets Asia-Pacific |
| Games table | No HQ column |

---

## 9. Build checklist (Phase C → D)

- [ ] Repo scaffold, README, first commit
- [ ] Tokens + base CSS from Figma
- [ ] Header / footer / mobile nav
- [ ] Home
- [ ] Solution template ×3 + Compare
- [ ] Platform overview + ×5
- [ ] Games (JSON + filter)
- [x] About, Contact (+ form)
- [x] Legal ×4, 404
- [ ] SEO: meta, OG images, sitemap, robots, favicon set
- [ ] Accessibility pass (keyboard, focus, contrast, alt)
- [ ] Lighthouse ≥ 90 all four
- [ ] Deploy + domain
