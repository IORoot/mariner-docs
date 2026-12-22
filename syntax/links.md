# Links

A link joins two nodes. It is written as the id it starts from, an operator, and the id it ends at, with an optional label after a colon:

```mariner animate zoom=2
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

## Routes

A link is drawn along a route between the two ends. The renderer chooses the route, and `via` adds points it must pass through. The [Route](/learn/what-is-in-a-diagram#route) concept is in Learn.
