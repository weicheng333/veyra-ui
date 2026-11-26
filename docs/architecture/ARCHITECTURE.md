# Architecture

## 1. Repository model

This project uses a **Monorepo for development** and **multiple packages for distribution**.

- Brand: **Veyra**; component library: **Veyra UI**; official website: **Veyra Design System**.
- GitHub repository: `veyra-ui`; npm scope: `@veyra-ui`; current version: `0.3.1`.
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

`tokens/core.tokens.json` captures the design intent and `schemas/core.tokens.schema.json` validates its structure. `css/index.css` is the hand-maintained runtime mapping for the shipped variables. Theme and palette JSON and CSS are maintained in their own packages. `pnpm check:design-system` validates the JSON sources against their schemas and compares the eight typography roles with Core CSS. See the [UI Kit Showcase standard](../design-system/UI_KIT_SHOWCASE.md) for product ownership and the [implementation rules](../design-system/UI_KIT_IMPLEMENTATION.md) for runtime mappings and verification.

### `packages/theme-flat-glass` (`@veyra-ui/theme-flat-glass`)
The first independently installable theme. It owns:
- `tokens/theme.tokens.json`: structured material source.
- `css/index.css`: framework-agnostic web material and shape recipes.
- `css/palettes/*.css`: independently importable color palettes (`rose`, `polar-lavender`) plus the shared `smoked` reset scope.
- `tokens/palettes/*.json` and `schemas/palette.tokens.schema.json`: color palette design intent and its contract.
- `adapters/element-plus/index.css`: optional Element Plus adapter.
- `components/specs/*.json`: versioned component specifications and retained draft profiles.

### Flat Glass UI Kit Showcase

| Route | Responsibility |
| --- | --- |
| `/themes/flat-glass` | Compatibility redirect to the component gallery |
| `/themes/flat-glass/components` | UI Kit with Foundations, Style Materials, Components and the supporting Patterns & Examples section. Extended Components is optional and currently hidden. The catalog opens on Components. Use the `section` query to open another module directly. Quick Start remains available from the header. |
| `/themes/flat-glass/material` | Development-only material notes linked from Style Materials |

`flatGlassShowcase.json` records the installed Element Plus inventory and its Foundations destinations. `flatGlassOwnership.json` records material dependencies, supported local appearances, patterns and application examples. `componentSamples.ts` and `elementPlusCatalog.ts` supply snippets. `GallerySample.vue` renders the default preview, specification and code. Existing Native CSS samples appear as optional comparisons. `FlatGlassFoundations.vue` reads runtime CSS variables for specimens, and `FlatGlassMaterials.vue` uses theme tokens for material specifications. In the showcase, `useThemeCanvas.ts` applies the palette to the document root so that body-teleported overlays receive it. Consumers can use local `data-palette` scopes if overlays inherit from or explicitly receive the same scope. [Adapter integration](../guides/THIRD_PARTY_ADAPTERS.md)

## 3. Dependency direction

```text
apps/showcase
  ├── Vue / Vue Router
  ├── Element Plus (showcase demo only)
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

For Element Plus, import its default CSS first, then the theme CSS, then the Element Plus adapter. The adapter uses Element Plus CSS variables and public component class hooks; teleported poppers may need a `popper-class` such as `fg-ep-popper`.

## 5. Future package expansion

When a new theme is approved, add a new package under `packages/theme-<name>` with the same public contract where applicable. Do not put all themes into one mandatory install. Shared code may move into `@veyra-ui/core` or a future adapter utility package only when there is a real reuse case.

## 6. Deployment

The official site is a static Vite SPA. Build it with `pnpm --filter @veyra-ui/showcase build`. Deploy `apps/showcase/dist` to a static host and enable history fallback to `index.html`.

## Color pipeline

Color travels through four layers, and only the second one is where a color switch belongs.

| Layer | What it owns | Example |
|---|---|---|
| L1 Tokens | theme-independent sizes, spacing, radii, motion | `--uds-*` |
| L2 Palette | the theme color variables | `--fg-surface-base`, `--fg-edge-*`, `--fg-text-*` |
| L3 Recipes | object, flat and inset recipes using scoped palette variables | `.fg-card`, `.fg-button--flat`, `.fg-surface` |
| L4 Adapter | maps a third-party library's variables onto the palette | `--el-* → --fg-*` |

### Switching color

A palette is an attribute scope: `data-palette="rose"` (or `data-palette="smoked"` to go back to the default) on a container or on a single material element. Material components inside re-resolve their own `--fg-glass-background` against the scoped palette variables; palette-neutral atoms (`fg-dot`, `fg-text-muted`, `fg-device-icon`, `fg-skeleton-*`, `fg-scan`, `fg-laser`) keep their fixed semantic colors.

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

The palette must sit on a **container**, never on the component tag:

- Element Plus colors its *inner* elements (`.el-input__wrapper` …), not the outer tag;
- overlays (popper, dialog, drawer, message) teleport to `<body>`, where a tag-level scope cannot reach;
- multi-root components drop undeclared attributes.

The adapter maps `--el-*` to `--fg-*` on `:root:root` (to outrank `html.dark`) and re-declares the mapping on `[data-palette]`, so a scoped palette repaints Element Plus too.

### Color palettes (three peers)

`smoked`, `rose` and `polar-lavender` (极地薰衣草紫) are **peer color palettes** of Flat Glass — equal alternatives selected with `data-palette`, never separate themes, pages or component examples. Each is one optional stylesheet (plus a design-intent token where specified). The table below only records the specific values of the light palette:

| Layer | What changes | What stays locked |
| --- | --- | --- |
| L2 Palette | surface colors, text, borders, shadows, accents, Element Plus hooks | seven-layer order, diagonal light direction, no blur |
| Geometry hooks | `--fg-surface-angle: 110deg`, `--fg-surface-mid-stop: 55%`, `--fg-border-angle: 110deg` | V5 defaults `135deg` / `62%` / `135deg` for Smoked and Rose |

Signature surface gradient: `linear-gradient(110deg, #E8EDF7 0%, #BCC8E6 55%, #9299C9 100%)`. It replaces **only** layer 2 (the flat surface) of the V5 stack. `css/palettes/smoked.css` re-declares the complete default hook set and is imported by both `rose.css` and `polar-lavender.css`, so a nested `data-palette="smoked"` resets geometry, shadows, accents and third-party hooks instead of inheriting the outer palette. `tokens/palettes/polar-lavender.tokens.json` is the design-intent source and `schemas/palette.tokens.schema.json` is its contract; CSS is still hand-maintained, so JSON → CSS generation remains a later task.
