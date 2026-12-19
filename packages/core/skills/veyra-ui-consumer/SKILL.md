---
name: veyra-ui-consumer
description: Complete theme design-language, component-first development, and same-origin business-module extension guide shipped inside every @veyra-ui/theme-* npm package. Use whenever initializing or building Vue 3 pages with an installed Veyra UI theme package.
---

# Veyra UI Consumer Skill (`veyra-ui-consumer`)

This skill ships inside every published `@veyra-ui/theme-<id>` npm package at:

```text
node_modules/@veyra-ui/theme-<id>/skill/SKILL.md
```

Whenever you initialize a consumer project or build/modify **any** frontend page, component, or data-visualization view in a project using `@veyra-ui/theme-<id>`, follow all four pillars below:

1. **Theme Discovery & Zero-Drift Initialization**
2. **Complete Visual & Material Design Language**
3. **Existing `V*` Component Priority Rules**
4. **Same-Origin Style Extension for Uncovered Business Modules** (charts such as pie/line/bar, complex data grids, dashboards, custom cards)

---

## Step 1: Detect Installed Theme & Read Live Package Contracts

Never guess tokens, palettes, or component APIs from memory. Inspect the installed package directly under `node_modules/@veyra-ui/theme-<id>/`:

1. Read the consumer project's `package.json`:
   - Identify the single installed `@veyra-ui/theme-<id>` package.
   - Verify the consumer project does **not** separately install a conflicting `element-plus` or `@element-plus/icons-vue` dependency (both are already version-locked inside `@veyra-ui/theme-<id>`). Warn or remove duplicates if unnecessary.
2. Read the live design contract from `node_modules/@veyra-ui/theme-<id>/`:
   - `package.json` → real `exports` (`.`, `./style.css`, `./css`, `./components`, `./icons`, `./capabilities`, `./tokens`, `./manifest`, palette CSS).
   - `tokens/theme.tokens.json` → exact semantic colors, surfaces, borders, radii, spacing, typography, and shadows.
   - `theme-manifest.json` → full list of supported components, materials, and motion presets.
3. Configure the single app entry (`src/main.ts`) once:
   - Import the unified stylesheet once:
     ```ts
     import '@veyra-ui/theme-<id>/style.css'
     ```
     (For `@veyra-ui/theme-flat-glass` with peer palettes `rose` or `polar-lavender`, import `@veyra-ui/theme-flat-glass/css/palettes/rose.css` and/or `polar-lavender.css` immediately after `./style.css`.)
   - Set root theme attributes on `document.documentElement` so teleported overlays (`VDialog`, `VDrawer`, `VSelect`, `VPopover`, `VTooltip`) inherit automatically:
     ```ts
     document.documentElement.dataset.veyraTheme = '<id>'
     document.documentElement.dataset.theme = '<default-theme>'
     ```
   - Wrap the root `App.vue` in `<VConfigProvider>` imported from `@veyra-ui/theme-<id>`.
4. Optional first-time project hardening (recommended):
   - Persist this skill or reference `node_modules/@veyra-ui/theme-<id>/skill/SKILL.md` in the agent instruction file (`AGENTS.md` or frontend subagent config such as `coder`).
   - Optionally install `scripts/check-veyra-usage.mjs` and `templates/project-ui-rules.md` into the consumer project for automated static checks.

---

## Step 2: Complete Visual & Material Design Language

Every page and custom block MUST obey the installed theme's complete visual and material grammar (see `references/design-language-and-extension.md` and `references/pitfalls.md` for full token maps):

### A. Soft Relief (`@veyra-ui/theme-soft-relief`)
- **Color Modes**: `data-theme="light"` (暖瓷底 + 琥珀金主色 `--accent` / `--lk-glow`) and `data-theme="dark"` (黑曜石深灰底 + 靛蓝紫主色); never hardcode static light/dark hexes that break mode switching.
- **4 Material Surface Layers**:
  - `.mg-soft-raised` — porcelain / raised tactile surface (1.5px top specular inner lip + soft ambient dual shadow) for cards, pills, and primary controls.
  - `.mg-recessed` — recessed inset well for inputs, tracks, and sunken containers.
  - `.mg-frosted` — frosted sticky header surface.
  - `.mg-panel` — opaque elevated surface for dialogs, drawers, popovers, and menus.
