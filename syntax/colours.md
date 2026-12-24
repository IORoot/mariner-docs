# Colours

A node's colour is split into roles, one for each part of the entity type that can take a colour. Each role takes any colour. The roles are `body`, `accent` and `light`. Devices and objects use all three. A platform and a plain shape such as a sphere have only `body`. [Text](/learn/what-is-in-a-diagram#text) has none, and is coloured with `text-color`.

```mariner animate zoom=2
server web "Web"
```

## Colour roles
Set a role with `color.<role>`, as `color.accent: red`:

```mariner zoom=2
server web "Web" [color.body: #3b6ea8, color.accent: orange, color.light: #f5f5f5]
```

Which roles a type uses is part of its entity type, and a role it does not have is an error, as `Entity type "zone" has no colour role "accent"`. A role can be written once on a node. A bare `color: red` sets the first role, `body`. See [Colour role](/learn/kinds-of-thing#colour-role) in Learn.

## Named colours

A name such as `red`, `blue` or `green` is a colour. A name can be one of the palette's or any CSS colour name.

```mariner zoom=2
server a "A" [color.body: red]
server b "B" [color.body: blue]
server c "C" [color.body: green]
```

## Hex colours

A hex colour on a node is `#rgb` or `#rrggbb`. Links and text also take `#rgba` and `#rrggbbaa`. To make a colour see-through, set the node's `opacity`, a number from 0 to 1, as in [Placement](/syntax/placement).

```mariner zoom=2
server a "A" [color.body: #c33]
server b "B" [color.body: #3b6ea8]
server c "C" [color.body: #3b6ea8, opacity: 0.4]
```

## Text colour

The colour of a node's label is set with `text-color`, and the background behind it with `text-bg`. Both are described in [Block language](/reference/block-language#text-color).

```mariner zoom=2
server web "Web" [text-color: white, text-bg: #222]
```
