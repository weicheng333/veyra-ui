# Architecture

## 1. Repository model

This project uses a **Monorepo for development** and **multiple packages for distribution**.

- Brand: **Veyra**; component library: **Veyra UI**; official website: **Veyra Design System**.
- GitHub repository: `veyra-ui`; npm scope: `@veyra-ui`; current version: `0.3.0`.
- One Git repository contains the official site, shared tokens and theme source packages.
- Each theme package has its own package name and version.
- A product project installs only the theme package it needs.
- Core is independently published and is a dependency of the Flat Glass theme package. Git release tags and npm package versions are tracked separately.

## 2. Workspace packages

### `apps/showcase`
The official website, with two deliberately separate presentation layers:

- **Public landing page** (`src/views/LandingPage.vue`, route `/`): full-screen, cinematic brand page. It renders outside `SiteShell`, uses `meta.layout = 'landing'`, and has its own styles in `src/styles/landing.css`.
- **Internal product platform** (`/explore` onward): documentation shell with top bar and footer. The library overview, theme catalog, UI Kit, guides and roadmap all render inside `SiteShell`; overview-specific styles live in `src/styles/overview.css`.

The **Explore** action on the landing page navigates to `/explore`, which explains the product and links to the catalog, platform guidance, adapter guidance and roadmap. Vue Router history is shared, so normal browser back/forward behavior is preserved.

### `packages/core` (`@veyra-ui/core`)
Style-independent values: spacing scale, radius roles, typography primitives and motion defaults.

`tokens/core.tokens.json` captures the design intent and `schemas/core.tokens.schema.json` validates its structure. `css/index.css` is the hand-maintained runtime mapping for the shipped variables. Theme and palette JSON and CSS are maintained in their own packages. `pnpm check:design-system` validates the JSON sources against their schemas and compares the eight typography roles with Core CSS. See the [UI Kit Showcase standard](../design-system/UI_KIT_SHOWCASE.md) for product ownership and the [implementation rules](../design-system/UI_KIT_IMPLEMENTATION.md) for runtime mappings and verification.

### `packages/shared-capabilities` (`@veyra-ui/shared-capabilities`, private)
Internal monorepo source of truth for cross-theme interaction, physics motion and lighting capabilities (`pointer-track`, `magnetic`, `pointer-glow`, `scan-light`, `laser-glow`), governed by `registry.json` and `schemas/capability-registry.schema.json`. Themes never declare this package as a runtime dependency; `scripts/build-theme-capabilities.mjs` resolves transitive dependencies, validates theme parameter presets, tree-shakes unused capabilities, and inlines only the required JS/CSS/types directly into each theme package's `dist/`.

### `packages/theme-flat-glass` (`@veyra-ui/theme-flat-glass`)
The primary independently installable theme (**Dark Minimal Glass**). It owns:
- `tokens/theme.tokens.json`: structured material source and Material Application Policy.
- `theme-manifest.json`: six-category asset registry aligned with `ui-theme-classification`, recording independent `designSource` and `implementationSource`.
- `capabilities.config.json` & `dist/capabilities.{mjs,d.mts,css}`: Flat Glass presets (4px restrained magnetic, 160px smoked pointer glow, 3.4s scan light, 0.55s laser glow) and bundled shared capabilities.
- `theme-extension-plan.json`: nine-dimension design language analysis, capability adaptation matrix, derived components and composition rules.
- `css/index.css` & `css/palettes/*.css`: framework-agnostic web recipes and peer palettes (`smoked`, `rose`, `polar-lavender`).
- `adapters/element-plus/index.css`: optional Element Plus adapter.
- `components/specs/*.json`, `components/coverage.json`, `components/metadata.json`, composition rules and offline validator.

### `packages/theme-liquid-glass` (`@veyra-ui/theme-liquid-glass`)
Second independently installable reference theme (**Liquid Glass**) proving multi-theme isolation over the shared capability layer: consumes the exact same `magnetic` and `pointer-glow` source with elastic 14px / 260px screen presets while tree-shaking out unused `scan-light` and `laser-glow`.

### UI Kit Showcase Routes

| Route | Responsibility |
| --- | --- |
| `/themes/flat-glass` | Compatibility redirect to `/themes/flat-glass/components` |
| `/themes/flat-glass/components` | Manifest-driven six-category UI Kit for Dark Minimal Glass (`foundations`, `materials`, `interaction-motion`, `components`, `layouts-blocks`; `page-templates` omitted as `NOT_PRESENT`). Preserves legacy `?section=extended` and `#component-scan`/`#component-laser` links. |
| `/themes/liquid-glass/components` | Manifest-driven UI Kit for Liquid Glass (`foundations`, `materials`, `interaction-motion`, `components`), demonstrating dynamic section generation and independent shared-capability presets. |
| `/capabilities` | Development-only Shared Capabilities Registry showing all registered capabilities, dependency graph, multi-theme presets and tree-shaken bundle sizes. |
| `/themes/flat-glass/material` | Development-only material notes linked from Visual Materials |
| `/architecture`, `/roadmap` | Development pages for workspace architecture and the roadmap |

