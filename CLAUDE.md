# mariner-docs

- The site is `IORoot/mariner-docs`, served at https://marinerjs.com/. Pushing to `main` runs `.github/workflows/publish.yml`: check, then build, then deploy. Pages' source is GitHub Actions, so there is no token to set up.
- The playground is built in CI from `IORoot/mariner.js` `main` and lives at `/playground/`. Its header is `packages/playground/index.html` in that repo. Local uncommitted library changes do not reach the site until they are pushed to `main`.
- The library is `mariner-js` from npm. The local `../mariner` checkout may be on a feature branch: before publishing library changes, build from `origin/main`. Committing inside a fresh worktree needs its own `pnpm install`, because the library's commit hook runs `format:check`.
- Checks: `pnpm typecheck`, `pnpm format:check`, `pnpm check`. `pnpm check` reads the library source (`MARINER_REPO`, default `../mariner`) and the poller (`MARINER_POLLER_REPO`, default `../mariner-poller`).
- Pictures in `public/diagrams/` are committed. `pnpm images` draws the missing ones and needs Chrome.
- The screenshots and videos in `public/guides/` are committed. `pnpm capture [name]` retakes them: see the top of `images/capture.ts` for what must be running.
- To see a page, run `pnpm shot <url> <file.png>` and read the PNG.
- After changing a diagram, its framing or `mariner-js`, run `pnpm check:diagrams`: it builds the site and checks in Chrome, at desktop and phone widths, that every live diagram is drawn, whole and centred. It takes about a minute and does not run in CI.
- To wait on CI, use `gh run watch <id>`, not `sleep`.
- Changelog: a change that a reader would notice adds one line to `CHANGELOG.md` in the same pull request, under a heading with today's date, in `New features`, `Bug fixes` or `Changes`. For internal work, put `Changelog: none` on a line of its own in a commit message; otherwise CI lists the commit messages.
- The Changelog pages are read when the site builds: mariner.js's from its `main` on GitHub, this site's from `CHANGELOG.md`. The site also builds once a day.
