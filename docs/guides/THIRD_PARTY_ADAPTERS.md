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

Element Plus is the adapter exercised in the showcase. The package declares `>=2.8.0 <3`; the current gallery was verified with 2.14.7. Individual components introduced later require their corresponding library versions. The UI Kit shows Element Plus previews where applicable and keeps the Native CSS recipes as comparisons. Catalog entries, CSS selector evidence and verified browser behavior are separate measures. [Coverage inventory](../themes/flat-glass/ADAPTER_COVERAGE.md)

The adapter maps palette tokens and applies the [material hierarchy](../themes/flat-glass/MATERIAL_TIERS.md): ordinary actions are flat, inputs are inset, nested cards are quiet, and standalone cards and substantial overlays retain V5. Short feedback and common poppers use opaque light-weight surfaces.

For teleported Select dropdown content, use:
```vue
<el-select popper-class="fg-ep-popper">...</el-select>
```

## Palette-aware colors

Every `--el-*` color in the adapter resolves through a `--fg-*` palette hook declared in `css/index.css` (accent scale, text, borders, table, overlay, popper, switch, placeholder and skeleton). Importing a palette stylesheet after the theme CSS therefore repaints Element Plus too — including the light Polar Lavender palette:

```ts
import '@veyra-ui/theme-flat-glass/css'
import '@veyra-ui/theme-flat-glass/element-plus'
import '@veyra-ui/theme-flat-glass/css/palettes/polar-lavender.css'
```

Keep `data-palette` on a **container** for Element Plus, never on the component tag: only inner elements read `--el-*`, and teleported overlays cannot see a tag-level scope. Pale surfaces need the adapter's `--fg-text-*` / `--fg-table-*` hooks to stay legible, which is why hard-coded white/grey text was removed from the adapter.

## Important compatibility rules
- The adapter declares the Element Plus peer range `>=2.8.0 <3`.
- Element Plus remains an independently installed peer integration.
- Adapter CSS is imported after the component library's default stylesheet.
- Teleported poppers render outside the local component subtree. Use the library's popup class API or a global adapter selector.
- Internal DOM/class changes may occur between library versions. Add screenshots and visual tests when supporting additional versions.
- Prefer official CSS variables for global semantic changes; use component selectors only for material-specific treatments not expressible through variables.

## Future adapters
Keep each library in its own directory under a theme package, for example `adapters/ant-design/`. Do not merge unrelated library selectors into the native CSS entry.
