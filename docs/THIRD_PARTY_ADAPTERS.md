# Third-party component-library adapters

`@veyra-ui/*` packages are installed from the public npm registry (no custom registry or token required).

## Principle
The design system does not bundle a component library. The consuming app installs its preferred component library and the theme package supplies a separate adapter stylesheet.

## Element Plus (V1 adapter)

Install both packages in the consuming Vue app:
```bash
pnpm add element-plus @veyra-ui/theme-flat-glass
```

Import in this order:
```ts
import 'element-plus/dist/index.css'
import '@veyra-ui/theme-flat-glass/css'
import '@veyra-ui/theme-flat-glass/element-plus'
```

The Element Plus adapter currently covers primary theme variables and common visual surfaces:
- Button
- Input / Textarea / Select wrapper
- Card / Tag / Switch
- Table
- Dialog / Drawer / Overlay
- Select and picker popper surface hooks

For teleported Select dropdown content, use:
```vue
<el-select popper-class="fg-ep-popper">...</el-select>
```

## Palette-aware colors

Every `--el-*` color in the adapter resolves through a `--fg-*` palette hook declared in `css/index.css` (accent scale, text, borders, table, overlay, popper, switch, placeholder and skeleton). The hook defaults equal the original V5 adapter values, so the Smoked palette is unchanged. Importing a palette stylesheet after the theme CSS therefore repaints Element Plus too — including the light Polar Lavender palette:

```ts
import '@veyra-ui/theme-flat-glass/css'
import '@veyra-ui/theme-flat-glass/element-plus'
import '@veyra-ui/theme-flat-glass/css/palettes/polar-lavender.css'
```

Keep `data-palette` on a **container** for Element Plus, never on the component tag: only inner elements read `--el-*`, and teleported overlays cannot see a tag-level scope. Pale surfaces need the adapter's `--fg-text-*` / `--fg-table-*` hooks to stay legible, which is why hard-coded white/grey text was removed from the adapter.

## Arco Design Vue (V1 CSS adapter)

Supported range: `@arco-design/web-vue >=2.50.0 <3` (class names and tokens verified against the official 2.59.0 stylesheet). Peer requirement: `vue >=3.2.0` (Arco Design Vue quick start). Install Arco in the consuming Vue app; the theme package bundles neither Arco nor Vue.

```bash
pnpm add @arco-design/web-vue @veyra-ui/theme-flat-glass
```

Import order (Arco CSS first, then the theme, an optional color palette, then the adapter):

```ts
// main.ts
import { createApp } from 'vue'
import ArcoVue from '@arco-design/web-vue'
import App from './App.vue'
import '@arco-design/web-vue/dist/arco.css'
import '@veyra-ui/theme-flat-glass/css'
import '@veyra-ui/theme-flat-glass/css/palettes/polar-lavender.css'
import '@veyra-ui/theme-flat-glass/arco-design'

createApp(App).use(ArcoVue).mount('#app')
```

Then use the global `a-*` components as usual: `<a-button>`, `<a-divider>`, `<a-table>`, `<a-skeleton>`. On-demand import via `unplugin-vue-components` / `ArcoResolver` works too, provided Arco's base stylesheet is still loaded before the adapter.

The adapter maps Arco's `body` semantic tokens (`--color-bg-*`, `--color-text-*`, `--color-fill-*`, `--color-border-*`, `--color-neutral-*`, `--color-mask-bg`) and `--primary-1..8` onto `--fg-*` palette hooks, so all three peer color palettes repaint Arco widgets. `--primary-*` are consumed by Arco as `rgb(var(--primary-N))` / `rgba(var(--primary-N), a)`, so the hooks stay comma-separated RGB triplets. Vue also ships fixed light-mode colors (`--color-tooltip-bg`, `--color-spin-layer-bg`, `--color-menu-light-bg`, `--color-bg-white`) that do not reference the semantic tokens; these are re-mapped too, otherwise a light palette leaves white slabs behind.

Component-level coverage in V1:

