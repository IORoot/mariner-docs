# Speed up large diagrams

Most diagrams need nothing from this page. Read it if a diagram takes more than a second to appear, or if a page has many of them.

## Find out what is slow

Press <kbd>P</kbd> with the diagram on screen. The performance meter shows how long the last layout took, and how many frames are drawn each second.

- **It is slow to appear.** The time goes on layout: finding a place for each thing, and a way through for each line. See the next three sections.
- **It is slow to move.** The time goes on drawing. See [Draw less](#draw-less).

Lines cost far more than objects. On an Apple M4, a diagram with 390 objects and 319 lines takes about 2 seconds to lay out. One four times that size takes about 8. The page can't respond while a layout is running.

## Lay it out before the page needs it

[`parse`](/reference/mariner#parse) does the layout, and it works in Node.js. So do it once, when you build your site or on your server, and save the result:

```ts
import { writeFileSync } from "node:fs";
import { parse } from "mariner-js";

const source = 'server web "Web server"';
writeFileSync("network.json", JSON.stringify(await parse(source)));
```

Then give that to [`render`](/reference/mariner#render) in the browser. It draws it as it is, with no layout:

```ts
import { render } from "mariner-js";
declare const element: HTMLElement;

const map = await (await fetch("/network.json")).json();
await render(map, element);
```

Use the same version of mariner-js in both places, and make the file again when you update it.

## Don't start again after an edit

If you change a diagram that is already drawn, give [`parse`](/reference/mariner#parse) the one before it. An edit that moves nothing, such as a new label, then skips the layout. [Let people edit](/api/javascript#let-people-edit) has the code.

New [live values](/live-data/values) never cause a layout.

## Split it up

A diagram that is slow to lay out is often too big to read as well. Draw an overview, and link each part of it to a diagram of its own, as [the guide to linked diagrams](/guides/link-diagrams-together) shows.

You can also start with some parts closed. [`collapsed`](/syntax/platforms#collapsed) shows a platform without what is in it, until the reader opens it. This makes the diagram easier to read, and gives the browser less to draw.

## Many diagrams on one page

Chrome keeps 16 live drawings on a page. When a page asks for a seventeenth, the oldest one goes blank. Other browsers have limits like this too, and phones allow fewer.

[`run`](/reference/mariner#run) draws every block at once. On a long page, draw each diagram as the reader comes to it, and free it when they leave. Here each diagram is a `<div class="diagram">` with a height, and its text in `data-source`:

```ts
import { render, type View } from "mariner-js";

const drawings = new Map<HTMLElement, Promise<View | undefined>>();

const observer = new IntersectionObserver(
  (entries) => {
    for (const { target, isIntersecting } of entries) {
      const element = target as HTMLElement;
      const drawing = drawings.get(element);
      if (isIntersecting && !drawing) {
        drawings.set(element, render(element.dataset.source ?? "", element));
      } else if (!isIntersecting && drawing) {
        drawings.delete(element);
        void drawing.then((view) => view?.dispose());
      }
    }
  },
  // Starts a little early, so that the diagram is there when the reader arrives.
  { rootMargin: "300px" },
);

for (const element of document.querySelectorAll<HTMLElement>(".diagram")) observer.observe(element);
```

If your readers only need to look, use pictures. A page can have any number of them, and they show at once. [Save a picture](/api/javascript#save-a-picture) shows how to make one.

## Draw less

- **Turn traffic off.** Moving [traffic](/syntax/traffic) is redrawn on every frame. Leave it out of lines where it tells the reader nothing.
- **Turn all motion off.** Pass `animate: false` to [`render`](/reference/mariner#render). Motion already stops while the diagram is off screen or the tab is hidden.
- **Try another renderer.** Some looks are more detailed than others. [This page](/renderers/) shows them all.

## Load the library later

The library is close to 1 MB compressed. Load it with `import()` when a page has a diagram to draw, so that your other pages stay light:

```ts
if (document.querySelector("pre.mariner")) {
  const { run } = await import("mariner-js");
  await run();
}
```
