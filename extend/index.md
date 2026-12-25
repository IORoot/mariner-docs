# Extend Mariner

Mariner is made to be added to. You can give it new things to draw and new ways to draw them, and none of it needs a change to the library.

| To add | Use | Guide |
| --- | --- | --- |
| A new kind of thing, such as `till` or `robot-arm` | [`registerEntities`](/reference/mariner#registerEntities) | [Add entity types](/extend/entity-types) |
| A logo or a symbol to put on things | [`registerIcons`](/reference/mariner#registerIcons) | [Add icons and colours](/extend/icons-and-colours) |
| A built-in look in your colours | [`recolourRenderer`](/reference/mariner#recolourRenderer) | [Add icons and colours](/extend/icons-and-colours) |
| A whole new look | [`registerRenderer`](/reference/mariner#registerRenderer) | [Write a renderer](/extend/write-a-renderer) |
| A look for everyone who uses Mariner | A pull request | [Contribute to the library](/extend/contribute) |

To use Mariner from another program, rather than add to it, see the [API](/api/).

## Register before you draw

Each of these functions adds to one list that the whole page shares. Call them once, before the first diagram is drawn:

```ts
import { registerEntities, registerIcons, run } from "mariner-js";

registerIcons({ dot: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 8 8"><circle cx="4" cy="4" r="4"/></svg>' });
registerEntities({ types: { till: { size: { width: 6, depth: 4, height: 5 }, colourRoles: ["body"] } } });
await run();
```

If you register a name that is taken, yours replaces it. This is also how you change a built-in type.

## What a diagram takes with it

An extension lives in your page, not in the diagram's text. A diagram that uses `till` shows `Unknown entity type "till"` in any page that has not registered it, and that includes the public playground. Put your extensions in one module, and load it everywhere that your diagrams are shown.

## How the pieces fit

A diagram goes through three steps. Each extension joins at one of them:

```mariner
%%{ renderer: standard }%%
config-file source "**Source**\nyour text"
application parse "**parse**\nentity types join here" [right-of: source, gap: 12]
config-file map "**Map**\nplain JSON" [right-of: parse, gap: 12]
application renderer "**Renderer**\nskins and icons join here" [below: map, gap: 14]
source --> parse
parse --> map
map --> renderer
```

The parser needs to know each type's size, so that it can lay the diagram out. The [renderer](/learn/from-text-to-picture#renderer) needs to know what each type looks like. This is why a type and its [skin](/learn/kinds-of-thing#skin) are separate, and why a type with no skin still works.
