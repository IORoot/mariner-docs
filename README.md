# mariner.js docs

![Mariner.js 0.5.4](https://img.shields.io/badge/Mariner.js-0.5.4-e03a2f) <!-- versions -->

The documentation site for [mariner.js](https://github.com/IORoot/mariner.js): quick starts, Learn, Guides and Reference. Built with VitePress.

The site installs the library from npm as `mariner-js`. Three checks also read sources that the package does not ship: the attribute tables, the glossary and the `MARINER_*` variables. They read a mariner.js checkout at `../mariner` by default (set `MARINER_REPO` to point somewhere else). The poller-config check reads a [mariner-poller](https://github.com/IORoot/mariner-poller) checkout at `../mariner-poller` (set `MARINER_POLLER_REPO`).

## Commands

```sh
pnpm install
pnpm docs:build     # pictures, site, all six checks, and the quick starts
pnpm check          # the checks alone, against the built site
pnpm check:diagrams # build, then check that every live diagram fits its frame (needs Chrome)
pnpm check:stills   # build, then check that every picture matches the live diagram that replaces it (needs Chrome)
pnpm images         # draw any missing diagram pictures (needs Chrome)
pnpm dev            # local preview
```

`pnpm build` builds the site for GitHub Pages at https://marinerjs.com/ (the root path).

## Layout

- `index.md`, `quick-start/`, `syntax/`, `renderers/`, `learn/`, `guides/`, `live-data/`, `api/`, `agents/`, `extend/`, `reference/`: the pages.
- `quick-starts/`: one runnable project per way of using the library, and the custom renderer from `extend/`.
- `checks/`: the six checks that keep the docs true to the source.
- `images/`: draws the diagram pictures into `public/diagrams/`, which are committed, and checks the live diagrams.
- `docs/superpowers/`: the spec and plans for the site. Not built into it.
