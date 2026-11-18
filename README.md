# Veyra Design System

**Version:** 0.3.0 · **Status:** V1 foundation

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
│   └── theme-flat-glass/               # First publishable theme
│       ├── tokens/ + schemas/           # Material + color palette design intent
│       ├── css/ + css/palettes/        # Framework-agnostic CSS + color palettes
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
| `/explore` | Internal library overview: product positioning and core capabilities. |
| `/themes` | Theme catalog inside the documentation shell. |
| `/themes/flat-glass` | Flat Glass detail page (material, specs, app-fit guidance, tabbed quick start). |
| `/themes/flat-glass/components` | Component gallery for the theme: index sidebar, live samples, usage notes, three usage tabs and mode-specific code snippets. |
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

The packages are published on the public npm registry, so no custom registry or token is needed:

```bash
pnpm add @veyra-ui/theme-flat-glass
```

Import the CSS after the component library's default stylesheet:

```ts
import 'element-plus/dist/index.css'
import '@veyra-ui/theme-flat-glass/css'
import '@veyra-ui/theme-flat-glass/element-plus'
```

The theme package does **not** install or bundle Element Plus. Install `element-plus` separately in the consuming application. The Element Plus adapter is an optional stylesheet integration.

> npm packages: `@veyra-ui/core` (shared tokens) and `@veyra-ui/theme-flat-glass` (first theme). The scope `@veyra-ui` is the public npm organization scope for Veyra UI.

## Sub-theme palettes

Palettes are optional stylesheets inside the theme package — no extra package to install. Import them **after** the theme CSS (and the Element Plus adapter):

```ts
import '@veyra-ui/theme-flat-glass/css/palettes/polar-lavender.css'
```

```html
<section data-palette="polar-lavender">…</section>
```

| id | Look | Notes |
| --- | --- | --- |
| `smoked` | dark | V5 default, built into `css/index.css` (no import needed) |
| `rose` | dark | experimental |
| `polar-lavender` | light | 极地薰衣草紫 — `linear-gradient(110deg, #E8EDF7 0%, #BCC8E6 55%, #9299C9 100%)`, replacing only the flat-surface layer of the seven-layer V5 stack |

Use `data-palette` on `<html>` for a whole page, on a container for a group, or on one material element; a nested `data-palette="smoked"` switches back to the default. The Element Plus adapter reads the same `--fg-*` hooks, so third-party widgets follow the palette. Full contract, token and nesting rules: `packages/theme-flat-glass/README.md`.

## Composing a page (layout rhythm)

Components do not compose themselves. The theme also ships the outer skeleton — container width, section rhythm, stack/row/grid and the display type scale — so a composed page reads like the official site instead of a pile of parts:

```html
<div class="fg-container"><div class="fg-page">
  <div class="fg-section">
    <p class="fg-eyebrow"><span class="fg-eyebrow-line"></span>Product</p>
    <h1 class="fg-page-title">Ship the <em>glass</em>, keep the skeleton.</h1>
    <p class="fg-lead">One rhythm for all three palettes.</p>
  </div>
  <div class="fg-section">
    <div class="fg-grid fg-grid--3">…cards…</div>
  </div>
</div></div>
```

Rhythm tokens (`--fg-space-1…10`, `--fg-container-max`, `--fg-section-gap`, `--fg-display-size`) are geometry only, so every palette shares one layout. Rules, the full page skeleton and a copy-paste prompt for coding agents: `docs/AI_COMPOSITION.md`.

## V1 implementation status

- Implemented: SpaceX-inspired official landing page, internal library overview, theme catalog/detail pages, platform guide, third-party adapter guide, roadmap page, native CSS theme entry, Element Plus CSS adapter.
- Implemented color palettes: Smoked (V5 default), Rose and Polar Lavender (light, exact 110deg gradient) are three peer color themes of `theme-flat-glass`, switched with `data-palette`; none is a separate theme, component or page.
- Implemented third-party CSS adapters: Element Plus (Vue, live demo in the showcase) and Arco Design Vue (`@arco-design/web-vue >=2.50.0 <3`: Button / Divider / Table / Skeleton + overlay tokens). Neither library is bundled in the theme package; Arco's React package renders different DOM and is not covered by this adapter.
- Component gallery has three usage tabs (Native CSS / Element Plus / Arco Design Vue); the Arco tab previews adapter-compatible Arco DOM without installing Arco in the showcase. The theme detail page carries a tabbed quick start with per-mode install commands and import order (native CSS, Element Plus, Arco Design Vue), plus a single shared block for the three peer color palettes.
- Verified locally: `pnpm typecheck`, `pnpm build`, production preview, all routes, explore-to-internal navigation, browser back/forward, mobile menu, locale switch, and responsive widths at 1440px, 390px and 320px.
- Typography: Smiley Sans (self-hosted display), Inter (self-hosted UI/body), DM Mono (self-hosted metadata/code); rebalanced type scale with larger small text and smaller display headings.
- Draft: many component specifications; component samples are illustrative and still require design review.
- Not implemented yet: JSON-to-CSS code generation, Figma/SwiftUI/Compose/React Native adapters, npm publishing pipeline, automated visual regression.
- Deferred by agreement: new-style-from-reference workflow and image-to-code reconstruction history.

See `docs/PROJECT_CONTEXT.md`, `docs/ARCHITECTURE.md`, and `docs/ROADMAP.md` before continuing development.
