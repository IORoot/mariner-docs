# mariner.js docs site, phase 2: Learn and Guides

Status: needs-triage

Builds on `docs/superpowers/specs/2026-12-20-docs-site-design.md` and its phase 1 plan. Terms are those of `GLOSSARY.md`. "Learn" is the reader's first journey through the library; "Guides" are the tasks. The decisions here come from a design round with the user on 2026-12-20.

## Problem Statement

Phase 1 gave the site quick starts and a complete Reference, but the reader has nowhere to learn what the words mean. Reference entries describe exports in terms the glossary defines, and nothing links to a definition. Every Reference entry is still exempt from the rule that it link to Learn, so the exemption list is the only thing holding the rule back. The Guides for the tasks the README covers do not exist.

## Solution

Learn is six pages under `site/learn/`, with an opening page that names the problems mariner.js solves. It teaches each glossary concept once, under its own heading, in an order where no concept is mentioned before its heading. Guides are four task pages under `site/guides/`. Every Reference entry links to a Learn heading, and the exemption list is deleted.

A sixth check, the learning-order check, enforces the order. The skill's five checks are unchanged.

## Decisions

- **Opening problems (Learn index).** Three problems, in this order: drawing infrastructure by hand is slow and drifts from the real system; diagrams in documents are static and cannot show what a system is doing now; a text diagram should look right without a drawing tool. The index uses no glossary term, so the order rule holds from its first line.
- **Concepts.** All 36 bold terms of `GLOSSARY.md` are concepts: Source, Map, Renderer, Unit, Node, Object, Platform, Home, Collapsed, Link, Loose end, Route, Traffic, Label, Icon, Entity type, Skin, Pack, Colour role, Icon slot, Theme, Colour theme, Attribute, Setting, Header, Look, Placement, Metric, Stale, Poller, View state, Camera, Edit, Re-layout.
- **Pages.** Six pages, one per glossary group, in the glossary's order: `from-text-to-picture`, `what-is-in-a-diagram`, `kinds-of-thing`, `what-is-written`, `live-data`, `looking-and-changing`. Each concept is a `##` heading whose anchor is its glossary term in lower case with spaces as hyphens (`## Loose end {#loose-end}`).
- **Order within a group.** The glossary's group order is kept, with three moves that the cycles in the glossary force. Each is a learning-graph edge, not a taste:
  1. Colour role and Icon slot come before Entity type, because Entity type is defined by them and they are defined by the kind of Node they belong to.
  2. Header comes before Setting, because a Setting is one of the Header's entries.
  3. Camera comes before View state, because View state includes the Camera.
  Renderer stays after Map, as the glossary has it. Its own definition does not mention Skin, which comes later; the Skin concept mentions Renderer.
- **Cycles broken in wording.** Where two glossary definitions name each other, the earlier concept's Learn text leaves the later term out, and the later concept's text may name the earlier one. Examples: Node does not name Object or Platform; Link does not name Loose end; Renderer does not name Skin or Traffic, which come later.
- **Asides.** Eight concepts get an aside, a VitePress `::: details` block under their heading: Colour theme, Skin, Pack, Colour role, Icon slot, Loose end, Placement and Setting. Each aside holds depth that a first-time reader can skip.
- **Guides.** Four, each titled as a developer would search for it: "Run the playground locally", "Connect an AI to the playground over MCP", "Send live values to a diagram", and "Set how a diagram looks". They live in `site/guides/`.
- **Guides and quick starts meet concepts by linking.** A Guide or quick start mentions a glossary term without a check on the wording, but the first mention of each term on a page must be a link to its Learn heading. Later mentions are free.
- **Reference entries.** Every Reference entry links to at least one Learn heading, placed in the entry's first paragraph. The exemption file is deleted in the same change.

## The learning-order check (sixth check)

The check reads the Learn pages in the order listed in `site/checks/learning.ts`, and the glossary's bold terms from `GLOSSARY.md`.

1. **Homes.** Each term has exactly one Learn heading with its anchor. A term with no home, or with two, fails.
2. **Forward mentions.** Walking each Learn page in order, the check finds every whole-word, case-sensitive mention of a term in prose. Inline code and code blocks are not prose. Headings count as prose, except the heading that is the term's own home. A mention before a term's home fails. The rule is case-sensitive so that the ordinary word "link" in lower case is not a term; the glossary and the project's style capitalise them.
3. **First mentions.** In Guides and quick starts, the first prose mention of each term on a page must be inside a link to its Learn home.

## Cross-links changes

- The existing cross-links rule (every inline-code export mention links to its entry) now covers the quick starts as well as Learn and Guides.
- Every Reference entry must link to a Learn heading. The exemption file is removed, so the check has no exceptions.

## User Stories

1. As a newcomer, I want Learn to open with the problems mariner.js solves, so that I know why it exists before I meet its words.
2. As a newcomer, I want each concept taught once, under a heading I can link to, so that I can come back to it.
3. As a newcomer, I want no word I have not been taught yet, so that I can read in order.
4. As a reader who wants depth, I want the depth set aside in an aside, so that the main path stays short.
5. As a developer with a task, I want a Guide titled as I would search for it, so that I find the steps.
6. As a developer reading Reference, I want every entry to link to the concept behind it, so that I can learn why an export exists.
7. As a maintainer, I want a build that fails when a term is mentioned before it is taught, so that the order cannot quietly break.
8. As a maintainer, I want a build that fails when a term has no home, so that every concept is taught.

## Out of Scope

- A style review's automated verdict. The style review is a required PR checklist item, as agreed; no check judges prose quality.
- Translation, search and hosting changes. Phase 3 is hosting.
- Renaming glossary terms or changing the glossary's own text.

## Open Questions

None. The design round settled every branch. The decisions above that go beyond the round's answers are the three order moves and the cycle rule under "Decisions", which follow from the glossary's own definitions. The user should check those.
