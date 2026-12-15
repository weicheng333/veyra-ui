---
name: veyra-theme-onboarding
description: >-
  Analyze raw or incomplete theme materials (style briefs, screenshots, tokens, HTML/CSS snippets, or source repos), calibrate theme-authentic component and motion parameters, and build a complete spec-compliant @veyra-ui/theme-<id> package with Showcase integration. Use when onboarding or extending a Veyra UI theme without filling static JSON form templates.
---

# Veyra UI New Theme Onboarding & Parameter Calibration

This skill guides AI agents to analyze **arbitrary, even incomplete theme source materials** (design briefs, screenshots, CSS/HTML snippets, Figma/color notes, or legacy bundles), derive **theme-authentic component styling & motion parameters**, strictly align everything with VEYRUI taxonomy and engineering red lines, and ship a verified `@veyra-ui/theme-<id>` package + Showcase page.

> Never require the user to fill a rigid input JSON template first. Extract what exists, inherit VEYRUI baselines where allowed, leave genuinely absent optional categories empty (`NOT_PRESENT`), and pause for user confirmation before adding non-standard components outside the approved whitelist.

---

## Authoritative Specs & Dictionaries (Read Before Writing)

Read the core specs and machine registries directly so decisions reflect the current repository truth:

- Project red lines: [AGENTS.md](../../../AGENTS.md)
- Taxonomy, naming, semantic IDs, Showcase red lines & review checklist: [TAXONOMY_AND_SHOWCASE.md](../../../docs/specs/TAXONOMY_AND_SHOWCASE.md)
- Nine-dimension analysis, component derivation, composition check & ingestion rules: [THEME_EXTENSION.md](../../../docs/specs/THEME_EXTENSION.md)
- `@veyra-ui/effects` shared capabilities & Studio schema: [SHARED_CAPABILITIES.md](../../../docs/specs/SHARED_CAPABILITIES.md)
- Component wrapping & theme CSS boundaries: [COMPONENTS_AND_THEME_CSS.md](../../../docs/specs/COMPONENTS_AND_THEME_CSS.md)
- Authoritative taxonomy dictionary (5 top-level, 47 subcategories, 82 EP + 3 VEYRUI groups): [ui-theme-taxonomy.json](../../../packages/core/taxonomy/ui-theme-taxonomy.json)
- Shared motion parameter schemas (`min`/`max`/controls/conflicts): [registry.json](../../../packages/effects/registry.json)
- Component surface/region appearance heuristics: [component-appearances.mjs](../../../scripts/component-appearances.mjs)
- Schemas: [theme-manifest.schema.json](../../../packages/core/schemas/theme-manifest.schema.json), [theme-extension.schema.json](../../../packages/core/schemas/theme-extension.schema.json), [classification-trace.schema.json](../../../packages/core/schemas/classification-trace.schema.json)
- Reference implementation (`V*` kit, enhancers, tokens, palettes, manifest, trace): `packages/theme-soft-relief/`

---

## Workflow Execution Steps

### Step 1: Extract & Analyze Nine Design Dimensions (`Audit ≠ Catalog`)

Inspect everything the user supplied (text, colors, typography notes, screenshots, CSS/HTML code) and extract:

1. **Theme Identity & Palettes**: `themeId` (kebab-case), bilingual `themeName`, style positioning, and peer palette/mode scopes (`data-palette` / `data-theme`, e.g. `light`/`dark` or peer colorways) with verified text contrast (`>= 4.5:1`).
2. **Nine-Dimension Analysis**: Write `packages/theme-<id>/theme-extension-plan.json` (must validate against `theme-extension.schema.json`) capturing: color language, typography, visual materials, lighting & depth, interaction behavior, motion physics, Element Plus adaptation boundary, spatial rhythm, and hard visual constraints.
3. **Source Object Inventory (`src.*`)**: Record every extracted element (text/typography rules, colors, textures/surfaces, motion behaviors, widgets/components, scenes) in memory/notes so every single one gets a strict 1:1 disposition in `classification-trace.json`.

### Step 2: Classify & Fill Strictly by Category Policy

Apply VEYRUI's per-category filling rules:

