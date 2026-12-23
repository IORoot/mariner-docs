# From text to picture

Five ideas take the text of a diagram to the picture on the screen, and keep that text for later.

## Source {#source}

The text of one diagram. It is the only record of the diagram: anything changed on screen is written back into it. The text is read by [`parse`](/reference/mariner#parse).

## Map {#map}

The Source read and laid out, with the position and size of everything in it. A Map does not depend on how the diagram is drawn. It is the JSON form that [`parse`](/reference/mariner#parse) returns, typed as [`MarinerMap`](/reference/mariner#MarinerMap).

## Renderer {#renderer}

One way of drawing a Map, with its own colours and its own look. A different look is a different Renderer. A diagram can name one, and a page can choose one with [`RenderOptions`](/reference/mariner#RenderOptions).

## Unit {#unit}

The measure of every position and size in a Map. A Unit is always a whole number, so a position never falls between two places.

## Saved diagram {#saved-diagram}

A diagram the playground keeps in the browser: its Source, a name, the Renderer picked for it, a picture, and when it was made and last edited. The name and Renderer sit beside the Source, not in it. See [Use the playground](/guides/use-the-playground#opening-mariner).