`flatGlassShowcase.json` records the installed Element Plus inventory and its Foundations destinations. `flatGlassOwnership.json` records material dependencies, patterns and application examples. The generated `appearanceCapabilities` matrix in the theme coverage export determines the available appearance options. `componentSamples.ts` and `elementPlusCatalog.ts` supply snippets. `GallerySample.vue` renders the default preview, specification and code. Existing Native CSS samples appear as optional comparisons. `FlatGlassFoundations.vue` reads runtime CSS variables for specimens, and `FlatGlassMaterials.vue` uses theme tokens for material specifications. In the showcase, `useThemeCanvas.ts` applies the palette to the document root so that body-teleported overlays receive it. Consumers can use local `data-palette` scopes if overlays inherit from or explicitly receive the same scope. [Adapter integration](../guides/THIRD_PARTY_ADAPTERS.md)

## 3. Dependency direction

```text
apps/showcase
  ├── Vue / Vue Router
  ├── Element Plus and Element Plus Icons (live previews)
  └── @veyra-ui/theme-flat-glass
        └── @veyra-ui/core

consuming Vue application
  ├── Vue
  ├── Element Plus (if the app chooses it)
  └── @veyra-ui/theme-flat-glass

consuming React application
  ├── React
  └── @veyra-ui/theme-flat-glass (native CSS entry)
```

The theme package does not depend on Vue or React. Element Plus is an optional peer integration, never bundled into the theme package.

## 4. CSS entry points

- `@veyra-ui/theme-flat-glass/css`: material tokens and framework-agnostic recipes.
- `@veyra-ui/theme-flat-glass/element-plus`: optional CSS adapter for Element Plus, demonstrated with real components.
- `@veyra-ui/theme-flat-glass/tokens`: raw JSON token file.

For Element Plus, import its default CSS first, then the theme CSS, the Element Plus adapter and optional palette CSS. The adapter uses Element Plus CSS variables and public component class hooks; teleported poppers may need a `popper-class` such as `fg-ep-popper`.

## 5. Future package expansion

When a new theme is approved, add a new package under `packages/theme-<name>` with the same public contract where applicable. Do not put all themes into one mandatory install. Shared code may move into `@veyra-ui/core` or a future adapter utility package only when there is a real reuse case.

## 6. Deployment

The official site is a static Vite SPA. Build it with `pnpm --filter @veyra-ui/showcase build`. Deploy `apps/showcase/dist` to a static host and enable history fallback to `index.html`.

## 7. Verification

Run `pnpm check:design-system` for static token, export, coverage and composition checks. The production Showcase browser suite covers render and interaction at multiple viewport widths and palette scopes. [Implementation and verification](../design-system/UI_KIT_IMPLEMENTATION.md#验证清单)

## Color pipeline

Color travels through four layers, and only the second one is where a color switch belongs.

| Layer | What it owns | Example |
|---|---|---|
| L1 Tokens | theme-independent sizes, spacing, radii, motion | `--uds-*` |
| L2 Palette | the theme color variables | `--fg-surface-base`, `--fg-edge-*`, `--fg-text-*` |
| L3 Recipes | object, flat and inset recipes using scoped palette variables | `.fg-card`, `.fg-button--flat`, `.fg-surface` |
| L4 Adapter | maps a third-party library's variables onto the palette | `--el-* → --fg-*` |

### Switching color

A palette is an attribute scope: `data-palette="rose"` (or `data-palette="smoked"` to go back to the default) on a container or on a single material element. Material components inside re-resolve their own `--fg-glass-background` against the scoped palette variables; Scan Light reads the selected palette’s `--fg-scan-line` and `--fg-scan-glow` hooks. Laser Glow uses the theme’s shared white highlight.

```html
<!-- one component -->
<div class="fg-card" data-palette="rose">…</div>

<!-- a group -->
<section data-palette="rose">
  <div class="fg-card">…</div>
  <button class="fg-button">…</button>
</section>

<!-- default palette inside a rose scope -->
<section data-palette="rose">
  <div class="fg-card" data-palette="smoked">…</div>
</section>
```

### Element Plus

Apply `data-palette` to a container whose descendants include the rendered controls. For teleported overlays, set the palette on the document root, as the Showcase does, or use the component’s supported mounting options to keep the popup in the local scope. For example, `ElSelect` supports `:teleported="false"`.

The adapter maps `--el-*` to `--fg-*` on `:root:root` (to outrank `html.dark`) and re-declares the mapping on `[data-palette]`, so a scoped palette repaints Element Plus too.

### Color palettes (three peers)

`smoked`, `rose` and `polar-lavender` (极地薰衣草紫) are **peer color palettes** of Flat Glass — equal alternatives selected with `data-palette`, never separate themes, pages or component examples. Each has a palette stylesheet and a matching design-intent JSON file. The table below only records the specific values of the light palette:

| Layer | What changes | What stays locked |
| --- | --- | --- |
| L2 Palette | surface colors, text, borders, shadows, accents, Element Plus hooks | seven-layer order, diagonal light direction, no blur |
| Geometry hooks | `--fg-surface-angle: 110deg`, `--fg-surface-mid-stop: 55%`, `--fg-border-angle: 110deg` | V5 defaults `135deg` / `62%` / `135deg` for Smoked and Rose |

Signature surface gradient: `linear-gradient(110deg, #E8EDF7 0%, #BCC8E6 55%, #9299C9 100%)`. It replaces **only** layer 2 (the flat surface) of the V5 stack. `css/palettes/smoked.css` re-declares the complete default hook set and is imported by both `rose.css` and `polar-lavender.css`, so a nested `data-palette="smoked"` resets geometry, shadows, accents and third-party hooks instead of inheriting the outer palette. `tokens/palettes/polar-lavender.tokens.json` is the design-intent source and `schemas/palette.tokens.schema.json` is its contract; CSS is still hand-maintained, so JSON → CSS generation remains a later task.
