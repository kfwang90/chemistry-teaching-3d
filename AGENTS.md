# AGENTS.md

Client-only React SPA (Vite 8 + React 19 + three/@react-three) that renders four
crystal structures in 3D. No backend, no API calls, no TypeScript.

## Commands

```bash
npm install
npm run dev       # http://localhost:5173/chemistry3d/
npm run lint      # oxlint (JS/JSX only)
npm run test      # node:test, pagination utility only
npm run build     # vite build -> dist/
npm run preview   # http://localhost:4173/chemistry3d/
```

- Node `^20.19.0 || >=22.12.0` (required by Vite 8).
- No formatter or typecheck script. Verify with
  `npm run lint && npm run test && npm run build`.
- `npm run lint` reports ~7 pre-existing warnings, 0 errors (unused `camera` /
  `useEffect` in `*Visualization.jsx`). New warnings are worth avoiding.
- `npm run build` warns about a >500 kB chunk (three.js bundle). That is expected.
## Deployment

- Production URL: `https://www.01040610.xyz/chemistry3d/` (same Pages artifact as
  `https://kfwang90.github.io/chemistry3d/`).
- `vite.config.js` must keep `base: '/chemistry3d/'`; routing uses `HashRouter`
  (`/chemistry3d/#/nacl`) because GitHub Pages has no SPA history fallback.
  Changing either breaks the deployed app while dev may still work.
- Publish by building, copying `dist/` into the blog repo
  `E:\workspace\vs_projects\kfwang90.github.io\source\chemistry3d\` (Hexo copies
  it through `skip_render: 'chemistry3d/**'`), then pushing that repo's `main`
  branch; its Actions workflow runs `hexo generate` and deploys Pages.

## Styling: Tailwind v4 setup, do not regress it

`tailwindcss@4.3.5` + `@tailwindcss/postcss` are installed. `src/index.css` must
keep the v4 form:

```css
@import "tailwindcss";
@config "../tailwind.config.js";
```

- Do **not** reintroduce `@tailwind base/components/utilities`; v4 ignores them,
  utilities silently disappear, and every `className` in JSX renders unstyled.
  If the design looks unstyled, check `dist/assets/*.css` for `grid-cols-` etc.
- v4 does not auto-load `tailwind.config.js` and ignores its `content` globs
  (sources are auto-detected). The config only supplies `ion-na` / `ion-cl`.
- Keep global resets inside `@layer base` (as in `src/index.css`). An unlayered
  `* { margin: 0; padding: 0 }` (previously in `src/App.css`) overrides every
  Tailwind spacing/margin utility because unlayered CSS beats all layers.
- Page CSS should not bootstrap Tailwind. `src/pages/Home.css` is only local
  backgrounds; don't add card styles there that duplicate utilities.
- Visual contract: `DESIGN_SPEC.md` (white minimalist, gray surfaces,
  blue=Na / emerald=Cl, 320px sidebar + flexible 3D canvas).

## Code map

- `index.html` -> `src/main.jsx` -> `src/App.jsx` (routes `/`, `/nacl`,
  `/cscl`, `/zns`, `/diamond`; `*` redirects to `/`).
- `src/pages/Home.jsx`: product-style home page. Search filters `CRYSTAL_INFO`,
  every card is a square live 3D preview plus name/meta, and results paginate at
  `PAGE_SIZE = 10` (`src/utils/pagination.js`). Search resets to page 1; the
  pager only renders when `totalPages > 1`. Card `filePath` drives the route.
- `src/components/CrystalPreview.jsx`: lightweight R3F thumbnail used by the home
  cards (own lights/camera, no Environment/Stage/shadows, canvas pointer events
  disabled so the card link works). It gets ions/radii/colors/bonds from
  `src/data/crystalViews.js`, which maps `CRYSTAL_INFO.id` -> crystal data.
  Keep it cheap: one canvas per visible card.
- `src/components/{NaCl,CsCl,Zns,Diamond}Visualization.jsx`: each is a
  self-contained ~360-line near-duplicate (local `Ion`, `Bond`, `CrystalScene`,
  `CameraControls`, control panel, `<Canvas>`). There is no shared abstraction in
  use; changing 3D behavior on every page means editing all four files.
  `src/components/CrystalScene.jsx` and the `src/components/index.js` barrel are
  dead code (NaCl-only leftovers).
- Do not add drei `<Environment preset=...>` (or `<Stage environment="studio">`)
  to these pages: presets fetch HDR files from a CDN, and the uncaught fetch
  failure unmounts the whole React tree when offline. The pages pass
  `environment={null}` and rely on Stage's built-in lights; the home thumbnails
  also use only local lights.
- `src/data/{nacl,cscl,zns,diamond}Crystal.js`: each exports `IONIC_RADII`,
  `ION_COLORS`, `<NAME>_LATTICE_CONSTANT`, `<name>Ions` (fractional coords 0..1),
  `generateSupercell`, `getBonds`, `CELL_BOUNDS`; `src/data/index.js` re-exports
  them under aliased names plus `CRYSTAL_INFO`.
- Adding a crystal: new data module -> re-export in `src/data/index.js` ->
  `CRYSTAL_INFO` entry -> `src/data/crystalViews.js` entry -> visualization
  component -> route in `src/App.jsx`. Data, preview map, and router must agree.
- Unreferenced/dead: `src/pages/HomePage.css` (old dark theme), `src/assets/*`
  (`hero.png`, `react.svg`, `vite.svg`), `public/icons.svg`.

## Content conventions and known data issues

- User-facing copy and code comments are Chinese; keep new UI text Chinese.
- `CRYSTAL_INFO` has factual errors worth knowing before touching data:
  CsCl is labeled `碘化钙` (cesium chloride = 氯化铯), and ZnS is described as
  hexagonal Wurtzite while rendering uses one cubic lattice constant and
  fractionally normalized coordinates. Do not copy these as reference values.
- `generateSupercell` divides coordinates by `repeats`, so a supercell is scaled
  down to fit the same unit-cube coordinate range rather than growing in world
  space. Ion counts are extrapolated separately (`count * size ** 3`) in pages.
- `src/components/CrystalScene.jsx` and `NaClVisualization.jsx` each define their
  own `CrystalScene`; imports from `../data/naclCrystal` deliberately alias the
  generic names (`IONIC_RADII`, `ION_COLORS`, `generateSupercell`, `getBonds`).
- `task_breakdown.md` is a Chinese delivery plan. Pagination (10/page) and square
  cards are implemented on the home page; the "元素图像" requirement is satisfied
  by live 3D previews rather than static image files.
