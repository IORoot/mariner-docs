# mariner.js docs site

Status: needs-triage

Terms are those of `GLOSSARY.md`. The target is the perfect-docs skill: quick starts per mode, Learn, Guides, Reference, and five automated checks. "The site" means the documentation site described here. The repo's `docs/` folder already holds agent docs and specs, so the site lives in `site/`.

## Problem Statement

mariner.js has no documentation a reader can use. The README is one page and covers the playground, MCP and live values. A developer who wants to draw a diagram on a web page, in Markdown, or from a live system has no quick start for that mode. Nothing says what each public export does, so a reader has to read `packages/mariner/src/index.ts` and the source behind it. The concepts in `GLOSSARY.md` are written for contributors, and nothing teaches them in an order a newcomer can follow.

Nothing checks the docs either. An example can break on the next change without anyone noticing, and a renamed export leaves the docs wrong.

## Solution

A VitePress site in `site/`, built and checked in CI. It has four parts:

- **Quick starts**, one per mode of use, each ending with working code that CI builds.
- **Reference**, one hand-written entry per public export, with the export's name as its anchor.
- **Learn**, which teaches each concept once, in learning-graph order, and is the home of every concept.
- **Guides**, one per task, that link to Learn and Reference rather than repeating them.

Five checks run in CI and fail the build: examples, coverage, cross-links, links, and redirects. The style review (reading order, prose, the problem each section opens with) is a human review step described in the perfect-docs skill's `style.md`; no check can judge it.

Delivery is in three phases (below). Phase 1 gives a working site with quick starts, Reference and the checks. Phase 2 adds Learn and Guides. Phase 3 adds hosting.

## Decisions

These are the choices this spec makes. Each can be changed in review.

- **Tool: VitePress.** `examples/vitepress` already uses it, and `.vitepress/cache/` is already in `.gitignore`.
- **Location: `site/`.** VitePress project root with `site/.vitepress/config.mts`. `examples/vitepress` stays as a demo and is not changed.
- **Modes and quick starts.** The public entry points are `mariner` (the browser page), `mariner/remark`, `mariner/markdown-it` and `mariner/update-server`. Each gets one quick start. remark and markdown-it are separate quick starts because each is a different host ecosystem. MCP is not a library mode: it belongs to the playground, so it gets a Guide, not a quick start.
- **Install steps.** The packages are not published yet (see the README). Until they are, quick starts install from this workspace. Each quick start's project lives in `site/quick-starts/<mode>/`, and CI installs and builds it. When the packages are published, the install step changes and the CI build keeps it honest.
- **Reference scope.** One Reference page per entry point: `reference/mariner.md`, `reference/remark.md`, `reference/markdown-it.md`, `reference/update-server.md`. `TOKEN_HEADER`, re-exported from `@mariner/core/protocol`, is an entry on `reference/mariner.md`.
- **Non-export entries.** Two kinds of thing get hand-written entries with a check of their own: the `mariner` block language (headers and attributes, checked against the attribute definition table from `docs/superpowers/specs/2026-12-19-attribute-definitions-design.md`), and the `MARINER_*` environment variables (checked against every `MARINER_` name read in the source).
- **Concept list for Learn.** Starts from the sections of `GLOSSARY.md`: From text to picture (Source, Map, Renderer, Unit); What is in a diagram (Node, Object, Platform, Link, Label, Icon, Traffic); Kinds of thing (Entity type, Pack, Theme, Colour theme); What is written about a thing (Attribute, Setting, Header, Look); Live data (Metric, Stale, Poller); Looking and changing (View state, Camera, Edit, Re-layout). Learn's final list is set in phase 2 and may be reordered there.
- **Hosting: GitHub Pages.** The repo is on GitHub and already has CI. GitHub Pages cannot send HTTP redirects, which shapes the redirect check below.

## User Stories

### Readers

1. As a developer who wants a diagram on a web page, I want a quick start for the browser, so that I have a working page in one sitting.
2. As a Markdown author, I want quick starts for remark and markdown-it, so that I can use whichever my tool already runs.
3. As a developer with a live system, I want a quick start for live updates, so that my diagram can show values as they change.
4. As a developer, I want each quick start to end with code that CI has built, so that I can trust what I copy.
5. As a developer, I want every export to have an entry in Reference, so that I can look up what it does without reading the source.
6. As a developer, I want each entry to link to the concept behind it, so that I can learn why it exists.
7. As a newcomer, I want Learn to teach concepts in an order where each one needs only the ones before it, so that I never meet a term I haven't been told.
8. As a reader of a Guide, I want each concept and export named in it to link to its home, so that I can follow the link when I need it.
9. As a reader who follows an old link, I want it to still work, so that links in old posts and issues are not dead.
10. As a reader who follows a link to a heading that was renamed, I want it to land on the right place, so that I am not sent to the top of the page.

### Maintainers

11. As a maintainer, I want a build that fails when an example no longer compiles or parses, so that the docs cannot silently go stale.
12. As a maintainer, I want a build that fails when a public export has no entry, so that new exports are always documented.
13. As a maintainer, I want a build that fails when an entry names an export that no longer exists, so that renames cannot leave stale entries.
14. As a maintainer, I want a build that fails when an export is mentioned in Learn or a Guide without a link to its entry, so that every mention is a link.
15. As a maintainer, I want a build that fails when an internal link or anchor is broken, so that navigation stays correct.
16. As a maintainer, I want a committed list of every URL, with a diff in review when one changes, so that moving a page is a visible decision.
17. As a maintainer, I want a build that fails when a URL leaves the list without a redirect or alias, so that old links are never lost.
18. As a maintainer, I want the documentation build to run in CI alongside the existing checks, so that a pull request is checked the same way everywhere.
19. As a maintainer, I want an env var or block attribute that the source has and the docs lack to fail the build, so that options are documented when they are added.

