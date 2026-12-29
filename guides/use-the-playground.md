# Use the playground

The [playground](https://marinerjs.com/playground/) draws a diagram from text, and lets you change it on screen. Every change made on screen is an [Edit](/learn/looking-and-changing#edit), written back into the text, so the text is always the whole record. This guide walks through what is in it. To run it yourself, see [Run the playground locally](/guides/run-the-playground).

![The playground: the sidebar with the diagram's text on the left, and the diagram of an office network on the right](/guides/overview.png)

## Opening Mariner

To start a diagram, click **New** or a template in the welcome modal. It opens the first time you visit, and whenever you come back later.

![The welcome modal, with a New tile, recent diagrams and templates](/guides/welcome.png)

 At the top a diagram types itself and grows. Under that are a **New** tile, your twenty most recently edited diagrams, and the templates. A click on a tile opens that diagram. **Diagrams** in the header opens the same modal again. The X, Escape, or a click outside closes it and leaves the diagram behind it as it was. A reload of the same tab, and a share link, skip the modal.

A diagram is saved in this browser as you edit it. A new diagram, a template and a share link are saved on the first change. Undo and History start again when you switch diagrams.

## The sidebar

The sidebar is where you write, add and inspect things. The diagram beside it redraws as you go.

The sidebar has five tabs, and a button at its edge folds it away.

| Tab      | What it holds                                                                                                |
| -------- | ------------------------------------------------------------------------------------------------------------ |
| Code     | The text of the diagram.                                                                                     |
| Library  | Things to drop onto the diagram: entity types, shapes, connections and templates.                            |
| Infra    | Everything in the diagram as a list, with a search box.                                                      |
| History  | The changes made, so that one can be undone.                                                                 |
| [Settings](/learn/what-is-written#setting) | [Saved diagrams](/learn/from-text-to-picture#saved-diagram), the background, how connections are drawn, how every label looks, the colour themes and when to re-layout.   |

The toolbar holds the renderer list, the **Iso** and **Top** views with **Flip** and **Rotate 90°**, undo and redo, **Pin view**, **Re-centre view** and **Clear**. Cmd-Z (Ctrl-Z elsewhere) undoes, and Cmd-Y or Cmd-Shift-Z redoes. Choosing **from text** in the renderer list draws the diagram with the renderer its text asks for.

## On a small screen

On a phone, switch between the diagram and the sidebar with **Diagram** and **Edit** at the bottom.

<video src="/guides/small-screen.mp4" poster="/guides/small-screen.jpg" aria-label="On a phone: tapping Edit shows the sidebar, then the Library tab, then Diagram returns to the diagram" controls loop muted playsinline preload="none"></video>

Where there isn't room for the sidebar beside the diagram, as on a phone, the playground shows one pane at a time. Two buttons at the bottom of the screen switch between them:

- **Diagram** is the pane you start in. It holds the diagram, with the toolbar above it.
- **Edit** holds the sidebar at full width, with its five tabs.

Switching keeps your text, the tab you were on and your view of the diagram. In the Library, tap a tile to add it, as a touch drag scrolls the list.

This happens in a window less than 768 pixels wide, or less than 1024 wide and 512 high, such as a phone on its side. In a larger window both panes are shown, with the sidebar as you left it.

## Moving around

Drag to pan, scroll to zoom, and right-drag to orbit.

<video src="/guides/moving-around.mp4" poster="/guides/moving-around.jpg" aria-label="A diagram being panned, zoomed and orbited, then re-centred" controls loop muted playsinline preload="none"></video>

| Do                         | To                                                                               |
| -------------------------- | -------------------------------------------------------------------------------- |
| Drag                       | Pan the view.                                                                    |
| Cmd-drag or right-drag     | Orbit: sideways spins the diagram, up and down tips it.                          |
| Ctrl-drag up or down       | Roll the view.                                                                   |
| Scroll, or pinch           | Zoom. The view can zoom in as far as 64 times, and out to a tenth.               |
| Shift-drag                 | Draw a box to select the objects in it.                                          |
| Cmd-click, or Ctrl-click   | Add an object to the selection, or take it out.                                  |

Orbit, roll and zoom turn about the selected object, or about whatever is under the pointer when nothing is selected. **Rotate 90°** turns the isometric view a quarter turn.

## The Top view and Flip

**Top** looks straight down on the diagram.

<video src="/guides/top-and-flip.mp4" poster="/guides/top-and-flip.jpg" aria-label="Switching from the isometric view to Top, flipping the objects, going back to Iso and rotating a quarter turn" controls loop muted playsinline preload="none"></video>

 **Flip** appears only there, and it tips every object so that its front, with its icon, faces up, which makes the icons readable on a plan. Flip is a way of looking, so it is never written into the text, and it ends when the camera leaves the top view. [Objects](/learn/what-is-in-a-diagram#object) cannot be moved while they are flipped, and platforms never flip. A few entity types do not read when tipped, such as the cylinder, the tube, the wedge and the pyramid, and they stay upright. Their `flips` setting is `false`: see [`EntityType`](/reference/mariner#EntityType).

**Pin view** writes the camera into the header, and `collapsed` onto the platforms that are closed, so that the diagram opens the same way next time. **Re-centre view** puts the starting angle and zoom back.

## The Library

Drag a tile from the Library onto the diagram to add it.

![The Library tab, with tiles for six kinds of connection](/guides/library.png)

The tiles are in sections, in this order: **Templates**, **[Connections](/learn/what-is-in-a-diagram#connection)**, Standard, Devices, Shapes, Providers (Azure, AWS and Google Cloud), Software, and Languages, with a section for each programming language. Standard, Shapes and Connections start open. A search box finds a tile by name.

Drag a tile onto the ground, or onto a platform to put it inside, and a line is added to the text. Drop one onto a **Nestable** object, such as MySQL, to put it inside: the object becomes a platform. Clicking a tile, or pressing Enter or Space on it, adds it at the centre of the diagram instead. A tile marked **Nestable** can [hold other things](/syntax/platforms#nestable-types).

<video src="/guides/drop-onto-nestable.mp4" poster="/guides/drop-onto-nestable.jpg" aria-label="A database tile dragged onto a MySQL object, which becomes a platform with the database on it" controls loop muted playsinline preload="none"></video>

**Connections** has six lines: a plain arrow, a dotted arrow, a heavy arrow, a two-way arrow, a line with no arrow, and a red arrow. Dropping one writes a line 8 units long, centred under the drop.

**Templates** are starting points:

- A home network, small homelab, small web business, medium business, large business and office building.
- Kubernetes cluster, Docker infrastructure and Nomad.
- Web server, three-tier web, microservices, serverless API, CI/CD pipeline, site-to-site VPN and data centre rack.
- AWS, Azure and Google Cloud applications.
- LAMP stack and Shop code, which [open each other](/reference/block-language#opens).

Loading one starts a new diagram from that template, and leaves the diagram you had open as it was.

**Clear** takes every object and connection away and keeps the header. It asks first, and it is one step to undo.

## Large diagrams

A large diagram takes longer to lay out. The last picture stays on screen, with a note, until the new one is ready, and edits made meanwhile are applied in order. An edit that can no longer be applied is left out, and the status line says so.

## Drawing connections

Drag from one of an object's dots to draw a connection from it. The dots show when the pointer is over the object.

<video src="/guides/draw-connection.mp4" poster="/guides/draw-connection.jpg" aria-label="Dragging from a server's dot to a database draws a connection and writes it into the text" controls loop muted playsinline preload="none"></video>

 A connection need not join two objects: its ends can be points on the ground, as written in [loose ends](/syntax/links#loose-ends).

Clicking empty ground starts a line only if **Draw on the background** is on in Settings, under Config. It is off until you turn it on. With it on, one click starts the line and a second ends it. **Press-drag-release** lets you press, drag and let go instead. Holding Shift or Cmd on the background does not start a line, because those draw a selection box.

A press on the body of a line selects it. A straight connection with both ends on the ground moves as a whole when you drag its middle. Its ends, and the corners of any other connection, are dragged by their handles. If you delete an object, the connections that were on it stay, with their ends on the side the line met.

## Changing what is selected

Select an object or a connection and its properties appear.

![A selected server, with its type, id and label on the right and its live values below](/guides/properties.png)

 For an object these are its id, label, entity type and colours. Changing the type keeps the rest.

A connection's properties are set out in sections:

- Its label, operator, line style, colour and thickness.
- Its heads: the shape, colour and size of each end, and one size for both. See [Ends](/syntax/links#ends).
- Its outline: the colour and how solid it is, or none. See [Outline](/syntax/links#outline).
- Its traffic: the pattern, colour, opacity and width. See [traffic](/syntax/traffic).

Each change is written into the text as an edit, and the rest of the text is left as it was: see [Editing](/syntax/editing).

Cmd-C and Cmd-V copy and paste what is selected. A copy lands two units to the right, with the same text, look and colours. A copy of a connection that joins objects is offset two units too, so that it can be seen.

## The Infra tab

To see every node, connection and live value at once, open **Infra**.

![The Infra tab in a widened sidebar, with columns for up, uptime, cpu, ram, disks and bandwidth](/guides/infra-live.png)

The Infra tab is two tables: the nodes, then the connections. Each row starts with a picture and the id. [Nodes](/learn/what-is-in-a-diagram#node) have columns for the label and for the platform they are **Inside**, and connections for the label, **From** and **To**. Once a row has live values, **Checked** and **Updated** say how long ago any of its readings last arrived and last changed. Every live value that has arrived has a column of its own, with its values coloured as on the diagram.

- Click a header to sort by it: ascending, then descending, then back to the order of the text.
- **Columns** switches any column but the id on or off. `bw-up` and `bw-down` start off.
- Click an id or a label to edit it. Giving a connection a new id writes `[id: …]` into the text, and live values are then sent to the new id.
- Click elsewhere on a row to select it, and double-click to go to it. The search box filters by id, type or label.

The table scrolls both ways. The header stays in view, and so do the picture and id when the sidebar is wide enough to show other columns beside them. The browser remembers the columns and the sort.

## Auto arrange

To tidy a diagram, open **Infra**, click **[Auto arrange](/learn/looking-and-changing#auto-arrange)**, and pick a layout. The menu stays open, so you can try another, and each one is a single step to undo.

<video src="/guides/auto-arrange.mp4" poster="/guides/auto-arrange.jpg" aria-label="An untidy diagram is arranged horizontally, vertically, as a tree and in a grid from the Auto arrange menu" controls loop muted playsinline preload="none"></video>

| Pick | To place objects |
| --- | --- |
| Horizontal | Along the connections, in one direction across the ground. |
| Vertical | Along the connections, in the other direction. |
| Tree | With parents above children, by the direction of the connections. |
| Grid | In rows and columns, in the order of the text. |
| Change spacing only | Where they are now, with only the gaps changed. |

- **What it moves**: the whole diagram, or only what is selected. With one platform selected, it arranges what is on it. The top of the menu says which.
- **Spacing** is the least gap between things, from 2 to 100 units. Moving the slider changes nothing until you pick a layout.
- **What stays**: what each object stands on, and what it is connected to. Connections you shaped by hand lose their corners if an object on them moves.

Auto arrange replaces places you set by dragging. A [re-layout](/learn/looking-and-changing#re-layout) doesn't.

## Import, export and share

Save or send a diagram with **Import**, **Export** and **Share**.

All three are in Settings, under **Files**.

### Import

Turns a Mermaid flowchart into a diagram, or opens your files. What you import opens as a new diagram, and the one you had open is left as it was.

![The Import window, with a Mermaid flowchart pasted into it](/guides/import-mermaid.png)

**A Mermaid flowchart**: paste it and click **Import**. You can paste a whole Markdown page, and each `mermaid` block in it becomes a diagram.

- Each node becomes its [flat shape](/syntax/entity-types#flat-shapes), or the thing its label names, such as Redis or a load balancer.
- Subgraphs become platforms. Lines keep their style, ends and labels.
- Colours, links to pages and direction are left out.
- Only flowcharts can be imported: those that start with `flowchart` or `graph`. If a line can't be read, the window says which, and keeps your text.

**Files**: click **Choose files…** for `.mariner` files, and Markdown files whose `mariner` blocks each become a diagram.

### Export

Opens a window with two tabs.

![The Export window, previewing a picture of the diagram](/guides/export.png)

 **[Picture](/learn/from-text-to-picture#picture)** previews what you will get, and saves it as:

| Format | Good for                                                                                     |
| ------ | -------------------------------------------------------------------------------------------- |
| PNG    | An exact copy.                                                                               |
| JPEG   | A small file that opens anywhere.                                                            |
| WebP   | A smaller file for a web page. Some browsers can't make one.                                 |
| PDF    | Printing. One page, the shape of the diagram, holding a JPEG.                                |
| SVG    | Enlarging without blur, or editing in a design tool. Shapes are vectors and labels are text. |

- **Area** is the whole diagram, from the angle you are looking at it, or just what is on screen.
- **Size** is 1×, 2× or 4×. Sizes your browser can't draw are switched off. It doesn't apply to an SVG, which scales to any size.
- **Quality** trades looks for a smaller file, in a JPEG, WebP or PDF. It doesn't apply to a PNG or an SVG.

**Code** saves this diagram as a `.mariner` file, or all your diagrams as one Markdown file, which Import can restore.

### Share

Copies a [share link](/learn/from-text-to-picture#share-link) to the diagram as it is now. Whoever opens it gets their own copy to edit, with the same name and look. The link can't be changed or taken back once sent, and your later edits don't reach it. The background is a setting of your browser, so it isn't in the link.

The link always opens the public playground, even if you copied it from one that you run yourself. A diagram whose text is over 2 MB is too long for a link. Use Export for that.

## Settings

![The Settings tab, with the Files and Config sections open](/guides/settings.png)

- **Files** has [Import, Export and Share](#import-export-and-share), and lists every [saved diagram](/learn/from-text-to-picture#saved-diagram) as a pictured tile, with rename, duplicate and delete.
- **Config** holds the performance panel, animation, [re-layout](/learn/looking-and-changing#re-layout) and the connection drawing settings above.
- **Background** sets the colour behind the diagram or a ground texture: grass, fields, sea, sand, forest, snow or tarmac. A grid of lines, dots, crosses or triangles can go on top. These are the [`Backdrop`](/reference/mariner#Backdrop) options.
- **MCP**, only under [`pnpm dev`](/guides/run-the-playground), starts and stops the [MCP server](/agents/connect-over-mcp), changes its port, and shows, copies or replaces its token.
- **All labels** sets the style, font, size, colours and position of every label at once, written into the header. Where the browser allows it, the font menu can list the fonts installed on your machine. It asks permission once, loads them when you ask, and bundles nothing. A font only shows where it is installed.
- **Live data label** sets how live values are laid out under every label. See [Lay out the values](/live-data/values#lay-out-the-values).
- **[Platforms](/learn/what-is-in-a-diagram#platform)** sets how thick platforms are, and how round their corners are.
- **[Colour themes](/learn/kinds-of-thing#colour-theme)** keep sets of colours to paint objects with, and **Reset all objects to default** takes every object's own colours away.
- **Live data**, only under [`pnpm dev`](/guides/run-the-playground), switches the [update server](/live-data/update-server) on and off, and says when values last arrived. Which values are ticked on each object and connection is remembered by the browser.
- **Keyboard** lists the [shortcuts](#keyboard-shortcuts).

Each section remembers whether it was open.

## Keyboard shortcuts

Use Ctrl in place of Cmd on Windows and Linux.

| Keys | What they do |
| --- | --- |
| Cmd-click | Adds to the selection, or takes away from it. |
| Cmd-A | Selects everything. |
| Arrow keys | Move what is selected by one unit. With Shift, by four. |
| Cmd-C, then Cmd-V | Copies the selected node, and pastes it two units to the side. |
| Delete or Backspace | Removes what is selected. |
| Cmd-Z | Undoes. Cmd-Shift-Z or Cmd-Y redoes. |
| Escape | Stops drawing a line. |
| P | Shows or hides the performance meter. |

## Icons

A node's icon can be a name the host has registered, or the logo of a service. The icon picker offers the logos on [simpleicons.org](https://simpleicons.org), and writes the one you pick as an address, as described in [icons from a URL](/syntax/icons#icons-from-a-url).

## An AI in the tab

The playground serves an MCP endpoint, and a tab that can be driven shows an **AI** button, which flashes on each change an AI makes. Click it to disconnect that tab until you reload. See [Connect an AI to the playground over MCP](/agents/connect-over-mcp).
