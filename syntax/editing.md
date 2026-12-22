# Editing

A diagram can be changed on screen, and the change is written back into the text. [`editSource`](/reference/mariner#editSource) makes one change to the source and returns the new text. The rest of the text is kept as it was, so a change to one node does not reformat the others.

```ts
import { editSource, parse } from "mariner-js";

const source = `server web "Web"
database db "Orders"
web --> db`;

const map = await parse(source);
const next = editSource(source, map, { type: "label", id: "web", label: "Front end" });
```

Before and after the change:

```mariner animate zoom=2
server web "Web"
database db "Orders"
web --> db
```

```mariner zoom=2
server web "Front end"
database db "Orders"
web --> db
```

## Kinds of edit
Each edit is an object with a `type`. The kinds fall into five groups:

| Group      | Types                                                                                                              | What it changes                                       |
| ---------- | ------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------- |
| Placement  | `move`, `resize`, `scale`, `rotate`                                                                                | where a node is, and its size and turn                |
| Structure  | `add`, `duplicate`, `link`, `reshape`, `restyle`, `delete`                                                         | new nodes and links, a link's route and look, removal |
| Properties | `rename`, `entity-type`, `label`, `color`, `paint`, `look`, `icon`, `opacity`, `reset-style`, `flag`               | a node's id, type, label, colours, icons and flags, and a link's id |
| Labels     | `label-defaults`, `clear-label-styles`                                                                             | how every label looks                                 |
| View       | `save-view`                                                                                                        | the camera and what is collapsed, written to the text |

`add` takes an entity type and, optionally, a `parent` platform and an `at` point. `duplicate` copies an object two units to its right, with the same text, look and colours, and gives the copy the next free id. `link` takes an operator and the two ends. `flag` sets `collapsed` or `crisp` on or off, as in [Platforms](/syntax/platforms#collapsed) and [Icons](/syntax/icons#crisp).

`restyle` changes a link's operator, label and colour, and everything in [Links](/syntax/links) and [Traffic](/syntax/traffic) that is written in its brackets: the traffic, its colour, opacity and width, the outline's colour and opacity, `outline: none`, the arrowheads, the head shapes, colours and sizes, the line and the thickness. An empty value takes a setting away.

`delete` removes a node with everything inside it, and every link to any of them. Its `also` lists more nodes and links to remove in the same change. `paint` sets the colours of several nodes at once, each taking those its type has a role for, and without colours it takes all of theirs away. `label-defaults` writes how every label looks into the header, and `clear-label-styles` takes each label's own look away so that all look alike. `save-view` writes the camera into the header and `collapsed` onto just the nodes it is given.

## Placement edits

`move`, `resize`, `scale` and `rotate` change where a node is and how it is sized or turned. The placement they write follows the rules in [Placement](/syntax/placement).

The ideas are in [Edit](/learn/looking-and-changing#edit) and [Re-layout](/learn/looking-and-changing#re-layout) in Learn.
