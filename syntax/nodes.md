# Nodes

A node is a thing in the diagram. It is written as its [entity type](/reference/diagrams/entity-types), an id, and an optional label:

```
server web "Web"
```

## The id
The id names the node so that links and placement can refer to it. An id is one word, and it must be unique in the block. Using an id twice gives `Duplicate id "web"`.

```mariner-picture
server web "Web"
server api "API"
web --> api
```

## The label

The label is the text drawn on the node, in quotes. Without one the node is drawn with no text, and it is still a node:

```mariner-picture
server web
server api "API"
```

Labels can be styled with `text-` attributes, described in [Block language](/reference/block-language#text-size). The label of a link is a different thing: see [Links](/reference/diagrams/links).

## Objects and platforms

Every node is an object or a platform. An object stands on the ground, such as a server. A [platform](/reference/diagrams/platforms) holds other nodes, such as a rack. The entity type decides which it is, so you do not write it anywhere else.

## Where to look next

- [Entity types](/reference/diagrams/entity-types) for the types a node can have.
- [Placement](/reference/diagrams/placement) for where a node goes.
- [Icons](/reference/diagrams/icons) and [Colours](/reference/diagrams/colours) for how a node looks.
