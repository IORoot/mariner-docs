# Make diagrams accessible

A diagram is a picture, so some readers will miss what it says unless you say it in another way too. This guide covers what Mariner does for you, and what is left to you.

## What each reader gets

| Reader | What Mariner does | What you need to add |
| --- | --- | --- |
| Uses a screen reader | Every label is real text, and is read out | A name for the diagram, and what the lines say |
| Uses a keyboard | A label that is a link can be reached with Tab | A diagram that fits its frame |
| Is made ill by motion | Motion stops if their system asks for less | A way to stop it, for everybody else |
| Can't tell some colours apart | Names and values are written out | A second sign for anything shown by colour |

## Name it, and say what it shows

The labels are read in no useful order, and the lines are not read at all. Put the diagram in a `<figure>` with a name, and write what it shows in the page:

```text
<figure aria-label="How an order is stored" aria-describedby="order-text">
  <pre class="mariner">
server web "Web server"
database db "Orders" [right-of: web, gap: 10]
web --> db : SQL
  </pre>
</figure>
<p id="order-text">The web server sends each order to the orders database, over SQL.</p>
```

Describe the point of the diagram and not every part of it. If the reader needs all the detail, put a table or a list beside the diagram, or show its text. The diagram's text is short and in plain words, so it is often a good description by itself.

Don't use `role="img"` on the element. It hides the labels from a screen reader, and any links in them.

## Make it work without a mouse

A reader can't move around a diagram with the keyboard. They can press **Reset view**, and follow labels that have [`href`](/reference/block-language#href) or [`opens`](/reference/block-language#opens). So:

- Make the whole diagram fit in its frame when the page opens. Set the [`camera`](/syntax/header#camera) if it doesn't.
- If it can't be read at that size, split it. See [the guide to linked diagrams](/guides/link-diagrams-together).
- Don't hide anything important in a [collapsed](/syntax/platforms#collapsed) platform. Opening one needs a pointer.

A diagram that can be edited does take the keyboard. Its keys are in [Keyboard shortcuts](/guides/use-the-playground#keyboard-shortcuts).

## Let people stop the motion

The [traffic](/syntax/traffic) on a line moves for as long as the diagram is on screen. Mariner keeps it still for a reader whose system asks for reduced motion. Accessibility rules ask for more: anybody should be able to stop motion that lasts over five seconds. Give them a button:

```ts
import { parse, render } from "mariner-js";
declare const element: HTMLElement;
declare const button: HTMLButtonElement;

const map = await parse('server a "A"\nserver b "B" [right-of: a, gap: 10]\na --> b [traffic: normal]');
const view = await render(map, element);
let animate = true;
button.addEventListener("click", () => {
  animate = !animate;
  button.textContent = animate ? "Stop motion" : "Start motion";
  view?.setMap(map, { animate });
});
```

## Don't rely on colour alone

- **Lines.** Give each kind of line a label or a dash as well as a colour. [Line styles](/syntax/links) shows how.
- **Live values.** A value turns amber or red as it rises, and the number is always beside it. Leave the number on.
- **Your own colours.** Words need a contrast of at least 4.5 to 1 against what is behind it. If you set the colour of a label, set its background too: see [Colours](/syntax/colours).

## Give a picture as well

A picture can be printed, enlarged and used with no script. [Save one](/api/javascript#save-a-picture), link to it below the diagram, and give it an `alt` that says what your description says.
