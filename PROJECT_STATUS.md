# Project Status

- Project: Veyra Design System (official website for Veyra UI)
- Version: 0.3.0
- npm packages: `@veyra-ui/core`, `@veyra-ui/theme-flat-smoked-glass`
- GitHub repository: `veyra-ui` — local git initialized with `main`, `feature/veyra-rebrand`, `feature/components-page-and-turbo`; `origin` configured to `https://github.com/weicheng333/veyra-ui.git` (repo not created/pushed yet; GitHub CLI token needs re-authentication).
- Repository model: pnpm Monorepo
- Official site: Vue 3 + TypeScript + Vite + Vue Router
- Current theme package: Flat Smoked Glass V5
- Third-party adapter implemented: Element Plus CSS adapter
- Website pages: Official landing page, internal library overview, theme catalog, theme detail (material/specs/install), component gallery page, platform usage, component adapters, roadmap
- Component gallery: `/themes/flat-smoked-glass-v5/components` — sidebar index, live samples, usage notes, Native/Element Plus code tabs
- Build system: Turborepo (`turbo run build` / `turbo run typecheck`), local cache verified; no Turborepo key required locally
- Official landing: SpaceX-inspired full-screen homepage with a direct **Explore** entry into the internal platform
- Local build verification: `pnpm typecheck` and `pnpm build` pass; production preview checked on all routes (desktop 1440px and mobile 390px).
- Remote deployment: Not configured; user plans to deploy later.
- Local migration: Repository is self-contained; clone/extract and run the commands in `docs/LOCAL_DEVELOPMENT.md`.
- Deferred: new-style creation workflow and image-to-code reconstruction history.

Read `AGENTS.md` and `docs/PROJECT_CONTEXT.md` before continuing.