1. **Foundations (`foundations` — strict 7-slot completion)**
   - Register all **7** canonical subcategories from `ui-theme-taxonomy.json`: `color`, `typography`, `spacing`, `sizing`, `radius`, `border`, `elevation` (do **not** generate `icon` — all themes strictly reuse `@element-plus/icons-vue`).
   - Use extracted values/tokens wherever provided (colors, font stacks, radii, border widths, depth levels).
   - For any missing foundation dimensions (e.g. spacing steps `[4,8,12,16,20,24,32]`, sizing tiers `36/40/48px`), inherit VEYRUI baseline defaults as `designSource: "adapted"`, keeping live visual rulers rendered (zero text-only stubs).

2. **Visual Materials (`materials` — extracted facts only, zero fabrication)**
   - Register **only** the static surface/material recipes genuinely extracted from or defined for the theme (`flat`, `glass`, `metallic`, etc.).
   - Write real scoped CSS recipes (`css/index.css` or `css/materials.css`). If the theme has no special surfaces beyond flat canvas, only register extracted surfaces or omit empty material subcategories (`NOT_PRESENT` in coverage if empty).

3. **Interaction & Motion (`interaction-motion` — `@veyra-ui/effects` first + AI parameter calibration)**
   - Match extracted motion traits to capabilities in `packages/effects/registry.json`.
   - **Do NOT blindly copy defaults**: inspect each matched capability's `parameterContract` (`min`, `max`, `type`) and **calibrate parameters to the theme's physics & palette** (e.g. crisp minimalist themes use higher spring `stiffness`, tighter `damping`, subtle `pressScale`, neutral/theme-matched `glowColor`; warm tactile themes use softer rebound and richer halo).
   - Never merge distinct lighting semantics (`pointer-glow` vs `lumen-rim` vs `border-beam` vs `laser-glow` vs `scan-light`) or stack conflicting `::after` effects on one DOM node (`packages/effects/src/composition-check.mjs`).
   - Record choices in `packages/theme-<id>/capabilities.config.json` and generate adapters via `node scripts/build-theme-capabilities.mjs` (never inline effect engines or CSS into the theme package).
   - **Local CSS transitions / palette interpolation / pure hover states** MUST NOT enter `interaction-motion`; record them as `ATTACHED` (`PROPERTY` / `STATE` / `VARIANT`) on their host foundation or component in `classification-trace.json`.

