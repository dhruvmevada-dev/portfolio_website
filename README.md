# Dhruv Mevada: portfolio

A portfolio laid out as a city at night. Every landmark on the map is a section. Pick one and it opens into floating pieces, with a named light for each project, job or skill. The original one-page design is kept at `/classic/`.

The site is a static export, so any static host can serve it. No Node.js server is needed.

## Tech stack

- Next.js 16 (App Router, static export), React 19, TypeScript, Tailwind CSS
- three.js for the city and the skill range
- zustand for shared state
- next/font, so fonts are served from the site itself

## Routes

| Route | What it is |
|---|---|
| `/` | The whole city |
| `/about/`, `/skills/`, `/experience/`, `/projects/`, `/education/`, `/achievements/`, `/contact/` | One landmark, with its details in the side panel |
| `/projects/#<slug>` | One light on a landmark, for example `/projects/#smart-bunny` |
| `/projects/<slug>/`, `/experience/<slug>/`, `/about/more/` | Full pages. A direct link opens without the code lock, so it can be shared |
| `/skill-range/` | A short game with the skills |
| `/classic/` | The original design |
| `/api/index.json` | List of the JSON endpoints that the terminal uses |

The project code lock is part of the show, not security. Codes are made in the browser and nothing is sent.

## Project structure

```
app/(city)/         the map site: layout, styles and one address per place
app/(range)/        the skill range
app/classic/        the original design
app/api/            JSON endpoints, written as static files at build time
components/city/    map shell, side panel, full pages, terminal, code lock
components/world/   the skill range, and parts of the earlier runner design (not used now)
components/*.tsx    components of the original design
game/city/          the 3D city: world, landmarks, camera and movement
game/*              the skill range, and the earlier runner (not used now)
lib/city.ts         landmarks, their positions and addresses
lib/                API answers, state, terminal commands, fonts, metadata
data/portfolio.ts   all content; edit this file to update both designs
```

## 1. Before you build

Open `data/portfolio.ts`:

- Set `site.siteUrl` in `data/portfolio.ts` to your real domain (e.g. `https://dhruvmevada.dev`) — this drives canonical URLs, the sitemap, and Open Graph tags.
- Add real project links: fill in `githubUrl` / `link` per project where you have them.
- Optional per project: `screenshots` (files in `public/`), `myRole` and `highlights`. They appear on the project page when filled in.

### Placeholder media in the classic design

Everything below is a generated placeholder so the layout has real visual weight from day one. Replace each with your own asset at the same path/filename (or update the reference in the listed component) and rebuild:

| Placeholder | Used in | Replace with |
|---|---|---|
| `public/videos/hero-bg.mp4` (+ `public/images/hero-bg-poster.jpg`) | `components/Hero.tsx` — background video overlay behind your name | A short (5–10s), muted, looping clip of you coding / your apps in action. Keep it under a few MB — it autoplays. |
| `public/images/avatar-placeholder.svg` | `components/Hero.tsx` — layered foreground portrait | A real photo of you (PNG/JPG), ideally transparent-background or a clean crop |
| `public/images/project-flutter-placeholder.png` / `project-unity-placeholder.png` | `components/Projects.tsx` — one shared thumbnail per project category | Real per-project screenshots — swap the two shared images for a `screenshot` field per project in `data/portfolio.ts` if you want unique art per project |
| `public/images/pattern-circuit.svg` | `components/PatternBg.tsx` — tiled background texture on Skills/Achievements/Testimonials | Optional — keep, tweak the SVG, or delete `<PatternBg />` from a section to remove it |
| `public/og-image.png` | Social share preview (`app/layout.tsx`) | A real 1200×630 preview card |
| `public/favicon.ico` | Browser tab icon | Your own favicon |


## 2. Run locally

```bash
npm install
npm run dev
```

Visit `http://localhost:3000`.

## 3. Build for production

```bash
npx tsc --noEmit
npm run lint
npm run build
```

This produces a fully static site in the `out/` folder (plain HTML/CSS/JS, no server needed) because `next.config.mjs` sets `output: "export"`.

## 4. Deploy to Hostinger

**Shared hosting (most common — static files only):**

1. Run `npm run build` on your machine.
2. Zip the contents of the `out/` folder (not the folder itself — the files inside it).
3. In hPanel → **Websites → your domain → File Manager**, open `public_html`, delete the default files, and upload/extract your zip there so `index.html` sits directly inside `public_html`.
4. Point your domain's nameservers/DNS to Hostinger if you haven't already (hPanel walks you through this when you add the domain).
5. Visit your domain — it should load immediately, no build step needed on the server.

**Hostinger Node.js / VPS hosting (optional, if you want SSR later):**

1. Remove `output: "export"` from `next.config.mjs`.
2. Push the repo (or upload it) to your Node.js hosting environment.
3. Set the start command to `npm run build && npm run start` and the app port to whatever Hostinger's Node panel expects (commonly read from `process.env.PORT`).

## 5. Custom domain + HTTPS

Hostinger issues a free SSL certificate automatically for domains pointed at it — enable it under **hPanel → SSL** once the domain is connected. No code changes needed.

## Editing content later

Everything text-based (name, bio, projects, experience, testimonials, education, skills, socials) lives in `data/portfolio.ts`. Change the data there and re-run `npm run build` — you don't need to touch any component file for content updates.

## Credits

3D models: [KayKit](https://kaylousberg.itch.io/) by Kay Lousberg, CC0.
