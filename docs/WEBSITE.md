# Documentation website

The Vite workspace is the interactive public documentation site. All component families use real package imports and the hash-based routes work with static hosting, including GitHub Pages project sites.

Run locally:

```sh
pnpm install --frozen-lockfile
pnpm build
pnpm --filter vite-example dev
```

Build: `pnpm --filter vite-example build`. Output: `examples/vite/dist`.

Deploy: repository Settings → Pages → Build and deployment → Source → GitHub Actions. The Documentation site workflow builds and deploys on main pushes, or can be dispatched manually. Expected URL: https://hari7261.github.io/ui-sucks/. Availability must be confirmed after deployment.

Registry and GitHub release data are fetched independently. Source previews are not represented as published versions. If the endpoints are unreachable, the site displays the error and official source links. Key API props and limitations are documented alongside each live preview; use TypeScript declarations for full signatures. Maintain the catalogue when exporting new component families.
