---
layout: home
hero:
  name: mariner.js
  text: Isometric infrastructure diagrams with live data, from code
  image:
    light: /logo.svg
    dark: /logo-dark.svg
    alt: mariner.js
  actions:
    - theme: brand
      text: Try it
      link: https://marinerjs.com/playground/
      target: _self
    - theme: alt
      text: Quick start
      link: /quick-start/
features:
  - title: Diagrams from text
    link: /learn/from-text-to-picture
    icon:
      src: /home/text.png
      alt: ""
      wrap: true
  - title: 12 renderers
    link: /renderers/
    icon:
      src: /home/renderers-moving.png
      alt: ""
      wrap: true
  - title: Live data
    link: /live-data/
    icon:
      src: /home/live-data.png
      alt: ""
      wrap: true
  - title: Draw with AI / MCP
    link: /agents/connect-over-mcp
    icon:
      src: /home/agents-moving.png
      alt: ""
      wrap: true
  - title: Levels and layers
    link: /learn/what-is-in-a-diagram#level
    icon:
      src: /home/levels-moving.png
      alt: ""
      wrap: true
  - title: 3D views
    link: /guides/use-the-playground#moving-around
    icon:
      src: /home/views-moving.png
      alt: ""
      wrap: true
  - title: Nesting and platforms
    link: /syntax/platforms#nestable-types
    icon:
      src: /home/nesting.png
      alt: ""
      wrap: true
  - title: Embed it anywhere
    link: /quick-start/browser
    icon:
      src: /home/embed.svg
      alt: ""
      wrap: true
---

## A network, from text

This diagram is drawn from the text below, in the `clean` renderer. Nothing in it was placed by hand: the layout comes from the statements, and the picture changes when the text does.

<p class="control-hint"><kbd>Drag</kbd> to pan, <kbd>⌘</kbd> <kbd>drag</kbd> to orbit, <kbd>Ctrl</kbd> <kbd>drag</kbd> up or down to roll, and <kbd>scroll</kbd> to zoom. <strong>Reset view</strong> goes back to the starting angle.</p>

```mariner height=640px
%%{ renderer: clean }%%
cloud internet "Internet"
firewall fw "Firewall"
router edge "Edge router"
zone dmz "DMZ" {
  load-balancer lb "Load balancer"
  server web1 "Web 1"
  server web2 "Web 2"
}
zone lan "LAN" {
  switch sw "Core switch"
  database db "Orders"
  cache redis "Cache"
  laptop staff "Staff laptop"
}
internet --> fw
fw --> edge
edge --> lb
lb --> web1
lb --> web2
web1 --> sw
web2 --> sw
sw --> db
sw --> redis
sw --> staff
```

## Other projects

- [Mariner for Grafana](https://ioroot.github.io/mariner-grafana/): a Grafana panel that shows live metrics on a map of your infrastructure.
- [Mariner poller](https://ioroot.github.io/mariner-poller/): reads `node_exporter` and `windows_exporter` on each machine and sends the values to a diagram.
- [Mariner importer](https://ioroot.github.io/mariner-importer/): turns infrastructure code, such as Terraform, Docker Compose and Kubernetes manifests, into diagrams.
- [Mariner viewer](https://ioroot.github.io/mariner-viewer/): a single script that shows a diagram file on a web page, read-only.
- [Mariner for Obsidian](https://ioroot.github.io/mariner-obsidian/): an Obsidian plugin that draws a `mariner` code block in a note as an interactive diagram. It is also in [Obsidian's community plugins](https://community.obsidian.md/plugins/mariner).
