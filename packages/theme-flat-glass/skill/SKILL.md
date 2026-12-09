---
name: veyra-ui-consumer
description: Initialize a Vue 3 consumer project with a single @veyra-ui/theme-* package, persist project-level UI rules and automated static checks, and guide ongoing page development using theme V* components, tokens, icons, and @veyra-ui/effects without version drift or style mixing.
---

# Veyra UI Consumer Skill (`veyra-ui-consumer`)

Use this skill whenever an external Vue 3 project installs `@veyra-ui/theme-*` (such as `@veyra-ui/theme-soft-relief` or `@veyra-ui/theme-flat-glass`) to:
1. Persist this skill and project-level UI constraints into the consumer project so future AI sessions automatically follow the rules;
2. Configure the application entry, root theme attributes, and `<VConfigProvider>` accurately;
3. Build or modify pages strictly with the installed theme's `V*` components, icons, tokens, and motion capabilities.

---

## Step 1: Detect Installed Theme & Read Real Package Contracts

Never guess component names, tokens, or theme modes from memory. Always inspect the consumer project first:

1. Read the consumer project's `package.json`:
   - Confirm which single `@veyra-ui/theme-<id>` package is installed.
   - Verify the consumer project does **not** install a separate conflicting `element-plus` or `@element-plus/icons-vue` dependency (these are already version-locked inside `@veyra-ui/theme-<id>`). If present and unnecessary, warn the user or remove the duplicate dependency so Element Plus versions never drift.
2. Read the installed theme's real contract from `node_modules/@veyra-ui/theme-<id>/`:
   - `package.json` → check real `exports` (`.`, `./style.css`, `./css`, `./components`, `./icons`, `./capabilities`, `./tokens`, `./manifest`, and any palette CSS).
   - `theme-manifest.json` → discover exact available components, materials, and capabilities.
   - `tokens/theme.tokens.json` → read official semantic tokens and theme rules.

---

## Step 2: Persist Skill & Project Rules (First-Time Initialization)

When initializing a consumer project (or when `.agents/skills/veyra-ui-consumer/` does not exist yet):

1. **Persist this skill into the consumer project**:
   - Copy `node_modules/@veyra-ui/theme-<id>/skill/` (or `node_modules/@veyra-ui/core/skills/veyra-ui-consumer/`) to `.agents/skills/veyra-ui-consumer/` in the consumer project root.
2. **Generate local project UI rules**:
   - Use `templates/project-ui-rules.md` (replacing `<THEME_ID>`, `<THEME_PACKAGE>`, `<DEFAULT_THEME>`, and `<ALLOWED_THEMES>`) and write or merge it into the consumer project's `AGENTS.md` (and `.cursor/rules/veyra-ui.md` if the project uses Cursor).
3. **Install the automated static check script**:
   - Copy `scripts/check-veyra-usage.mjs` to `<project>/scripts/check-veyra-usage.mjs` and set `ALLOWED_THEME` to `@veyra-ui/theme-<id>`.
   - Suggest (or add) `"check:ui": "node scripts/check-veyra-usage.mjs"` in the consumer project's `package.json`.
4. **Configure the single app entry (`src/main.ts`)**:
   - Import the unified stylesheet once:
     ```ts
     import '@veyra-ui/theme-<id>/style.css'
     ```
     (If using `@veyra-ui/theme-flat-glass` with peer palettes `rose` or `polar-lavender`, import `@veyra-ui/theme-flat-glass/css/palettes/rose.css` and/or `polar-lavender.css` immediately after `./style.css`.)
   - Mount theme attributes once on `document.documentElement` so teleported overlays (`VDialog`, `VDrawer`, `VSelect`, `VPopover`, `VTooltip`) inherit automatically:
     ```ts
     document.documentElement.dataset.veyraTheme = '<id>'
     document.documentElement.dataset.theme = '<default-theme>'
     ```
   - Wrap the root `App.vue` in `<VConfigProvider>` imported from `@veyra-ui/theme-<id>`.

---

## Step 3: Mandatory Rules for Developing Pages

Follow these non-negotiable rules on every page and component you build:

1. **Single Theme Package Only**:
   - Import all UI controls (`VButton`, `VInput`, `VSelect`, `VOption`, `VSegmented`, `VSlider`, `VSwitch`, `VDialog`, `VDrawer`, `VTable`, `VTableColumn`, `VForm`, `VFormItem`, `VCollapse`, `VCollapseItem`, `VCatalogFilter`, `VCommandPalette`, `VNavTabs`, `VConfigProvider`, `VIcon`, etc.) exclusively from `@veyra-ui/theme-<id>`.
   - Prefer existing composite pattern components (`VCatalogFilter` for flat/accordion directories, `VCommandPalette` for ⌘K search, `VNavTabs` for page-level navigation) rather than hand-coding native HTML buttons/sidebars.
   - Import icons from `@veyra-ui/theme-<id>/icons` and render them inside `<VIcon>`.
   - **Never** import components directly from `element-plus`, **never** write raw `<el-*>` tags in templates, and **never** mix two `@veyra-ui/theme-*` packages.
2. **Layout CSS Only — Never Reskin Theme Components**:
   - Scoped page styles handle layout (`display: grid/flex`, `gap`, container widths, responsive breakpoints).
   - Consume theme CSS tokens for colors, borders, radii, and spacing so switching `data-theme` repaints cleanly.
   - Never hardcode clashing hex colors or use `!important` overrides to fight `.el-*` / `.v-*` component skins.
   - Read `references/pitfalls.md` for theme-specific visual locks (e.g., Flat Glass forbids `backdrop-filter`; Soft Relief `VInput` supports `:caret-glow="false"`).
3. **Motion & Effects Hygiene**:
   - Rely on built-in `V*` enhancers first; do not re-attach duplicate rim/glow effects onto components that already have them.
   - For additional effects, import from `@veyra-ui/theme-<id>/capabilities` or tree-shakeable `@veyra-ui/effects/<subpath>`, and always call the returned `detach()` / cleanup handle in `onBeforeUnmount`.

---

## Step 4: Mandatory Verification Before Finishing

After initializing or editing any UI page:
1. Run `node scripts/check-veyra-usage.mjs` and resolve every violation.
2. Run the consumer project's typecheck and build.
3. Verify every supported `data-theme` mode in the browser (checking main views and teleported overlays like `VSelect`, `VDialog`, `VDrawer` for contrast, theme inheritance, and zero console errors).
