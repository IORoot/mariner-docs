# Colours

A node's colour is split into roles, one for each part of the entity type that can take a colour. Each role takes any colour. The roles are `body`, `accent` and `light`, and an entity type uses some or all of them.

```mariner-picture
server web "Web"
```

## Colour roles
Set a role with `color.<role>`, as `color.accent: red`:

```mariner-picture
server web "Web" [color.body: #3b6ea8, color.accent: orange, color.light: #f5f5f5]
```

Which roles a type uses is part of its entity type, so a role left out of a type has no effect on it. See [Colour role](/learn/kinds-of-thing#colour-role) in Learn.

## Named colours

A name such as `red`, `blue` or `green` is a colour. Names are the simplest form,.

```mariner-picture
server a "A" [color.body: red]
server b "B" [color.body: blue]
server c "C" [color.body: green]
```

## Hex colours

A hex colour is `#rgb` or `#rrggbb`. To make a colour see-through, set the node's `opacity`, a number from 0 to 1, as in [Placement](/reference/diagrams/placement).

```mariner-picture
server a "A" [color.body: #c33]
server b "B" [color.body: #3b6ea8]
server c "C" [color.body: #3b6ea8, opacity: 0.4]
```

## Text colour

The colour of a node's label is set with `text-color`, and the background behind it with `text-bg`. Both are described in [Block language](/reference/block-language#text-color).

```mariner-picture
server web "Web" [text-color: white, text-bg: #222]
```
