---
aside: false
description: What Mariner does. The 20 best features, each with a short video, then a table of every feature.
---

# Key features

Mariner turns a few lines of text into a 3D diagram that shows live data. These are its 20 best features, each with a short video. [Every feature](#every-feature) is listed below them.

To try it now, open the [playground](https://marinerjs.com/playground/). There is nothing to install.

## The top 20

<div class="top-features">

| Feature | See it |
| --- | --- |
| <span class="number">01</span> <strong>Write text, get a 3D diagram</strong> <span class="about">Each line is a thing or a connection. The layout is worked out for you, so there is nothing to line up. The text sits in Git like the rest of your code.</span> [How it works](/learn/from-text-to-picture) | <video src="/guides/feature-text.mp4" poster="/guides/feature-text.jpg" aria-label="Lines are typed one at a time, and a cloud, a firewall, a server and a database appear and connect" controls loop muted playsinline preload="none"></video> |
| <span class="number">02</span> <strong>See live data on the diagram</strong> <span class="about">CPU, memory, disk and bandwidth show on the things they belong to, and turn green, amber or red as they change.</span> [Live data](/live-data/) | <video src="/guides/feature-live.mp4" poster="/guides/feature-live.jpg" aria-label="CPU and memory bars on four machines change, and two of them go from green to amber to red" controls loop muted playsinline preload="none"></video> |
| <span class="number">03</span> <strong>Split a big diagram into levels and layers</strong> <span class="about">Give each floor, building or site its own level. Then give network, power and security a layer each, so their lines never tangle. Click the stack in the corner to switch.</span> [Levels and layers](/learn/what-is-in-a-diagram#level) | <video src="/guides/feature-levels.mp4" poster="/guides/feature-levels.jpg" aria-label="Clicking the plates in the corner switches between floors, and between network, power and security" controls loop muted playsinline preload="none"></video> |
| <span class="number">04</span> <strong>Let an AI draw it</strong> <span class="about">Connect Claude, or any AI tool that speaks MCP. It writes the diagram in your tab while you watch, and one undo takes a change back.</span> [Connect an AI](/agents/connect-over-mcp) | <video src="/guides/feature-ai.mp4" poster="/guides/feature-ai.jpg" aria-label="Two web servers, a database and a cache are added over MCP, and the AI button flashes on each change" controls loop muted playsinline preload="none"></video> |
| <span class="number">05</span> <strong>Change the whole look with one word</strong> <span class="about">There are 12 looks, from clean and minimal to pixel art, storybook and sci-fi. The diagram stays the same.</span> [See all 12](/renderers/) | <video src="/guides/feature-looks.mp4" poster="/guides/feature-looks.jpg" aria-label="One homelab diagram drawn in each of the 12 renderers in turn" controls loop muted playsinline preload="none"></video> |
| <span class="number">06</span> <strong>Draw with the mouse, and the text keeps up</strong> <span class="about">Drag, connect, resize and recolour on screen. Each change is written back into the text, and the rest is left as you wrote it.</span> [Editing](/syntax/editing) | <video src="/guides/feature-edit.mp4" poster="/guides/feature-edit.jpg" aria-label="A database and a server are dragged to new places, and their positions change in the text" controls loop muted playsinline preload="none"></video> |
| <span class="number">07</span> <strong>Spot what is down</strong> <span class="about">A machine that stops answering turns red where it stands, so you see what it is connected to.</span> [Up and down](/live-data/values#up-and-down) | <video src="/guides/feature-down.mp4" poster="/guides/feature-down.jpg" aria-label="A database turns red when it goes down, and goes back to normal when it is up again" controls loop muted playsinline preload="none"></video> |
| <span class="number">08</span> <strong>593 things to draw, ready made</strong> <span class="about">AWS, Azure and Google Cloud, servers and network gear, Raspberry Pis, databases, software and code. Search, then drag.</span> [Every type](/syntax/entity-types) | <video src="/guides/feature-library.mp4" poster="/guides/feature-library.jpg" aria-label="The Library is searched for AWS, Azure and Raspberry Pi, and a Raspberry Pi is dragged onto the diagram" controls loop muted playsinline preload="none"></video> |
| <span class="number">09</span> <strong>Turn it round, because it is really 3D</strong> <span class="about">Pan, zoom and orbit, or look straight down for a plan.</span> [Moving around](/guides/use-the-playground#moving-around) | <video src="/guides/feature-3d.mp4" poster="/guides/feature-3d.jpg" aria-label="A diagram is spun round, zoomed, and seen from straight above" controls loop muted playsinline preload="none"></video> |
| <span class="number">10</span> <strong>Put it on your own page</strong> <span class="about">One npm package draws live diagrams in plain HTML, React, Astro, Docusaurus or Markdown. Readers can move around in them.</span> [Quick start](/quick-start/) | <video src="/guides/feature-embed.mp4" poster="/guides/feature-embed.jpg" aria-label="A web page is scrolled to a diagram, which is then turned round with the mouse" controls loop muted playsinline preload="none"></video> |
| <span class="number">11</span> <strong>Tidy up in one click</strong> <span class="about">Auto arrange lays a messy diagram out across, down, as a tree or in a grid.</span> [Auto arrange](/guides/use-the-playground#auto-arrange) | <video src="/guides/auto-arrange.mp4" poster="/guides/auto-arrange.jpg" aria-label="An untidy diagram is arranged horizontally, vertically, as a tree and in a grid" controls loop muted playsinline preload="none"></video> |
| <span class="number">12</span> <strong>See what depends on what</strong> <span class="about">Click anything, and all that it isn't connected to fades away.</span> [Selecting](/guides/use-the-playground#changing-what-is-selected) | <video src="/guides/feature-focus.mp4" poster="/guides/feature-focus.jpg" aria-label="Clicking a server, a database and a load balancer in turn fades everything each one is not connected to" controls loop muted playsinline preload="none"></video> |
| <span class="number">13</span> <strong>Open the detail, or hide it</strong> <span class="about">Put servers in subnets, subnets in clouds. Double-click a platform to close it to one block, and again to open it.</span> [Platforms](/syntax/platforms) | <video src="/guides/feature-nesting.mp4" poster="/guides/feature-nesting.jpg" aria-label="Two subnets close to a single block each, then open again" controls loop muted playsinline preload="none"></video> |
| <span class="number">14</span> <strong>Watch the traffic flow</strong> <span class="about">Eight moving patterns show which way data goes. Each line can have its own colour, width and opacity.</span> [Traffic](/syntax/traffic) | <video src="/guides/feature-traffic.mp4" poster="/guides/feature-traffic.jpg" aria-label="Eight lines, each with a different moving pattern: pulses, comet, gradient, dashes, packets, chevrons, dots and pixels" controls loop muted playsinline preload="none"></video> |
| <span class="number">15</span> <strong>Bring your Mermaid flowcharts</strong> <span class="about">Paste one in and it becomes a Mariner diagram, with each shape, line and label kept.</span> [Import](/guides/use-the-playground#import) | <video src="/guides/feature-mermaid.mp4" poster="/guides/feature-mermaid.jpg" aria-label="A Mermaid flowchart is pasted into the Import window and drawn as a Mariner diagram" controls loop muted playsinline preload="none"></video> |
| <span class="number">16</span> <strong>Draw more than servers</strong> <span class="about">Use the same few rules for flowcharts, database tables, code and software stacks.</span> [Draw a database](/guides/draw-a-database) | <video src="/guides/feature-kinds.mp4" poster="/guides/feature-kinds.jpg" aria-label="A flowchart, database tables, a code module and a software stack, one after another" controls loop muted playsinline preload="none"></video> |
| <span class="number">17</span> <strong>Click from one diagram into the next</strong> <span class="about">Link the network to the software on it, and the software to its code.</span> [Link diagrams](/guides/link-diagrams-together) | <video src="/guides/feature-linked.mp4" poster="/guides/feature-linked.jpg" aria-label="Clicking a label on a software stack opens a diagram of the code, and another click goes back" controls loop muted playsinline preload="none"></video> |
| <span class="number">18</span> <strong>Read it all as a table</strong> <span class="about">The Infra tab lists every part, with its live values. Sort by CPU to find the busiest machine.</span> [The Infra tab](/guides/use-the-playground#the-infra-tab) | <video src="/guides/feature-infra.mp4" poster="/guides/feature-infra.jpg" aria-label="The Infra tab lists every machine with its live values, and is sorted by CPU" controls loop muted playsinline preload="none"></video> |
| <span class="number">19</span> <strong>Start from a finished diagram</strong> <span class="about">21 templates, from a home network to Kubernetes, AWS and an office building.</span> [See the templates](/guides/start-from-a-template) | <video src="/guides/feature-templates.mp4" poster="/guides/feature-templates.jpg" aria-label="The templates are scrolled through, and the AWS one is opened" controls loop muted playsinline preload="none"></video> |
| <span class="number">20</span> <strong>Save it, or send a link</strong> <span class="about">Export a PNG, JPEG, WebP, PDF or SVG. Or copy a link that opens the diagram, with no account needed.</span> [Export and share](/guides/use-the-playground#export) | <video src="/guides/feature-export.mp4" poster="/guides/feature-export.jpg" aria-label="The Export window switches between JPEG, SVG and PNG, then to four times the size" controls loop muted playsinline preload="none"></video> |

</div>

## Every feature

Each name links to the page that explains it.

### Writing a diagram

| Feature | What it does |
| --- | --- |
| [Plain text format](/syntax/) | A thing is `server web "Web"`, a connection is `web --> db`. |
| [Automatic layout](/syntax/placement) | Things are placed, and lines routed round them, without coordinates. |
| [Exact placement](/syntax/placement) | Set a position, or place one thing beside another with a gap. Nudge, raise, rotate and resize it. |
| [Errors that name the line](/syntax/errors) | A mistake shows a message with its line. |
| [Whole-diagram settings](/syntax/header) | One line at the top sets the look, camera and label style for everything. |
| [Comments](/syntax/statements#comments) | Leave notes in the text that aren't drawn. |

### Levels and layers

| Feature | What it does |
| --- | --- |
| [Levels](/learn/what-is-in-a-diagram#level) | Floors, buildings or sites in one diagram, each with its own things and connections. |
| [Layers](/learn/what-is-in-a-diagram#layer) | Several sets of connections over the same things, such as network and power, shown one at a time. |
| [The level switcher](/learn/what-is-in-a-diagram#level) | A small stack of plates in the corner shows every level and layer. Click one to go to it. |

### Things to draw

| Feature | What it does |
| --- | --- |
| [General infrastructure](/syntax/entity-types#objects) | Servers, containers, databases, queues, firewalls, load balancers and more. |
| [Cloud products](/syntax/entity-types#azure) | 46 for Azure, 40 for AWS and 35 for Google Cloud. |
| [Devices](/syntax/entity-types#devices) | Phones, laptops, Macs, Raspberry Pis, printers and network gear. |
| [Software](/syntax/entity-types#software) | MySQL, nginx, Docker, Kubernetes, Grafana and many more. |
| [Code](/guides/draw-the-layout-of-code) | Classes, functions, modules and their parts, in 20 languages. |
| [Flowchart shapes](/syntax/entity-types#flat-shapes) | 52 flat shapes, one for each of Mermaid's. |
| [Platforms](/syntax/platforms) | Zones, regions, VPCs, subnets, racks and clusters that hold other things. |
| [Things that become platforms](/syntax/platforms#nestable-types) | Drop a database into MySQL, and MySQL opens up to hold it. |
| [One thing in two places](/syntax/platforms#also-in) | A server can stand on more than one platform. |
| [Text on the ground](/syntax/entity-types#text) | Headings and notes that lie flat beside what they describe. |

### Connections

| Feature | What it does |
| --- | --- |
| [Line styles](/syntax/links#operators) | Solid, dashed, thick, one-way, two-way or plain. |
| [17 kinds of end](/syntax/links#ends) | Arrows, diamonds, circles, crosses and database markers, set for each end. |
| [Database relationships](/syntax/links#relationship-operators) | Mermaid's crow's foot operators, such as `\|\|--o{`. |
| [Routes shaped by hand](/syntax/links#routes) | Drag a corner, or give the points a line passes through. |
| [Loose ends](/syntax/links#loose-ends) | A line can start or end on empty ground. |
| [Moving traffic](/syntax/traffic) | Eight patterns, with their own colour, width and opacity. |

### How it looks

| Feature | What it does |
| --- | --- |
| [12 looks](/renderers/) | Switch between them at any time. |
| [Your own colours](/syntax/colours) | Set the body, accent and light of each thing, by name or hex, with opacity. |
| [Colour themes](/learn/kinds-of-thing#colour-theme) | Save a set of colours and paint with it. |
| [Icons and logos](/syntax/icons) | Put an icon on any face, including thousands of brand logos from Simple Icons. |
| [Rich labels](/guides/set-how-a-diagram-looks#text-on-a-node-or-link) | Several lines, bold, colour, HTML, any font, and links. |
| [Callout labels](/reference/block-language#text-style) | Lift a label clear of its object, with a dotted line down to it. |
| [Platform shape](/reference/block-language#platform-depth) | Set how thick a platform is and how round its corners are. |
| [Grounds and grids](/guides/use-the-playground#settings) | Stand it on grass, sea, sand, snow and more, with lines, dots or crosses on top. |

### Live data

| Feature | What it does |
| --- | --- |
| [Any metric you like](/live-data/values) | CPU, memory, disk and uptime, or any number of your own. |
| [Colour by threshold](/live-data/values#percentages) | Green, amber and red, at limits you can change for each thing. |
| [Bandwidth on lines](/live-data/values#bandwidth) | A busy line is drawn thicker, and takes the colour of its load. |
| [Old values go grey](/live-data/values#stale) | A value that stops arriving doesn't pass for a current one. |
| [Your own layout](/live-data/values#lay-out-the-values) | Show values as a table, bars, chips or your own HTML. |
| [A poller for your machines](/live-data/poller) | Reads `node_exporter` on Linux and macOS, and `windows_exporter` on Windows. |
| [Send values from anything](/live-data/send-values) | One HTTP request updates the diagram. |

### The playground

| Feature | What it does |
| --- | --- |
| [Nothing to install](/guides/use-the-playground) | It runs in the browser, and saves your diagrams there. |
| [Works on a phone](/guides/use-the-playground#on-a-small-screen) | Swap between the diagram and the editor with one tap. |
| [Undo and history](/guides/use-the-playground#the-sidebar) | Go back through the changes you made. |
| [Edit many at once](/guides/use-the-playground#moving-around) | Select with a box or Cmd-click, then move, copy or delete. |
| [Keyboard shortcuts](/guides/use-the-playground#keyboard-shortcuts) | Move, copy, delete, undo and select all. |
| [Pin a view](/guides/use-the-playground#the-top-view-and-flip) | Save the angle and zoom that a diagram opens at. |
| [Pictures up to 4×](/guides/use-the-playground#export) | PNG, JPEG, WebP, PDF, or SVG with real text. |
| [Back up everything](/guides/use-the-playground#export) | Save all your diagrams as one Markdown file, and import it again. |
| [Run it yourself](/guides/run-the-playground) | With Node.js, or one Docker command. |

### Working with AI

| Feature | What it does |
| --- | --- |
| [19 tools over MCP](/agents/mcp-tools) | Read, write, look at and move around a diagram. |
| [It can see its work](/agents/mcp-tools) | The AI can take a picture of the diagram and check it. |
| [You stay in charge](/agents/connect-over-mcp) | Disconnect a tab with one click. An AI can't delete a file, or save text that doesn't parse. |

### For developers

| Feature | What it does |
| --- | --- |
| [JavaScript API](/api/javascript) | Draw, change, listen, move the camera and save pictures from code, with TypeScript types. |
| [Markdown plugins](/quick-start/remark) | For remark and markdown-it. |
| [Editing on your page](/api/javascript#let-people-edit) | Let your readers change a diagram, and get the new text. |
| [Layout at build time](/guides/speed-up-large-diagrams) | Work the layout out once, so that a big diagram shows sooner. |
| [Your own types and icons](/extend/entity-types) | Add things of your own, even from MagicaVoxel models. |
| [Your own look](/extend/write-a-renderer) | Write a renderer. |
| [Safe with strangers' text](/api/javascript#diagrams-from-people-you-don-t-trust) | Labels are cleaned, so they can't run a script. |
| [Respects reduced motion](/guides/make-diagrams-accessible) | Nothing moves for readers who ask for less motion. |
| [Free and open source](https://github.com/IORoot/mariner.js) | MIT licensed, on GitHub. |

### Works with

| Feature | What it does |
| --- | --- |
| [Grafana](https://ioroot.github.io/mariner-grafana/) | A panel that shows your metrics on a map of your infrastructure. |
| [Obsidian](https://ioroot.github.io/mariner-obsidian/) | Draws the diagrams in your notes. |
| [Terraform, Docker Compose and Kubernetes](https://ioroot.github.io/mariner-importer/) | The importer turns your files into diagrams. |
| [Any web page](https://ioroot.github.io/mariner-viewer/) | The viewer shows a diagram file with a single script. |
