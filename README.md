# Pobłocki Family Games

Static hub for family remakes, deployed as a single [Cloudflare Pages](https://pages.cloudflare.com/) site at [games.poblocki.family](https://games.poblocki.family).

| Path | Game |
| --- | --- |
| `/` | Hub landing page (EN/PL) |
| `/czolgi/` | [Czołgi AI 2026](https://github.com/apoblock/czolgi-ai-2026) |
| `/kret/` | [KRET (1991)](https://github.com/apoblock/kret-ai-2026) |

## Cloudflare Pages settings

| Setting | Value |
| --- | --- |
| Framework preset | None |
| Build command | `npm run build` |
| Build output directory | `dist` |
| Root directory | `/` (repository root) |
| Node version | 18+ (Pages default is fine) |

The build needs outbound `git` access so it can shallow-clone the game repos during the Pages build. Custom domain: `games.poblocki.family`.

## Local development

```bash
npm run build          # assemble dist/ (clones + builds games)
npm run preview        # serve dist/ at http://localhost:4173
```

Or any static server:

```bash
npx serve dist
```

After a successful build you should have:

- `dist/index.html`
- `dist/czolgi/index.html` (asset URLs under `/czolgi/…`)
- `dist/kret/index.html`

## How the build works

`npm run build` runs `scripts/build.mjs`, which:

1. Cleans and recreates `dist/`
2. Copies the hub from `site/` → `dist/`
3. Shallow-clones `czolgi-ai-2026`, runs `npm ci`, then `npx tsc && npx vite build --base=/czolgi/`, and copies the Vite output into `dist/czolgi/`
4. Shallow-clones `kret-ai-2026` and copies its web files into `dist/kret/` (skips `.git` and `README.md`)
5. Removes temporary clone folders under `.tmp/`

`dist/`, `node_modules/`, and `.tmp/` are gitignored.

## Adding another game

1. **Landing card** — append an entry to the `GAMES` array in [`site/games.js`](site/games.js) (`id`, `href`, bilingual title/blurb/tags).
2. **Build step** — append a matching entry to the `GAMES` array in [`scripts/build.mjs`](scripts/build.mjs):
   - `kind: "vite"` for a Vite app (set `base` to `/your-slug/`)
   - `kind: "static"` for a plain HTML/CSS/JS folder (list any files to exclude)
3. Run `npm run build` and confirm `dist/<slug>/index.html` exists and loads without 404s.
4. Commit, push, and let Cloudflare Pages redeploy.

## License

Game content remains under each upstream repository’s terms. This hub is packaging only.
