# Project Context — Veyra Design System

> This file is the short handoff brief for Codex and other coding agents. Read it before changing architecture or scope.

## What we are building
**Veyra UI** is a reusable, framework-agnostic UI design system. It maintains multiple visual themes in one pnpm Monorepo; each theme is independently publishable as an npm package and contains its source tokens, framework-agnostic styles, component recipes/specifications and optional adapters for third-party component libraries.

The repository also contains the official **Veyra Design System** website with two presentation layers: a public, cinematic landing page at `/` and an internal documentation-style product platform from `/explore`. The website is the public-facing catalog and documentation portal, not the product application itself.

## Product goals
- Present the design system as a product through a memorable official landing page.
- Give the landing page one clear primary action, **Explore**, which enters the internal platform.
- Let a user understand what the library is and what it can do before browsing themes.
- Let a user browse available visual themes.
- Let a user open a theme and inspect its visual samples by component.
- Explain how to use a theme on different platforms.
- Explain how to adapt the theme to an existing component library without bundling that library.
- Allow consuming projects to install only the theme package they need.
- Preserve a clear path to publish each theme independently.

## V1 scope
- Vue 3 + TypeScript + Vite + Vue Router official website.
- Public landing page (`/`) with a full-screen hero, material showcase, capabilities, theme preview, and Explore entry.
- Internal library overview (`/explore`) covering product positioning, core capabilities, style showcase, Element Plus adapter, and Vue usage.
- pnpm Monorepo.
- Shared core token package.
- First theme package: Flat Smoked Glass V5.
- Native CSS theme adapter.
- Element Plus adapter CSS and live examples.
- Theme catalog (`/themes`), theme detail/component gallery, platform guide, adapter guide, roadmap page.
- README, architecture, roadmap and this agent handoff file.

## Deferred by explicit user decision
Do not implement these now:
1. A repeatable process for creating future visual styles from reference images.
2. A historical record of the image-to-code reconstruction conversation.

These topics will be discussed later. Do not add them to the V1 website navigation or current task list.

## Architecture
```text
veyra-design-system/
├── apps/showcase/                  # Vue official site
├── packages/core/                  # @veyra-ui/core — shared design foundations
├── packages/theme-flat-smoked-glass/ # First independent theme package
│   ├── tokens/theme.tokens.json
│   ├── css/index.css
│   ├── adapters/element-plus/index.css
│   └── components/specs/*.json
├── docs/
├── AGENTS.md
└── pnpm-workspace.yaml
```

