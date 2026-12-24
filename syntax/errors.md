# Errors

A block that does not parse is drawn as an error box, with the message and the line it refers to. The messages are fixed, so you can search for them. This page shows the common ones, with the line that causes each.

## Unknown entity type

```text
widget w "Widget"
```

`Unknown entity type "widget"`: the first word must be one of the [entity types](/syntax/entity-types).

## Duplicate id

```text
server a "A"
server a "Again"
```

`Duplicate id "a"`: each id names one node. See [Id](/syntax/nodes#the-id).

## Unknown link target

```text
server a "A"
a --> zz
```

`Unknown link target "zz"`: no node in the block has this id. The node may be written before the link or after it, so check the spelling.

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

`The header must come before any statement`: see [Header](/syntax/header).

## Placement and platforms

```text
server a "A" [right-of: nowhere]
```

`Unknown placement target "nowhere"`: a placement must name a node in the block.

```text
server a "A"
server b "B" [also-in: a]
```

`"a" is not a platform`: `also-in` names platforms only. See [Also in](/syntax/platforms#also-in).

## Missing id

```text
server
```

`Expected an id after "server"`: every node needs an id.

## Icon face

```text
server a "A" [icon: star on banana]
```

`"server" has no icon slot "banana": use front, top, left or right`: the name after `on` must be one of the four faces, or a slot that the entity type names. See [Icons](/syntax/icons#faces).

For the rules behind these, see [Statements](/syntax/statements) and [Block language](/reference/block-language).