| Component | Treatment |
| --- | --- |
| Button | seven-layer glass for default / secondary, palette accent for primary, outline / dashed / text keep their semantics; `shape-circle` / `shape-round`, hover / active / focus / disabled / loading (Vue's white loading veil is replaced) |
| Divider | Vue draws the line on `.arco-divider-horizontal` itself (no `::before` rails); line follows `--fg-border-strong`, the absolutely positioned label uses the canvas color |
| Table | th / td backgrounds and the hard-coded `rgb(var(--gray-10))` text colors, sorted columns, `.arco-table-border` / `.arco-table-border-cell` wrappers and footer; hover follows the mapped `--color-fill-*` |
| Skeleton | Vue's `.arco-skeleton-line-row` / `.arco-skeleton-shape` blocks and `.arco-skeleton-animation` shimmer follow `--fg-skeleton-*` |
| Overlays | Message / Notification / Modal / Drawer / Popover popup content / Tooltip content / Select popup (Vue's hard-coded white tooltip text is replaced) |

**Why there is no React variant:** this adapter targets `@arco-design/web-vue`. `@arco-design/web-react` shares the same `body` token names but renders different DOM — React Skeleton uses `.arco-skeleton-text` / `.arco-skeleton-image` / `.arco-skeleton-animate` and Vue uses `.arco-skeleton-line-row` / `.arco-skeleton-shape` / `.arco-skeleton-animation`; Divider text alignment and popup containers differ as well. Reusing the token mapping is fine, but a React adapter needs its own component rules.

Arco portals render under `<body>`, outside the local component subtree. The overlay selectors are intentionally global and never scoped to `[data-palette]`; their colors come from the body-level mapping, so teleported DOM is not left in Arco's default palette. For a **scoped** palette on a section, the `[data-palette]` mapping repaints the components inside it, while portaled overlays keep the page-level palette — the same limitation as the Element Plus adapter.

### Component gallery compatibility tab

`/themes/flat-glass/components` has three usage modes: **Native CSS**, **Element Plus** and **Arco Design Vue**. The third tab is a documentation/preview surface for the adapter, not a new theme and not a component example owned by a color palette — the three peer color palettes are switched independently and repaint every sample in all three modes.

- Link straight to it with `?mode=arco-vue` (optionally combined with `?palette=polar-lavender`); the active mode is mirrored into the URL. Any page can deep-link into the tab — the link lives on the gallery route itself, not in another guide.
- It covers the four simple components the adapter targets: Button, Skeleton, Table and Divider. Each sample shows the `a-*` copy-paste snippet, the `.arco-*` class the adapter targets, and a mode-specific usage note.
- The showcase does **not** install `@arco-design/web-vue`. Its `dist/arco.css` ships a global normalize pass that would restyle the whole site, so the gallery previews reproduce Arco Vue's real class names / DOM shape (`apps/showcase/src/styles/arco-preview.css` supplies geometry only) and are painted by `@veyra-ui/theme-flat-glass/arco-design`. Install Arco in a real Vue app using the snippet above for fully interactive components.
- The **quick start** on the theme detail page has its own equivalent three tabs: Native CSS shows the theme-only import, Element Plus shows `element-plus/dist/index.css` → theme CSS → `/element-plus`, and Arco Design Vue shows `@arco-design/web-vue/dist/arco.css` → theme CSS → `/arco-design` with `app.use(ArcoVue)`. A single shared block documents the three peer color palettes, which work identically in all three modes.
- Arco **Table row hover** is restated in the adapter with `--fg-table-row-hover` (as a `background-image` layer over the opaque palette surface), because Arco's own hover rule is not present when only the adapter stylesheet is loaded — as in the gallery preview. The same hook drives the Element Plus table hover in the showcase.

## Important compatibility rules
- Element Plus remains an independently installed peer integration.
- Adapter CSS is imported after the component library's default stylesheet.
- The Element Plus adapter targets 2.x (`>=2.8.0 <3`); the Arco Design Vue adapter targets `@arco-design/web-vue` 2.x (`>=2.50.0 <3`). Verify against the exact installed version before production use.
- Teleported poppers render outside the local component subtree. Use the library's popup class API or a global adapter selector.
- Internal DOM/class changes may occur between library versions. Add screenshots and visual tests when supporting additional versions.
- Prefer official CSS variables for global semantic changes; use component selectors only for material-specific treatments not expressible through variables.

## Future adapters
Keep each library in its own directory under a theme package, for example `adapters/ant-design/`. Do not merge unrelated library selectors into the native CSS entry.
