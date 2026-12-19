# Veyra UI · Veyra Design System

**Version:** 0.9.0 · **Live site:** [https://www.cursortrial.top/](https://www.cursortrial.top/)

**Veyra UI** is a multi-theme, framework-agnostic UI design system shipped as an npm monorepo. Two independently installable visual themes — **Flat Glass** and **Soft Relief** — sit on shared design tokens and taxonomy (`@veyra-ui/core`) and a standalone, tree-shakeable interaction & motion package (`@veyra-ui/effects`). Each theme package ships framework-agnostic CSS plus a Vue 3 / Element Plus `V*` component suite.

`apps/showcase` is the official showcase and design workbench (Vue 3, TypeScript, Vite, Vue Router):

- **Landing page (`/`)** — the public product homepage for the design system.
- **Theme catalog (`/themes`)** — theme entries and their UI Kits (`/themes/flat-glass/components`, `/themes/soft-relief/components`), with live samples, usage notes, code snippets and Quick Start.
- **Interaction & Motion Studio (`/interaction-motion`)** — live previews, schema-driven parameter tuning, presets and dev code mapping for shared motion capabilities.
- **Integration guide (`/guides/integration`)** — installation and integration entry points.

## Published packages

| Package | Role |
| --- | --- |
| `@veyra-ui/core` | Shared style-independent tokens, authoritative taxonomy, composition validator and motion-effect catalog |
| `@veyra-ui/effects` | Zero-dependency interaction & motion primitives with per-subpath ESM + CSS |
| `@veyra-ui/theme-flat-glass` | Flat Glass V5 theme — three peer color palettes: `smoked` / `rose` / `polar-lavender` |
| `@veyra-ui/theme-soft-relief` | Soft Relief theme — `light` / `dark` color palettes with the Lumen engine |

## Repository layout

```text
ui-design-system/
├── apps/
│   └── showcase/                       # Official Vue website & Interaction/Motion Studio
├── packages/
│   ├── core/                           # @veyra-ui/core — tokens, taxonomy, validator, motion catalog
│   ├── effects/                        # @veyra-ui/effects — independent, tree-shakeable motion package
│   ├── theme-flat-glass/               # @veyra-ui/theme-flat-glass — Flat Glass V5
│   │   ├── tokens/ + schemas/          # Material + color palette design intent
│   │   ├── css/ + css/palettes/        # CSS + peer color palettes (smoked / rose / polar-lavender)
│   │   ├── adapters/element-plus/      # Element Plus CSS adapter
│   │   └── skill/                      # Built-in AI Skill for consumers
│   └── theme-soft-relief/              # @veyra-ui/theme-soft-relief — Soft Relief (light / dark)
├── docs/
│   ├── specs/                          # Core specifications
│   └── guides/                         # Local dev, deployment, platform & adapter guides
├── scripts/                            # Build, validation and release scripts
├── tests/                              # Design-system and API tests
├── AGENTS.md                           # AI entry point & spec index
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
| `/` | Public landing page. |
| `/themes` | Theme catalog. |
| `/themes/flat-glass/components` | Flat Glass UI Kit: categorized sidebar, live samples, usage notes, code snippets and Quick Start. |
| `/themes/flat-glass/templates/admin-console` | Admin console template built with Flat Glass. |
| `/themes/soft-relief/components` | Soft Relief UI Kit: categorized sidebar, live samples, usage notes, code snippets and Quick Start. |
| `/themes/soft-relief/templates/ai-portal` | AI portal template built with Soft Relief. |
| `/interaction-motion` | Shared Interaction & Motion Studio. |
| `/guides/integration` | Integration and platform guidance. |

## Build

```bash
pnpm build
pnpm typecheck
pnpm check:design-system
```

The root scripts run **Turborepo** (`turbo run build` / `turbo run typecheck`). No Turborepo key is required for local builds. The static website output is `apps/showcase/dist`; deploy it to any static host with SPA fallback so unknown paths serve `index.html`.

## Install a theme in another project

The packages are published on the public npm registry, so no custom registry or token is needed:

```bash
pnpm add @veyra-ui/theme-flat-glass
```

`element-plus` and `@element-plus/icons-vue` are direct dependencies of the theme packages, so they are installed with the theme. Import the CSS after the component library's default stylesheet:

```ts
import 'element-plus/dist/index.css'
import '@veyra-ui/theme-flat-glass/css'
import '@veyra-ui/theme-flat-glass/element-plus'
```

The Element Plus adapter is an optional stylesheet integration. For Soft Relief, import `@veyra-ui/theme-soft-relief/css` (plus `@veyra-ui/theme-soft-relief/css/light` or `@veyra-ui/theme-soft-relief/css/dark`).

> The `@veyra-ui` scope is the public npm organization scope for Veyra UI.

### Components and motion effects

Theme packages export a Vue 3 `V*` component suite (`VButton`, `VCard`, `VInput`, `VTag`, `VAlert`, `VSegmented`, `VNavTabs`, `VCatalogFilter` and more) wrapping Element Plus. Components opt into a single mutually exclusive motion effect with the `motion-effect` prop (for example `auto`, `none`, `lumen-rim`, `caret-glow`, `border-beam`, `scan-light`, `laser-glow`, `pointer-glow`, `press-ripple`, `magnetic`); `@veyra-ui/core/motion` exports the catalog and resolver, and `@veyra-ui/effects` exposes each effect as a standalone subpath (`@veyra-ui/effects/caret-glow`, `@veyra-ui/effects/press-ripple`, …).

## Color palettes

Flat Glass ships three peer color palettes as optional stylesheets inside the theme package — no extra package to install. Import them **after** the theme CSS and the Element Plus adapter:

```ts
import '@veyra-ui/theme-flat-glass/css/palettes/polar-lavender.css'
```

```html
<section data-palette="polar-lavender">…</section>
```

| id | Look | Notes |
| --- | --- | --- |
| `smoked` | dark | V5 default, built into `css/index.css` (no import needed) |
| `rose` | dark | peer color palette |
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

Rhythm tokens (`--fg-space-1…10`, `--fg-container-max`, `--fg-section-gap`, `--fg-display-size`) provide shared geometry across palettes. See the core specifications: [Architecture](docs/specs/ARCHITECTURE.md) · [Taxonomy & Showcase](docs/specs/TAXONOMY_AND_SHOWCASE.md) · [Shared Capabilities](docs/specs/SHARED_CAPABILITIES.md) · [Theme Extension](docs/specs/THEME_EXTENSION.md) · [Rebuild Plan](docs/specs/REBUILD_PLAN.md).

## Documentation index

See [docs/README.md](docs/README.md) for architecture specs, local development, deployment and adapter guides.

## Vue 组件与主题

[安装、可运行示例与主题 CSS 规范](docs/specs/COMPONENTS_AND_THEME_CSS.md)。
