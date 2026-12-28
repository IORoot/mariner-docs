# JavaScript API

The JavaScript API draws diagrams in a web page and controls them once they are drawn. This page goes through what you can do with it, by task. For one export at a time, see the [mariner-js reference](/reference/mariner).

It needs a browser with WebGL. [`parse`](/reference/mariner#parse) and [`editSource`](/reference/mariner#editSource) work in Node.js too, so a script or a CI job can check diagrams.

## Draw a diagram

There are two ways to draw. [`run`](/reference/mariner#run) finds every `mariner` block on the page and draws it. [`render`](/reference/mariner#render) draws one diagram in an element that you choose:

```ts
import { render } from "mariner-js";

const element = document.querySelector<HTMLElement>("#diagram")!;
const view = await render('server web "Web"', element, { renderer: "clean" });
```

The element needs a height, because the diagram fills it. If the text has an error, the element shows an error box and `view` is `undefined`. The options are listed in [`RenderOptions`](/reference/mariner#RenderOptions).

To handle an error yourself, call [`parse`](/reference/mariner#parse) first and pass on the [Map](/learn/from-text-to-picture#map) it gives you:

```ts
import { parse, ParseError, render } from "mariner-js";
declare const element: HTMLElement;
declare const source: string;

try {
  const map = await parse(source);
  await render(map, element);
} catch (error) {
  if (!(error instanceof ParseError)) throw error;
  element.textContent = `Line ${error.line}: ${error.problem}`;
}
```

## The view

Drawing gives you a [`View`](/reference/mariner#View). It is the diagram on screen, and everything below is done through it. None of its methods change the text of the diagram.

```ts
import type { View } from "mariner-js";
declare const view: View;

view.dispose(); // when the diagram leaves the page
```

Call `dispose` before you remove the element. Browsers allow a page only a few WebGL drawings at once, and this gives one back.

### Move the camera

The same moves, made by hand in the playground:

<video src="/guides/moving-around.mp4" poster="/guides/moving-around.jpg" aria-label="A diagram being panned, zoomed, orbited and re-centred" controls loop muted playsinline preload="none"></video>

| Method | What it does |
| --- | --- |
| `getViewState()` | Gives the [view state](/learn/looking-and-changing#view-state): the camera, what is collapsed and what is selected. |
| `setCamera(camera)` | Moves the [camera](/learn/looking-and-changing#camera). Takes a whole [`Camera`](/reference/mariner#Camera). |
| `focus(id)` | Puts a node in the middle, close enough to read. |
| `setFlipped(flipped)` | Tips the objects to face up. Works only when the camera looks straight down. |

```ts
import { DEFAULT_CAMERA, type View } from "mariner-js";
declare const view: View;

view.setCamera({ ...view.getViewState().camera, zoom: 2 });
view.setCamera({ ...DEFAULT_CAMERA, pitch: 90, yaw: -45 }); // straight down
view.focus("web");
```

### Select and collapse

| Method | What it does |
| --- | --- |
| `select(id?)` | Selects a node or a link. Without an id, selects nothing. |
| `setGroup(ids)` | Selects several nodes, and lights the links between them. |
| `pick(refs)` | Selects exactly these nodes and links, and lights nothing else. |
| `selected()` | Gives everything that is selected, as [`ElementRef`](/reference/mariner#ElementRef)s. |
| `setCollapsed(ids, collapsed)` | Collapses these platforms, or opens them. |

`select`, `focus` and `setCollapsed` throw if the id isn't in the diagram, or can't be used that way. Nothing changes when they throw. The older `setSelection(ref)` selects nothing instead of throwing.

### Change the diagram

| Method | What it does |
| --- | --- |
| `setMap(map, options?)` | Shows another diagram, or draws this one with other options. The camera and what is collapsed stay as they are. |
| `setBackdrop(backdrop)` | Changes the [`Backdrop`](/reference/mariner#Backdrop). `undefined` goes back to the theme's. |

Give [`parse`](/reference/mariner#parse) the last Map as `previous`, so that nodes which were there before stay in place:

```ts
import { type MarinerMap, parse, type View } from "mariner-js";
declare const view: View;
declare let map: MarinerMap;

const show = async (source: string) => {
  map = await parse(source, { previous: map });
  view.setMap(map, { renderer: "iso-pixel" });
};
```

### Turn a place on screen into a place in the diagram

`locate(clientX, clientY)` says what is under a point of the browser window, as a [`Location`](/reference/mariner#Location). `project(x, y)` goes the other way: it says where a point on the ground is on screen. Use them to drop things onto the diagram, or to place your own HTML over it.

```ts
import type { View } from "mariner-js";
declare const view: View;

addEventListener("pointermove", ({ clientX, clientY }) => {
  const at = view.locate(clientX, clientY);
  if (at?.node) console.log(`over ${at.node}`);
});
```

### Save a picture

The playground's Export window is built on this:

![The Export window, previewing a picture of the diagram](/guides/export.png)

`exportPng(options?)` gives the picture as a `Blob`. With no options it is what is on screen. Its options are in the [`View`](/reference/mariner#View) entry.

```ts
import type { View } from "mariner-js";
declare const view: View;

const picture = await view.exportPng({ area: "whole", scale: 2 });
const url = URL.createObjectURL(picture);
```

## Listen to the view

`view.on(event, listener)` calls you when something happens. It returns a function that stops it.

```ts
import type { View } from "mariner-js";
declare const view: View;

const stop = view.on("select", (refs) => {
  console.log(refs.map((ref) => ref.id).join(", ") || "nothing selected");
});
stop();
```

These events come from any view:

| Event | When | What you get |
| --- | --- | --- |
| `click` | Something is clicked. | The node or link, or `null` for the background. |
| `toggle` | A click with Cmd or Ctrl. | The same. |
| `doubleClick` | A double-click, after its two clicks. | The same. |
| `hover` | The pointer moves onto something else. | The same. |
| `lasso` | A box is drawn with Shift held. | The ids of the nodes in it. |
| `select` | The selection changes, in any way. | Everything selected now. |
| `camera` | The person moves the camera. Not after `setCamera`. | The new camera. |
| `open` | A label with [`opens`](/reference/block-language#opens) is clicked. | The name in the text. |
| `live` | Live values arrive, go stale or are removed. | Nothing. Call `metrics(id)`. |

A view drawn with `editable: true` also has these. `edit` has every change, so it is the only one most pages need:

| Event | When |
| --- | --- |
| `edit` | Any change is made. You get an [`Edit`](/reference/mariner#Edit). |
| `move`, `resize`, `scale`, `rotate` | A node is dragged, resized, scaled or turned. |
| `connect`, `reshape` | A link is drawn, or its route is changed. |

## Let people edit

With editing on, a reader can draw connections and change what is selected, as here in the playground:

<video src="/guides/draw-connection.mp4" poster="/guides/draw-connection.jpg" aria-label="Dragging from a server's dot to a database draws a connection and writes it into the text" controls loop muted playsinline preload="none"></video>

With [`run`](/reference/mariner#run), set `editable` and save the text you are given:

```ts
import { run } from "mariner-js";

await run({
  editable: true,
  onChange: (source) => localStorage.setItem("diagram", source),
});
```

With [`render`](/reference/mariner#render), the view reports each edit and you decide what to do with it. [`editSource`](/reference/mariner#editSource) writes the edit into the text. [`previousFor`](/reference/mariner#previousFor) keeps every other node where it is:

```ts
import { editSource, parse, previousFor, render } from "mariner-js";
declare const element: HTMLElement;

let source = 'server web "Web"\ndatabase db "Orders"\nweb --> db';
let map = await parse(source);
const view = await render(map, element, { editable: true });

let queue = Promise.resolve();
view?.on("edit", (edit) => {
  queue = queue
    .then(async () => {
      const next = editSource(source, map, edit);
      map = await parse(next, { previous: previousFor(map, edit) });
      source = next;
    })
    .catch(console.error)
    // After an edit that failed, this puts the node back.
    .then(() => view.setMap(map));
});
```

The queue matters. Parsing takes a moment, and a second edit must be written into the text the first one left. An edit that can't be written throws an [`EditError`](/reference/mariner#EditError).

## Show live values

Values show under a node once ticked, as here in the playground:

<video src="/guides/live-values.mp4" poster="/guides/live-values.jpg" aria-label="Selecting a server and ticking cpu and ram, which then show under it and change" controls loop muted playsinline preload="none"></video>

`update(batch)` sets values on nodes and links straight from your page, with no server:

```ts
import type { View } from "mariner-js";
declare const view: View;

const { rejected } = view.update({ web: { up: true, cpu: { value: 42, unit: "%" } } });
view.setMetricShown("web", "cpu", true);
```

A new metric starts hidden. Only the dot for `up` shows by itself. The other methods are:

| Method | What it does |
| --- | --- |
| `metrics(id)` | Lists every [`LiveMetric`](/reference/mariner#LiveMetric) of a node or link, shown or not. |
| `setMetricShown(id, metric, shown)` | Shows or hides one metric. |
| `setThresholds(id, metric, bands?)` | Sets the colour [`Band`](/reference/mariner#Band)s of a percentage. Without `bands`, goes back to the defaults. |
| `removeMetric(id, metric)` | Deletes one metric. |

To take values from the [update server](/api/update-api) instead, use [`connectUpdates`](/reference/mariner#connectUpdates). It connects again by itself if the connection drops:

```ts
import { connectUpdates, type View } from "mariner-js";
declare const view: View;

const disconnect = connectUpdates(view, "http://127.0.0.1:8787/events", () => console.log("connected"));
```

Call `disconnect` before you dispose of the view.

## Diagrams from people you don't trust

Every [label](/learn/what-is-in-a-diagram#label) is cleaned before it is drawn, so it can't run a script. A diagram can still load icons from any address, which tells that address who is looking. Turn that off with [`setIconUrlLoading`](/reference/mariner#setIconUrlLoading) before you draw:

```ts
import { setIconUrlLoading } from "mariner-js";

setIconUrlLoading(false);
```
