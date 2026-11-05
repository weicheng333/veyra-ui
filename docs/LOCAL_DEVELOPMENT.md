# Local development and remote deployment

## Move this repository to a local machine
1. Extract or clone the repository.
2. Install Node.js 20+.
3. Enable Corepack and activate the pinned pnpm version: `corepack enable` then `corepack prepare pnpm@9.15.4 --activate` (or install pnpm 9.15+ using your preferred method).
4. Run `pnpm install` from the repository root (this also installs Turborepo).
5. Run `pnpm dev` to start the official website.
6. Run `pnpm typecheck` and `pnpm build` before committing. Both root scripts run through Turborepo (`turbo run …`); no global turbo install or key is required. Remote caching is optional and requires Vercel Remote Cache credentials (`TURBO_TOKEN`, `TURBO_TEAM`).

## Deploy the official site later
The showcase is a Vite single-page application. Build output:

```text
apps/showcase/dist/
```

Upload this directory to the chosen static host. Configure fallback/rewrite so requests for `/explore`, `/themes/...` (including `/themes/flat-smoked-glass-v5/components`), `/guides/...` and `/roadmap` return `/index.html`; otherwise direct navigation to nested Vue Router routes may return 404. The landing page at `/` is served by the same `index.html`.

No hosting provider or deployment credentials are assumed in this V1. Add the provider-specific workflow only after the remote host is chosen.

## Publish theme packages later
Before publishing:
- Publish `@veyra-ui/core` before `@veyra-ui/theme-flat-smoked-glass`, because the theme package declares the core package as a dependency.
- Confirm npm organization access to the `@veyra-ui` scope and run `npm login` locally (never commit tokens).
- Decide public vs private package access.
- Add package versioning (recommended: Changesets).
- Configure npm token as a repository secret, never commit it.
- Run package validation and test install from a clean sample app.
