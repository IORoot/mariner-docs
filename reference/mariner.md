# mariner-js

Everything the `mariner-js` package exports. Each heading is one export, named as it is imported. Each code block is checked by the compiler against the current source, so a block that stops compiling fails the docs build.

## Drawing

### render {#render}

Draws a diagram into an element, which needs a size. Give it the Source, or a Map from [`parse`](#parse), which is drawn as it is and not laid out again. It never rejects: if the diagram can't be drawn, the element shows an error box and the result is `undefined`. Use [`parse`](#parse) to get the error itself. See [Source](/learn/from-text-to-picture#source) in Learn.

```ts fold=1-2
import { render } from "mariner-js";
declare const element: HTMLElement;
const view = await render("server web", element, { meter: true });
```

### run {#run}

Replaces every `mariner` block under `root` with its diagram, and resolves to the views of those that could be drawn. It finds `<pre class="mariner">`, and the `<code class="language-mariner">` that Markdown makes. A block already drawn is left alone, so calling it again after the page changes is safe. Call `dispose` on each view before removing its part of the page. See [Source](/learn/from-text-to-picture#source) in Learn.

```ts fold=1-2
import { run } from "mariner-js";
declare const page: HTMLElement;
const views = await run({ root: page, height: "300px" });
```

### RunOptions {#RunOptions}

The options of [`run`](#run): every [`RenderOptions`](#RenderOptions) field, plus `root` (where to look, the whole document by default), `height` (the CSS height of each diagram, `"400px"` by default) and `onChange`, which gets the new Source and its element after an edit made in an editable diagram. See [Source](/learn/from-text-to-picture#source) in Learn.

```ts
import type { RunOptions } from "mariner-js";

const options: RunOptions = {
  height: "300px",
  onChange: (source, element) => console.log(source.length, element),
};
```

### RenderOptions {#RenderOptions}

The options of [`render`](#render). `renderer` names a registered renderer and wins over the Source's header. `meter` starts with the performance meter shown. `animate` and `labels` control motion and labels. `editable` lets the user change the diagram, and each change is reported through the view's `edit` event. `background` is a [`Backdrop`](#Backdrop) drawn in place of the theme's, and a change to it applies at once. `staleAfter` is the number of milliseconds after a live value arrives before it is stale, whatever the header's `stale-after` says. `editable`, `labels` and `staleAfter` are read when the view is made, so changing one needs a new view. See [Renderer](/learn/from-text-to-picture#renderer) in Learn.

```ts
import type { RenderOptions } from "mariner-js";

const options: RenderOptions = {
  renderer: "iso-pixel",
  meter: false,
  editable: true,
  staleAfter: 60_000,
  background: { colour: "#101820", texture: "grass" },
};
```

### View {#View}

A drawn diagram. Its methods change what is shown without changing the Source: `setMap` replaces the diagram, `setCamera` moves the camera, `select` and `focus` pick a Node or Link, `setCollapsed` opens or closes Platforms, and `dispose` removes it. `setMap` keeps the camera and what is collapsed, and replaces the options the view was drawn with if it is given new ones. Live values are set with `update(batch)`, which returns a reply naming any id that is in no Node or Link. `metrics(id)` lists every metric an object or link has had, with its latest value and colour. `setMetricShown` shows or hides one, `setThresholds` sets the colour bands of a percentage metric, and `removeMetric` deletes one. See [Send live values](/live-data/send-values). Several methods throw for an id that is not in the diagram, changing nothing; each one's comment in the source says so. See [View state](/learn/looking-and-changing#view-state) in Learn.

```ts
import type { View } from "mariner-js";

type Dispose = View["dispose"];
```

`exportPng()` resolves to an image of the diagram, labels included, as a `Blob`. With no options it is a PNG of the view as it is on screen, at the screen's own resolution. Despite its name it also makes a JPEG, a WebP or an SVG: [`PictureOptions`](#PictureOptions) choose the format, area, scale and quality, and leave the view as it was. `pictureLimit()` returns the most image pixels a side that a picture can have in this browser, or `Infinity` if no limit is known. Check a size against it with [`pictureSize`](#pictureSize) before you ask.

`exportPng()` rejects, with a message you can show the user, when the picture is too large for the browser to draw, or when the browser or renderer can't make the format. It also rejects when nothing is on screen, such as in an element with no size. To stop it, pass a `signal` and abort it: the promise then rejects with the signal's reason. An SVG can be stopped part-way. The other formats are drawn in one go, so only an abort before drawing starts stops them. See [Picture](/learn/from-text-to-picture#picture) in Learn.

```ts fold=1-3
import type { View } from "mariner-js";
declare const view: View;
declare const cancelButton: HTMLButtonElement;
const stop = new AbortController();
cancelButton.onclick = () => stop.abort();
try {
  const blob = await view.exportPng({ area: "whole", scale: 2, format: "svg", signal: stop.signal });
  console.log(blob.type, blob.size); // blob.type is "image/svg+xml"
} catch (error) {
  if (!stop.signal.aborted) console.error(error);
}
```

### PictureOptions {#PictureOptions}

The options of a [`View`](#View)'s `exportPng()`, for a picture without the marks of editing, such as the selection. `area` is `"screen"` for what the view shows, or `"whole"` for the whole diagram from the angle it is seen at now, trimmed to a small margin. `scale` is the number of image pixels for each CSS pixel; an SVG ignores it. `format` is a [`PictureFormat`](#PictureFormat), `"png"` by default. `quality`, from 0 to 1, applies to a JPEG or a WebP: lower is a smaller file, and the browser picks its own if you leave it out. `signal` is an `AbortSignal` that stops the export. `area` and `scale` are required. See [Picture](/learn/from-text-to-picture#picture) in Learn.

```ts
import type { PictureOptions } from "mariner-js";

const options: PictureOptions = { area: "whole", scale: 2, format: "jpeg", quality: 0.8 };
```

### PictureFormat {#PictureFormat}

The kinds of image file `exportPng()` can make: `"png"`, `"jpeg"`, `"webp"` or `"svg"`. An SVG holds vector shapes, with labels as text. Some browsers can't make a WebP, and `exportPng()` then rejects rather than give another format. See [Picture](/learn/from-text-to-picture#picture) in Learn.

```ts
import type { PictureFormat } from "mariner-js";

const format: PictureFormat = "webp";
```

### pictureSize {#pictureSize}

The `width` and `height` in image pixels of a picture that shows this [`Size`](#Size) in CSS pixels at this scale, and whether it is `tooLarge` for the browser to draw or the format to hold. Give it the view's `pictureLimit()` as the limit. The format is `"png"` if you leave it out. It doesn't apply to an SVG, which has no size in image pixels. See [Picture](/learn/from-text-to-picture#picture) in Learn.

```ts fold=1-3
import { pictureSize, type View } from "mariner-js";
declare const view: View;
declare const element: HTMLElement;
const shown = { width: element.clientWidth, height: element.clientHeight };
const { width, height, tooLarge } = pictureSize(shown, 4, view.pictureLimit(), "webp");
```

### Size {#Size}

A `width` and `height` in pixels, on a screen or in an image, which [`pictureSize`](#pictureSize) takes. The sizes of objects are in units instead: see [`EntityType`](#EntityType). See [Picture](/learn/from-text-to-picture#picture) in Learn.

```ts
import type { Size } from "mariner-js";

const shown: Size = { width: 800, height: 400 };
```

### ViewEvents {#ViewEvents}

The events a view reports. Each one is listed with what it gives you in [Listen to the view](/api/javascript#listen-to-the-view). They include `click`, `toggle` (a Cmd or Ctrl click), `lasso` (a Shift drag's box), `doubleClick`, `edit`, which fires for each change the user makes in an editable view, moves included, and `live`, which fires when live values arrive, are removed, are shown or hidden, go stale or change colour, after which `metrics` has the news, and `open`, which gives the diagram's name when a label with [`opens`](/reference/block-language#opens) is clicked. Listen with `view.on(event, listener)`, which returns a function that removes the listener. See [View state](/learn/looking-and-changing#view-state) in Learn.

```ts
import type { ViewEvents } from "mariner-js";

type EditPayload = ViewEvents["edit"];
```

### Backdrop {#Backdrop}

What is drawn behind the diagram: a `colour` (a CSS hex value, in place of the theme's), a `grid`, and a ground `texture`: `grass`, `fields`, `sea`, `sand`, `forest`, `snow` or `tarmac`. A texture is drawn in place of the colour on the ground, the colour still shows at the horizon, and the grid draws on top. Textures are painted in code, and no image files are needed. See [Theme](/learn/kinds-of-thing#theme) in Learn.

```ts
import type { Backdrop } from "mariner-js";

const backdrop: Backdrop = { colour: "#101820", texture: "sand" };
```

### BackdropGrid {#BackdropGrid}

A grid behind the diagram: `kind` is `"line"`, `"dot"`, `"cross"` (a plus at each crossing) or `"triangle"` (three families of lines), `size` is the spacing in `unit`s, which are map `"units"` or screen `"px"`, and `colour` is its CSS hex value. See [Theme](/learn/kinds-of-thing#theme) in Learn.

```ts
import type { BackdropGrid } from "mariner-js";

const grid: BackdropGrid = { kind: "dot", size: 16, unit: "px", colour: "#334455" };
```

### Theme {#Theme}

The colours a renderer draws in. `palette` holds named CSS hex colours, `roles` names the palette colour of each part (such as `body`), and `background`, `outline`, `text` and `textBackground` are CSS hex values. Build a variant of an existing one with [`extendTheme`](#extendTheme). See [Theme](/learn/kinds-of-thing#theme) in Learn.

```ts
import type { Theme } from "mariner-js";

type ThemeName = Theme["name"];
```

### extendTheme {#extendTheme}

Returns a theme like `base`, with `changes` applied. `palette`, `shades` and `roles` are merged entry by entry, so one colour can be overridden or added on its own. For a wholly different palette, write a `Theme` from scratch. See [Theme](/learn/kinds-of-thing#theme) in Learn.

```ts fold=1-1
import { extendTheme, navy } from "mariner-js";
const warm = extendTheme(navy, { name: "warm", background: "#2a1a0a" });
```

### navy {#navy}

The default theme of the lowpoly renderer. See [Theme](/learn/kinds-of-thing#theme) in Learn.

```ts
import { navy, type Theme } from "mariner-js";

const theme: Theme = navy;
```

### pico8 {#pico8}

A theme of the PICO-8 palette, for the pixel renderer. See [Theme](/learn/kinds-of-thing#theme) in Learn.

```ts
import { pico8, type Theme } from "mariner-js";

const theme: Theme = pico8;
```

### registerRenderer {#registerRenderer}

Adds a renderer, which the Source's header can then name. `create` is called with `meter`, `animate` and `labels`, and returns a [`Renderer`](#Renderer). `theme` is the colours it draws in; without one it takes the pixel renderer's. [Write a renderer](/extend/write-a-renderer) goes through every method. See [Renderer](/learn/from-text-to-picture#renderer) in Learn.

```ts fold=1-2
import { registerRenderer } from "mariner-js";
declare const create: Parameters<typeof registerRenderer>[1];
registerRenderer("my-renderer", create);
```

### recolourRenderer {#recolourRenderer}

Adds a renderer that draws as `from` does, in its theme with `changes`. `changes` must include `name`. `palette`, `shades` and `roles` merge as in [`extendTheme`](#extendTheme). The new renderer is registered as `changes.name`. Giving `from`'s own name recolours that renderer. Throws if there is no renderer `from`. See [Theme](/learn/kinds-of-thing#theme) in Learn.

```ts
import { recolourRenderer } from "mariner-js";

recolourRenderer("iso-pixel", { name: "night", background: "#101820" });
```

### Renderer {#Renderer}

What a renderer is: the object that draws a Map. [`registerRenderer`](#registerRenderer) takes a function that returns one. `mount` is called once, then `update` draws the Map. The other methods move the camera, show the selection, find what is under a point, make a picture, and report [`RendererEvents`](#RendererEvents). [Write a renderer](/extend/write-a-renderer) goes through every method. See [Renderer](/learn/from-text-to-picture#renderer) in Learn.

```ts
import type { Renderer } from "mariner-js";

type Mount = Renderer["mount"];
```

### RendererEvents {#RendererEvents}

The events a [`Renderer`](#Renderer) reports: `click`, `toggle`, `lasso`, `doubleClick`, `open`, `hover`, `camera`, and the edit events `move`, `resize`, `rotate`, `scale`, `connect` and `reshape`. Listen with `on(event, listener)`, which returns a function that removes the listener. Every event is optional. [Write a renderer](/extend/write-a-renderer#events) says what the library does with each. See [View state](/learn/looking-and-changing#view-state) in Learn.

```ts
import type { RendererEvents } from "mariner-js";

type Click = RendererEvents["click"];
```

### ViewState {#ViewState}

How the diagram is being looked at, given to a [`Renderer`](#Renderer)'s `update` with the Map and the theme. It holds the [`Camera`](#Camera), the ids of collapsed Platforms, the `selection`, and the `backdrop` if the page has set one. A group selection also has `group` and `groupLinks`. `alone` is set when the selection lights only what it names. `flipped` is set when objects face up in a top view. The Map already shows collapsed Platforms as single blocks, so a renderer need not act on `collapsed`. See [View state](/learn/looking-and-changing#view-state) in Learn.

```ts
import type { ViewState } from "mariner-js";

type CameraNow = ViewState["camera"];
```

### LayerRef {#LayerRef}

A Level and one of its Layers, by their places: `level` is an index into a Map's `levels`, and `layer` an index into that Level's `layers`. See [Layer](/learn/what-is-in-a-diagram#layer) in Learn.

```ts
import type { LayerRef } from "mariner-js";

const second: LayerRef = { level: 0, layer: 1 };
```

### rendererNames {#rendererNames}

The names of every registered renderer, in the order they were registered. See [Renderer](/learn/from-text-to-picture#renderer) in Learn.

```ts
import { rendererNames } from "mariner-js";

const names: string[] = rendererNames();
```

## Source and Map

### parse {#parse}

Turns Source text into a laid-out Map. Rejects with a [`ParseError`](#ParseError) when the Source is wrong. Give the last Map as `previous`, and nodes that were in it stay where they were. Without it, everything is laid out afresh. It runs in Node.js as well as in a browser. See [Map](/learn/from-text-to-picture#map) in Learn.

```ts fold=1-1
import { parse } from "mariner-js";
const map = await parse("cloud internet \"Internet\"\nserver web \"Web\"\ninternet --> web : HTTPS");
```

### MarinerMap {#MarinerMap}

The Map: the renderer-agnostic JSON model of a laid-out diagram, which [`parse`](#parse) returns. Positions and sizes are integer units. Its `nodes` are flat, and containment is expressed by each node's `parent`. See [Map](/learn/from-text-to-picture#map) in Learn.

```ts
import type { MarinerMap } from "mariner-js";

type Nodes = MarinerMap["nodes"];
```

### MapNode {#MapNode}

One Node in a [`MarinerMap`](#MarinerMap)'s `nodes`: its `id`, which live values are sent under, its `type`, `label`, `position`, `size`, `parent`, `colors`, `icons` and `rotate`. In the Map that a renderer is given, `live` has the values to show, `stale` is set when its state is unknown, and `childCount` marks a collapsed Platform. See [Map](/learn/from-text-to-picture#map) in Learn.

```ts
import type { MapNode } from "mariner-js";

type Id = MapNode["id"];
```

### MapLink {#MapLink}

One Link in a [`MarinerMap`](#MarinerMap)'s `links`. Its `id` is the one live values are sent under. The Source can give it, and otherwise it is [made from the Link's ends](/reference/block-language#id). `from` and `to` are the ids of its Nodes, or are absent at a loose end. `path` is the line's corners, from one end to the other. The rest is how it looks. See [Map](/learn/from-text-to-picture#map) in Learn.

```ts
import type { MapLink } from "mariner-js";

type Id = MapLink["id"];
```

### ParseError {#ParseError}

A problem in the Source, with a `line` and a `column` (both 1-based). Its `message` starts with the position, and `problem` is the message without it. Rejected by [`parse`](#parse). See [Source](/learn/from-text-to-picture#source) in Learn.

```ts fold=1-1
import { ParseError, parse } from "mariner-js";
try {
  await parse("server web \"unclosed");
} catch (error) {
  if (error instanceof ParseError) console.log(error.line, error.column);
}
```

### UnknownEntityError {#UnknownEntityError}

The Source uses an entity type that no registered pack defines. A kind of [`ParseError`](#ParseError), with the name in `entityType`. See [Entity type](/learn/kinds-of-thing#entity-type) in Learn.

```ts
import { UnknownEntityError } from "mariner-js";

const isUnknown = (error: unknown): boolean => error instanceof UnknownEntityError;
```

### sourceSpans {#sourceSpans}

Where an element is written in the Source: a node's statement with its block, followed by those of the objects it shares with another platform, or a link's line. See [Source](/learn/from-text-to-picture#source) in Learn.

```ts fold=1-2
import { sourceSpans, parse, type ElementRef } from "mariner-js";
declare const source: string;
const ref: ElementRef = { kind: "node", id: "web" };
const spans = sourceSpans(source, await parse(source), ref);
```

### previousFor {#previousFor}

What to give [`parse`](#parse) as `previous` for the Source an edit makes: the Map, with a renamed node under its new id, so that it stays where it was. See [Map](/learn/from-text-to-picture#map) in Learn.

```ts fold=1-2
import { parse, previousFor, editSource, type MarinerMap } from "mariner-js";
declare const map: MarinerMap;
declare const source: string;
const edit = { type: "move" as const, id: "web", dx: 1, dy: 0 };
const next = await parse(editSource(source, map, edit), { previous: previousFor(map, edit) });
```

### ElementRef {#ElementRef}

A reference to a Node or a Link, by its kind and id. See [Node](/learn/what-is-in-a-diagram#node) in Learn.

```ts
import type { ElementRef } from "mariner-js";

const web: ElementRef = { kind: "node", id: "web" };
```

### Location {#Location}

What is at a point of the view: the topmost `node` there, the `link` that a click there would pick, and where that point is on the ground, in units. `node` and `link` are absent if there is none. See [Node](/learn/what-is-in-a-diagram#node) in Learn.

```ts
import type { Location } from "mariner-js";

const at: Location = { node: "web", x: 2.5, y: -1 };
```

### MapLevel {#MapLevel}

A self-contained part of a diagram, such as a floor, with its `name` and its `layers`, of which there is at least one. A Map with Levels has them in its `levels`, and its `nodes` and `links` are those of the first Layer of the first. See [Level](/learn/what-is-in-a-diagram#level) in Learn.

```ts
import type { MapLevel } from "mariner-js";

type Layers = MapLevel["layers"];
```

### MapLayer {#MapLayer}

One set of Links over a Level's Nodes, with the `nodes` and `links` laid out for it. Its `name` is absent for the only Layer of a Level with no `layer` blocks. See [Layer](/learn/what-is-in-a-diagram#layer) in Learn.

```ts
import type { MapLayer } from "mariner-js";

type Name = MapLayer["name"];
```

### mapOfLayer {#mapOfLayer}

The Map with the Nodes and Links of one Layer, found by a [`LayerRef`](#LayerRef). It defaults to the first Layer of the first Level, and a Map without Levels is returned as it is. See [Layer](/learn/what-is-in-a-diagram#layer) in Learn.

```ts
import { mapOfLayer, type MarinerMap } from "mariner-js";

declare const map: MarinerMap;
const second = mapOfLayer(map, { level: 0, layer: 1 });
```

### everyElement {#everyElement}

Every Node and Link of a Map, on any Level and Layer. A Node or Link that two Layers share is listed once for each of them. See [Level](/learn/what-is-in-a-diagram#level) in Learn.

```ts
import { everyElement, type MarinerMap } from "mariner-js";

declare const map: MarinerMap;
const all = everyElement(map);
```

## Editing the Source

### editSource {#editSource}

Returns the Source with an [`Edit`](#Edit) made to it. `map` is the Map on screen, laid out from this `source`, and the edit is in its terms. Returns the Source unchanged if there is nothing to do. Throws an [`EditError`](#EditError) for an edit that can't be written, and a [`ParseError`](#ParseError) if the result doesn't parse. See [Edit](/learn/looking-and-changing#edit) in Learn.

```ts fold=1-2
import { editSource, parse } from "mariner-js";
declare const source: string;
const map = await parse(source);
const next = editSource(source, map, { type: "move", id: "web", dx: 1, dy: 0 });
```

### Edit {#Edit}

One change to a diagram. Its `type` says which kind, and the kind decides the other fields:

- Place a Node: `move`, `resize`, `scale`, `rotate`.
- Place many at once: `arrange`, which [`arrangement`](#arrangement) makes.
- Add and remove: `add`, `duplicate`, `link`, `delete`.
- Change a Node: `rename`, `entity-type`, `label`, `color`, `icon`, `opacity`, `flag`, `reset-style`.
- Change a Link: `reshape`, `restyle`.
- Change a Label's look: `look`, `label-defaults`, `clear-label-styles`.
- Change several at once: `paint`.
- Write the camera and what is collapsed into the text: `save-view`.

A view gives you one in its `edit` event, and you can make your own. Pass it to [`editSource`](#editSource). See [Edit](/learn/looking-and-changing#edit) in Learn.

```ts
import type { Edit } from "mariner-js";

const move: Edit = { type: "move", id: "web", dx: 1, dy: 0 };
```

### arrangement {#arrangement}

Works out new places for a diagram's Nodes, and resolves to an [`Edit`](#Edit) that puts them there. Pass it to [`editSource`](#editSource) with the same Map. It resolves to `undefined` if there is nothing to arrange, as with a single Object. See [Auto arrange](/learn/looking-and-changing#auto-arrange) in Learn.

```ts fold=1-2
import { arrangement, editSource, parse } from "mariner-js";
declare const source: string;
const map = await parse(source);
const edit = await arrangement(map, { method: "tree" });
const next = edit ? editSource(source, map, edit) : source;
```

### ArrangeOptions {#ArrangeOptions}

What [`arrangement`](#arrangement) takes. See [Auto arrange](/learn/looking-and-changing#auto-arrange) in Learn.

- `method`: one of [`ARRANGE_METHODS`](#ARRANGE_METHODS).
- `ids`: the Nodes to arrange. One Platform's id arranges what is on it, and several ids arrange only those. Leave it out for all of them.
- `spacing`: the least gap between them, in Units. See [`ARRANGE_SPACING`](#ARRANGE_SPACING).
- `where`: the [`LayerRef`](#LayerRef) to arrange. It is the first Level and Layer unless said.

```ts
import type { ArrangeOptions } from "mariner-js";

const options: ArrangeOptions = { method: "grid", ids: ["web", "db"], spacing: 6 };
```

### ARRANGE_METHODS {#ARRANGE_METHODS}

The ways to arrange. See [Auto arrange](/learn/looking-and-changing#auto-arrange) in Learn.

- `horizontal` and `vertical` follow the Links, along one side of the ground or the other.
- `tree` puts parents above children, by the direction of the Links.
- `grid` makes rows and columns in the order of the Source, and ignores the Links.
- `keep` leaves the layout as it is, and only changes the gaps.

```ts
import { ARRANGE_METHODS } from "mariner-js";

const methods: readonly string[] = ARRANGE_METHODS;
```

### ArrangeMethod {#ArrangeMethod}

One of [`ARRANGE_METHODS`](#ARRANGE_METHODS). See [Auto arrange](/learn/looking-and-changing#auto-arrange) in Learn.

```ts
import type { ArrangeMethod } from "mariner-js";

const method: ArrangeMethod = "horizontal";
```

### ARRANGE_SPACING {#ARRANGE_SPACING}

The gap that [`arrangement`](#arrangement) leaves, in Units: the `least` it can be (2), the `most` (100), and the `usual`, which is used if you give none (4). See [Auto arrange](/learn/looking-and-changing#auto-arrange) in Learn.

```ts
import { ARRANGE_SPACING } from "mariner-js";

const { least, most, usual } = ARRANGE_SPACING;
```

### EditError {#EditError}

An edit that can't be written into the Source, such as renaming a Node to an id that is taken. See [Edit](/learn/looking-and-changing#edit) in Learn.

```ts
import { EditError } from "mariner-js";

const isEditError = (error: unknown): boolean => error instanceof EditError;
```

### NodeMove {#NodeMove}

A Node dragged by whole units on the ground plane: its `id`, the change in `dx` and `dy`, and `also`, the other Nodes that move by the same amount when several are selected. See [Edit](/learn/looking-and-changing#edit) in Learn.

```ts
import type { NodeMove } from "mariner-js";

const move: NodeMove = { id: "web", dx: 1, dy: 0, also: ["db"] };
```

### LinkOperator {#LinkOperator}

The arrow a Link is written with: `-->`, `<-->`, `---`, `-.->` or `==>`, or one of the [relationship operators](/syntax/links#relationship-operators). See [Link](/learn/what-is-in-a-diagram#link) in Learn.

```ts
import type { LinkOperator } from "mariner-js";

const arrow: LinkOperator = "-->";
```

## Entity types and packs

### EntityPack {#EntityPack}

A set of entity types and their skins, registered with [`registerEntities`](#registerEntities). `types` holds the types by the name the Source uses. `skins` gives, for each renderer, what that renderer draws for each type. See [Add entity types](/extend/entity-types) for what each renderer takes. See [Pack](/learn/kinds-of-thing#pack) in Learn.

```ts
import type { EntityPack } from "mariner-js";

const pack: EntityPack = { types: {} };
```

### EntityType {#EntityType}

An entity type: its `size` (footprint and `height`, in units), whether it is a `platform` other nodes stand on, whether it `holds` others once something is put in it, whether it `flips` face-up in the Top view (it does unless this is `false`), its `colourRoles`, its own `colours`, its `iconSlots`, the `anchors` where links join it, and its product `name`. A type that is only words has `words`, and a [flat shape](/learn/kinds-of-thing#flat-shape) has `flat`, which gives its outline for a size. [Add entity types](/extend/entity-types) makes one. See [Entity type](/learn/kinds-of-thing#entity-type) in Learn.

```ts
import type { EntityType } from "mariner-js";

type Size = EntityType["size"];
```

### registerEntities {#registerEntities}

Adds a pack's entity types and skins. A later pack replaces what an earlier one had under the same name. See [Pack](/learn/kinds-of-thing#pack) in Learn.

```ts fold=1-1
import { registerEntities } from "mariner-js";
registerEntities({ types: {} });
```

### Gadget {#Gadget}

A drawing of one Entity type for every modelled renderer, given in a pack's `skins` under `shared-drawing`. `size` is `[width, height, depth]` of the drawing, in units. `draw` adds the shapes with a [`Brush`](#Brush), in the colours of a [`Paint`](#Paint). [Add entity types](/extend/entity-types#_2-draw-it-for-the-3d-renderers) makes one. See [Skin](/learn/kinds-of-thing#skin) in Learn.

```ts
import type { Gadget } from "mariner-js";

const drawing: Gadget = {
  size: [6, 5, 4],
  draw(brush, paint) {
    brush.box(paint.body, [0, 0, 0], [6, 5, 4]);
  },
};
```

### Brush {#Brush}

The shapes a [`Gadget`](#Gadget) is drawn with. `box`, `cylinder`, `ball`, `ring`, `beam`, `slab` and `screen` add a shape. `move` draws a part that moves. Units are those of the gadget's `size`: `x` is right, `y` is up and `z` is towards the front. [Add entity types](/extend/entity-types#_2-draw-it-for-the-3d-renderers) lists each call. See [Skin](/learn/kinds-of-thing#skin) in Learn.

```ts
import type { Brush } from "mariner-js";

type Box = Brush["box"];
```

### Paint {#Paint}

The colours a [`Gadget`](#Gadget) is drawn in. `body`, `accent` and `light` are the type's colour roles, already worked out from the diagram, the type and the renderer. `dark`, `metal`, `red`, `amber`, `blue`, `green` and `white` are the rest. Use these instead of fixed colours, so that a colour in the diagram still applies. See [Colour role](/learn/kinds-of-thing#colour-role) in Learn.

```ts
import type { Paint } from "mariner-js";

type Body = Paint["body"];
```

### entityTypeNames {#entityTypeNames}

The name of every registered entity type, in the order they were registered. See [Entity type](/learn/kinds-of-thing#entity-type) in Learn.

```ts
import { entityTypeNames } from "mariner-js";

const names: string[] = entityTypeNames();
```

### getEntityType {#getEntityType}

The registered entity type of this name, or `undefined` if there is none. See [Entity type](/learn/kinds-of-thing#entity-type) in Learn.

```ts
import { getEntityType } from "mariner-js";

const size = getEntityType("server")?.size;
```

### isWordsType {#isWordsType}

Whether an [`EntityType`](#EntityType) is only words lying flat, as `text` is. It takes what [`getEntityType`](#getEntityType) returns, and is `false` for `undefined`. When it is `true`, the type's `words` are those a new object has. See [Text](/learn/what-is-in-a-diagram#text) in Learn.

```ts
import { getEntityType, isWordsType } from "mariner-js";

const type = getEntityType("text");
const words = isWordsType(type) ? type.words : undefined;
```

### primitiveNames {#primitiveNames}

The names of the basic primitive shapes that the basic entity types are drawn from. See [Entity type](/learn/kinds-of-thing#entity-type) in Learn.

```ts
import { primitiveNames } from "mariner-js";

const names: readonly string[] = primitiveNames;
```

### flatShapeNames {#flatShapeNames}

The names of the 52 [flat shapes](/syntax/entity-types#flat-shapes), such as `flat-diamond`. See [Flat shape](/learn/kinds-of-thing#flat-shape) in Learn.

```ts
import { flatShapeNames } from "mariner-js";

const isFlat = (type: string): boolean => flatShapeNames.includes(type);
```

### librarySections {#librarySections}

Every section of the entity library, in order, with the types registered so far. Each type is in exactly one. See [Entity types](/learn/kinds-of-thing#entity-type) in Learn.

```ts
import { librarySections } from "mariner-js";

const names = librarySections().map((section) => section.name);
```

### LibrarySection {#LibrarySection}

One section of the entity library: its `name`, the `types` in it, which may be none, and the [`group`](#SectionGroup) it is listed inside, if any. [`librarySections`](#librarySections) returns them. See [Entity type](/learn/kinds-of-thing#entity-type) in Learn.

```ts
import type { LibrarySection } from "mariner-js";

const count = (section: LibrarySection): number => section.types.length;
```

### SectionName {#SectionName}

The name of a section of the entity library, such as `Standard`, `AWS` or `Templates`. See [Entity type](/learn/kinds-of-thing#entity-type) in Learn.

```ts
import type { SectionName } from "mariner-js";

const section: SectionName = "AWS";
```

### SectionGroup {#SectionGroup}

A panel that holds other sections: `Languages`, which has one for each programming language, or `Providers`, which has the cloud providers. See [Entity type](/learn/kinds-of-thing#entity-type) in Learn.

```ts
import type { SectionGroup } from "mariner-js";

const group: SectionGroup = "Providers";
```

## Icons

### registerIcons {#registerIcons}

Adds named SVG icons, as their source text. A later icon replaces an earlier one of the same name. See [Icon](/learn/what-is-in-a-diagram#icon) in Learn.

```ts fold=1-1
import { registerIcons } from "mariner-js";
registerIcons({ star: "<svg viewBox='0 0 10 10'><path d='M5 0l2 4 4 1-3 3 1 4-4-2-4 2 1-4-3-3 4-1z'/></svg>" });
```

### iconNames {#iconNames}

The name of every registered icon, in the order they were registered. See [Icon](/learn/what-is-in-a-diagram#icon) in Learn.

```ts
import { iconNames } from "mariner-js";

const names: string[] = iconNames();
```

### setIconUrlLoading {#setIconUrlLoading}

Stops, or starts again, icons loading from paths and URLs. Pages that embed Source they don't trust should turn it off. It is allowed by default. See [Icon](/learn/what-is-in-a-diagram#icon) in Learn.

```ts
import { setIconUrlLoading } from "mariner-js";

setIconUrlLoading(false);
```

## Labels and attributes

### LabelLook {#LabelLook}

How a label is set: its `size`, `color` and `background` (palette names, CSS colour names or hex values), its `font` (a built-in name, or a font installed on the reader's machine), its `padding`, its `position`, its `offset`, its [`style`](#LABEL_STYLES), the `lineLength` of a callout, and the `template` its live values are laid out by. The text may also say where clicking it leads. See [Look](/learn/what-is-written#look) in Learn.

```ts
import type { LabelLook } from "mariner-js";

const look: LabelLook = { size: 14, color: "#ffffff", font: "sans" };
```

### topLabelOn {#topLabelOn}

Whether a Platform has a [top label](/learn/what-is-in-a-diagram#top-label): its own `top-label` setting, else the Header's, else yes. Pass the Map's `header` and the Node.

```ts
import { topLabelOn, type MarinerMap } from "mariner-js";

declare const map: MarinerMap;
const labelled = map.nodes.filter((node) => topLabelOn(map.header, node));
```

### fontChoices {#fontChoices}

The fonts to offer for a label: the built-in ones, and the label's own font if that is another, without repeats. See [Look](/learn/what-is-written#look) in Learn.

```ts
import { fontChoices } from "mariner-js";

const choices: string[] = fontChoices({ font: "sans" });
```

### FONTS {#FONTS}

The built-in label fonts: `pixel`, `sans`, `serif` and `mono`. See [Look](/learn/what-is-written#look) in Learn.

```ts
import { FONTS } from "mariner-js";

const fonts: readonly string[] = FONTS;
```

### canListFonts {#canListFonts}

Whether this browser can list the fonts installed on the machine. See [Look](/learn/what-is-written#look) in Learn.

```ts
import { canListFonts } from "mariner-js";

const offer: boolean = canListFonts();
```

### loadInstalledFonts {#loadInstalledFonts}

Asks the browser for the installed fonts, which may ask the reader to allow it. Where it cannot, or is refused, no fonts are added. See [Look](/learn/what-is-written#look) in Learn.

```ts
import { loadInstalledFonts } from "mariner-js";

await loadInstalledFonts();
```

### installedFonts {#installedFonts}

The installed font families loaded so far, sorted: none until [`loadInstalledFonts`](#loadInstalledFonts) has run. See [Look](/learn/what-is-written#look) in Learn.

```ts
import { installedFonts } from "mariner-js";

const families: readonly string[] = installedFonts();
```

### fontMenu {#fontMenu}

Fills a `<select>` with a label's fonts: the first choice you name, the built-in ones, then the installed ones or a way to load them. The last argument is called with the font picked, or `""` for the first choice. See [Look](/learn/what-is-written#look) in Learn.

```ts
import { fontMenu } from "mariner-js";
declare const select: HTMLSelectElement;

fontMenu(select, { font: "sans" }, "Default", (font) => console.log(font));
```

### moveOffset {#moveOffset}

Returns a label's offset with one of its two numbers changed to `typed`. The result is empty once both numbers are empty. See [Look](/learn/what-is-written#look) in Learn.

```ts
import { moveOffset } from "mariner-js";

const offset: string = moveOffset({ offset: [2, 3] }, "x", "5");
```

### POSITIONS {#POSITIONS}

Where a label can sit on its object: `top`, `bottom`, `left`, `right` or `center`. See [Look](/learn/what-is-written#look) in Learn.

```ts
import { POSITIONS } from "mariner-js";

const positions: readonly string[] = POSITIONS;
```

### LABEL_STYLES {#LABEL_STYLES}

The ways a label can be drawn, which [`text-style`](/reference/block-language#text-style) takes: `on-shape`, `standard` and `callout`. See [Look](/learn/what-is-written#look) in Learn.

```ts
import { LABEL_STYLES } from "mariner-js";

const styles: readonly string[] = LABEL_STYLES;
```

### LabelStyleKind {#LabelStyleKind}

One of [`LABEL_STYLES`](#LABEL_STYLES). See [Look](/learn/what-is-written#look) in Learn.

```ts
import type { LabelStyleKind } from "mariner-js";

const style: LabelStyleKind = "callout";
```

### NODE_SIDES {#NODE_SIDES}

A platform's sides as seen in the default view, clockwise: `left`, `top`, `right`, `bottom`. See [Node](/learn/what-is-in-a-diagram#node) in Learn.

```ts
import { NODE_SIDES } from "mariner-js";

const sides: readonly string[] = NODE_SIDES;
```

### TRAFFIC {#TRAFFIC}

The names of what can move along a line, which the `traffic` attribute takes: `pulses`, `comet`, `gradient`, `dashes`, `packets`, `chevrons`, `dots`, `pixels` and `none`. See [Traffic](/learn/what-is-in-a-diagram#traffic) in Learn.

```ts
import { TRAFFIC } from "mariner-js";

const traffic: readonly string[] = TRAFFIC;
```

### SharedLookKey {#SharedLookKey}

What the header can set for every label at once: every label setting except where one links. See [Look](/learn/what-is-written#look) in Learn.

```ts
import type { SharedLookKey } from "mariner-js";

const key: SharedLookKey = "color";
```

### splitAlpha {#splitAlpha}

Splits a hex colour into its solid colour and how solid it is, from 0 to 1. Names and plain hex values are solid. See [Look](/learn/what-is-written#look) in Learn.

```ts
import { splitAlpha } from "mariner-js";

const [colour, opacity]: readonly [string, number] = splitAlpha("#2255cc80");
```

### richText {#richText}

Makes a Label's Markdown or HTML safe to show outside the diagram, as a `DocumentFragment` with unsafe tags and attributes removed. Pass `linked` as `true` when the whole Label is already a link, so the text's own links are dropped. See [Label](/learn/what-is-in-a-diagram#label) in Learn.

```ts fold=1-2
import { richText } from "mariner-js";
declare const document: Document;
const fragment = richText(document, "**Web** server", false);
```

## Link styles

### Point {#Point}

A position in units, as `{ x, y }`. See [Route](/learn/what-is-in-a-diagram#route) in Learn.

```ts
import type { Point } from "mariner-js";

const corner: Point = { x: 2, y: 6 };
```

### roundPoint {#roundPoint}

A [`Point`](#Point) with each coordinate rounded to the nearest whole unit. See [Route](/learn/what-is-in-a-diagram#route) in Learn.

```ts
import { roundPoint } from "mariner-js";
roundPoint({ x: 2.4, y: 6.6 }); // { x: 2, y: 7 }
```

### ARROWHEADS {#ARROWHEADS}

The values `arrowheads` takes: `none`, `start`, `end` and `both`. See [arrowheads](/reference/block-language#arrowheads) in the block language. See [Link](/learn/what-is-in-a-diagram#link) in Learn.

```ts
import { ARROWHEADS } from "mariner-js";
```

### ArrowHeads {#ArrowHeads}

The type of one of [`ARROWHEADS`](#ARROWHEADS). See [Link](/learn/what-is-in-a-diagram#link) in Learn.

### ARROW_SIZE_WORDS {#ARROW_SIZE_WORDS}

The old words for [`arrowSize`](/reference/block-language#arrowSize), and the units each one stands for: `small` is 1.05, `medium` 1.5 and `large` 2.1. See [Link](/learn/what-is-in-a-diagram#link) in Learn.

### ArrowSize {#ArrowSize}

A number of units for an arrowhead, greater than 0 and up to 5. See [Link](/learn/what-is-in-a-diagram#link) in Learn.

### DEFAULT_ARROW_SIZE {#DEFAULT_ARROW_SIZE}

The size of an arrowhead on a link that does not set [`arrowSize`](/reference/block-language#arrowSize): 0.5 units. See [Link](/learn/what-is-in-a-diagram#link) in Learn.

### HEAD_SHAPES {#HEAD_SHAPES}

Every shape an end of a [link](/learn/what-is-in-a-diagram#link) can be drawn as, written `start-head` and `end-head`. See [`start-head`](/reference/block-language#start-head).

```ts
import { HEAD_SHAPES } from "mariner-js";

const shapes: readonly string[] = HEAD_SHAPES;
```

### HeadShape {#HeadShape}

One of [`HEAD_SHAPES`](#HEAD_SHAPES). See [Head](/learn/what-is-in-a-diagram#head) in Learn.

```ts
import type { HeadShape } from "mariner-js";

const head: HeadShape = "diamond-open";
```

### LINE_STYLES {#LINE_STYLES}

The values `line` takes: `solid` and `dashed`. See [line](/reference/block-language#line) in the block language. See [Link](/learn/what-is-in-a-diagram#link) in Learn.

```ts
import { LINE_STYLES } from "mariner-js";
```

### LineStyle {#LineStyle}

The type of one of [`LINE_STYLES`](#LINE_STYLES). See [Link](/learn/what-is-in-a-diagram#link) in Learn.

### Thickness {#Thickness}

A number of units for how thick a link is, greater than 0 and up to 5. See [Link](/learn/what-is-in-a-diagram#link) in Learn.

### THICKNESS_WORDS {#THICKNESS_WORDS}

The old words for [`thickness`](/reference/block-language#thickness), and the units each one stands for: `thin` is 0.12, `normal` 0.25 and `thick` 0.5. See [Link](/learn/what-is-in-a-diagram#link) in Learn.

### DEFAULT_THICKNESS {#DEFAULT_THICKNESS}

The thickness of a link that does not set [`thickness`](/reference/block-language#thickness): 0.1 units. See [Link](/learn/what-is-in-a-diagram#link) in Learn.

### TrafficWidth {#TrafficWidth}

A number of units for how wide the traffic on a link is, greater than 0 and up to 5. See [`traffic-width`](/reference/block-language#traffic-width). See [Traffic](/learn/what-is-in-a-diagram#traffic) in Learn.

## Colours

### linkColours {#linkColours}

The line colour and background a Link is drawn in, for a legend or a page that matches the diagram. It takes the Map, the Link (or just its `color`) and the same [`RenderOptions`](#RenderOptions) the Map is drawn with. See [Colour theme](/learn/kinds-of-thing#colour-theme) in Learn.

```ts fold=1-2
import { linkColours, parse } from "mariner-js";
const map = await parse("server web\ndatabase db\nweb ==> db [id: wan1]");
const { line, background } = linkColours(map, map.links[0]!);
```

### createColourPicker {#createColourPicker}

Makes a colour picker: a button showing the colour, which opens swatches, any colour of the system's own picker, and a way back to the default. A host page restyles it through its `data-mariner` hooks. See [Colour theme](/learn/kinds-of-thing#colour-theme) in Learn.

```ts fold=1-2
import { createColourPicker } from "mariner-js";
declare const document: Document;
const picker = createColourPicker(document, {
  label: "Body",
  name: "body",
  value: "",
  swatches: [["red", "#cc2222"]],
  onPick: (value) => console.log(value),
});
```

### ColourPickerOptions {#ColourPickerOptions}

The options of [`createColourPicker`](#createColourPicker): its `label`, the `name` of its custom colour input, the current `value`, the `swatches`, `onPick`, and optional `alpha`, `fallback` and `clearable`. See [Colour theme](/learn/kinds-of-thing#colour-theme) in Learn.

```ts
import type { ColourPickerOptions } from "mariner-js";

const options: ColourPickerOptions = { label: "Body", name: "body", value: "", swatches: [], onPick: () => {} };
```

### Band {#Band}

A colour for a percentage, from `from` up to the next band's `from`. A metric's bands decide the colour it is drawn in. See [Metric](/learn/live-data#metric) in Learn.

```ts
import type { Band } from "mariner-js";

const warning: Band = { from: 80, colour: "#ffaa00" };
```

## Live values

### LiveBatch {#LiveBatch}

One update: for each Object's or Link's id, its metrics' new values by name. Sent to [`createUpdateServer`](/reference/update-server#createUpdateServer) or applied with a view's `update`. See [Metric](/learn/live-data#metric) in Learn.

```ts
import type { LiveBatch } from "mariner-js";

const batch: LiveBatch = { web: { cpu: { value: 42, unit: "%" } } };
```

### LiveValue {#LiveValue}

A metric's latest value, with the unit it is shown in. Only the latest value is kept, never a history. `stale` is set once it is older than the stale timeout. See [Metric](/learn/live-data#metric) in Learn.

```ts
import type { LiveValue } from "mariner-js";

const cpu: LiveValue = { value: 42, unit: "%" };
```

### LiveMetric {#LiveMetric}

A metric an Object or Link has had, as the list for it shows it: its `name`, `unit`, whether it is `shown`, when it last arrived (`at`), when its value or unit last changed (`changedAt`), whether it is `stale`, and for a percentage the colour bands it is drawn with. A reading that repeats the value and unit leaves `changedAt` as it was. See [Metric](/learn/live-data#metric) in Learn.

```ts
import type { LiveMetric } from "mariner-js";

type Shown = LiveMetric["shown"];
```

### ago {#ago}

How long ago a time was, in the largest unit that fits: `just now` under 5 seconds, then seconds, minutes, hours and days, as in `12 s ago`. The metrics list uses it for when a reading was last checked and last updated. See [Metric](/learn/live-data#metric) in Learn.

```ts
import { ago } from "mariner-js";

const checked = ago(Date.now() - 12_000);
```

### LiveReply {#LiveReply}

The reply to an update: each id it could not apply, with why. The rest were applied. See [Metric](/learn/live-data#metric) in Learn.

```ts
import type { LiveReply } from "mariner-js";

const reply: LiveReply = { rejected: [{ id: "ghost", reason: "unknown id" }] };
```

### DEFAULT_TEMPLATE {#DEFAULT_TEMPLATE}

The template that lays out live values where none is written: a row for each metric, with a bar for a percentage. See [Live data template](/learn/live-data#live-data-template) in Learn.

```ts
import { DEFAULT_TEMPLATE } from "mariner-js";

const html: string = DEFAULT_TEMPLATE;
```

### TEMPLATE_PRESETS {#TEMPLATE_PRESETS}

Ready-made templates to start from, each with a `name` and its `template`: Table, Bars, Chips and Inline. See [Live data template](/learn/live-data#live-data-template) in Learn.

```ts
import { TEMPLATE_PRESETS } from "mariner-js";

const table = TEMPLATE_PRESETS.find(({ name }) => name === "Table")?.template;
```

### connectUpdates {#connectUpdates}

Connects a rendered view to the reference server's event stream at `url` (its `/events`), and applies each update and metric delete sent from then on. It only reads, so it needs no token. If the connection drops, it connects again by itself. The optional third argument is called each time it connects. Returns a function that disconnects. See [Metric](/learn/live-data#metric) in Learn.

```ts fold=1-2
import { connectUpdates, type View } from "mariner-js";
declare const view: View;
const disconnect = connectUpdates(view, "http://127.0.0.1:8787/events");
```

## Updates over HTTP

### createUpdateHandler {#createUpdateHandler}

Returns a handler for a `POST` whose JSON body is a [`LiveBatch`](#LiveBatch), and a `DELETE` of one metric at `/update/<id>/<metric>`. A missing or wrong token gets the same 401, so the reply reveals nothing about the token. See [Metric](/learn/live-data#metric) in Learn.

```ts fold=1-2
import { createUpdateHandler, type View } from "mariner-js";
declare const view: View;
const handle = createUpdateHandler({
  token: "example-token",
  update: (batch) => view.update(batch),
  remove: (id, metric) => view.removeMetric(id, metric),
});
```

### UpdateHandlerOptions {#UpdateHandlerOptions}

The options of [`createUpdateHandler`](#createUpdateHandler): the `token` a request must send, and the `update` and `remove` functions that apply each accepted change. See [Metric](/learn/live-data#metric) in Learn.

```ts
import type { UpdateHandlerOptions } from "mariner-js";

const options: UpdateHandlerOptions = {
  token: "example-token",
  update: () => ({ rejected: [] }),
  remove: () => ({ rejected: [] }),
};
```

### TOKEN_HEADER {#TOKEN_HEADER}

The request header that carries the shared token: `x-mariner-token`. See [Poller](/learn/live-data#poller) in Learn.

```ts
import { TOKEN_HEADER } from "mariner-js";

const header: string = TOKEN_HEADER;
```

## Voxel skins

### VoxelSkin {#VoxelSkin}

A voxel model as compact JSON, with one voxel per unit. `layers` run bottom up, and `colours` maps each character in the layers to a colour role. See [Skin](/learn/kinds-of-thing#skin) in Learn.

```ts
import type { VoxelSkin } from "mariner-js";

const skin: VoxelSkin = { colours: { "#": "body" }, layers: [["#"]] };
```

### voxSkin {#voxSkin}

Builds a skin from the bytes of a MagicaVoxel `.vox` file. `roles` gives the colour role of each palette slot the model uses, numbered 1 to 255 as in MagicaVoxel's palette. See [Skin](/learn/kinds-of-thing#skin) in Learn.

```ts fold=1-1
import { voxSkin } from "mariner-js";
declare const bytes: Uint8Array;
const skin = voxSkin(bytes, { 1: "body", 2: "roof" });
```

## Camera

### Camera {#Camera}

Where the view looks: `panX` and `panY` (the offset of the view's target from the centre, in units), `zoom` (1 is the default scale), `yaw` (degrees of spin around the vertical axis), and optional `pitch` and `roll`. Plain numbers, so it can be saved and handed from one renderer to another. See [Camera](/learn/looking-and-changing#camera) in Learn.

```ts
import type { Camera } from "mariner-js";

const camera: Camera = { panX: 0, panY: 0, zoom: 1, yaw: 45 };
```

### DEFAULT_CAMERA {#DEFAULT_CAMERA}

The camera a new view starts with. See [Camera](/learn/looking-and-changing#camera) in Learn.

```ts
import { DEFAULT_CAMERA, type Camera } from "mariner-js";

const camera: Camera = DEFAULT_CAMERA;
```

