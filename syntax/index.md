# Syntax

How a `mariner` block turns into a diagram, one part at a time. Each section explains one part of the language, shows a live diagram and the source that makes it. Each diagram on these pages is drawn from the block shown under it, so the picture cannot drift from the code.

Here is a complete block. It has a comment, two nodes and a link:

```mariner animate zoom=2
%% A web tier talking to its database
server web "Web" [at: 0,0]
database db "Orders"
web --> db : SQL
```

Each line is a statement. `server` is the entity type, `web` the id, and `"Web"` the label. `[at: 0,0]` is an attribute in square brackets. `-->` is the link operator, and `: SQL` is the label on the link. The `%%` line is a comment, which is left out of the diagram.

The names in each section link to their home in [Learn](/learn/), where the concept is explained first.

- [Statements](/syntax/statements): the statements, comments, and the header line.
- [Nodes](/syntax/nodes): the things in a diagram, their ids and labels.
- [Entity types](/syntax/entity-types): every type a node can have, with a picture of each.
- [Platforms](/syntax/platforms): nesting nodes inside zones, racks and other platforms.
- [Links](/syntax/links): connections between nodes, their operators, labels and routes.
- [Traffic](/syntax/traffic): the moving marks along a link.
- [Icons](/syntax/icons): small pictures on the faces of an object.
- [Colours](/syntax/colours): colour roles, named colours and hex colours.
- [Placement](/syntax/placement): where each node goes on the ground.
- [Header](/syntax/header): the settings written at the top of a block.
- [Editing](/syntax/editing): changing a diagram on screen and writing the change back into the text.
- [Errors](/syntax/errors): the messages a bad block produces, and what they mean.

For the attributes in square brackets, see [Block language](/reference/block-language).
