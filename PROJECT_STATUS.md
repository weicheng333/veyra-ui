# Project Status

- Project: Veyra Design System (official website for Veyra UI)
- Version: 0.3.0
- npm packages: `@veyra-ui/core`, `@veyra-ui/theme-flat-glass`
- GitHub repository: `veyra-ui` — pushed to `git@github.com:weicheng333/veyra-ui.git` (private). Default branch `main` at `v0.3.0`; tags `v0.2.0` and `v0.3.0` pushed. Feature branches `feature/veyra-rebrand` and `feature/components-page-and-turbo` remain local only.
- Repository model: pnpm Monorepo
- Official site: Vue 3 + TypeScript + Vite + Vue Router
- Current theme package: Flat Glass (V5 smoked material)
- Color palettes (three peers): `smoked` (V5 default), `rose` (experimental dark), `polar-lavender` (light, signature `linear-gradient(110deg, #E8EDF7 0%, #BCC8E6 55%, #9299C9 100%)`). All three are equal alternatives selected by `data-palette`; none has a dedicated page, gallery sample or component. Palette CSS, design-intent token and schema are exported from the theme package.
- Component gallery palette switch: smoked / rose / polar-lavender, with URL `?palette=` and localStorage persistence; the gallery shows components only, not individual color palettes.
- Third-party adapters implemented: Element Plus CSS adapter; Arco Design Vue CSS adapter (`@arco-design/web-vue >=2.50.0 <3`, Button / Divider / Table / Skeleton + overlay tokens). Arco React is not covered: it renders different DOM.
- Website pages: Official landing page, internal library overview, theme catalog, theme detail (material/specs/install), component gallery page, platform usage, component adapters, roadmap
- Component gallery: `/themes/flat-glass/components` — sidebar index, live samples, usage notes, three usage tabs (Native CSS / Element Plus / Arco Design Vue, `?mode=`), mode-specific code snippets, and a sticky sidebar with a back-to-top control
- Theme detail `/themes/flat-glass`: quick start below the hero with its own three usage tabs (per-mode install command + import order + first component snippet, mirrored into the detail page's own `?mode=` and deliberately not carried into the gallery), plus one shared block for the three peer color palettes
- Build system: Turborepo (`turbo run build` / `turbo run typecheck`), local cache verified; no Turborepo key required locally
- Official landing: SpaceX-inspired full-screen homepage with a direct **Explore** entry into the internal platform
- Local build verification: `pnpm typecheck` and `pnpm build` pass; production preview checked on all routes (desktop 1440px and mobile 390px).
- Remote deployment: **live at the origin** (ECS `123.56.12.78`, nginx + releases/symlink contract). `scripts/ci-publish.sh` (CI side) → `scripts/deploy.sh` (server side, `/var/www/veyra/deploy.sh`) does atomic switching, a four-probe health check, automatic rollback and keeps the 5 newest releases. prod and staging both serve commit `9ca68a1`; all routes verified in-place. Public HTTPS is still blocked by the missing ICP filing for `cursortrial.top` (SNI interception → Cloudflare 525) — see `docs/DEPLOYMENT.md`.
- Pipelines: `.workflow/staging.yml` (develop push) and `.workflow/prod.yml` (main, manual) for Yunxiao Flow; still need the VPC build cluster ID + Codeup service connection ID before they can run.
- Local migration: Repository is self-contained; clone/extract and run the commands in `docs/LOCAL_DEVELOPMENT.md`.
- Deferred: new-style creation workflow and image-to-code reconstruction history.

Read `AGENTS.md` and `docs/PROJECT_CONTEXT.md` before continuing.
