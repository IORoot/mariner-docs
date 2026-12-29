# Changelog

## 2026-12-29

### New features

- Key features: a page with the 20 best features, each with a short video, and a table of every feature.
- Documents mariner-js 0.8.1: Auto arrange, flat shapes, Mermaid import, live data templates, callout labels and running the playground with Docker.
- Mariner for Obsidian is on Obsidian's community plugins, with a link from Other projects.
- Start from a template shows the Office building, which has a level for each floor and layers for network, power and security.

### Changes

- The site and the playground run mariner-js 0.8.1. The Reference has `top-label`, the new name of `deboss`.
- The site and the playground count visits with Google Analytics, which sets cookies. Diagrams are not sent.

## 2026-12-28

### New features

- The docs have search, from the header or with Cmd-K or Ctrl-K.
- Screenshots and short videos in Use the playground and the Live data pages, and a diagram of how live data gets to a page.
- A Quick start front page with a diagram you can edit in place, and pictures and videos in the Agents and API sections.
- A page in Agents that lists every MCP tool.
- The home page has eight cards with pictures, linking to the main features.
- The home page has a Try it button, which opens the playground.
- A link to the site shows a picture and a description where it is shared.
- Documents the depth and corner radius of Platforms.
- The header has a GitHub icon, which opens the mariner.js repository.
- Other projects lists Mariner for Obsidian, which draws Mariner diagrams in Obsidian notes.

### Changes

- The play button on live examples is at the top right of the code, with the copy button to its left.
- The playground guide says that dropping onto a Nestable object puts one inside it.

## 2026-12-27

### New features

- Documents levels and layers, platform labels and their settings, and the mariner-js functions for Maps with levels.

## 2026-12-26

### Changes

- The docs and the playground are at https://marinerjs.com/ rather than the GitHub Pages address.

## 2026-12-25

### Changes

- Pin mariner-js to 0.5.1, build from its release, and update on each release.
- Show the Mariner.js version in the README, documentation and changelog.

## 2026-12-24

### New features

- Moves to mariner-js 0.4.3, and documents `recolourRenderer` and the types for writing a renderer and a shared drawing.
- Adds an API section: every endpoint of the update server and the MCP server, and the JavaScript API by task.
- Adds an Extend section: entity types, icons and colours, writing a renderer, and contributing a look.
- Adds seven guides to drawing software stacks, code, services, cloud applications, Kubernetes, large infrastructures and linked diagrams.
- Adds quick starts for React and Next.js, Astro, and Docusaurus.
- Adds a page of every playground template, each with a link that opens it.
- Adds guides to drawing a database, speeding up large diagrams, making diagrams accessible, and fixing a problem.
- Puts a play button on every live diagram: it types the code from the beginning and stops at the finished diagram.
- Documents Text, words that lie on the diagram.
- Adds a live Text example to the entity types, and documents the playground's SVG export and its layout for phones.
- Adds Changelog pages for mariner.js and for this site.
- Documents the Library's Languages and Providers panels, click to add and Nestable tiles.
- Documents `render()` taking a Map, and `SectionGroup`.
- Documents the playground's Import, Export and Share, and adds Picture and Share link to Learn.
- Moves to mariner-js 0.4.2, and documents saving a picture from code with `exportPng()`.

### Bug fixes

- Corrects errors across the docs, and documents the types that were missing.
- Corrects what the docs say about the order of statements, icon faces, `size`, `rotate`, bandwidth and hidden metrics.
- Fits every live diagram to its frame, whole and centred, on wide and narrow screens.
- Stops pages moving as their diagrams load, so that a link to a heading lands on it, and matches each still picture to its live diagram.
- Redraws the Renderers gallery pictures so they match the live diagrams.

### Changes

- Moves to mariner-js 0.4.1, and says what to use in place of the four renderers it removes.


## 2026-12-23

### New features

- Adds a Live data page about node_exporter.
- Links to the other Mariner projects from the sidebar and home page.
- Documents saved diagrams, the welcome window and how long ago live data was checked.
- Documents the `opens` attribute and emblems.

### Changes

- Moves to mariner-js 0.4.0, by way of 0.3.2 and 0.3.3, with the pictures redrawn.

## 2026-12-22

### New features

- Types out the animated examples on the syntax pages, with a pause button.
- Shows the version of mariner-js in the header and on the home page.
- Adds a section on moving around a diagram to the home page.
- Adds a tour of the playground.
- Documents head shapes, colours and sizes, pixel traffic, outlines and connections between ground points.
- Documents live data in the local playground, the Infra tables, the MCP settings and the poller's speeds and uptime.

### Bug fixes

- Corrects the defaults of `arrowSize` and `thickness`, and the entries on icons, rotation, text and placement.
- Restores the picture of the thickness example.

### Changes

- Moves to mariner-js 0.3.0, and removes the pages' sections on branches and merges.

## 2026-12-21

### New features

- Adds Reference entries for the link attributes, and explains Connection in Learn.

### Changes

- Adds the boat logo and a new palette.
- Reduces the header to Docs and Playground.

## 2026-12-20

### New features

- Starts the documentation site, with syntax, renderers, live data, agents and reference.
- Draws the syntax examples live.
- Publishes the playground beside the docs.
- Documents branches and merges, and how a link's id is made.

### Bug fixes

- The Playground link no longer opens the 404 page.

### Changes

- Uses the mariner-js package from npm.
