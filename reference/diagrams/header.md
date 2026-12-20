# Header

The header is an optional first line of a block that sets how the whole diagram is drawn. It is written as `%%{ key: value, key: value }%%`, and it must come before any statement.

```mariner-picture
%%{ renderer: iso-pixel }%%
server web "Web"
database db "Orders"
web --> db
```

## Renderer
`renderer` picks the look. The names are listed in [Renderers](/reference/diagrams/renderers). When there is no header, the diagram is drawn with `iso-lowpoly`.

## Camera
`camera` sets where the view is and how it looks. It is four numbers, `panX,panY,zoom,yaw`. A `zoom` of 1 is the default, and `yaw` turns the view in degrees:

```mariner-picture
%%{ camera: 2,1,1.5,45 }%%
server a "A" [at: 0,0]
server b "B" [at: 4,2]
a --> b
```

## Stale after
`stale-after` is the number of seconds a live value can go without an update before the node is drawn as stale. See [Stale](/learn/live-data#stale) in Learn.

## Text settings

`text-size`, `text-color`, `text-bg`, `text-font`, `text-padding`, `text-position` and `text-offset` set the labels of the whole diagram. Each one is the same as on a node, but applies to every node. See [Block language](/reference/block-language#text-size).

```mariner-picture
%%{ renderer: tech, text-size: 14, text-font: mono }%%
server web "Web"
database db "Orders"
web --> db
```

Every setting is listed in [Block language](/reference/block-language), and the idea of a header is in [Header](/learn/what-is-written#header) in Learn.
