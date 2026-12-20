# Errors

A block that does not parse is drawn as an error box, with the message and the line it refers to. The messages are fixed, so you can search for them. This page shows the common ones, with the line that causes each.

## Unknown entity type

```text
widget w "Widget"
```

`Unknown entity type "widget"`: the first word must be one of the [entity types](/reference/diagrams/entity-types).

## Duplicate id

```text
server a "A"
server a "Again"
```

`Duplicate id "a"`: each id names one node. See [Id](/reference/diagrams/nodes#the-id).

## Unknown link target

```text
server a "A"
a --> zz
```

`Unknown link target "zz"`: the id must be written before the link. See [Order](/reference/diagrams/syntax#order).

## Missing bracket and label

```text
server a "A" [at: 0,0
```

`Missing "]"`: the attribute list was not closed.

```text
server a "Unclosed
```

`Unterminated label`: the quote was not closed.

## Header after a statement

```text
server a "A"
%%{ renderer: iso-pixel }%%
```

`The header must come before any statement`: see [Header](/reference/diagrams/header).

## Placement and platforms

```text
server a "A" [right-of: nowhere]
```

`Unknown placement target "nowhere"`: a placement must name a node in the block.

```text
server a "A"
server b "B" [also-in: a]
```

`"a" is not a platform`: `also-in` names platforms only. See [Also in](/reference/diagrams/platforms#also-in).

## Missing id

```text
server
```

`Expected an id after "server"`: every node needs an id.

## Icon face

```text
server a "A" [icon: star on banana]
```

`"server" has no icon slot "banana": use front, top, left or right`: the face must be one the entity type has. See [Icons](/reference/diagrams/icons#faces).

For the rules behind these, see [Syntax](/reference/diagrams/syntax) and [Block language](/reference/block-language).