4. **Components (`components` — strict standard pool + extracted signature components + user gate)**
   - **Standard Pool (Mandatory Alignment)**: Fill all **82 Element Plus official component entries** (across the 7 official groups in `ui-theme-taxonomy.json`: `basic`, `configuration`, `form`, `data`, `navigation`, `feedback`, `others`, preserving `semanticId: "ui.component.<id>"`, `catalogEntryId`, and canonical `VARIANT_OF` links) plus applicable VEYRUI baseline controls (`theme-essentials`: `appearance-mode`, `theme-palette`, `language-switcher`; `interaction-patterns`: `directory`, `toolbar`).
   - **Mandatory VEYRUI component**: Always implement `VNavTabs` under `interaction-patterns / nav-tabs`, even when the source does not include page navigation. Follow the [VNavTabs component contract](../../../docs/specs/COMPONENTS_AND_THEME_CSS.md#必须生成标签式导航-vnavtabs): root and plugin exports, scoped theme CSS, manifest and working Showcase source.
   - **Signature Components**: Map genuinely iconic/characteristic extracted components into `signature-components` (`credit-card-design` or `other-signature-designs`) with real working implementations.
   - **Strict Whitelist Gate**: If extracted materials contain extra non-standard components that fit neither the standard pool nor `signature-components`:
     - **Do NOT invent new categories/subcategories or silently force them into `components`.**
     - Log them under `unresolved` in `classification-trace.json` and **ask the user for explicit approval** specifying the target taxonomy subcategory before registering them as `derived` components.

5. **Page Templates (`page-templates` — demand-driven)**
   - Leave empty (`NOT_PRESENT` in `coverage`) unless the user explicitly provides or requests a real scene template. Never synthesize filler page templates. If provided, put scene templates in Showcase blocks (`apps/showcase`), never inside the theme NPM package.

### Step 3: Calibrate Component CSS, `V*` Kit & Enhancers

Tailor the theme package under `packages/theme-<id>/` (`package.json`, `tsconfig.json`, `tokens/theme.tokens.json`, `css/`, `adapters/element-plus/index.css`, `src/`):

1. **Token & Adapter Styling Calibration**:
   - Design component-family rules in `adapters/element-plus/index.css` matched to the theme's character and `component-appearances.mjs` regions (`button`, `input`/`select` recessed vs flat vs raised wells, `card`, `tag`, `tabs`/`segmented`, short poppers, opaque `dialog`/`drawer`).
   - Scope everything under `html[data-veyra-theme="<id>"]`, `.veyra-<id>`, and body/portal overlay scopes (`v-overlay` / popper classes) so multi-theme previews stay 100% isolated.
   - CSS custom properties MUST match `^--(?:uds|fg|lg|veyra|fnd)-[a-z0-9]+(?:-[a-z0-9]+)*$` with zero duplicate declarations in the same rule scope.
2. **Tree-Shakeable `V*` Component Kit (`src/index.ts`)**:
   - Wrap all Element Plus components via `@veyra-ui/core/vue` (`themeComponent` / `createThemePlugin`) using direct `element-plus/es/components/<subpath>/index.mjs` imports (`/*#__PURE__*/`), preserving all native props, emits, slots, ref exposes, and directive exports (`VMessage`, `VMessageBox`, `VNotification`, `VLoadingDirective`, etc.).
   - Attach per-component theme enhancers (`src/enhancers.ts` + lazy `src/motion-loaders.ts`) via `@veyra-ui/core/motion` (`createComponentMotionEnhancer`, `COMPONENT_MOTION_MATRIX`, `WithMotionEffect`) on motion-enabled hosts (`VButton`, `VCard`, `VInput`, `VTag`, `VCheckTag`, `VAlert`, `VSegmented`) so theme defaults mount synchronously while optional `@veyra-ui/effects/*` JS + CSS lazy-load cleanly, tear down mutually exclusively on switch/unmount, support `motionEffect="none"` opt-out (preserving EP's native `effect` prop), and degrade under `prefers-reduced-motion`. Also sync any theme-scoped global observers (like `lumen-engine`) to yield to `[data-veyra-motion-effect]`.
3. **Bilingual Writing & Hygiene**:
   - Ensure `theme-manifest.json` `name` and `purpose` describe design responsibility, visual hierarchy, and boundaries only—never `.vue`/`.css` file paths, migration logs, or counts.
   - Never start `vue-i18n` / manifest copy with `@`, `$`, or `|`; never use `<br />` in titles/subtitles; use `@element-plus/icons-vue` only (no unauthorized binary images or standalone SVGs).

### Step 4: Integrate with Showcase & Materialize Official Examples

1. Materialize all 593 Element Plus official component examples for the new theme using the repository helper:
   ```bash
   node scripts/generate-official-examples-for-theme.mjs <themeId>
   ```
2. Register `@veyra-ui/theme-<id>: workspace:*` in `apps/showcase/package.json` and run `pnpm install` so workspace linking resolves.
3. Build an authentic Showcase kit view under `apps/showcase/src/views/` (plus route in `apps/showcase/src/router/index.ts` and card in `apps/showcase/src/views/ThemeCatalog.vue`) using `<ThemeTaxonomySection>`, `<ThemeFoundationsView>`, `<ThemeInteractionMotionSection>`, `<OfficialExamples>`, `<ThemePrimitiveExample>`, and `<ThemeQuickStart>`. Empty categories/subcategories auto-omit automatically.

### Step 5: Conservation Trace & Full Verification Gate

1. Write & verify `packages/theme-<id>/classification-trace.json` (`classification-trace.schema.json` `2.2`) so 100% of extracted `sourceObjects` map 1:1 to `traces` (`ASSET` / `ATTACHMENT` / `RELATION` / `UNRESOLVED`).
2. Whenever adding new signature components, mode switchers, or `motionEffect` defaults for the theme, update `packages/core/skills/veyra-ui-consumer/` (`SKILL.md` + `references/signature-components.md` / `theme-mode-switcher.md` / `motion/*`) with recommended roles and scenarios (framed as extensible defaults, not rigid locks) and sync into all themes.
3. Run every generation and validation command after final edits:
   ```bash
   node scripts/build-theme-capabilities.mjs
   node scripts/sync-consumer-skill.mjs
   pnpm --filter @veyra-ui/theme-<id> build
   node scripts/build-coverage.mjs
   node scripts/sync-consumer-skill.mjs --check
   pnpm check:design-system
   pnpm typecheck
   pnpm build
   ```
4. Verify live rendering in Showcase via browser (theme palette switching, isolated stage, `body`/teleported poppers, interactive motion & `<ComponentMotionSwitcher>` switching, reduced-motion fallback, zero console errors), complete the 7-point semantic review in `TAXONOMY_AND_SHOWCASE.md` §6, and report exact changed files, observed check outputs, unresolved items needing user decision, and any unverified scope.
