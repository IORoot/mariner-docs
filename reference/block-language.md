# Block language

The text inside a `mariner` block: its statements, the attributes in square brackets after a statement, and the header line at the top. The entries here are the attribute and header names. The entity types are listed by [`entityTypeNames`](/reference/mariner#entityTypeNames) and the renderers by [`rendererNames`](/reference/mariner#rendererNames).

Each code block here is a `mariner` block, parsed by the docs build. The block shows the attribute in use.

## Node attributes

An attribute on a Node goes in square brackets after its statement, as in `server web "Web" [at: 4,2]`.

### at {#at}

Puts a Node at an exact position on the ground plane, in whole units, as `at: x,y`. Either number may be negative. Inside a Platform, the position is measured from the Platform's corner. It cannot be written with a side such as `right-of`, or with `nudge`. See [Placement](/learn/what-is-written#placement) in Learn.

```mariner
server web "Web" [at: 4,2]
```

### nudge {#nudge}

Moves a Node by a further offset from where its placement puts it, as `nudge: dx,dy`, in whole units. Either number may be negative. See [Placement](/learn/what-is-written#placement) in Learn.

```mariner
server a "A"
server b "B" [right-of: a, nudge: 3,0]
```

### right-of {#right-of}

Places a Node to the right of the Node named, on the ground. The [`gap`](#gap) sets the space between them. See [Placement](/learn/what-is-written#placement) in Learn.

```mariner
server a "A"
server b "B" [right-of: a]
```

### left-of {#left-of}

Places a Node to the left of the Node named, as [`right-of`](#right-of) does to the right. See [Placement](/learn/what-is-written#placement) in Learn.

```mariner
server a "A"
server b "B" [left-of: a]
```

### above {#above}

Places a Node above the Node named, on the ground, as [`right-of`](#right-of) does to the right. See [Placement](/learn/what-is-written#placement) in Learn.

```mariner
server a "A"
server b "B" [above: a]
```

### below {#below}

Places a Node below the Node named, on the ground, as [`right-of`](#right-of) does to the right. See [Placement](/learn/what-is-written#placement) in Learn.

```mariner
server a "A"
server b "B" [below: a]
```

### gap {#gap}

Sets the space, in whole units, between a Node and the one it is placed beside with [`right-of`](#right-of) and the others. It needs one of them, it cannot be negative, and the default is 4. See [Placement](/learn/what-is-written#placement) in Learn.

```mariner
server a "A"
server b "B" [right-of: a, gap: 6]
```

### z {#z}

Sets a Node's height above the ground, in whole units. It cannot be negative. See [Placement](/learn/what-is-written#placement) in Learn.

```mariner
server web "Web" [z: 2]
```

### opacity {#opacity}

How solid a Node is, from 0 (not at all) to 1 (fully). `1.0` is refused: write `1`, or a decimal such as `0.5`. See [Node](/learn/what-is-in-a-diagram#node) in Learn.

```mariner
server web "Web" [opacity: 0.5]
```

### rotate {#rotate}

Turns a Node by a quarter turn: `0`, `90`, `180` or `270` degrees. Any other number is an error. See [Node](/learn/what-is-in-a-diagram#node) in Learn.

```mariner
server web "Web" [rotate: 90]
```

### size {#size}

Sets a Node's footprint as `width x depth`, in whole units, each above 0. A Platform without a `size` is as large as what it holds. See [Node](/learn/what-is-in-a-diagram#node) in Learn.

```mariner
vpc net "Network" [size: 12x12]
```

### also-in {#also-in}

Puts a Node in other Platforms as well, so that it stands in all of them. Name each Platform by its id, separated by spaces, as `also-in: p q`. See [Home](/learn/what-is-in-a-diagram#home) in Learn.

```mariner
region q "Q"
server a "A" [also-in: q]
```

### collapsed {#collapsed}

A flag that draws a Platform closed, hiding what stands on it. See [Collapsed](/learn/what-is-in-a-diagram#collapsed) in Learn.

```mariner
region q "Q" [collapsed]
```

### crisp {#crisp}

A flag on an [`icon`](#icon): draws it sharp, without smoothing. See [Icon](/learn/what-is-in-a-diagram#icon) in Learn.

```mariner
server web "Web" [icon: cloud on top, crisp]
```

### color {#color}

Sets one colour role of a Node, as `color.<role>: <colour>`. A role is a name the theme uses for a part of the Node, such as `light`. See [Colour role](/learn/kinds-of-thing#colour-role) in Learn.

```mariner
server web "Web" [color.light: blue]
```

### icon {#icon}

Puts an icon on a Node, as `icon: <icon> on <face>`. The icon is a registered name, or the path or URL of an image, such as `https://cdn.simpleicons.org/github`. The face is `top`, `front`, `left` or `right`, or a slot that the entity type names. Any other name is an error. Repeat the attribute for more icons. See [Icon](/learn/what-is-in-a-diagram#icon) in Learn.

```mariner
server web "Web" [icon: cloud on top]
```

### text-size {#text-size}

The size of the text, in CSS pixels, of a Node's label or a link's label. In the header it sets the size for every label. See [Look](/learn/what-is-written#look) in Learn.

```mariner
server web "Web" [text-size: 14]
```

### text-color {#text-color}

The colour of the text of a label: a palette name, a CSS colour name or a hex value. See [Look](/learn/what-is-written#look) in Learn.

```mariner
server web "Web" [text-color: red]
```

### text-bg {#text-bg}

The colour of the box behind the text of a label. See [Look](/learn/what-is-written#look) in Learn.

```mariner
server web "Web" [text-bg: #fff]
```

### text-font {#text-font}

The font of a label: `pixel`, `sans`, `serif` or `mono`, or the name of a font installed on the reader's machine, as `text-font: Helvetica Neue`. A name starts with a letter and holds letters, digits, spaces, `_` and `-`. Where the font is not there, the label is drawn in `sans`. See [Look](/learn/what-is-written#look) in Learn.

```mariner
server web "Web" [text-font: mono]
```

### text-padding {#text-padding}

The space around the text inside its box. Takes one to four whole numbers from 0 to 40, in CSS pixels and the order CSS uses: `4`, `4,8` or `8,3,6,1`. See [Look](/learn/what-is-written#look) in Learn.

```mariner
server web "Web" [text-padding: 4,8]
```

### text-position {#text-position}

Where a label sits on its object: `top`, `bottom`, `left`, `right` or `center`. See [Look](/learn/what-is-written#look) in Learn.

```mariner
server web "Web" [text-position: top]
```

### text-style {#text-style}

How a label is drawn: `on-shape`, `standard` or `callout`. In the header it sets the style of every label. See [Look](/learn/what-is-written#look) in Learn.

- `on-shape`, the default, writes the label on a [flat shape](/syntax/entity-types#flat-shapes). On anything else it is the same as `standard`.
- `standard` is a plain box beside the object.
- `callout` is a rounded box a little above the object, with a dotted line joining the two.

```mariner
server web "Web" [text-style: callout]
```

### text-line-length {#text-line-length}

How long the dotted line of a `callout` label is, in CSS pixels: a whole number from 0 to 400. It is 24 unless said, and a crowded callout then moves higher to stay clear of other labels. A length you give is kept even where labels overlap. It does nothing to other styles. See [Look](/learn/what-is-written#look) in Learn.

```mariner
server web "Web" [text-style: callout, text-line-length: 40]
```

### text-offset {#text-offset}

Shifts a label by `x,y`, in CSS pixels, which need not be whole. Right and down are positive. See [Look](/learn/what-is-written#look) in Learn.

```mariner
server web "Web" [text-offset: 0,-12]
```

### live-template {#live-template}

Lays out the live values under a label in your own HTML, in double quotes. In the header it applies to every label. Without one, values are drawn as bars. The placeholders are listed in [Lay out the values](/live-data/values#lay-out-the-values). See [Live data template](/learn/live-data#live-data-template) in Learn.

Inside the quotes, write `\q` for a double quote, `\n` for a new line and `\\` for a backslash. Single quotes need nothing. The playground's panels take plain HTML and do this for you.

```mariner
server web "Web" [live-template: "<b>{{cpu.value}}</b> {{cpu.unit}}"]
```

### href {#href}

Makes the label a link to this URL. On a Node or a link. See [Look](/learn/what-is-written#look) in Learn.

```mariner
server web "Web" [href: https://example.dev]
```

### opens {#opens}

Makes the label open another diagram, named as `opens: "Shop code"`. On a Node or a link, and not in the header. The [View](/reference/mariner#View) reports the name in its `open` event, and the page decides what to show. The playground opens the diagram of that name. See [Look](/learn/what-is-written#look) in Learn.

```mariner
application shop "Shop" [opens: "Shop code"]
```

### top-label {#top-label}

Writes a Platform's Label flat on its top face, as its top label. On by default. It was once called `deboss`, and the old names, such as `deboss-size`, are still read. `top-label: off` turns it off for this Platform, and in the Header it turns it off for the whole diagram. A Platform's own setting wins over the Header's. See [Top label](/learn/what-is-in-a-diagram#top-label) in Learn.

```mariner
region q "Q" [top-label: off]
```

### top-label-size {#top-label-size}

The letter size of a top label, in Units. It takes a number above 0, and is 2 unless said. Set in the Header it applies to the whole diagram. See [Top label](/learn/what-is-in-a-diagram#top-label) in Learn.

```mariner
region q "Q" [top-label-size: 3]
```

### top-label-align {#top-label-align}

Where a top label sits along its face: `left`, `center` or `right`. Set in the Header it applies to the whole diagram. See [Top label](/learn/what-is-in-a-diagram#top-label) in Learn.

```mariner
region q "Q" [top-label-align: center]
```

### top-label-color {#top-label-color}

The colour of a top label, as a colour name or a hex value. Set in the Header it applies to the whole diagram. See [Top label](/learn/what-is-in-a-diagram#top-label) in Learn.

```mariner
region q "Q" [top-label-color: #ff8800]
```

### platform-depth {#platform-depth}

How thick a Platform is, in Units: a number from 0, which is flat, to 4. It is 1 unless said, and fractions such as `0.5` are allowed. Set in the Header it applies to the whole diagram. A Platform's own setting wins over the Header's, and Platforms nested in it don't take it. See [Platform depth](/learn/what-is-in-a-diagram#platform-depth) in Learn.

```mariner
region q "Q" [platform-depth: 0.5]
```

### platform-radius {#platform-radius}

How round a Platform's corners are, seen from above, in Units: a number from 0, which is square, to 4. It is 2 unless said. More than half the Platform's shorter side is drawn as half. Set in the Header it applies to the whole diagram. A Platform's own setting wins over the Header's, and Platforms nested in it don't take it. See [Platform depth](/learn/what-is-in-a-diagram#platform-depth) in Learn.

```mariner
region q "Q" [platform-radius: 2]
```

## Link attributes

A link is written as `a --> b : label [attributes]`. The attributes take the same form as a Node's.

### id {#id}

A link's name. It must be unique in the diagram, like a Node's id. See [Link](/learn/what-is-in-a-diagram#link) in Learn.

A link with no `id` gets one from its ends: `a>b` for a link from `a` to `b`. A second link between the same two gets `a>b#2`, a third `a>b#3`, and so on. A link that starts and ends on the ground gets a generated id. Give a link an `id` of its own when live data is sent for it, since the default changes if the link's ends change.

```mariner
server a "A"
server b "B"
a --> b [id: wan1]
```

### traffic {#traffic}

What moves along the link: one of the names listed in [`TRAFFIC`](/reference/mariner#TRAFFIC). See [Traffic](/learn/what-is-in-a-diagram#traffic) in Learn.

```mariner
server a "A"
server b "B"
a --> b [traffic: comet]
```

### traffic-color {#traffic-color}

The colour of what moves along the link. See [Traffic](/learn/what-is-in-a-diagram#traffic) in Learn.

```mariner
server a "A"
server b "B"
a --> b [traffic-color: red]
```

### traffic-opacity {#traffic-opacity}

How solid what moves along the link is, from 0 to 1. See [Traffic](/learn/what-is-in-a-diagram#traffic) in Learn.

```mariner
server a "A"
server b "B"
a --> b [traffic-opacity: 0.5]
```

### outline {#outline}

`none` takes away the outline the renderer draws round the link, where it draws one, as in `outline: none`. See [Link](/learn/what-is-in-a-diagram#link) in Learn.

### outline-color {#outline-color}

The colour of the outline round the link, as in `outline-color: red`. See [Link](/learn/what-is-in-a-diagram#link) in Learn.

### outline-opacity {#outline-opacity}

How solid the outline round the link is, from 0 to 1, as in `outline-opacity: 0.5`. See [Link](/learn/what-is-in-a-diagram#link) in Learn.

### traffic-width {#traffic-width}

How wide what moves along the link is, in units greater than 0 and up to 5, as in `traffic-width: 2`. Without it, the traffic is drawn at the pattern's own width. See [Traffic](/learn/what-is-in-a-diagram#traffic) in Learn.

```mariner
server a "A"
server b "B"
a --> b [traffic-width: 2]
```

### arrowheads {#arrowheads}

Which ends of the link carry an arrowhead: `none`, `start`, `end` or `both`, as in `arrowheads: both`. See [Link](/learn/what-is-in-a-diagram#link) in Learn.

### arrowSize {#arrowSize}

How large each arrowhead is, in units greater than 0 and up to 5, as in `arrowSize: 1.5`. The default is 0.5. The old words `small`, `medium` and `large` still parse, as 1.05, 1.5 and 2.1 units. See [Link](/learn/what-is-in-a-diagram#link) in Learn.

### start-head {#start-head}

The shape drawn at the start of the link, in place of the plain arrow: `none`, `arrow`, `open`, `triangle`, `diamond`, `diamond-open`, `circle`, `circle-open`, `square`, `square-open`, `cross`, `one`, `only-one`, `zero-or-one`, `many`, `one-or-many` or `zero-or-many`, as in `start-head: diamond-open`. `triangle` is the hollow one, used for inheritance. It wins over [`arrowheads`](#arrowheads) and over the shape the operator gives. See [Head](/learn/what-is-in-a-diagram#head) in Learn.

### end-head {#end-head}

The shape drawn at the far end of the link, with the same choices as [`start-head`](#start-head), as in `end-head: circle-open`. See [Head](/learn/what-is-in-a-diagram#head) in Learn.

### start-head-color {#start-head-color}

The colour of the head at the start, by name or as hex, as in `start-head-color: red`. Without it the head takes the colour of the line. See [Head](/learn/what-is-in-a-diagram#head) in Learn.

### end-head-color {#end-head-color}

The colour of the head at the far end, as [`start-head-color`](#start-head-color), as in `end-head-color: #3b6ea8`. See [Head](/learn/what-is-in-a-diagram#head) in Learn.

### start-head-size {#start-head-size}

How large the head at the start is, in units greater than 0 and up to 5, as in `start-head-size: 1`. It wins over [`arrowSize`](#arrowSize) for this end, so the two ends can differ. See [Head](/learn/what-is-in-a-diagram#head) in Learn.

### end-head-size {#end-head-size}

How large the head at the far end is, as [`start-head-size`](#start-head-size), as in `end-head-size: 0.8`. See [Head](/learn/what-is-in-a-diagram#head) in Learn.

### line {#line}

How the link is drawn: `solid` or `dashed`, as in `line: dashed`. See [Link](/learn/what-is-in-a-diagram#link) in Learn.

### thickness {#thickness}

How thick the link is, in units greater than 0 and up to 5, as in `thickness: 0.4`. The default is 0.1. The old words `thin`, `normal` and `thick` still parse, as 0.12, 0.25 and 0.5 units. See [Link](/learn/what-is-in-a-diagram#link) in Learn.

### from {#from}

Which side of the start Node the link leaves from: `top`, `bottom`, `left` or `right`, with an optional offset along that side, as `from: top 2`. See [Link](/learn/what-is-in-a-diagram#link) in Learn.

```mariner
server a "A"
server b "B"
a --> b [from: top 2]
```

### to {#to}

Which side of the end Node the link arrives at, as [`from`](#from). See [Link](/learn/what-is-in-a-diagram#link) in Learn.

```mariner
server a "A"
server b "B"
a --> b [to: left]
```

### via {#via}

Points the link passes through, as `x,y` pairs in units. See [Link](/learn/what-is-in-a-diagram#link) in Learn.

```mariner
server a "A"
server b "B"
a --> b [via: 4,4 6,4]
```

## Header

The header is a line of the form `%%{ ... }%%` at the top of the block. It applies to the whole diagram.

### renderer {#renderer}

The renderer the diagram is drawn with, by its name. A `renderer` given in [`RenderOptions`](/reference/mariner#RenderOptions) by the page wins over this. See [Renderer](/learn/from-text-to-picture#renderer) in Learn.

```mariner
%%{ renderer: iso-lowpoly }%%
server web "Web"
```

### camera {#camera}

The starting camera, as `panX,panY,zoom,yaw`, with `pitch,roll` after them if the view is tipped or rolled. `zoom` must be above 0. A view can zoom in as far as 64. See [`Camera`](/reference/mariner#Camera). See [Camera](/learn/looking-and-changing#camera) in Learn.

```mariner
%%{ camera: -5,-2,2,20 }%%
server web "Web"
```

### stale-after {#stale-after}

How many seconds a live value can go without an update before it is stale, and drawn grey. See [Stale](/learn/live-data#stale) in Learn.

```mariner
%%{ stale-after: 90 }%%
server web "Web"
```
