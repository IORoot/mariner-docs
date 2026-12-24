# In React

Draw a diagram in a React component. The same component works in Next.js, Vite, and any other React project.

Install the library from npm:

```sh
npm install mariner-js
```

The code on this page is a runnable project in [`quick-starts/react`](https://github.com/IORoot/mariner-docs/tree/main/quick-starts/react).

## The component

<<< ../quick-starts/react/Mariner.tsx

It calls [`render`](/reference/mariner#render) once the element is on the page, and `dispose` when the component goes. The library is loaded only then. It is close to 1 MB compressed, so this keeps it off your other pages, and off your server.

## Use it

<<< ../quick-starts/react/main.tsx

- **`source`** is the diagram's text. When it changes, the diagram is drawn again from the start.
- **`label`** says what the diagram shows, for a reader who can't see it. See [Make diagrams accessible](/guides/make-diagrams-accessible).
- **`height`** is any CSS height. A diagram fills its element, so an element with no height shows nothing.

Errors need no code. If the text has a mistake, the component shows the [error](/syntax/errors) in place of the diagram.

## In Next.js

Put this on the first line of `Mariner.tsx`, because the component runs in the browser:

```text
"use client";
```

You need a version of mariner-js later than 0.4.2. That version leaves out a font file, and Next.js stops the build with `Module not found: Can't resolve '../fonts/…'`. Vite builds without it.

## Next steps

- **Live values, or an editor.** Keep the [view](/reference/mariner#View) that [`render`](/reference/mariner#render) returns, and call `update` or `setMap` on it. Then the camera stays where the reader left it.
- **Diagrams in Markdown.** If your pages come from remark, use [the plugin](/quick-start/remark) and call [`run`](/reference/mariner#run).
