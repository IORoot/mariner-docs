# Add entity types

This guide adds a new [entity type](/learn/kinds-of-thing#entity-type), `till`, and gives it a model of its own. At the end, a diagram can say `till a "Till 1"` and get this, in two renderers:

![Two tills on a platform, drawn by iso-pixel on the left and iso-lowpoly on the right](/extend/entity-type.png)

## 1. Name the type

A type needs a size in whole [units](/learn/from-text-to-picture#unit), and the names of the parts that can be coloured. For comparison, a `server` is 5 wide, 6 deep and 9 high.

```ts
import { type EntityType, registerEntities } from "mariner-js";

const till: EntityType = {
  size: { width: 6, depth: 4, height: 5 },
  colourRoles: ["body", "accent", "light"],
  colours: { body: "#2f9fd8", accent: "#ff9f43", light: "#7bed9f" },
};

registerEntities({ types: { till } });
```

The type works from here on. It can be placed, linked, coloured and sent live values. Every renderer draws it as a plain box, because it has no model yet. For many diagrams that is enough.

A size that is not a whole number, or is below 1, throws an error that names the type.

### What else a type can say

| Field | What it does |
| --- | --- |
| `platform: true` | Makes it a platform: other nodes stand on it, and it grows to fit them. |
| `holds: true` | Makes it [nestable](/syntax/platforms#nestable-types): an object until something is put in it, then a platform. |
| `colours` | The colours it has when the diagram gives none. They win over the renderer's own. |
| `iconSlots` | Named places for an [icon](/syntax/icons), besides `front`, `top`, `left` and `right`. |
| `anchors` | The points where links may join it. Without this, the middle of each side. |
| `flips: false` | Keeps it upright when the Top view is flipped. |
| `name` | A product's full name, such as `Azure Virtual Network`. |

Every field is in [`EntityType`](/reference/mariner#EntityType). A platform and a type that holds others look like this:

```ts
import { registerEntities } from "mariner-js";

registerEntities({
  types: {
    shop: { size: { width: 8, depth: 8, height: 1 }, platform: true, colourRoles: ["body"] },
    kiosk: { size: { width: 6, depth: 4, height: 6 }, holds: true, colourRoles: ["body"] },
  },
});
```

## 2. Draw it for the 3D renderers

Every built-in renderer except `iso-pixel` can draw one shared model. You describe it once, as simple shapes, and each renderer makes them in its own material. The model goes in the pack's `skins`, under the name `shared-drawing`:

```ts
import { registerEntities } from "mariner-js";

type Point = readonly [x: number, y: number, z: number];

/** The parts of the brush this model uses. The package does not export its type. */
interface Brush {
  box(colour: string, min: Point, max: Point, options?: { bevel?: number; glow?: boolean }): void;
  screen(colour: string, centre: Point, width: number, height: number): void;
}
type Paint = Readonly<Record<"body" | "accent" | "light" | "dark" | "metal", string>>;

const drawing = {
  // Width, height, depth. Take care: the type's own size has depth before height.
  size: [6, 5, 4],
  draw(brush: Brush, paint: Paint) {
    brush.box(paint.body, [0, 0, 0], [6, 3, 4]);
    brush.box(paint.accent, [0.5, 3, 2.2], [5.5, 3.2, 3.8]);
    brush.box(paint.body, [0, 3, 0], [6, 5, 1.6]);
    brush.screen(paint.light, [3, 4, 1.65], 4.6, 1.4);
  },
};

registerEntities({ skins: { "shared-drawing": { till: drawing } } });
```

`x` goes right, `y` goes up and `z` comes towards the front. All of them are in units, and the model should fill its size.

`paint` has the type's colour roles, already worked out from the diagram, the type and the renderer. It also has `dark`, `metal`, `red`, `amber`, `blue`, `green` and `white`. Use `paint` instead of fixed colours, so that `color.accent: red` works.

The brush can draw:

| Call | What it draws |
| --- | --- |
| `box(colour, min, max, options?)` | A box between two corners. `bevel` rounds its edges. |
| `cylinder(colour, centre, radius, length, options?)` | A cylinder about `axis`: `"x"`, `"y"` or `"z"`. |
| `ball(colour, centre, radius, options?)` | A sphere. |
| `ring(colour, centre, radius, thickness, options?)` | A ring about `axis`. |
| `beam(colour, from, to, thickness)` | A straight bar at any angle. |
| `slab(colour, outline, from, to, axis)` | A flat outline, pushed along an axis. |
| `screen(colour, centre, width, height)` | A lit display that faces the front, with a moving picture. |
| `move(motion, pivot, draw, options?)` | Whatever `draw` adds, moving: `spin`, `roll`, `bob`, `slide`, `throb`, `blink` or `sweep`. |

`glow: true` in the options of a box, cylinder, ball or ring makes it a lamp.

::: warning
The `shared-drawing` skin is not part of the package's types, so TypeScript can't check it for you. A change to it may come in any release. Check your models again after you update `mariner-js`.
:::

## 3. Draw it for iso-pixel

`iso-pixel` draws small cubes, called voxels, with one cube to a unit. Its skin is a [`VoxelSkin`](/reference/mariner#VoxelSkin): a drawing of each layer, in letters.

```ts
import { registerEntities, type VoxelSkin } from "mariner-js";

const voxels: VoxelSkin = {
  colours: { b: "body", a: "accent", l: "light" },
  layers: [
    ["bbbbbb", "bbbbbb", "bbbbbb", "bbbbbb"], // the bottom
    ["bbbbbb", "bbbbbb", "bbbbbb", "bbbbbb"],
    ["bbbbbb", "bbbbbb", "bbbbbb", "aaaaaa"],
    ["bbbbbb", "bbbbbb", "......", "......"],
    ["bllllb", "bbbbbb", "......", "......"], // the top
  ],
};

registerEntities({ skins: { "iso-pixel": { till: voxels } } });
```

- The layers go from the bottom up. There are as many as the type is high.
- The rows of a layer go from back to front. There are as many as the type is deep.
- The letters of a row go from left to right. There are as many as the type is wide.
- `.` is empty. Every other letter is a key of `colours`, which names a colour role.

`iso-pixel` has only a few colours, so it draws the nearest one it has to yours.

### Use a MagicaVoxel model

To draw the voxels by eye, make them in [MagicaVoxel](https://ephtracy.github.io) and load the file with [`voxSkin`](/reference/mariner#voxSkin). Tell it which colour role each palette slot stands for:

```ts
import { registerEntities, voxSkin } from "mariner-js";

const file = await fetch("/models/till.vox");
const till = voxSkin(await file.arrayBuffer(), { 1: "body", 2: "accent", 3: "light" });
registerEntities({ skins: { "iso-pixel": { till } } });
```

The file must hold one model, of the same size as the type.

## 4. Use it

```text
shop front "Shop" {
  till a "Till 1" [icon: star on badge, crisp]
  till b "Till 2" [right-of: a, gap: 5, color.accent: red]
}
```

`badge` is an icon slot. The till has one because its type says where it is, in units from the bottom left of the face:

```ts
import type { EntityType } from "mariner-js";

const iconSlots: EntityType["iconSlots"] = [{ name: "badge", face: "front", u: 0.5, v: 0, width: 2, height: 2 }];
```

## Put it in a pack

A [pack](/learn/kinds-of-thing#pack) is the object that [`registerEntities`](/reference/mariner#registerEntities) takes. Keep your types and all their skins in one [`EntityPack`](/reference/mariner#EntityPack), in a module of its own, so that a page adds everything with one call:

```ts
import type { EntityPack, EntityType, VoxelSkin } from "mariner-js";
declare const till: EntityType;
declare const voxels: VoxelSkin;
declare const drawing: object;

export const shopPack: EntityPack = {
  types: { till },
  skins: {
    "iso-pixel": { till: voxels },
    "shared-drawing": { till: drawing },
  },
};
```

To check that your names are in, call [`entityTypeNames`](/reference/mariner#entityTypeNames).
