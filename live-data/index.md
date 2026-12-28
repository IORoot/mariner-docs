# Live data

To see a server's CPU or a link's bandwidth on your diagram, run `node_exporter` on the machine, and a poller and an update server to carry its readings to the page.

```mariner height=480px
%%{ renderer: standard }%%
server web "Web server"
server db "Database server"
server poller "Poller"
server updates "Update server"
laptop page "Diagram page"

web --> poller : /metrics
db --> poller : /metrics
poller --> updates : POST /update
updates --> page : live values
```

Each machine runs its own `node_exporter`, which answers requests for `/metrics`. The arrows show which way the data flows. Three parts carry the values from a machine to the page:

1. The [poller](/live-data/poller) reads each machine's exporter on a schedule and turns what it reads into values. It is optional: anything that can send a batch can take its place.
2. The [update server](/live-data/update-server) takes the values over HTTP, checks the token, and streams each accepted update to the pages that connect.
3. The page shows the diagram, and applies each update it receives. [Values in a diagram](/live-data/values) says what the diagram does with them.

Each [Link](/learn/what-is-in-a-diagram#link) has its own values, keyed by its id.

The ideas are in [Live data](/learn/live-data) in Learn: a [metric](/learn/live-data#metric), and when a value is [stale](/learn/live-data#stale).

## Try it

Start the playground from the library's repo:

```sh
pnpm dev
```

Open `http://localhost:5173`, and in **[Settings](/learn/what-is-written#setting)**, under **Live data**, switch on **Update server**. Then run each of these in its own terminal, from the [poller](/live-data/poller)'s repo, `mariner-poller`:

```sh
pnpm fake-exporter
pnpm poller examples/poller.yaml
```

The first stands in for a machine's exporter. The second reads it and sends its values to the [update server](/live-data/update-server), which the playground is now running.

Put this in the editor:

```mariner
server web "**Web** server"
database db
web ==> db [id: wan1]
```

Green dots appear within a few seconds.

<video src="/guides/live-values.mp4" poster="/guides/live-values.jpg" aria-label="Selecting a server and ticking cpu and ram, which then show under it and change" controls loop muted playsinline preload="none"></video>

 Select the server or the link to list its metrics, and tick one to show it. Each metric says how long ago it was checked and how long ago its value last changed. The playground remembers the ticks, so they come back after a reload.

## Next

- [Send values](/live-data/send-values) to a diagram without a poller.
- [The poller](/live-data/poller): how it reads a machine, its config file, and what its messages mean.
- [node_exporter](/live-data/node-exporter): the program on each machine that the poller reads, and how the parts fit together.
- [The update server](/live-data/update-server): its settings, its endpoints, and how a page connects to it.
- [Values in a diagram](/live-data/values): batches, up and down, percentages, bandwidth and stale values.
