# mariner-docs

- The site is `IORoot/mariner-docs`, served at https://ioroot.github.io/mariner-docs/. Pushing to `main` runs `.github/workflows/publish.yml`: check, then build, then deploy. Pages' source is GitHub Actions, so there is no token to set up.
- The playground is built in CI from `IORoot/mariner.js` `main` and lives at `/playground/`. Its header is `packages/playground/index.html` in that repo. Local uncommitted library changes do not reach the site until they are pushed to `main`.
- The library is `mariner-js` from npm. The local `../mariner` checkout may be on a feature branch: before publishing library changes, build from `origin/main`. Committing inside a fresh worktree needs its own `pnpm install`, because the library's commit hook runs `format:check`.
- Checks: `pnpm typecheck`, `pnpm format:check`, `pnpm check`. `pnpm check` reads the library source (`MARINER_REPO`, default `../mariner`) and the poller (`MARINER_POLLER_REPO`, default `../mariner-poller`).
- Pictures in `public/diagrams/` are committed. `pnpm images` draws the missing ones and needs Chrome.
- To see a page, run `pnpm shot <url> <file.png>` and read the PNG.
- To wait on CI, use `gh run watch <id>`, not `sleep`.
