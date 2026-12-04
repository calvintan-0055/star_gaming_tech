# Star Gaming Tech — website

Static B2B marketing site for an iGaming platform provider. Pure HTML, CSS and
vanilla JS: no framework, no build step, no CDN. Plan and decisions: [PLAN.md](PLAN.md).

## Run locally

```sh
python -m http.server 8080 --bind 127.0.0.1
```

Open <http://127.0.0.1:8080/>. The dev preview of the shared header and footer is at
<http://127.0.0.1:8080/partials/preview.html>. Use a server, not `file://`: the SVG icon
sprite only loads over HTTP.

## Layout

```
assets/css/   tokens.css → base.css → components.css → pages.css (cascade layers, same order)
assets/js/    main.js (header, mega menus, drawer); page scripts added as built
assets/img/   brand/ (logo, favicon), icons/sprite.svg, providers/, og/
assets/fonts/ self-hosted woff2 (see README there)
partials/     shared head / header / footer: the single source, not deployed
tools/        sync-partials.py: copies partials into pages
```

## Shared markup

Header and footer markup lives in every page (SEO, works without JS) but is
edited only in `partials/`. After changing a partial or adding a page:

```sh
python tools/sync-partials.py
```

See [partials/README.md](partials/README.md) for the page skeleton and markers.

## Deploy

Pushing to `site-v1` runs `.github/workflows/pages.yml`: it checks the partials are
in sync, drops dev-only files, rebases `404.html`'s root-absolute paths onto the
Pages base path, and publishes to GitHub Pages. Pull requests into `site-v1` run the
same checks without deploying. In the repo settings, set Pages → Source to
"GitHub Actions".
