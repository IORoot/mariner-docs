# Header

The header is an optional line at the top of a block that sets how the whole diagram is drawn. It is written as `%%{ key: value, key: value }%%`, and it must come before any statement. Comments may be above it.

```mariner
%%{ renderer: iso-pixel }%%
server web "Web"
database db "Orders"
web --> db
```

## Renderer
`renderer` picks the look. The names are listed in [Renderers](/renderers/). When there is no header, the diagram is drawn with `standard`.

## Camera
`camera` sets where the view is and how it looks. It is four numbers, `panX,panY,zoom,yaw`. A `zoom` of 1 is the default, and `yaw` turns the view in degrees. `zoom` must be above 0. A view can zoom in as far as 64, and out to 0.1. Two more numbers can follow, `pitch` and `roll`, which is how the playground saves a view tipped to the top or rolled. Write both or neither:

```mariner
%%{ camera: -5,-1,1.5,30 }%%
server a "A" [at: 0,0]
server b "B" [at: 4,14]
a --> b
```

## Stale after
`stale-after` is the number of seconds a live value can go without an update before the node is drawn as stale. See [Stale](/learn/live-data#stale) in Learn.

## Text settings

`text-size`, `text-color`, `text-bg`, `text-font`, `text-padding`, `text-position`, `text-style`, `text-line-length` and `text-offset` set the labels of the whole diagram. Each one is the same as on a node, but applies to every node. See [Block language](/reference/block-language#text-size).

```mariner
%%{ renderer: tech, text-size: 14, text-font: mono }%%
server web "Web"
database db "Orders"
web --> db
```

Every setting is listed in [Block language](/reference/block-language), and the idea of a header is in [Header](/learn/what-is-written#header) in Learn.
