# Veyra Design System

**Version:** 0.2.0 · **Status:** V1 foundation

Veyra Design System is the official website and documentation portal for **Veyra UI**, a framework-agnostic UI design system with independently publishable visual themes. The pnpm Monorepo is maintained as `veyra-ui` on GitHub. The showcase site is built with Vue 3, TypeScript, Vite, and Vue Router.

The public site has two presentation layers:

- **Official landing page (`/`)** — a cinematic, SpaceX-inspired product homepage for the design system.
- **Internal product platform (`/explore` onward)** — the documentation-style shell with the library overview, theme catalog, component gallery, platform guidance, adapter guide, and roadmap.

## Repository layout

```text
veyra-design-system/
├── apps/
│   └── showcase/                       # Official Vue website
├── packages/
│   ├── core/                           # Shared style-independent tokens (@veyra-ui/core)
│   └── theme-flat-smoked-glass/        # First publishable theme
│       ├── tokens/
│       ├── css/                        # Framework-agnostic CSS
│       ├── adapters/element-plus/      # Optional Element Plus adapter
│       └── components/specs/           # Component specifications (drafts)
├── docs/
├── AGENTS.md                           # Coding-agent handoff instructions
└── pnpm-workspace.yaml
```

## Requirements

- Node.js 20 or newer
- pnpm 9.15 or newer (activate with Corepack if needed: `corepack enable` then `corepack prepare pnpm@9.15.4 --activate`)

## Run locally

```bash
pnpm install
pnpm dev
```

The showcase site runs on the Vite development server (normally `http://localhost:5173`).

## Website routes

| Route | Purpose |
| --- | --- |
| `/` | Public landing page. Full-screen hero, material showcase, capabilities, theme preview, and the primary **Explore** entry. |
| `/explore` | Internal library overview: product positioning, core capabilities, style showcase, Element Plus adapter, and Vue usage. |
| `/themes` | Theme catalog inside the documentation shell. |
| `/themes/flat-smoked-glass-v5` | Flat Smoked Glass V5 detail page (material, specs, install). |
| `/themes/flat-smoked-glass-v5/components` | Component gallery for the theme: index sidebar, live samples, usage notes and Native/Element Plus code tabs. |
| `/guides/platforms` | Platform usage guidance. |
| `/guides/component-adapters` | Third-party component-library adapter guidance. |
| `/roadmap` | Project roadmap (hidden in production builds). |

The landing page and the internal shell deliberately use different layouts and navigation, while sharing one Vue Router history and the browser's normal back/forward behavior. Route changes always reset the scroll position to the top instantly.

## Build

```bash
pnpm build
pnpm typecheck
```

The root scripts run **Turborepo** (`turbo run build` / `turbo run typecheck`). The first build is cached under `.turbo/`; subsequent unchanged builds report `FULL TURBO`. No Turborepo key is required for local builds. Remote caching is optional and would require Vercel Remote Cache credentials (`TURBO_TOKEN`, `TURBO_TEAM`).

The static website output is `apps/showcase/dist`. It can be deployed to any static hosting provider. Configure SPA fallback so unknown paths serve `index.html`.

## Install the first theme in another project

```bash
pnpm add @veyra-ui/theme-flat-smoked-glass
```

Import the CSS after the component library's default stylesheet:

```ts
import 'element-plus/dist/index.css'
import '@veyra-ui/theme-flat-smoked-glass/css'
import '@veyra-ui/theme-flat-smoked-glass/element-plus'
```

The theme package does **not** install or bundle Element Plus. Install `element-plus` separately in the consuming application. The Element Plus adapter is an optional stylesheet integration.

> npm packages: `@veyra-ui/core` (shared tokens) and `@veyra-ui/theme-flat-smoked-glass` (first theme). The scope `@veyra-ui` is the public npm organization scope for Veyra UI.

## V1 implementation status

- Implemented: SpaceX-inspired official landing page, internal library overview, theme catalog/detail pages, platform guide, third-party adapter guide, roadmap page, native CSS theme entry, Element Plus CSS adapter.
- Verified locally: `pnpm typecheck`, `pnpm build`, production preview, all routes, explore-to-internal navigation, browser back/forward, mobile menu, locale switch, and responsive widths at 1440px, 390px and 320px.
- Typography: Smiley Sans (self-hosted display), Inter (self-hosted UI/body), DM Mono (self-hosted metadata/code); rebalanced type scale with larger small text and smaller display headings.
- Draft: many component specifications; component samples are illustrative and still require design review.
- Not implemented yet: JSON-to-CSS code generation, Figma/SwiftUI/Compose/React Native adapters, npm publishing pipeline, automated visual regression.
- Deferred by agreement: new-style-from-reference workflow and image-to-code reconstruction history.

See `docs/PROJECT_CONTEXT.md`, `docs/ARCHITECTURE.md`, and `docs/ROADMAP.md` before continuing development.
