---
layout: home
hero:
  name: mariner.js
  text: Isometric infrastructure diagrams from text
  image:
    light: /logo.svg
    dark: /logo-dark.svg
    alt: mariner.js
  actions:
    - theme: brand
      text: Quick start
      link: /quick-start/browser
---

## A network, from text

This diagram is drawn from the text below, in the `clean` renderer. Nothing in it was placed by hand: the layout comes from the statements, and the picture changes when the text does.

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

## Moving around a diagram

Drag the diagram to see it from another side. These work on any diagram, and the playground adds more.

<dl class="controls">
<dt><kbd>Drag</kbd></dt><dd>Pan the view</dd>
<dt><kbd>⌘ drag</kbd></dt><dd>Orbit: sideways spins the diagram, up and down tips it</dd>
<dt><kbd>Right drag</kbd></dt><dd>Orbit, as ⌘ drag does</dd>
<dt><kbd>Ctrl drag ↕</kbd></dt><dd>Roll the view up or down</dd>
<dt><kbd>Scroll</kbd></dt><dd>Zoom in and out</dd>
<dt><kbd>⌘ scroll</kbd></dt><dd>Zoom in and out</dd>
<dt><kbd>Pinch</kbd></dt><dd>Zoom, on a trackpad or touch screen</dd>
<dt><kbd>Two fingers</kbd></dt><dd>Pan, on a trackpad or touch screen</dd>
<dt><kbd>Shift drag</kbd></dt><dd>Draw a box to select the objects in it (playground)</dd>
<dt><kbd>Double-click</kbd></dt><dd>Focus on an object in the Library list (playground)</dd>
</dl>

Orbit, roll and zoom turn about the selected object, or about whatever is under the pointer when nothing is selected. The Reset view button, at the top right of a diagram, puts it back where it started.