## Key technical decisions
- Monorepo: pnpm workspaces.
- Website: Vue 3, TypeScript, Vite, Vue Router.
- The landing page uses its own layout (`meta.layout = 'landing'`) and does not render `SiteShell`; every internal route renders inside the documentation shell.
- Landing styles live in `apps/showcase/src/styles/landing.css`; internal overview styles live in `overview.css`. Both are imported after the shared shell CSS.
- Route map: `/` landing → `/explore` overview → `/themes` catalog → `/themes/flat-smoked-glass-v5` detail → `/themes/flat-smoked-glass-v5/components` component gallery; guides remain at `/guides/platforms`, `/guides/component-adapters`, and `/roadmap`.
- Internal routes use a single full-width content column: the left sidebar was removed from `SiteShell`, so navigation is topbar-only. Topbar nav tabs are right-aligned (brand left, language switch rightmost). The active tab keeps a V5 glass pill at rest; the orange gooey liquid layer is transparent at rest and only appears during tab/locale changes, flowing for ~0.9s before fading out. The liquid is inset 2px on every side (4px smaller than the glass surface) and clipped by a pill-shaped frame (`.goo-clip`) using `clip-path: inset(0 round 999px)`. `overflow: hidden` alone does **not** clip the goo filter's blurred output, so `clip-path` is required to keep the orange liquid inside; it can still stretch horizontally between tabs but never spills above or below the smoked-glass pill. `prefers-reduced-motion` hides the orange liquid and keeps the static glass pill.
- The roadmap is hidden in production builds: `import.meta.env.PROD` removes the topbar roadmap tab and a `beforeEnter` guard redirects `/roadmap` to `/`. It stays visible in development (`pnpm dev`, DEV). Any staging served from a `pnpm build` artifact is treated as PROD.
- The theme detail page covers the material, specs and install command. The component gallery lives on a separate page (`/themes/flat-smoked-glass-v5/components`), reached through the **Explore components** button: it contains the collapsible component-index sidebar (categories basic/form/data/feedback), single-column component sections, scroll-spy highlighting, `localStorage` persistence and a narrow icon rail when collapsed; the sidebar is hidden on ≤820px. Each sample adds a one-line usage note and a code block below the preview; Native / Element Plus tabs reuse the same `GooIndicator`, with the glass tab pill visible at rest and the orange liquid appearing only while switching tabs.
- Route changes always reset the page scroll position to the top instantly. The router uses `{ top: 0 }` and the global `html { scroll-behavior: smooth; }` was removed; in-page sidebar/anchor scrolling still opts into smooth explicitly.
- Component library used for demonstration: Element Plus.
- Element Plus is a dependency of the showcase app / peer integration target, not bundled into the theme package.
- Import order: Element Plus base CSS → theme native CSS → theme Element Plus adapter.
- Native CSS entry works without Element Plus.
- The npm organization scope is `@veyra-ui`. Packages: `@veyra-ui/core` (shared tokens) and `@veyra-ui/theme-flat-smoked-glass` (first theme). The root project is versioned `0.2.0`; the GitHub repository name is `veyra-ui`.
- V1 actual adapters: native CSS and Element Plus.
- React can use native CSS directly; no React-specific adapter is required for basic styling.
- Figma, SwiftUI, Android Compose and React Native are guidance only in V1; do not claim production adapters exist.

## Approved V5 visual constraints
- Flat dark smoked surface; no convex/domed top highlight.
- Surface colors: #29292E → #2B2B30 → #2E2E33.
- Diagonal lighting: top-left light, top-right dark, bottom-left dark, bottom-right light.
- Small lower-right surface glow.
- Inner rim and restrained outer/inner shadows.
- No `backdrop-filter` in the approved V5 baseline.
- Preserve the seven-layer background ordering in the native CSS adapter.

