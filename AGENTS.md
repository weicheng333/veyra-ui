# Agent Instructions — Veyra Design System

## Project mission
Build and maintain **Veyra UI**, a framework-agnostic UI design system with multiple independently publishable visual themes. The repository is a pnpm Monorepo. The official website is **Veyra Design System**, a Vue 3 + TypeScript + Vite application. npm scope: `@veyra-ui`; GitHub repository: `veyra-ui`; current version: `0.2.0`.

## Current product scope (V1)
1. A public official landing page at `/` with a full-screen, SpaceX-inspired presentation and an **Explore** entry.
2. An internal library overview at `/explore` explaining product positioning, core capabilities, style showcase, component adapters and usage.
3. An official website with a theme catalog at `/themes`.
4. A theme detail page for each available style (material, specs, install) plus a dedicated component gallery page with live samples, usage notes and Native/Element Plus code tabs.
5. Platform usage guidance (CSS/Web, Vue, React, Figma, SwiftUI, Android Compose; clearly distinguish implemented adapters from guidance/planned adapters).
6. Third-party component-library integration guidance and a working Element Plus adapter demonstration.
7. A project roadmap and handoff context so a future coding agent can continue the work.

## Explicitly deferred
Do not implement or add detailed documentation for the previously discussed topics:
- Workflow for creating entirely new visual styles from reference images.
- Historical image-to-code reconstruction diary.
These are deferred for a later discussion. Do not silently reintroduce them into V1 navigation or roadmap scope.

## Architecture decisions
- Use pnpm workspaces (Monorepo).
- `apps/showcase`: Vue 3 + TypeScript + Vite + Vue Router official website.
- `packages/core`: shared, style-independent design tokens (`@veyra-ui/core`).
- `packages/theme-flat-smoked-glass`: first independently publishable theme package (`@veyra-ui/theme-flat-smoked-glass`).
- Theme packages own their tokens, native CSS adapter, component recipes/specs, and optional third-party library adapters.
- Do not bundle Element Plus, Ant Design, or other component libraries inside a theme package. They are peer integrations; the showcase app may install Element Plus to demonstrate the adapter.
- Keep the native CSS adapter framework-agnostic. Keep Element Plus overrides in a separate adapter entry point.
- The approved Flat Smoked Glass V5 material must retain its exact background layer order and corner lighting: top-left and bottom-right light; top-right and bottom-left dark. V5 does not include `backdrop-filter`.
- The JSON tokens are the design-intent source. CSS is currently a hand-maintained adapter; automatic JSON-to-CSS generation is not yet implemented.

## Development rules
- Keep package boundaries clear. Do not put website-only dependencies in theme packages.
- Do not change approved V5 material values without a documented change and visual review.
- Do not claim an adapter exists for a platform unless a working adapter is included. For V1, native CSS and Element Plus are implemented; React uses the framework-agnostic CSS; Figma, SwiftUI, Compose, and React Native are guidance/planned mappings only.
- Prefer semantic tokens and small reusable component recipes over duplicated page-level CSS.
- When adding a component adapter, document the supported third-party library and tested version range.
- Check overlay/teleported popup behavior in the target library; do not assume scoped CSS reaches teleported DOM.
- Keep docs in sync with package exports and actual implementation.

## Commands
- `pnpm install`
- `pnpm dev`
- `pnpm build` (Turborepo; local cache, no key required)
- `pnpm typecheck` (Turborepo)

## Before finishing a task
1. Summarize changed files and behavior.
2. Update `docs/PROJECT_CONTEXT.md` and `docs/ROADMAP.md` if project status or tasks changed.
3. State what was actually verified and what still needs local testing.
