# Contribute to the library

Some extensions need the library's own drawing kit, which is not in the npm package. This guide makes a new built-in look, `blueprint`, in the [mariner.js repo](https://github.com/IORoot/mariner.js). It ends with this, in the playground's renderer list:

![A small network drawn in white lines on blue paper](/extend/blueprint.png)

You need the repo running, as in [Run the playground locally](/guides/run-the-playground).

## Find the right place

| To add | Go to |
| --- | --- |
| A new look | `packages/renderer-iso-styles/src/styles/` |
| A real product or cloud service | `packages/entities-catalogue/src/` |
| A programming language, or a part of one | `packages/entities-catalogue/src/code/` |
| A general type, like `server` | `packages/entities-basic/src/` |
| Something in the language itself | `packages/core/src/` |

A general type costs the most, because every look needs a model of it. For a type that only you need, use [your own pack](/extend/entity-types).

## Make a look

A look is a `Style`: a name, a [theme](/learn/kinds-of-thing#theme), a set of models, and how they are painted. The camera, the labels, the shadows, the selection and the editing come from the shared kit.

The quickest start is a look you already like. Make `packages/renderer-iso-styles/src/styles/blueprint/index.ts`:

```text
/** White lines on blue paper, with standard's models. */
import { extendTheme } from "@mariner/core";
import type { Style } from "../../style.ts";
import { standard } from "../standard/index.ts";

export const blueprint: Style = {
  ...standard,
  name: "blueprint",
  theme: extendTheme(standard.theme, {
    name: "blueprint",
    background: "#12408a",
    outline: "#dbe8ff",
    text: "#ffffff",
    textBackground: "#12408a",
    palette: { grey: "#2a5cab", white: "#3a6fc0", black: "#dbe8ff" },
    roles: { "zone.body": "#1b4b98", "subnet.body": "#1f529f" },
  }),
};
```

Then import it in `packages/renderer-iso-styles/src/index.ts`, and add it to the `styles` list there. That registers it: it is now in the playground, in the package and in the tests.

### Change more than the colours

Replace these parts of the `Style`, one at a time:

| Part | What it sets |
| --- | --- |
| `models` | A drawing for each type. A type with none is drawn from its pack's shared drawing, or as a plain box. |
| `finish` | The materials, the ink lines and how round the edges are. |
| `platform` | How a platform is drawn. |
| `traffic` | What moves along a link, unless the text says. |
| `cable` and `head` | How a link and its ends are drawn. |
| `labels` | The font of the labels, and where they sit. |
| `lights` | Lights and shadows. |
| `scenery` | Decoration around platforms, such as trees. |

A model is a function that draws with a kit of boxes, cylinders, prisms and so on. `styles/clean/` is a good one to read first.

A look that this can't express, such as one that is not built from models, needs a `ThreeDrawing` passed to `createThreeRenderer`. `packages/renderer-iso-pixel` is the example.

## Add a product

Each product is one file, with its size, its colours, one drawing for the 3D looks and one in voxels for `iso-pixel`. Copy `packages/entities-catalogue/src/devices/apple/mac-mini.ts`. Add a line for it in that folder's `index.ts`, and one in the matching file in `examples/`. The drawing takes the same brush as [your own types](/extend/entity-types#_2-draw-it-for-the-3d-renderers).

## Check it

```sh
pnpm typecheck
pnpm test
pnpm drive smoke
```

`pnpm drive smoke` draws every renderer in a real browser and fails on any error. To look at the models themselves, make a contact sheet:

```sh
pnpm drive sheet --renderers=blueprint
```

It puts pictures of every catalogue type in `contact-sheets/`. Name some types or sections, as in `pnpm drive sheet Azure`, to draw fewer.

## Send it

1. Add one line under `Unreleased` in `CHANGELOG.md`.
2. Run `pnpm format`.
3. Open a pull request with a picture of the result.