- **Motion & Glow**: `VButton`, `VSegmented`, `VInput`, `VCard`, `VTag`, `VCheckTag`, and `VAlert` support the declarative **`motionEffect`** prop (`motion-effect="..."`) for mutually exclusive, on-demand lighting/physics presets (`VInput` keeps `:caret-glow="false"` backward compatibility when overriding Soft Relief's default `'caret-glow'`). Never layer duplicate glow effects on the same DOM node.

### B. Flat Glass (`@veyra-ui/theme-flat-glass`)
- **Peer Palettes**: `data-theme="smoked" | "rose" | "polar-lavender"` (all peer-level, driven by `--fg-*` tokens).
- **V5 Material Visual Lock**:
  - **Strictly NO `backdrop-filter`**: depth comes from the 7-layer surface stack and diagonal top-left/bottom-right highlight vs top-right/bottom-left shadow edges. Never add blur/glassmorphism hacks in consumer CSS.
  - Neutral focus rings (`--fg-focus-light`), restrained high-contrast text hierarchy (`--fg-text-primary` / `--fg-text-secondary` / `--fg-text-muted`), accent color reserved for primary actions and active indicators.

### C. Any Future `@veyra-ui/theme-<id>` Theme
- Derive the 9 design dimensions (palette/modes, surface materials, elevation/depth, typography scale, spacing & density, border radii, divider/stroke weight, iconography, motion physics) directly from `tokens/theme.tokens.json`, `theme-extension-plan.json`, and `theme-manifest.json` inside that package. Never mix tokens or materials from another theme.

---

## Step 3: Existing `V*` Component Priority Rules

Always check and reuse what the installed theme package already provides before writing custom markup:

1. **Single Theme Package & Locked Icons**:
   - Import ALL standard and pattern UI controls exclusively from `@veyra-ui/theme-<id>` (or its subpaths):
     - **Composite / Pattern Components First**: `VCatalogFilter` (flat filter & `VCollapse`-backed accordion directory), `VCommandPalette` (⌘K command search), `VNavTabs` (page-level tab navigation), `VConfigProvider`.
     - **Data & Form Suite**: `VTable`, `VTableColumn`, `VTableV2`, `VDescriptions`, `VStatistic`, `VProgress`, `VPagination`, `VForm`, `VFormItem`, `VInput`, `VInputNumber`, `VSelect`, `VOption`, `VDatePicker`, `VSegmented`, `VSlider`, `VSwitch`, `VCheckbox`, `VRadio`, `VButton`, `VCard`, `VTabs`, `VCollapse`, `VCollapseItem`, `VDialog`, `VDrawer`, `VPopover`, `VTooltip`, `VEmpty`, `VTag`, `VBadge`, `VIcon`, etc.
   - Import icons exclusively from `@veyra-ui/theme-<id>/icons` and render inside `<VIcon>`.
   - **Forbidden**: importing directly from `element-plus`, writing `<el-*>` tags, mixing two `@veyra-ui/theme-*` packages, or hand-coding native `<button>` / `<input>` / `<select>` / `<table>` skins when a `V*` component exists.
2. **Layout CSS & Toolbar Size Parity**:
   - Page `<style scoped>` owns layout (`grid`, `flex`, spacing, responsive breakpoints), NOT reskinning `.v-*` / `.el-*` internals with `!important` or hardcoded colors.
   - **Shared-Row Control Sizing**: Controls placed in the same horizontal toolbar, filter bar, or action row (`VSelect`, `VInput`, `VSegmented`, `VButton`, `VDatePicker`, `VInputNumber`) MUST share the same `size` tier (`small`, default, or `large`; keep compact rows consistently `small` and primary toolbars consistently default/`large`) inside a `display: flex; align-items: center` container rather than mixing unmatched control sizes or overriding one component's height manually.
3. **Component `motionEffect` Routing (Recommended Guidelines & Lazy Split Docs)**:
   - Use **`motionEffect`** (`motion-effect="..."`) instead of Element Plus's native `effect` prop (`effect` configures light/dark/plain variants on `VTag` / `VAlert` / `VTooltip`).
   - Passing `<V* motion-effect="..." />` mounts **at most one** effect cleanly on demand (JS + CSS lazy-loaded when non-default) and tears down previous overlays automatically.
   - **Recommended Defaults (Extensible by Scenario)**: Generally keep dense tables, routine secondary form buttons, and high-frequency status tags quiet (`auto` or `"none"`), and reserve emphasis lighting for primary CTAs, AI triggers, hero cards, and focused inputs — feel free to adapt or extend thoughtfully when your product experience benefits without violating visual locks or layering multiple effects per node.
   - **Mandatory Scoped Lookup Rule (Read What You Use, Before Designing or Coding)**: Whenever a task uses **any** component in the table below, you **MUST** open and read its linked guide (`references/motion/*.md`) **before** designing or writing code. Read **only** the guide(s) for the components actually involved in the current task — do **not** skip the ones you use, and do **not** preload every row in the table when unrelated components are not used:

     | Component | Default (`auto`) | Allowed `motionEffect` Values | Detailed Scenario Guide |
     | --- | --- | --- | --- |
     | `VButton` | Soft Relief: `lumen-rim`<br>Flat Glass: `magnetic` | `auto` \| `none` \| `lumen-rim` \| `border-beam` \| `scan-light` \| `laser-glow` \| `pointer-glow` \| `press-ripple` \| `magnetic` | [`references/motion/button.md`](references/motion/button.md) |
     | `VCard` | Soft Relief: `lumen-rim`<br>Flat Glass: `pointer-glow` | `auto` \| `none` \| `lumen-rim` \| `border-beam` \| `scan-light` \| `laser-glow` \| `pointer-glow` | [`references/motion/card.md`](references/motion/card.md) |
     | `VInput` | Soft Relief: `caret-glow`<br>Flat Glass: `none` | `auto` \| `none` \| `caret-glow` \| `lumen-rim` \| `border-beam` \| `laser-glow` \| `pointer-glow` | [`references/motion/input.md`](references/motion/input.md) |
     | `VTag` / `VCheckTag` | `none` | `VTag`: `auto` \| `none` \| `lumen-rim` \| `border-beam` \| `scan-light` \| `laser-glow`<br>`VCheckTag`: omits `scan-light` | [`references/motion/tag.md`](references/motion/tag.md) |
     | `VAlert` | `none` | `auto` \| `none` \| `lumen-rim` \| `border-beam` \| `scan-light` \| `laser-glow` \| `pointer-glow` | [`references/motion/alert.md`](references/motion/alert.md) |
     | `VSegmented` | Soft Relief: `lumen-rim`<br>Flat Glass: `goo-indicator` | `auto` \| `none` | [`references/motion/segmented.md`](references/motion/segmented.md) |

   - For custom non-`V*` containers only, import from `@veyra-ui/theme-<id>/capabilities` or `@veyra-ui/effects/<subpath>` and invoke `detach()` in `onBeforeUnmount`.
4. **Theme Mode & Palette Switcher Selection (Recommended Playbook)**:
   - Prefer the installed theme's idiomatic switcher rather than generic sun/moon placeholders (`references/theme-mode-switcher.md` — recommended defaults, adaptable to your layout):
     - **Soft Relief Topbar / Global `light` ↔ `dark` Toggle**: Recommended to use the official Lumen dot-morph switch (`<button type="button" role="switch" data-theme-toggle :aria-checked="themeMode === 'dark'" @click="toggleTheme" />`) driven by `mountSoftReliefLumen(document.documentElement, { interactiveRim: false })` from `@veyra-ui/theme-soft-relief/engine` (plus `@veyra-ui/effects/lumen-rim.css`). In compact forms/drawers, `VSegmented` or `VSelect` + `VOption` works cleanly too.
     - **Flat Glass 3 Peer Palettes (`smoked` / `rose` / `polar-lavender`)**: Recommended to use `VSegmented` (elastic `goo-indicator`) in headers/toolbars, `VSelect` + `VOption` in compact drawers/forms, or `VCommandPalette` for `⌘K` switching — never expose a binary light/dark toggle for Flat Glass.
     - Always update `document.documentElement.dataset.theme` synchronously so Teleport overlays and dynamic chart tokens repaint together.
5. **Signature & Theme-Specific Components (`references/signature-components.md`)**:
   - When building capability grids, resource catalogs, payment cards, telemetry gauges, language pills, or `⌘K` navigation, check `references/signature-components.md` for recommended role mappings (e.g. Soft Relief `.capability` dot-matrix cards / `.portal-card` / `.language-toggle`; Flat Glass `.fg-credit-card` / telemetry gauge pattern) and extend them cleanly within your domain.

---

## Step 4: Same-Origin Style Extension for Uncovered Business Modules

When a feature requires modules **not** shipped in `@veyra-ui/theme-<id>` — such as **charts & data visualization** (pie/donut charts, line/area charts, bar charts, scatter/radar plots via ECharts / Chart.js / D3 / SVG), **advanced business tables** (pivot tables, frozen-column analytics grids, editable spreadsheets), **kanban boards, rich editors, or topology canvases** — you MUST extend them in the exact same design language rather than dropping in default third-party themes. Read `references/design-language-and-extension.md` for full checklists and code recipes.

Core same-origin extension rules:

1. **Wrap & Compose with Existing `V*` Chrome**:
   - The outer card/panel, header, time-range/filter bar (`VSelect`, `VSegmented`, `VDatePicker`, `VInput`), actions (`VButton`), pagination (`VPagination`), empty/loading states (`VEmpty`, `v-loading`), and popovers MUST use the installed theme's `V*` components.
   - For data tables, prefer `VTable` / `VTableV2` + `VPagination` first; only introduce a specialized grid when business requirements exceed `VTableV2`, and skin its wrapper/header/cells with the theme's tokens.
2. **Read Semantic Tokens Dynamically (Zero Hardcoded Clashing Palettes)**:
   - Never keep default third-party chart palettes (e.g. bright white ECharts backgrounds or clashing primary colors).
   - Resolve theme tokens at runtime via `getComputedStyle(document.documentElement)` (canvas/surface bg, primary/secondary text, hairline gridlines, accent ramp, semantic status colors, tooltip surface/border/radius) and pass them into the chart/grid configuration.
3. **Sync Reactively with `data-theme` Changes**:
   - Observe `document.documentElement` (`MutationObserver` watching `attributeFilter: ['data-theme']` or app theme state) and re-apply resolved token colors to chart instances / custom canvases immediately when the user switches Light/Dark or `smoked`/`rose`/`polar-lavender`.
   - Maintain WCAG contrast across every mode (`>= 4.5:1` for text/tooltips, `>= 3:1` for series/axes).
4. **Preserve Theme Material Locks & Restraint**:
   - Match the theme's border radius scale, divider weight, and surface elevation.
   - In **Flat Glass**, never apply `backdrop-filter` to chart tooltips, floating legends, or custom cards.
   - In **Soft Relief**, keep warm tactile hierarchy and do not attach heavy streaming glow onto dense chart primitives or table cells.
5. **Typography & Tabular Numerals**:
   - Use the theme font stack and `font-variant-numeric: tabular-nums` on all KPI values, chart axis labels, percentages, tooltip metrics, and numeric table columns.
6. **Lifecycle Cleanup & Performance**:
   - Lazy-load heavy visualization libraries (`echarts`, etc.) only on routes/widgets that render them; dispose chart instances, `ResizeObserver`, and `MutationObserver` in `onBeforeUnmount`; respect `prefers-reduced-motion`.

---

## Step 5: Mandatory Verification Before Finishing

After initializing or editing any UI page:
1. Run the project's static check (e.g. `node scripts/check-veyra-usage.mjs` if installed), typecheck, and build.
2. Verify every supported `data-theme` mode in the browser — checking main views, teleported overlays (`VSelect`, `VDialog`, `VDrawer`), and any extended business modules (charts / complex tables) for theme fidelity, contrast, and zero console errors.
