# Third-party component-library adapters

## Principle
The design system does not bundle a component library. The consuming app installs its preferred component library and the theme package supplies a separate adapter stylesheet.

## Element Plus (V1 adapter)

Install both packages in the consuming Vue app:
```bash
pnpm add element-plus @ui-design-system/theme-flat-smoked-glass
```

Import in this order:
```ts
import 'element-plus/dist/index.css'
import '@ui-design-system/theme-flat-smoked-glass/css'
import '@ui-design-system/theme-flat-smoked-glass/element-plus'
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
<el-select popper-class="dsg-ep-popper">...</el-select>
```

## Important compatibility rules
- Element Plus remains an independently installed peer integration.
- Adapter CSS is imported after the component library's default stylesheet.
- The adapter currently targets Element Plus 2.x (`>=2.8.0 <3`). Verify against the exact installed version before production use.
- Teleported poppers render outside the local component subtree. Use the library's popup class API or a global adapter selector.
- Internal DOM/class changes may occur between library versions. Add screenshots and visual tests when supporting additional versions.
- Prefer official CSS variables for global semantic changes; use component selectors only for material-specific treatments not expressible through variables.

## Future adapters
Keep each library in its own directory under a theme package, for example `adapters/ant-design/`. Do not merge unrelated library selectors into the native CSS entry.
