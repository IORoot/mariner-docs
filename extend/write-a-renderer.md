# Write a renderer

A [renderer](/learn/from-text-to-picture#renderer) takes a laid-out diagram and draws it. The built-in ones use Three.js, but yours can use anything a browser can draw with. This guide builds a small, complete one in SVG. It draws a plan, seen from straight above:

![A plan of a small network, drawn with flat rectangles and lines](/extend/plan-renderer.png)

You need a project that already draws a diagram, as in [the web page quick start](/quick-start/browser). The finished code is a runnable project in [`quick-starts/custom-renderer`](https://github.com/IORoot/mariner-docs/tree/main/quick-starts/custom-renderer).

## What you don't have to do

The library does these for every renderer, so yours gets them for nothing:

- Reading the text, laying the diagram out, and finding a route for each link.
- Collapsing platforms. You are given a diagram in which a collapsed one is already a single block.
- Keeping the camera and the selection when the diagram changes, or when the reader changes renderer.
- Live values. You are given nodes that already have their values, and a node that is down is already red.

Your renderer draws what it is given, and reports what the person does.

## The parts of a renderer

A renderer is a function that returns an object with these methods:

| Method | When it is called | What it must do |
| --- | --- | --- |
| `mount(element)` | Once, before anything else. | Put your drawing in the element, and fill it. |
| `update(map, viewState, theme)` | At the start, and after each change. | Draw this diagram, in place of the last one. |
| `setCamera(camera)` | When the page moves the camera. | Move to it. Don't report it back. |
| `getCamera()` | When asked. | Give the camera as it is now. |
| `setSelection(selection, group, picked)` | When the selection changes. | Light up what is selected. |
| `setEditable(editable)` | Once, after `mount`. | Allow dragging, if you support it. It may do nothing. |
| `locate(clientX, clientY)` | When asked. | Say what is at this point of the window. |
| `project(x, y)` | When asked. | Say where this point of the ground is in the window. |
| `exportPng(options)` | When a picture is wanted. | Give a picture as a `Blob`. |
| `pictureLimit()` | When a picture is wanted. | Give the most pixels a side you can draw. You can leave this method out. |
| `on(event, listener)` | At any time. | Call the listener on each event. Return a function that stops it. |
| `dispose()` | At the end. | Remove everything you added to the page. |

The package doesn't export the type of this object. Take it from [`registerRenderer`](/reference/mariner#registerRenderer) instead, and TypeScript will check every method:

```ts
import type { registerRenderer } from "mariner-js";

type CreateRenderer = Parameters<typeof registerRenderer>[1];
type Renderer = ReturnType<CreateRenderer>;
```

## What you are given to draw

`update` gets three things.

**The [Map](/learn/from-text-to-picture#map)**, a [`MarinerMap`](/reference/mariner#MarinerMap). All its numbers are in units. `x` goes right, `y` goes towards the front, and `z` goes up.

- Each node has a `position`, which is its corner with the lowest `x`, `y` and `z`, and a `size`. The numbers count from the diagram's origin, even inside a platform.
- A platform comes before the nodes on it. Draw them in order and each one lands on top of its platform.
- Each link has a `path`: a list of corners, from one end to the other. Join them with straight lines.
- A node with a `childCount` is a collapsed platform. The number is how many nodes it holds.

**The [view state](/learn/looking-and-changing#view-state)**, with the `camera`, the `selection`, and the `backdrop` if the page has set one.

**The [theme](/learn/kinds-of-thing#theme)**. A node's `colors` are written as in the text, so a colour is either a CSS colour or a name from `theme.palette`. When there is none, look in `theme.roles`.

## The whole renderer

This is all of it, in about 230 lines. Save it as `plan.ts`:

<<< ../quick-starts/custom-renderer/plan.ts

Four parts of it need care in any renderer:

- **The camera.** `panX` and `panY` count from the middle of the diagram, not from its origin. A zoom of 1 is 8 pixels to a unit. Report a `camera` event when the person moves it, and never from `setCamera`.
- **Finding what was clicked.** Each shape carries its node's or link's id, so the page itself finds what is under the pointer. A canvas renderer has to work this out from the positions.
- **Words from the author.** A [label](/learn/what-is-in-a-diagram#label) is written by somebody else and may hold HTML. Pass it through [`richText`](/reference/mariner#richText), which removes anything unsafe.
- **Leaving nothing behind.** The reader can change renderer at any time. `dispose` must remove your element, your observers and any listener you put on the window.

## Register it

Give it a name and a theme. After that, a diagram's [header](/syntax/header) can ask for it, and so can the `renderer` option:

<<< ../quick-starts/custom-renderer/main.ts

```text
%%{ renderer: plan, camera: 0,0,1.1,0,90,0 }%%
server web "Web"
```

The camera's fifth number is its pitch, and 90 is straight down. This renderer always looks straight down, but the view doesn't know that. Without the 90, `focus` aims as if from the isometric angle, and lands beside the node.

## Events

Call your listeners with these. Report only what your renderer supports, because every event is optional:

| Event | Payload | What the library does with it |
| --- | --- | --- |
| `click` | A node or link, or `null` | Selects it. |
| `toggle` | The same, for a click with Cmd or Ctrl | Adds it to the selection, or takes it away. |
| `doubleClick` | The same | Opens or collapses a platform. |
| `lasso` | A list of node ids | Selects them all. |
| `hover` | A node or link, or `null` | Passes it on. |
| `camera` | The new camera | Remembers it. |
| `open` | The name in a label's `opens` | Passes it on. |
| `move`, `resize`, `rotate`, `scale`, `connect`, `reshape` | What was dragged, and how far | Turns it into an [`edit`](/reference/mariner#ViewEvents). |

## Allow editing

The last row of that table is all there is to editing. When `setEditable(true)` has been called, let the person drag a node, and report `move` when they let go:

```ts
import type { NodeMove } from "mariner-js";
declare const emit: (event: "move", move: NodeMove) => void;

emit("move", { id: "web", dx: 3, dy: 0 }); // whole units
```

Don't change your own copy of the diagram. The edit is written into the text, the text is laid out again, and `update` brings you the result. If the edit is refused, `update` brings back the old diagram, and the node goes back to where it was.

## Check your renderer

Try each of these on a diagram that has a platform, a link and a label with an accent or a `<` in it:

- Drag, zoom, and make the window smaller.
- Click a node, a link and the background. Cmd-click two nodes.
- Double-click a platform to collapse it, and again to open it.
- Call `view.focus(id)`, and check that the node is in the middle.
- Call `view.locate` on the result of `view.project`, and check that you get the same point.
- Call `view.update({ web: { up: false } })`, and check that the node turns red.
- Call `view.exportPng()`, and open the picture.
- Change to `standard` and back with `view.setMap(map, { renderer })`, and check that the camera and the selection stay.

## Next steps

- Draw each type in its own way: `node.type` is its name, and [`getEntityType`](/reference/mariner#getEntityType) gives its size and colours.
- Show live values: `node.live` has those that are shown, and `node.stale` says if the node has gone quiet.
- To share the camera, labels, traffic and shadows of the built-in renderers, work [in the library](/extend/contribute) instead. The kit they use is not in the npm package.
