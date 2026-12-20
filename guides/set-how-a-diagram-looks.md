# Set how a diagram looks

A diagram's look comes from three places: its header, which applies to the whole diagram; its labels, which each node or link can set; and its renderer, which draws the parts. This guide sets each one.

## Text on a node or link

A label's words can run to several lines, written `\n`, and can use the HTML formatting shown here. Its attributes set how the label looks, and `href` makes it a link:

```mariner
server web "**Web**\n<span style='color:red'>primary</span>" [text-size: 14, text-color: #fff, text-bg: #2255cc, text-font: sans, text-padding: 6, href: https://example.com]
```

Each `text-` attribute is listed in the [block language](/reference/block-language#text-size). A label's font is `pixel`, `sans`, `serif` or `mono`, or a font the page has loaded.

Where the label sits on its object, and how far it moves, are set by `text-position` and `text-offset`:

```mariner
server web "Web" [text-position: top, text-offset: 0,-12]
```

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

## Choose a renderer

A diagram names its renderer in the header. The [renderer that draws it](/learn/from-text-to-picture#renderer) is the one the header asks for, and the playground lists the names:

```mariner
%%{ renderer: iso-pixel }%%
server web "Web"
```

A page can also choose one when it draws the diagram, with the `renderer` option of [`render`](/reference/mariner#render), which wins over the header.
