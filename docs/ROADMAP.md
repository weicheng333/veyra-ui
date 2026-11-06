# Roadmap — V1 onward

This roadmap intentionally excludes the previously discussed new-style creation workflow and image-to-code reconstruction history. Those topics are postponed.

## V1 — Official portal and first theme (implemented)
- [x] pnpm Monorepo workspace.
- [x] Vue 3 + TypeScript + Vite + Vue Router showcase app.
- [x] SpaceX-inspired official landing page with full-screen hero, material showcase, capabilities and theme preview.
- [x] Explicit **Explore** entry from the landing page into the internal platform.
- [x] Internal library overview covering positioning, capabilities, style showcase, adapters and usage.
- [x] Theme catalog page.
- [x] Flat Smoked Glass V5 detail page and component sample gallery.
- [x] Platform usage guide.
- [x] Third-party component-library adapter guide.
- [x] Native CSS theme package entry.
- [x] Element Plus adapter entry and live showcase examples.
- [x] Agent handoff documentation (`AGENTS.md`, project context).
- [x] Install dependencies and run a local production build.
- [x] Browser review at 1440px, 390px and 320px, Explore navigation, back/forward, mobile menu, locale switch and overflow.
- [x] Showcase navigation/layout revamp: left sidebar removed (full-width content), topbar nav right-aligned, gooey V5-glass active indicator, and roadmap hidden in production builds (`import.meta.env.PROD` hides the entry and a `beforeEnter` guard redirects `/roadmap` → `/`). Verified with Playwright across 1440/390/320px; gooey stretch, reduced-motion fallback and production hiding all pass.
- [x] Theme detail documentation: transparent-at-rest gooey indicator (reusable `GooIndicator`), collapsible component-index sidebar (basic/form/data/feedback, scroll-spy + `localStorage`), single-column component sections, per-sample usage notes with inline code, and Native/Element Plus code tabs reusing the gooey indicator. Verified with Playwright at 1440/390/320px: all 7 sidebar targets, scroll-spy and bottom fallback, no initial indicator flash, code tab switching/fade, reduced motion and production roadmap hiding pass.
- [x] Veyra rebrand: brand **Veyra**, component library **Veyra UI**, official website **Veyra Design System**, GitHub repository **veyra-ui**, npm scope **@veyra-ui** (`@veyra-ui/core` + `@veyra-ui/theme-flat-smoked-glass`), version **0.2.0**. Git initialized with `main` and `feature/veyra-rebrand`.
- [x] Component gallery split into a dedicated page (`/themes/flat-smoked-glass-v5/components`); the theme detail page keeps material/specs/install and the **Explore components** button now navigates to the gallery.
- [x] Route changes reset scroll to the top instantly (router `{ top: 0 }`, global smooth scrolling removed; in-page sidebar anchors remain smooth).
- [x] Turborepo build pipeline (`turbo run build` / `turbo run typecheck`), local cache verified with `FULL TURBO`; no Turborepo key required locally, remote cache optional.
- [x] Contained and trimmed the gooey active-tab liquid: inset 2px on every side, within a `.goo-clip` frame using `clip-path: inset(0 round 999px)` (the goo filter's blur escapes `overflow: hidden`), removing the orange layer's vertical overflow while preserving the horizontal goo stretch.
- [x] Global typography: Smiley Sans for UI/body text, DM Mono 12px for code, landing hero max 66px, internal h1 46–56px, section display max 56px, access/quote 88/84px, landing metadata 10.5–13px, internal metadata 12–14px.
- [x] Landing scroll: native scroll plus content-entry snapping. Snap when the next block has entered the viewport by 100px after at least 100px of movement; group fully visible short blocks; tall sections remain readable; reduced-motion and open-menu safe.
- [x] Copy cleanup: removed trailing full stops from landing/overview/platforms/roadmap/catalog/detail/component titles and descriptions (zh/en); single-line catalog hero; removed the "一个内核。三层交付。" capability heading.
- [x] Added Vue DevTools to the development environment via `vite-plugin-vue-devtools` (dev-only; production builds unaffected).
- [x] Nav active indicator edge fix: `.topnav` reserves 14px side padding (offset by `-14px` margins) so the frosted pill keeps symmetric 14px insets on the first and last tab; `measureActive()` now uses `getBoundingClientRect` floats while keeping the containment clamp. Verified at 320–1440px (`/explore`, `/themes`, `/roadmap` all 14/14).
- [ ] Verify Element Plus selector compatibility against the installed version.

## V1.1 — Token and component quality
Phase 2 (roadmap page) is complete. Details: `docs/COMPONENT_QUALITY.md`.
- [x] Define JSON Schema for core tokens, theme tokens and component specs.
- [x] Complete Button, Input, Select, Card, List Item and Drawer specs.
- [x] Define size/density variants and interaction states.
- [x] Accessibility review: focus visibility, keyboard behavior, contrast, reduced motion.
- [x] Add a component preview state matrix.
- [ ] Lazy-load internal routes and Element Plus to reduce the landing page JavaScript bundle.
- [ ] Add a second theme slot so the style showcase can compare more than one visual language.

## V1.2 — Build and release automation
- [ ] Implement JSON token validation.
- [ ] Implement JSON → CSS generation.
- [ ] Add generated-file consistency checks.
- [ ] Add Changesets or equivalent independent package versioning.
- [ ] Add GitHub Actions for typecheck/build/package validation.
- [ ] Prepare npm publishing for the `@veyra-ui` scope (secrets only in CI settings).

## V1.3 — Additional adapters
- [ ] Evaluate Ant Design adapter.
- [ ] Evaluate Naive UI adapter.
- [ ] Validate React usage with the native CSS entry.
- [ ] Figma token/style mapping.
- [ ] Assess SwiftUI and Android Compose implementation requirements.

## Deployment checklist
- [x] `pnpm install` succeeds on the target machine.
- [x] `pnpm typecheck` succeeds.
- [x] `pnpm build` succeeds.
- [x] `apps/showcase/dist` is generated.
- [ ] Static host is configured with SPA history fallback.
- [ ] Check root and nested routes on the deployed domain.
