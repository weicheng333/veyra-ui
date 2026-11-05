# Architecture

## 1. Repository model

This project uses a **Monorepo for development** and **multiple packages for distribution**.

- Brand: **Veyra**; component library: **Veyra UI**; official website: **Veyra Design System**.
- GitHub repository: `veyra-ui`; npm scope: `@veyra-ui`; current version: `0.2.0`.
- One Git repository contains the official site, shared tokens and theme source packages.
- Each theme package has its own package name and version.
- A product project installs only the theme package it needs.
- Shared tokens can be published as a dependency when more themes require them.

## 2. Workspace packages

### `apps/showcase`
The official website, with two deliberately separate presentation layers:

- **Public landing page** (`src/views/LandingPage.vue`, route `/`): full-screen, cinematic brand page. It renders outside `SiteShell`, uses `meta.layout = 'landing'`, and has its own styles in `src/styles/landing.css`.
- **Internal product platform** (`/explore` onward): documentation shell with top bar and footer. The library overview, theme catalog, theme detail, guides and roadmap all render inside `SiteShell`; overview-specific styles live in `src/styles/overview.css`.

The **Explore** action on the landing page navigates to `/explore`, which explains the product and links to the catalog, platform guidance, adapter guidance and roadmap. Vue Router history is shared, so normal browser back/forward behavior is preserved.

### `packages/core` (`@veyra-ui/core`)
Style-independent values: spacing scale, radius roles, typography primitives and motion defaults.

### `packages/theme-flat-smoked-glass` (`@veyra-ui/theme-flat-smoked-glass`)
The first independently installable theme. It owns:
- `tokens/theme.tokens.json`: structured material source.
- `css/index.css`: framework-agnostic web material and shape recipes.
- `adapters/element-plus/index.css`: optional Element Plus adapter.
- `components/specs/*.json`: component specifications (currently draft).

## 3. Dependency direction

```text
apps/showcase
  ├── Vue / Vue Router
  ├── Element Plus (showcase demo only)
  └── @veyra-ui/theme-flat-smoked-glass
        └── @veyra-ui/core

consuming Vue application
  ├── Vue
  ├── Element Plus (if the app chooses it)
  └── @veyra-ui/theme-flat-smoked-glass

consuming React application
  ├── React
  └── @veyra-ui/theme-flat-smoked-glass (native CSS entry)
```

The theme package does not depend on Vue or React. Element Plus is an optional peer integration, never bundled into the theme package.

## 4. CSS entry points

- `@veyra-ui/theme-flat-smoked-glass/css`: material tokens and framework-agnostic recipes.
- `@veyra-ui/theme-flat-smoked-glass/element-plus`: optional overrides for Element Plus.
- `@veyra-ui/theme-flat-smoked-glass/tokens`: raw JSON token file.

For Element Plus, import its default CSS first, then the theme CSS, then the Element Plus adapter. The adapter uses Element Plus CSS variables and public component class hooks; teleported poppers may need a `popper-class` such as `dsg-ep-popper`.

## 5. Future package expansion

When a new theme is approved, add a new package under `packages/theme-<name>` with the same public contract where applicable. Do not put all themes into one mandatory install. Shared code may move into `@veyra-ui/core` or a future adapter utility package only when there is a real reuse case.

## 6. Deployment

The official site is a static Vite SPA. Build it with `pnpm --filter @veyra-ui/showcase build`. Deploy `apps/showcase/dist` to a static host and enable history fallback to `index.html`.
