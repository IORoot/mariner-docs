# From text to picture

Seven ideas take the text of a diagram to the picture on the screen, keep that text for later, and hand it to other people.

## Source {#source}

The text of one diagram. It is the only record of the diagram: anything changed on screen is written back into it. The text is read by [`parse`](/reference/mariner#parse).

## Map {#map}

The Source read and laid out, with the position and size of everything in it. A Map does not depend on how the diagram is drawn. It is the JSON form that [`parse`](/reference/mariner#parse) returns, typed as [`MarinerMap`](/reference/mariner#MarinerMap).

## Renderer {#renderer}

One way of drawing a Map, with its own colours and its own look. A different look is a different Renderer. A diagram can name one, and a page can choose one with [`RenderOptions`](/reference/mariner#RenderOptions).

## Unit {#unit}

The measure of every position and size in a Map. Across the ground it is always a whole number, so a position never falls between two places. A height may be a fraction.

## Saved diagram {#saved-diagram}

A diagram the playground keeps in the browser: its Source, a name, the Renderer picked for it, a picture, and when it was made and last edited. The name and Renderer sit beside the Source, not in it. See [Use the playground](/guides/use-the-playground#opening-mariner).

## Picture {#picture}

An image file of a diagram, such as a PNG or a PDF: the whole of it, or what is on screen. Handles and other marks of editing are left out. See [Export](/guides/use-the-playground#export).

## Share link {#share-link}

An address that holds a diagram's Source, name and Renderer. All of it comes after the `#`, so no server sees it. Whoever opens the link gets a copy of their own. See [Share](/guides/use-the-playground#share).
