# Links

A link joins two nodes. It is written as the id it starts from, an operator, and the id it ends at, with an optional label after a colon:

```mariner zoom=2
server web "Web"
database db "Orders"
web --> db : SQL
```

## Operators
The operator sets the look of the link:

| Operator | Meaning                                  |
| -------- | ---------------------------------------- |
| `-->`    | a link with an arrow at the end          |
| `<-->`   | a link with an arrow at both ends        |
| `---`    | a link with no arrow                     |
| `-.->`   | a dotted link with an arrow at the end   |
| `==>`    | a heavy link with an arrow at the end    |

```mariner zoom=2
server a "A"
server b "B"
server c "C"
server d "D"
server e "E"
a --> b
b <--> c
c --- d
d -.-> e
a ==> e
```

## Labels
The text after the colon is drawn on the link. It runs to the `[` of any attributes, or to the end of the line. A label in quotes may contain spaces, and can be used when the text has a colon or a bracket in it:

```mariner zoom=2
server web "Web"
database db "Orders"
web --> db : "read/write, 20 ms"
```

Quoted labels cannot contain a quote mark.

## Ids and sides

Attributes on a link name where it leaves and arrives. `from` and `to` take a side of the node, as `left`, `top`, `right` or `bottom`, and an optional offset along that side:

```mariner zoom=2
server web "Web"
database db "Orders"
web --> db [from: right, to: left]
```

`via` gives points the link is routed through, in whole units, as `via: x,y x,y`:

```mariner zoom=2
server web "Web"
database db "Orders"
web --> db [via: 2,6 6,6]
```

Each link can also take an `id`, a colour, [`arrowheads`](/reference/block-language#arrowheads), [`arrowSize`](/reference/block-language#arrowSize), [`line`](/reference/block-language#line), [`thickness`](/reference/block-language#thickness), traffic and text styles. Those are listed in [Block language](/reference/block-language).

## Loose ends

A link can end at a point on the ground instead of a node. Write the point as `x,y`. A loose end has no side, so it cannot be a `to:` target.

```mariner zoom=2
server web "Web"
web --> 6,4
```

The idea is explained in [Loose end](/learn/what-is-in-a-diagram#loose-end) in Learn.

## Branches {#branches}

A link can start from a point along another link, so one line splits into several. Write the start as the id of the link and `@` with a number of units: `1@3` starts three grid steps along link `1`, counting every step on its route, vertical ones included. The link it starts from is a [Branch](/learn/what-is-in-a-diagram#branch), and its id is the parent's id with the next index, so the first branch of `1` is `1.1`:

```mariner zoom=2
server router "Router"
server web "Web"
server api "API"
server db "DB"
router --> web
1@3 --> api
1 --> db
```

Without a position, a branch starts at the end of its parent. A position past the end of its parent is an error, and so is a link that refers to a link written later in the text.

## Merges {#merges}

Several links can end at the same node, and a link can end on a point along another link. Write that end as `id@units`, the same way a branch starts:

```mariner zoom=2
server a "A"
server b "B"
server c "C"
server d "D"
a --> c
b --> c
d --> 1@5
```

The second and third links above end at `c` and at a point on `a --> c`. Merges, like branches, may only refer to links written earlier.

## Drawing them in the playground

In the playground, select a link and a **Branch** button appears under the properties panel. Press it, then click a line to start a branch at the unit under the pointer, or click a node. Click again to end it on a node or on a unit of another line. The editor writes the `@units` text for you. Press Escape to leave Branch mode. Moving a link moves its branches with it.

## Routes

A link is drawn along a route between the two ends. The renderer chooses the route, and `via` adds points it must pass through. The [Route](/learn/what-is-in-a-diagram#route) concept is in Learn.
