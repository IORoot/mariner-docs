# Live data

A diagram can show values that change while it is on screen: a server's CPU, or a link's bandwidth. Three parts carry them from a machine to the page:

1. The [poller](/live-data/poller) reads each machine's exporter on a schedule and turns what it reads into values. It is optional: anything that can send a batch can take its place.
2. The [update server](/live-data/update-server) takes the values over HTTP, checks the token, and streams each accepted update to the pages that connect.
3. The page shows the diagram, and applies each update it receives. [Values in a diagram](/live-data/values) says what the diagram does with them.

Each [Link](/learn/what-is-in-a-diagram#link) has its own values, keyed by its id. A [branch](/syntax/links#branches) has an id of its own, so a leg can carry its own bandwidth and is not derived from its parent.

The ideas are in [Live data](/learn/live-data) in Learn: a [metric](/learn/live-data#metric), and when a value is [stale](/learn/live-data#stale).

## Try it

From the repo root, run each of these in its own terminal:

```sh
MARINER_TOKEN=dev-token pnpm update-server
pnpm fake-exporter
pnpm poller examples/live/poller.yaml
pnpm dev
```

The first is the [update server](/live-data/update-server). The second stands in for a machine's exporter. The third is the [poller](/live-data/poller), which reads the exporter and sends its values to the update server. The fourth is the playground.

Open `http://localhost:5173/?updates=http://127.0.0.1:8787/events` and put this in the editor:

```mariner
server web "**Web** server"
database db
web ==> db [id: wan1]
```

Green dots appear within a few seconds. Select the server or the link to list its metrics, and tick one to show it.

## Next

- [Send values](/live-data/send-values) to a diagram without a poller.
- [The poller](/live-data/poller): how it reads a machine, its config file, and what its messages mean.
- [The update server](/live-data/update-server): its settings, its endpoints, and how a page connects to it.
- [Values in a diagram](/live-data/values): batches, up and down, percentages, bandwidth and stale values.
