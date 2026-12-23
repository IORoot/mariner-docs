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

<p class="control-hint"><kbd>Drag</kbd> to pan, <kbd>⌘</kbd> <kbd>drag</kbd> to orbit, <kbd>Ctrl</kbd> <kbd>drag</kbd> up or down to roll, and <kbd>scroll</kbd> to zoom. Re-centre view puts it back.</p>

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

