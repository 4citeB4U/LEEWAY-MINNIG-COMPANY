# LeeWay Workforce Command Center

The public interface is deployed to GitHub Pages:

https://4citeB4U.github.io/LEEWAY-MINNIG-COMPANY/

## Local development

Prerequisite: Node.js 22.14 or newer.

```sh
npm ci
npm run build
npm run preview
```

The Express runtime and `/api/*` endpoints are not hosted by GitHub Pages. The Pages site serves the static frontend; runtime-backed features require the Express server and its separately configured services.

## Deployment

Pushes to `main` build the frontend and publish `dist/` through GitHub Actions. The deployment workflow is in `.github/workflows/pages.yml`.

The AI Studio prompt/reference media is intentionally excluded from the public repository and the production build.
