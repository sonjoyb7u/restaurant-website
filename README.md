# Ember — Wood-Fired Kitchen & Bar

A fictional restaurant website for **Ember**, a live-fire kitchen and bar in SoHo, New York.
Built as static HTML pages with Tailwind CSS (compiled locally via the CLI) and vanilla ES6.

## Run it

Install the dev tooling once, then build the stylesheet:

```bash
npm install
npm run build:css
```

Serve the folder and open `index.html`:

```bash
npm run serve
# or
npx serve .
```

When editing classes, rebuild automatically:

```bash
npm run watch:css
```

`assets/css/tailwind.css` is generated from `assets/css/input.css` — edit the theme or `@source` list there, not the output file.

## What's inside

- `index.html` — page markup: hero, story, new dishes, filterable menu, reservations, opening hours, reviews, contact, footer/newsletter
- `about.html` — About us page: origin story, values, the hearth, history timeline, team, the room, visit CTA
- `assets/css/input.css` — Tailwind entry point: `@theme` palette/fonts and the scanned source files
- `assets/css/tailwind.css` — compiled Tailwind output (committed so the site runs without a build)
- `assets/css/styles.css` — custom styles layered on top of Tailwind (reveals, marquee, menu tabs, toast, reduced-motion, print)
- `assets/js/main.js` — sticky header, mobile menu, scroll-spy nav, scroll reveals, menu filtering, live SoHo opening status, reservation + newsletter validation, toast, back-to-top

## Details

- **Fonts:** Outfit (display) and Plus Jakarta Sans (body) — both sans-serif
- **Palette:** bone `#f6f1e8`, cream `#fbf8f2`, sand `#eae0d0`, ink `#15120e`, ember `#ce4b24`, olive `#66705a`
- **Imagery:** [Unsplash](https://unsplash.com)
- **Hours:** Mon–Wed 5–10 pm · Thu 5–11 pm · Fri 12–11:30 pm · Sat 11 am–11:30 pm · Sun 11 am–9 pm ET, computed for `America/New_York`
- Reservations and newsletter are front-end demos — no data is sent anywhere.

## Accessibility

Lighthouse (desktop, served locally): Accessibility 100, Best Practices 100, SEO 100.
The page supports keyboard navigation, visible focus styles, `prefers-reduced-motion`, and labelled form errors.
