# Add icons and colours

This guide adds your own logos to diagrams, and explains where a diagram's colours come from and which of them you can change.

## Add an icon

[`registerIcons`](/reference/mariner#registerIcons) takes SVG text by name. After this, any diagram on the page can say `icon: acme`:

```ts
import { registerIcons } from "mariner-js";

registerIcons({
  acme: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
    <path fill="#e03131" d="M12 2 22 20H2z"/>
  </svg>`,
});
```

- Give the SVG a `viewBox`, so that it scales.
- Give each shape its own `fill`. An icon has no page around it, so `currentColor` and CSS classes have nothing to refer to.
- An icon is drawn in the style of the renderer. Add [`crisp`](/syntax/icons#crisp) in the diagram to keep it sharp and in its own colours.

To add a folder of icons in a project built with Vite, load them all as text:

```ts
import { registerIcons } from "mariner-js";
declare const files: Record<string, string>; // import.meta.glob("./icons/*.svg", { query: "?raw", import: "default", eager: true })

registerIcons(
  Object.fromEntries(Object.entries(files).map(([path, svg]) => [path.replace(/^.*\/|\.svg$/g, ""), svg])),
);
```

A diagram can also use [an icon from a URL](/syntax/icons#icons-from-a-url) without registering it. A registered one is better for a published page, because it works offline and can't disappear.

## Where a colour comes from

The first of these that gives a colour wins:

1. The diagram's text, such as `color.accent: red`.
2. The entity type's own `colours`.
3. The renderer's [theme](/learn/kinds-of-thing#theme), for that type.
4. The renderer's theme, for every type.

So there are four ways to use your own colours:

| To colour | Do this |
| --- | --- |
| Some nodes in one diagram | Write [`color`](/syntax/colours) in the text. |
| Your own types, everywhere | Give the type [`colours`](/extend/entity-types#_1-name-the-type). |
| Everything your own renderer draws | Give [`registerRenderer`](/reference/mariner#registerRenderer) a [`Theme`](/reference/mariner#Theme). |
| A built-in renderer, in your colours | Call [`recolourRenderer`](/reference/mariner#recolourRenderer). |

To give a built-in type new colours, register it again with [`getEntityType`](/reference/mariner#getEntityType) and your changes:

```ts
import { getEntityType, registerEntities } from "mariner-js";

const server = getEntityType("server")!;
registerEntities({ types: { server: { ...server, colours: { body: "#1d3557", accent: "#e63946", light: "#a8dadc" } } } });
```

What is behind the diagram is set apart from all of these. A page chooses it with the `background` option, a [`Backdrop`](/reference/mariner#Backdrop).

## Make a theme

A theme belongs to a renderer. You need one when you [write your own](/extend/write-a-renderer). Start from [`navy`](/reference/mariner#navy) or [`pico8`](/reference/mariner#pico8), and change what you want with [`extendTheme`](/reference/mariner#extendTheme):

```ts
import { extendTheme, navy, registerRenderer } from "mariner-js";
declare const createPlan: Parameters<typeof registerRenderer>[1];

const paper = extendTheme(navy, {
  name: "paper",
  background: "#faf7f0",
  outline: "#3b3a36",
  text: "#24231f",
  textBackground: "#ffffff",
  palette: { blue: "#4c7fb0" },
  roles: { link: "blue", "database.body": "blue" },
});
registerRenderer("plan", createPlan, paper);
```

`palette` gives names to colours. `roles` says which name each part takes: `body` is for every type, and `database.body` is for one. Keep the names that are there already, because diagrams use them, as in `color: teal`.

To draw a built-in renderer in other colours, call [`recolourRenderer`](/reference/mariner#recolourRenderer). Give it the renderer's name and the changes, including `name`. A new `name` adds a renderer. The same name recolours the built-in one:

```ts
import { recolourRenderer } from "mariner-js";

recolourRenderer("iso-pixel", { name: "night", background: "#101820", text: "#f4f1ea" });
```

A new version of a built-in look, with its own models, is made [in the library](/extend/contribute).
