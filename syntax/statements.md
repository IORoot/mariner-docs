# Syntax

A `mariner` block is a list of statements, one to a line. A statement is a node, a link, or a comment. The block may start with one header line.

## Statements

A node is written as its entity type, its id and an optional label in quotes:

```mariner-picture
server web "Web"
database db "Orders"
```

A link joins two ids with an operator, as covered in [Links](/reference/diagrams/links):

```mariner-picture
server web "Web"
database db "Orders"
web --> db
```

## Comments
A comment starts with `%%` and runs to the end of the line. It is ignored when the diagram is drawn.

```mariner-picture
%% The web tier and its database
server web "Web"
%% database db "Orders" is left out for now
```

## Order

Statements are read top to bottom. A link can name a node only after that node is written, so write the nodes first:

```mariner-picture
server web "Web"
server api "API"
web --> api
```

The one exception is the header, which must be the first thing in the block: see [Header](/reference/diagrams/header).

## Attributes

Square brackets after a statement hold its attributes, as `[name: value, name: value]`. Every name is listed in [Block language](/reference/block-language).

```mariner-picture
server web "Web" [at: 4,2, color.accent: red]
```

Errors in a block are described in [Errors](/reference/diagrams/errors).
