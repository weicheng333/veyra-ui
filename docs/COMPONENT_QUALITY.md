# Phase 2 — Token quality and component specifications

Status: **completed** for the four items shown on the roadmap page.

## 1. JSON Schema contracts

| Contract | File | Consumer |
| --- | --- | --- |
| Core tokens | `packages/core/schemas/core.tokens.schema.json` | `packages/core/tokens/core.tokens.json` (`$schema: ../schemas/core.tokens.schema.json`) |
| Theme tokens | `packages/theme-flat-glass/schemas/theme.tokens.schema.json` | `packages/theme-flat-glass/tokens/theme.tokens.json` (`$schema: ../schemas/theme.tokens.schema.json`) |
| Component specs | `packages/theme-flat-glass/schemas/component.spec.schema.json` | Every implemented spec in `components/specs/*.json` (`$schema: ../../schemas/component.spec.schema.json`) |
| Color palette tokens | `packages/theme-flat-glass/schemas/palette.tokens.schema.json` | `packages/theme-flat-glass/tokens/palettes/polar-lavender.tokens.json` (`$schema: ../../schemas/palette.tokens.schema.json`) |

The schemas use JSON Schema 2020-12. They describe the DTCG-style `$type` / `$value` token leaves, theme material layers, and the component-spec contract (anatomy, variants, sizes, density, states, tokens, accessibility and examples). Schemas are exported from the packages:

- `@veyra-ui/core/schema`
- `@veyra-ui/theme-flat-glass/schema/theme`
- `@veyra-ui/theme-flat-glass/schema/component`
- `@veyra-ui/theme-flat-glass/schema/palette`

Validation execution is intentionally deferred to Phase 3 (build and release automation).

## 2. Implemented component specs

Six specs are implemented and verified:

| Component | Spec | Category | Variants | Sizes |
| --- | --- | --- | --- | --- |
| Button | `components/specs/button.json` | basic | pill solid, pill secondary, Element Plus | compact 44 / standard 56 / comfortable 72 |
| Input | `components/specs/input.json` | form | single-line, textarea, labelled | compact 32 / standard 40 / comfortable 48 |
| Select | `components/specs/select.json` | form | single, themed teleported popper | compact 32 / standard 40 / comfortable 48 |
| Card | `components/specs/card.json` | basic | standard, panel, Element Plus | compact / standard / comfortable padding |
| List Item | `components/specs/list-item.json` | data | static, interactive | compact 44 / standard 56 / comfortable 64 |
| Drawer | `components/specs/drawer.json` | feedback | rtl, ltr | compact / standard / comfortable width |

All six define `default`, `hover`, `focusVisible`, `pressed` and `disabled` states; Button also defines `loading`. The visual state matrix lives at `/themes/flat-glass/components#states`.

## 3. Dimensions, density and accessibility

### Size tokens

Core tokens add `control.height-compact|standard|comfortable`, `control.padding-x-*`, `control.gap-*` and `field-height-*`. Core CSS exposes them as `--uds-control-*` / `--uds-field-*`; the theme maps them through `.fg-control--compact|standard|comfortable` and keeps the original V5 button at comfortable (72px).

### Density

Density is expressed through gap and vertical padding in the component spec. The theme classes reuse the same control variables, so density changes do not fork the material recipe.

### Accessibility contract

Every spec records role, keyboard model, focus treatment, contrast and component-specific notes. Implemented page-level support:

- Skip link to `#main-content` on every route.
- Visible `:focus-visible` ring (2px orange, 3px offset) for links, buttons, tabs and custom controls.
- `aria-current="page"` on top navigation; `aria-current` on component-index items.
- Code tabs use `role="tablist"` / `role="tab"` / `aria-selected` / roving `tabindex`, with ArrowLeft/ArrowRight/Home/End support.
- Language toggle exposes `aria-pressed`; sidebar toggle exposes `aria-expanded` and an accessible name.
- Motion respects `prefers-reduced-motion` (landing snap, goo indicator, skeletons, transitions).
- Muted copy on dark surfaces raised to `#a1a1a8` (≥ 4.5:1) for breadcrumbs, metadata, card copy, tables and footer.

Known contrast note: decorative corner labels and codes remain intentionally low-emphasis; they are not used as the only carrier of information.

## 4. Responsive, empty, loading and error states

- Component state matrix scrolls horizontally below 880px; at 320/390px the page itself does not overflow.
- Forms, selects, cards and list rows fill available width on narrow screens; list rows wrap at ≤560px.
- Button loading state is defined by spec (`aria-busy`, stable width).
- Theme-level async states: `.fg-glass--loading`, `.fg-glass--error`, `.fg-state-empty`, `.fg-state-error-text`, `.fg-skeleton-line`.
- Matrix previews include loading skeleton card/list, empty card, and an error input with retry action.
- Reduced motion disables the skeleton shimmer.

## Verification

- Dev + production builds checked at 1440 / 390 / 320px.
- Six specs structurally checked: required fields present, three size variants, five required states, non-empty accessibility and examples.
- Token files checked for required groups and DTCG-style leaves.
- State matrix rendered with 6 component rows × 5 states + 3 async examples; no console errors.
- Code-tab keyboard navigation, skip link and focus ring verified in Playwright.
- Full token/spec JSON Schema validation is Phase 3 scope.
