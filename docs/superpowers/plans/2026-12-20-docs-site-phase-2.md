# Docs site, phase 2: implementation plan

Spec: `docs/superpowers/specs/2026-12-20-docs-site-phase-2-design.md`. Phase 1 is built and passing (`docs/superpowers/plans/2026-12-20-docs-site-phase-1.md`).

Done means `pnpm docs:build` exits 0 with six checks, the exemption file is gone, and each sixth-check rule has been seen to fail on a deliberate breakage.

## Status

Phase 2 is built and passing: `pnpm docs:build` runs the VitePress build, all six checks and the quick-start builds, and exits 0. The exemption file is deleted. Each new rule was seen to fail on a deliberate breakage (Task 6), and the restored tree passes.

Deviations and decisions made while building:

- The sixth check is `site/checks/learning.ts`. Forward-mention matching is case-sensitive and whole-word, and a term followed by `.js` is not a match, so `Node.js` (the runtime) is not the term Node.
- The first-mention rule applies to Guides and quick starts. Their first prose mention of each term must link to its Learn home. Learn itself is held to the forward-mention rule.
- Reorders forced by the glossary's own definitions: Colour role and Icon slot before Entity type; Header before Setting; Camera before View state. Renderer does not name Skin or Traffic, which come later.
- Each Reference entry links to a Learn heading in one sentence (`See [Term](/learn/…) in Learn.`). For some entries the link is the closest concept rather than an exact one: the environment variables that name the MCP server link to Source, for example.
- Cross-links now covers quick starts too, and a link whose text is inline code counts as linked.
- `pnpm format` and `pnpm format:check` fail on this machine because Biome scans `.claude/worktrees/agent-*`, which holds other agents' copies of `biome.json`. The new files pass when Biome is run on them directly. Those worktrees are not part of this work and have not been changed.

## Task 1: The learning-order check

- [ ] Write `site/checks/learning.ts`. It reads the glossary's bold terms under `## Language`, and the Learn page order from one array in the file.
- [ ] Homes: each term has exactly one heading in Learn whose `{#anchor}` is the term's slug.
- [ ] Forward mentions: walk each Learn page in order (mdast, in order). Prose text is every text node not under `inlineCode` or `code`. A heading counts as prose unless it is the term's own home. Match a term as `\bTERM(s)?\b`, case-sensitive. A match before the term's home fails.
- [ ] First mentions: for each Guide and quick-start page, the first prose mention of each term must sit under a `link` whose URL is a Learn heading for that term.
- [ ] Register it in `site/checks/run.ts` as the sixth check.

## Task 2: Learn pages

- [ ] `site/learn/index.md`: the three opening problems, in the spec's order. No glossary term.
- [ ] `site/learn/from-text-to-picture.md`: Source, Map, Renderer, Unit.
- [ ] `site/learn/what-is-in-a-diagram.md`: Node, Object, Platform, Home, Collapsed, Link, Loose end, Route, Traffic, Label, Icon.
- [ ] `site/learn/kinds-of-thing.md`: Colour role, Icon slot, Entity type, Skin, Pack, Theme, Colour theme.
- [ ] `site/learn/what-is-written.md`: Attribute, Header, Setting, Look, Placement.
- [ ] `site/learn/live-data.md`: Metric, Stale, Poller.
- [ ] `site/learn/looking-and-changing.md`: Camera, View state, Edit, Re-layout.
- [ ] Each concept: a `## Term {#slug}` heading, then two to four sentences. Export names in inline code link to their Reference entries.
- [ ] Asides for Colour theme, Skin, Pack, Colour role, Icon slot, Loose end, Placement and Setting, as `::: details Title` blocks under the concept's heading.
- [ ] Add the Learn pages to the sidebar and the nav in `site/.vitepress/config.mts`, with Learn after the quick starts and before Reference.

Write each concept's text from `GLOSSARY.md`'s definition, keeping to the words taught before it. The checker is the test: run it after each page.

## Task 3: Guides

- [ ] `site/guides/run-the-playground.md`: from the README's "Run the playground".
- [ ] `site/guides/connect-an-ai-over-mcp.md`: from "Connect an AI (MCP)", including the token and the `claude mcp add` command. State the MCP server's port and token variables with links to their environment entries.
- [ ] `site/guides/send-live-values.md`: from "Live values" and "Reading live values", using `createUpdateServer` and `connectUpdates`.
- [ ] `site/guides/set-how-a-diagram-looks.md`: from "Use it on a page", the attributes and the header.
- [ ] Each Guide's code is a `mariner` or `ts` block, so the examples check covers it.
- [ ] Add the Guides to the nav.

## Task 4: Reference links to Learn

- [ ] For each of the 108 Reference entries, add one sentence in its first paragraph that links to the Learn heading behind it: `[Node](/learn/what-is-in-a-diagram#node)`, for example. Choose the home the entry depends on. `render` links to Source and Renderer; `Camera` to Camera; `ParseError` to Source.
- [ ] Delete `site/.exempt-learn.txt`. `site/checks/cross-links.ts` reads that file if it exists; remove the file read so the check has no exceptions.

## Task 5: Cross-links for quick starts

- [ ] `site/checks/cross-links.ts` checks inline-code export mentions in `quick-start/` as well as `learn/` and `guides/`.

## Task 6: Break tests and verification

- [ ] Homes: delete one term's heading. Expect a no-home failure. Restore.
- [ ] Forward mention: move a Node mention above the Node heading on the first Learn page. Expect a forward-mention failure. Restore.
- [ ] First mention in a Guide: remove a link to a term's home from the first mention in a Guide. Expect a failure. Restore.
- [ ] Reference: remove one Learn link from a Reference entry. Expect a cross-links failure now that there is no exemption file. Restore.
- [ ] Run `pnpm format`, `pnpm format:check`, `pnpm typecheck`, `pnpm test`, `pnpm docs:build` and `pnpm build`.

## Notes

- The reorders in the spec (Colour role and Icon slot before Entity type; Header before Setting; Camera before View state) are edges the glossary's own definitions force. If the user wants the glossary's order, the cycle has to be broken in wording another way, and the spec must say so.
- Forward-mention matching is case-sensitive, so lower-case words such as "link" are not checked. The style review judges those.
