# Use the playground

The [playground](https://ioroot.github.io/mariner-docs/playground/) draws a diagram from text, and lets you change it on screen. Every change made on screen is written back into the text, so the text is always the whole record. This guide walks through what is in it. To run it yourself, see [Run the playground locally](/guides/run-the-playground).

## The sidebar

The sidebar has five tabs, and a button at its edge folds it away.

| Tab      | What it holds                                                                                                |
| -------- | ------------------------------------------------------------------------------------------------------------ |
| Code     | The text of the diagram.                                                                                     |
| Library  | Things to drop onto the diagram: entity types, shapes, connections and templates.                            |
| Infra    | Everything in the diagram as a list, with a search box.                                                      |
| History  | The changes made, so that one can be undone.                                                                 |
| [Settings](/learn/what-is-written#setting) | The background, how connections are drawn, how every label looks, the colour themes and when to re-layout.   |

Above the diagram are **Undo** and **Redo**, **Export PNG**, the **Iso** and **Top** views with **Flip** and **Rotate 90°**, **Save view**, **Reset view** and **Clear**. Cmd-Z (Ctrl-Z elsewhere) undoes, and Cmd-Y or Cmd-Shift-Z redoes. **Reset** puts the diagram back to the renderer its text asks for.

## Moving around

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

**Top** looks straight down on the diagram. **Flip** appears only there, and it tips every object so that its front, with its icon, faces up, which makes the icons readable on a plan. Flip is a way of looking, so it is never written into the text, and it ends when the camera leaves the top view. [Objects](/learn/what-is-in-a-diagram#object) cannot be moved while they are flipped, and platforms never flip. A few entity types do not read when tipped, such as the cylinder, the tube, the wedge and the pyramid, and they stay upright. Their `flips` setting is `false`: see [`EntityType`](/reference/mariner#EntityType).

**Save view** writes the camera into the header, and `collapsed` onto the platforms that are closed, so that the diagram opens the same way next time.

## The Library

The Library tab holds tiles for each entity type, grouped by kind. Drag one onto the ground, or onto a platform to put it inside, and a line is added to the text.

Under Shapes there is a **[Connections](/learn/what-is-in-a-diagram#connection)** group of six lines: a plain arrow, a dotted arrow, a heavy arrow, a two-way arrow, a line with no arrow, and a red arrow. Dropping one writes a line 8 units long, centred under the drop.

A **Templates** group holds pictured starting points: Docker, a home network, a homelab, Kubernetes, and a small web business, a medium business and a large business. Loading one replaces the text. If you have edited the text it asks first, it is one step to undo, and it keeps the renderer you chose.

**Clear** takes every object and connection away and keeps the header. It is one step to undo.

## Drawing connections

Drag from an object to draw a connection from it. A connection need not join two objects: its ends can be points on the ground, as written in [loose ends](/syntax/links#loose-ends).

Clicking empty ground starts a line only if **Draw on the background** is on in Settings, under Diagram. It is off until you turn it on. With it on, one click starts the line and a second ends it. **Press-drag-release** lets you press, drag and let go instead. Holding Shift or Cmd on the background does not start a line, because those draw a selection box.

A press on the body of a line selects it. A straight connection with both ends on the ground moves as a whole when you drag its middle. Its ends, and the corners of any other connection, are dragged by their handles. If you delete an object, the connections that were on it stay, with their ends on the side the line met.

## Changing what is selected

Select an object or a connection and its properties appear. For an object these are its id, label, entity type and colours. Changing the type keeps the rest.

A connection's properties are set out in sections:

- Its label, operator, line style, colour and thickness.
- Its heads: the shape, colour and size of each end, and one size for both. See [Ends](/syntax/links#ends).
- Its outline: the colour and how solid it is, or none. See [Outline](/syntax/links#outline).
- Its traffic: the pattern, colour, opacity and width. See [traffic](/syntax/traffic).

Each change is written into the text as an edit, and the rest of the text is left as it was: see [Editing](/syntax/editing).

Cmd-C and Cmd-V copy and paste what is selected. A copy lands two units to the right, with the same text, look and colours. A copy of a connection that joins objects is offset two units too, so that it can be seen.

## The Infra tab

The Infra tab is two tables: the nodes, then the connections. Each row starts with a picture and the id. [Nodes](/learn/what-is-in-a-diagram#node) have columns for the label and for the platform they are **Inside**, and connections for the label, **From** and **To**. Every live value that has arrived has a column of its own, with its values coloured as on the diagram.

- Click a header to sort by it: ascending, then descending, then back to the order of the text.
- **Columns** switches any column but the id on or off. `bw-up` and `bw-down` start off.
- Click an id or a label to edit it. Giving a connection a new id writes `[id: …]` into the text, and live values are then sent to the new id.
- Click elsewhere on a row to select it, and double-click to go to it. The search box filters by id, type or label.

The table scrolls both ways. The header stays in view, and so do the picture and id when the sidebar is wide enough to show other columns beside them. The browser remembers the columns and the sort.

## Settings

- **Background** sets the colour behind the diagram or a ground texture: grass, fields, sand, forest, snow or tarmac. A grid of lines, dots, crosses or triangles can go on top. These are the [`Backdrop`](/reference/mariner#Backdrop) options.
- **Diagram** also holds the connection drawing settings above.
- **MCP**, only under [`pnpm dev`](/guides/run-the-playground), starts and stops the [MCP server](/agents/connect-over-mcp), changes its port, and shows, copies or replaces its token.
- **All labels** sets the font, size, colours and position of every label at once, written into the header. Where the browser allows it, the font menu can list the fonts installed on your machine. It asks permission once, loads them when you ask, and bundles nothing. A font only shows where it is installed.
- **[Colour themes](/learn/kinds-of-thing#colour-theme)** keep sets of colours to paint objects with, and **Reset all objects to default** takes every object's own colours away.
- **[Re-layout](/learn/looking-and-changing#re-layout)** places the objects again, either now or automatically once you stop typing.
- **Live data**, only under [`pnpm dev`](/guides/run-the-playground), switches the [update server](/live-data/update-server) on and off, and says when values last arrived. Which values are ticked on each object and connection is remembered by the browser.

Each section remembers whether it was open.

## Icons

A node's icon can be a name the host has registered, or the logo of a service. The icon picker offers the logos on [simpleicons.org](https://simpleicons.org), and writes the one you pick as an address, as described in [icons from a URL](/syntax/icons#icons-from-a-url).

## An AI in the tab

The playground serves an MCP endpoint, and a tab that can be driven shows an **AI** button, which flashes on each change an AI makes. Click it to disconnect that tab until you reload. See [Connect an AI to the playground over MCP](/agents/connect-over-mcp).
