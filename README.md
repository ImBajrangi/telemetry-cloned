# Telemyr Clone (`#find` → `<footer>` + All Interactive Map Subpages)

Standalone, production-ready static clone of [telemyr.com](https://telemyr.com/) starting immediately after `#founders` (skipping the hero, "What we do", "You are here", "Why us", and "Our founders" sections as requested), keeping `blood-landing/` (`vrindopnishad.in`) completely untouched.

## Included Sections & Routes

- **`#nav`** — Minimal floating top bar with two-line morphing menu toggle, origami 3D-unfolding `+` mark (`logo.js`), and solid matte `#EDEDED` surface (zero GPU `backdrop-filter: blur`).
- **`#find`** — `"WHERE YOU FIND US"` 4×3 desktop / 2×4 mobile `1px` partner grid with 3D spring flip physics (`0.95 Hz, ζ 0.66`), row/col/diagonal anti-clash, hover/3s-tap full-bleed WebP photo reveal.
- **`#studies`** — `"CASE STUDIES"` `#f7f7f7` radial dot-grid showcase featuring Hastko, Brain Dead, Capeesh, and Violet Street with concentric pill CTAs (`R_outer 26px - 7px = R_inner 19px`).
- **`#join`** — `"Let's talk"` pinned `310svh` scroll-expand clip-path stage with two-pass WebGL frosted room, 3 slanted blue strobe beams, rotating 4-bar green liquid logo shader (`lines.mp4` + `lines.webp`), and word-by-word blur-rise landing headline + CTA.
- **`<footer>`** — CSS `view-timeline: --footer` parallax rise + top shade veil, word-by-word blur-rise headline, concentric pill button, 4-column nav grid, giant `28cqw` `telemyr` wordmark.
- **`#contact`** (`/contact/`) — Conversational mad-libs letter form with pill checkboxes/radios, validation, contrast-aware inline loading spinner + `aria-busy="true"` lock in `try/finally`, and graceful `mailto:` handoff.
- **All 9 Interactive Shadow-DOM Map Subpages**:
  - Case Studies: `/case-studies/hastko/`, `/case-studies/braindead/`, `/case-studies/capeesh/`, `/case-studies/violet-street/`
  - Applications: `/applications/data-analytics/`, `/applications/sop/`, `/applications/crm/`, `/applications/customer-service/`, `/applications/business-controller/`
- **`/privacy/`**, **`/app-privacy/`**, **`/eula/`** — Complete standalone document suite with self-hosted `Suisse Intl`, studio index dialog (`I` shortcut + `1..8` quick jump), and local zero-tracking cookie preference dialog.
- **`/applications/`** & **`/case-studies/`** — Physical static route `index.html` files for every single URL in `sitemap.xml` so direct reloads work `HTTP 200` even on plain `python3 -m http.server`.

## Local Preview

```bash
cd /Users/sakhi/code/vrindopnisad/telemyr-clone
node serve.mjs
# (or: python3 -m http.server 4179)
```

Open `http://127.0.0.1:4179/` (or directly jump to `http://127.0.0.1:4179/applications/data-analytics/`, `/app-privacy/`, `/eula/`, `/privacy/`, `/contact/`).
