# Placement

Placement is where a node goes on the ground. Placement attributes place a node by an exact position or relative to another node.

## At

`at: x,y` puts a node on an exact point, in units:

```mariner-picture
server a "A" [at: 0,0]
server b "B" [at: 4,2]
```

## Relative to another node

`right-of`, `left-of`, `above` and `below` place a node beside the node named. The `gap` sets the space between them, in units, and defaults to 4:

```mariner-picture
server a "A"
server b "B" [right-of: a]
server c "C" [below: a, gap: 2]
```

`left-of` and `above` work the same way on the other sides.

## Nudge

`nudge: dx,dy` moves a node away from wherever its placement puts it, in units, without changing the placement:

```mariner-picture
server a "A"
server b "B" [right-of: a, nudge: 3,0]
```

## Height and layers

`z` lifts a node above the ground, and `opacity` sets how solid it is:

```mariner-picture
server a "A"
server b "B" [right-of: a, z: 2]
```

## Size and rotation

`size` sets the width and depth of a platform, as shown in [Platforms](/reference/diagrams/platforms#size). `rotate` turns a node in degrees:

```mariner-picture
server a "A" [rotate: 90]
```

## Re-layout

When a diagram changes, the renderer lays it out again. A node placed by hand keeps its place. A node placed by the renderer may move. See [Re-layout](/learn/looking-and-changing#re-layout) in Learn.

Every attribute here is listed in [Block language](/reference/block-language#at), and the ideas are in [Placement](/learn/what-is-written#placement) in Learn.
