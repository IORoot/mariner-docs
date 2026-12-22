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

## Size and thickness

`arrowSize` and `thickness` are numbers of units, greater than 0 and up to 5. The words `small`, `medium` and `large`, and `thin`, `normal` and `thick`, still work, and mean 1.05, 1.5 and 2.1 units, and 0.12, 0.25 and 0.5 units. Without them a link is 0.1 thick and its arrowhead is 0.5.

```mariner zoom=2
server a "A"
server b "B"
a --> b [thickness: 0.4, arrowSize: 1.2]
```

## Outline

Most renderers draw something round a link: a casing, a kerb or a rail, as the renderer's look has it. `outline-color` colours it, and `outline-opacity` sets how solid it is, from 0 to 1. `outline: none` takes it away. `color` only colours the line itself. A renderer with nothing round its links, such as `sketch`, has no outline to colour.

```mariner zoom=2
%%{ renderer: standard }%%
server a "A"
server b "B"
a --> b [thickness: 0.5, outline-color: red, outline-opacity: 0.5]
```

## Loose ends

A link can end at a point on the ground instead of a node. Write the point as `x,y`. A loose end has no side, so it cannot be a `to:` target.

```mariner zoom=2
server web "Web"
web --> 6,4
```

Both ends can be points, so a link need not join any node. Such a connection is how the playground draws a line on the ground. It has no node to take an id from, so it is named `connection1`, `connection2` and so on, and it should be given an `id` if live values are to be sent to it. Either end may be the point, and `via` works as it does on any link:

```mariner zoom=2
server web "Web" [at: 0,0]
8,0 --> 8,8 [id: road]
8,4 --> web [to: right]
```

The idea is explained in [Loose end](/learn/what-is-in-a-diagram#loose-end) in Learn.

## Ends

Each end of a link has a [Head](/learn/what-is-in-a-diagram#head): an arrow, a diamond, a circle, a square, a cross, or one of the entity relationship markers. `arrowheads` says which ends carry one. `start-head` and `end-head` choose the shape, and they win over the operator and over `arrowheads`. Their names are:

`none`, `arrow`, `open`, `triangle`, `diamond`, `diamond-open`, `circle`, `circle-open`, `square`, `square-open`, `cross`, `one`, `only-one`, `zero-or-one`, `many`, `one-or-many` and `zero-or-many`.

`triangle` is the hollow one, used for inheritance. `start-head-color` and `end-head-color` give a head its own colour, and without one it takes the colour of the line. `start-head-size` and `end-head-size` give a head its own size, in units, and win over `arrowSize`. The point of a head sits exactly on the end of the line, and the line stops at its base.

```text
a --> b [start-head: diamond-open, end-head: arrow, end-head-color: red]
```

Heads need mariner-js 0.3.1 or later. Each attribute is listed in [Block language](/reference/block-language#start-head).

### Relationship operators

The operators of Mermaid's entity relationship diagrams are read too. A left marker, a line and a right marker make one operator. The left markers are `|o`, `||`, `}o` and `}|`, and the right markers are `o|`, `||`, `o{` and `|{`. The line is `--` for solid or `..` for dashed. The markers are the heads `zero-or-one`, `only-one`, `zero-or-many` and `one-or-many`:

```text
customer ||--o{ order : places
order }o..o| shipment
```

A `start-head` or `end-head` on the same link wins over the operator's marker. Relationship operators need mariner-js 0.3.1 or later.

## Routes

A link is drawn along a route between the two ends. The renderer chooses the route, and `via` adds points it must pass through. The [Route](/learn/what-is-in-a-diagram#route) concept is in Learn.
