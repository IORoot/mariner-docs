# Looking and changing

A diagram can be looked at from many places, and changed on screen as well as in its text.

## Camera {#camera}

The pan, zoom and angle a diagram is seen from. It is plain numbers, so it can be saved and handed to another Renderer: see [`Camera`](/reference/mariner#Camera).

## View state {#view-state}

How a diagram is being looked at: the Camera, what is Collapsed and what is selected. It is not part of the Source until the view is saved.

## Edit {#edit}

A change asked for on screen and written into the Source, leaving the rest of the text as it was. [`editSource`](/reference/mariner#editSource) makes one.

## Re-layout {#re-layout}

Placing every Node afresh, forgetting where each one was last.

## Auto arrange {#auto-arrange}

An Edit that gives Nodes new places by a chosen method: along the Links, as a tree or in a grid. It moves every Node on the Level, or only those selected. What each Node stands on, and what it is linked to, stay the same.

::: details More detail

A Re-layout leaves a Node that has a place written in the Source where it is. Auto arrange replaces places set by hand, and writes the new ones into the Source. The [playground](/guides/use-the-playground#auto-arrange) has a menu for it, and [`arrangement`](/reference/mariner#arrangement) does it in code.

:::
