# Set how a diagram looks

A diagram's look comes from three places: its header, which applies to the whole diagram; its labels, which each node or link can set; and its renderer, which draws the parts. This guide sets each one.

## Text on a node or link

A label's words can run to several lines, written `\n`, and can use the HTML formatting shown here. Its attributes set how the label looks, and `href` makes it a link:

```mariner
server web "**Web**\n<span style='color:red'>primary</span>" [text-size: 14, text-color: #fff, text-bg: #2255cc, text-font: sans, text-padding: 6, href: https://example.com]
```

Each `text-` attribute is listed in the [block language](/reference/block-language#text-size). A label's font is `pixel`, `sans`, `serif` or `mono`, or the name of a font installed on the reader's machine. Where it is not installed, the label is drawn in `sans`.

Where the label sits on its object, and how far it moves, are set by `text-position` and `text-offset`:

```mariner
server web "Web" [text-position: top, text-offset: 0,-12]
```

To lift a label clear of its object, make it a callout: a rounded box with a dotted line down to the object. [`text-line-length`](/reference/block-language#text-line-length) sets how long the line is:

```mariner
%%{ text-style: callout }%%
server web "Web" [text-line-length: 10]
database db "Orders" [right-of: web, gap: 10, text-line-length: 50]
web --> db
```

In the header, as here, [`text-style`](/reference/block-language#text-style) makes every label a callout. On one node or link it changes only that one. A picture saved as a PNG or PDF leaves out the line and the edge of the box.

A label can also open another diagram, with [`opens`](/reference/block-language#opens). This keeps infrastructure, the software on it and the code in that as separate diagrams.

## The whole diagram

The header is the line at the top of the block. A label's own attributes win over it, so the header sets the defaults:

```mariner
%%{ text-size: 14, text-bg: #00000080 }%%
server web "Web" [text-size: 16]
```

Here the label is 16 pixels, and every other label is 14.

## Colours and opacity

Colours of text, backgrounds and lines can carry an opacity, written as a hex value with two more digits, such as `#2255cc80`. A node takes `opacity: 0.5`. What moves along a link takes `traffic-color` and `traffic-opacity`:

```mariner
server a "A" [opacity: 0.5]
server b "B"
a --> b [traffic: comet, traffic-color: red, traffic-opacity: 0.5]
```

## The ground and the background

What is behind the diagram is not written in the text. A page sets it with the `background` option of [`render`](/reference/mariner#RenderOptions), a [`Backdrop`](/reference/mariner#Backdrop): a colour, a ground texture such as `grass` or `sand`, and a grid of lines, dots, crosses or triangles. The playground sets it in [Settings](/learn/what-is-written#setting). See [Use the playground](/guides/use-the-playground#settings).

## Links

A link's look is set in its brackets: how thick it is, the shape, colour and size of each end, the outline round it and its traffic. See [links](/syntax/links) and [traffic](/syntax/traffic).

## Choose a renderer

A diagram names its renderer in the header. The [renderer that draws it](/learn/from-text-to-picture#renderer) is the one the header asks for, and the playground lists the names:

```mariner
%%{ renderer: iso-pixel }%%
server web "Web"
```

A page can also choose one when it draws the diagram, with the `renderer` option of [`render`](/reference/mariner#render), which wins over the header.