## Implementation Decisions

### The site

- `site/.vitepress/config.mts` holds the navigation. Quick starts come first in the navigation, before Learn, as the skill requires.
- Pages: `site/index.md`; `site/quick-start/{browser,remark,markdown-it,live-updates}.md`; `site/reference/{mariner,remark,markdown-it,update-server}.md`. Phase 2 adds `site/learn/` and `site/guides/`.
- Entries use VitePress custom heading anchors: `## render {#render}`. The anchor equals the export name, exactly.

### Folds and examples

- Code blocks in TypeScript or JavaScript are checked in place or included from a real file in the repo with VitePress's `<<<` include. Included files are the ones the repo already tests where possible.
- A fold is a line range in the fence's info string, such as `ts fold=1-4`. The rendered block hides those lines behind a "show N lines" toggle. The checker reads the whole block.
- `sh`, `text` and `output` blocks are the explicit "not code" marks. They are skipped by the examples check. Install commands are checked by the quick-start builds instead.

### Checks

Each check is a script in `site/checks/`, run by `pnpm docs:check`. The build runs the checks after VitePress builds the site.

1. **Examples.** Every `mariner` block is passed to `parse()` from `@mariner/core`. A `ParseError` or `UnknownEntityError` fails the build, as does a renderer name not in the registry. Every TypeScript block is type-checked with `tsc` against the workspace packages. Every quick-start project under `site/quick-starts/` is installed and built.
2. **Coverage.** The TypeScript compiler API lists exports from the four entry files, following re-exports through to their declarations. The project's TypeScript 7 ships only a native binary with no JavaScript API, so the check uses TypeScript 5, installed as an aliased devDependency (`typescript5`, from `npm:typescript@^5`). The project's own typecheck stays on TypeScript 7. Every export with no entry fails. Every entry whose anchor is not an export fails. Non-export entries are checked as described under Decisions.
3. **Cross-links.** The check walks each Markdown file's syntax tree with remark (already a devDependency of `packages/mariner`). In Learn and Guides, every inline-code mention of an export must link to that export's entry, every mention and not only the first. Every Reference entry must link to at least one Learn heading. The second rule cannot pass until Learn exists, so `site/.exempt-learn.txt` lists the entries exempt for now. Phase 2 empties that file. The check fails if an entry is missing from both the file and a link.
4. **Links.** VitePress's dead-link check resolves links to pages, but not `#anchor` links: a link to a missing heading builds without error (spike S2, VitePress 1.6.4). So `site/checks/links.ts` checks every anchor against the built page's heading ids, and VitePress's check covers the pages.
5. **Redirects.** The build writes `site/urls.txt`, a sorted list of every page and heading anchor, and CI fails on any diff from the committed file. `site/redirects.json` maps each old page to its new home. Each old heading anchor gets an alias: an inline `<a id="old-anchor"></a>` placed just above the new heading, which keeps the heading's own `{#…}` id. (Two `{#…}` ids on one heading do not work: only the last one is used, as spike S3 showed.) GitHub Pages cannot redirect fragments, so each redirected page is a stub with a meta refresh, and each alias is a plain anchor on the same page. A deleted export redirects to its nearest parent page. The check fails on a removed URL with no redirect or alias.

### CI

`.github/workflows/check.yml` gets a `docs` job after `build`: `pnpm docs:build`, which builds the site, runs the five checks and builds the quick starts. Biome does not format Markdown, so the site's Markdown has no format check; this matches the rest of the repo.

## Phases

**Phase 1: the site, quick starts, Reference, checks.**
- The `site/` project, the navigation and the four quick starts.
- Reference for every entry point, with the non-export entries.
- All five checks, with `site/.exempt-learn.txt` listing every entry that links to Learn.
- `site/urls.txt` committed from the first build.

**Phase 2: Learn and Guides.**
- Learn, in learning-graph order, with the glossary concepts listed above. Each concept has one home heading.
- Guides for the tasks the README covers today: running the playground, connecting an AI over MCP, the Poller config, and the render options a page can set. The Guides' outline is set in phase 2.
- Remove the exemption file. The style review runs on Learn and Guides before merge.

**Phase 3: hosting.**
- A deploy job to GitHub Pages on push to `main`.
- Redirect stubs go live with the first deploy.

## Testing Decisions

The checks are the tests. The project's testing rules allow few tests, and this design adds none under `packages/`: the checks run on the real site and the real source, so a fixture test would only repeat them. The check scripts are small and read the source through public tooling (the TypeScript compiler API, remark, VitePress's own output), so each check is verified by running it on a deliberately broken input once in the plan. A check that cannot fail is removed.

No screenshot or browser tests. The style review is a human step.

## Out of Scope

- Publishing the packages to npm. The quick starts change when that happens.
- Translation.
- Search beyond what VitePress provides.
- Changing `examples/vitepress`.
- MCP as a quick start. It is a Guide.

## Open Questions

Each has a recommendation, which the spec already follows.

1. **Hosting.** Decided: GitHub Pages. The meta-refresh redirect stubs stay.
2. **Publishing timing.** The quick starts install from the workspace until the packages are published. The alternative is to publish before phase 1 ships, which would let the quick starts show the real install command from the start.
