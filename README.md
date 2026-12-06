# cit-museum-interactive-tour

CIT Museum Interactive Tour using React + TypeScript + Vite, with a three.js (React Three Fiber) map. There's no backend.

## Develop

```sh
npm install
npm run dev
```

## Edit content

All systems, their order in the walkthrough, map positions, descriptions and emulator links are in `src/data/systems.ts`. The array order is the walkthrough order. Floor outlines for the map are in `src/components/MapView.tsx` (`FLOOR_OUTLINES`).

Each system has its own link: `.../#/nancy`, `.../#/simale`, etc.

## Publish to GitHub Pages

Option A, one command (publishes `dist/` to a `gh-pages` branch):

```sh
npm run deploy
```

Then in the repo on GitHub: Settings -> Pages -> Source: "Deploy from a branch" -> `gh-pages` / `(root)`

Option B, automatic on every push to `main`: the workflow in `.github/workflows/deploy.yml` does this. In Settings -> Pages, set Source to "GitHub Actions".
