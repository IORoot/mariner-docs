# Statements

A `mariner` block is a list of statements, one to a line. A statement is a node, a link, or a comment. The block may start with one [header](/syntax/header) line.

## Statements

A node is written as its entity type, its id and an optional label in quotes:

```mariner animate zoom=2
server web "Web"
database db "Orders"
```

A link joins two ids with an operator, as covered in [Links](/syntax/links):

```mariner zoom=2
server web "Web"
database db "Orders"
web --> db
```

## Comments
A comment starts with `%%` and runs to the end of the line. It is ignored when the diagram is drawn.

```mariner zoom=2
%% The web tier and its database
server web "Web"
%% database db "Orders" is left out for now
```

## Order

Statements can be in any order. A link can name a node that is written further down, as long as the node is somewhere in the block. Most diagrams put the nodes first, because it is easier to read:

```mariner zoom=2
server web "Web"
server api "API"
web --> api
```

The one exception is the header, which must come before any statement. Only comments and blank lines may be above it. See [Header](/syntax/header).

## Attributes

Square brackets after a statement hold its attributes, as `[name: value, name: value]`. Every name is listed in [Block language](/reference/block-language).

```mariner zoom=2
server web "Web" [at: 4,2, color.accent: red]
```

Errors in a block are described in [Errors](/syntax/errors).
