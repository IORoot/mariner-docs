# Editing

A diagram can be changed on screen, and the change is written back into the text. [`editSource`](/reference/mariner#editSource) makes one change to the source and returns the new text. The rest of the text is kept as it was, so a change to one node does not reformat the others.

```ts
import { editSource, parse } from "mariner";

const source = `server web "Web"
database db "Orders"
web --> db`;

const map = await parse(source);
const next = editSource(source, map, { type: "label", id: "web", label: "Front end" });
```

Before and after the change:

```mariner-picture
server web "Web"
database db "Orders"
web --> db
```

```mariner-picture
server web "Front end"
database db "Orders"
web --> db
```

## Kinds of edit
Each edit is an object with a `type`. The kinds fall into three groups:

| Group      | Types                                                                                        | What it changes                                  |
| ---------- | -------------------------------------------------------------------------------------------- | ------------------------------------------------ |
| Placement  | `move`, `resize`, `scale`, `rotate`                                                          | where a node is, and its size and turn           |
| Structure  | `add`, `link`, `reshape`, `restyle`                                                          | new nodes and links, and a link's route and look |
| Properties | `rename`, `entity-type`, `label`, `color`, `look`, `icon`, `opacity`, `reset-style`, `flag`  | a node's id, type, label, colours, icons and flags |

`add` takes an entity type and, optionally, a `parent` platform and an `at` point. `link` takes an operator and the two ends. `flag` sets `collapsed` or `crisp` on or off, as in [Platforms](/reference/diagrams/platforms#collapsed) and [Icons](/reference/diagrams/icons#crisp).

## Placement edits

`move`, `resize`, `scale` and `rotate` change where a node is and how it is sized or turned. The placement they write follows the rules in [Placement](/reference/diagrams/placement).

The ideas are in [Edit](/learn/looking-and-changing#edit) and [Re-layout](/learn/looking-and-changing#re-layout) in Learn.
