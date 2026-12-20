# mariner.js docs

The documentation site for [mariner.js](https://github.com/IORoot/mariner.js): quick starts, Learn, Guides and Reference. Built with VitePress.

The library lives in a separate checkout. The site links to its `packages/mariner` and reads its source for the checks, from `../inframapper` by default. Set `MARINER_REPO` to point somewhere else.

## Commands

```sh
pnpm install
pnpm docs:build     # pictures, site, all six checks, and the quick starts
pnpm check          # the checks alone, against the built site
pnpm images         # draw any missing diagram pictures (needs Chrome)
pnpm dev            # local preview
```

`SITE_BASE=/mariner-docs/ pnpm build` builds for GitHub Pages at that path.

## Layout

- `index.md`, `learn/`, `guides/`, `reference/`, `quick-start/`: the pages.
- `quick-starts/`: one runnable project per way of using the library.
- `checks/`: the six checks that keep the docs true to the source.
- `images/`: draws the diagram pictures into `public/diagrams/`, which are committed.
- `docs/superpowers/`: the spec and plans for the site. Not built into it.