## Current status
- Version 0.2.0, branded as **Veyra Design System** (official website) / **Veyra UI** (component library); npm scope `@veyra-ui`, GitHub repository `veyra-ui`.
- V1 repository structure and website source are generated.
- Official landing page, internal library overview, theme catalog and detail pages are implemented.
- Platform usage and third-party adapter guides are implemented.
- Element Plus adapter CSS is included and used by the showcase.
- `pnpm typecheck` and `pnpm build` pass locally. Browser checks cover all routes at 1440px, 390px and 320px, including Explore navigation, browser back/forward, mobile menu, locale switch, sidebar removal, topbar alignment, indicator alignment, gooey stretch, reduced-motion fallback, production roadmap hiding and horizontal-overflow checks.
- Internal shell navigation was revamped (sidebar removed, full-width content, right-aligned topbar nav with a gooey V5-glass active indicator, and roadmap hidden in production). The gooey indicator, responsive behavior and CSS scoping were verified with Playwright; the production build hides the roadmap tab and redirects `/roadmap` to `/`.
- Theme detail documentation was added and browser-verified: component gallery split to its own page, single-column component sections, collapsible component-index sidebar (basic/form/data/feedback, scroll-spy + `localStorage` + 48px rail), per-sample usage notes with inline code, and Native/Element Plus code tabs reusing the shared gooey indicator. Playwright checks cover 1440/390/320px, all 7 sidebar targets, scroll-spy including page-bottom fallback, no initial indicator flash, page navigation starting at scroll 0, tab switching/fade-out, reduced motion, and production roadmap hiding.
- Build and typecheck run through **Turborepo** (`turbo run build` / `turbo run typecheck`). Local build caching works (`FULL TURBO` on repeat); no Turborepo key is required for local builds. Remote caching is optional and would require Vercel Remote Cache credentials.
- Development environment includes **Vue DevTools** via `vite-plugin-vue-devtools` (dev-only, `apply: serve`): a floating devtools panel plus the `http://localhost:5173/__devtools__/` window and `⌥+Shift+D` toggle. Production builds do not include it.
- The active-tab gooey liquid was contained and trimmed: `GooIndicator` insets the back liquid 2px on every side and wraps it in a `.goo-clip` frame. Because `overflow: hidden` does not clip the SVG goo filter's blurred output, the frame also uses `clip-path: inset(0 round 999px)`; the orange layer now keeps a clear inset and never overflows above/below the smoked-glass surface while keeping the horizontal goo stretch.
- Typography system: **Smiley Sans (得意黑)** by atelierAnchor is self-hosted at `apps/showcase/src/assets/fonts/SmileySans-Oblique.woff2` (SIL OFL 1.1; license `SmileySans-OFL.txt`) and used for UI/body text. **DM Mono** (self-hosted via `@fontsource/dm-mono`) is used for code at 12px. Type scale: landing hero max 66px, internal h1 46–56px, section display max 56px, access/quote 88/84px, landing metadata 10.5–13px, internal metadata 12–14px, body 15–16px.
- Landing scroll: native scrolling is preserved. When the next block (the first section not fully visible at the last snap point) has entered the viewport by 100px, and the user has moved at least 100px, the page smooth-scrolls to that block. Fully visible short sections are treated as one group; tall sections can be read before snapping. Disabled for `prefers-reduced-motion` and while the mobile menu is open.
- The "一个内核。三层交付。" capabilities heading was removed; landing hero and quote statements are single-line. Trailing full stops were removed from landing/overview/platforms/roadmap/catalog/detail/component titles and descriptions (zh/en); the catalog hero title renders on one line.
- Phase 2 token/component quality is complete (`docs/COMPONENT_QUALITY.md`): JSON Schema contracts for core/theme/component spec data, six implemented specs (Button, Input, Select, Card, List Item, Drawer), control size/density tokens and state classes, a visual state matrix at `/themes/flat-smoked-glass-v5/components#states`, responsive/empty/loading/error demos, and an accessibility pass (skip link, focus ring, code-tab keyboard model, contrast, reduced motion). Other legacy component specs (checkbox, dialog, etc.) remain drafts.
- No JSON-to-CSS generator yet.
- No automated tests or visual regression pipeline yet.
- No npm publish configuration / credentials yet.
- The production JS bundle is still a single large chunk because Element Plus is registered globally; route-level/code-splitting optimization is still open.

## Next work (priority order)
1. Verify Element Plus adapter selectors against the actual installed Element Plus version, especially Drawer and teleported poppers.
2. Refine Button, Input, Select, Card, List Item and Drawer component specifications and states.
3. Add JSON Schema validation for tokens and component specs.
4. Add JSON-to-CSS generation so JSON and CSS cannot drift.
5. Consider lazy-loading internal routes and Element Plus so the landing page ships less JavaScript.
6. Add Changesets / CI and prepare independent theme package publishing.
7. Deploy `apps/showcase/dist` to static hosting after SPA fallback is configured.

## How an agent should work
- Start by reading `AGENTS.md`, this file, `docs/ARCHITECTURE.md` and `docs/ROADMAP.md`.
- Keep the site, core tokens and theme package boundaries intact.
- Avoid changing approved V5 material values without explicit user approval.
- If adding a new third-party adapter, put it under the theme package's `adapters/<library>/` directory and document peer version support.
- Update the roadmap and project context when tasks are completed or scope changes.
- At the end, report actual verification only. If dependencies could not be installed or the build could not run, say so clearly.
