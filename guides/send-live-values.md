# Send live values to a diagram

A diagram can show values that change while it is on screen: a server's CPU, or a link's bandwidth. Values are sent to a server, and each page that shows the diagram connects to it. Four terminals run the whole thing.

In each, from the repo root:

```sh
MARINER_TOKEN=dev-token pnpm update-server
pnpm fake-exporter
pnpm poller examples/live/poller.yaml
pnpm dev
```

The first is the update server. It takes updates at `/update` on `127.0.0.1:8787` and streams each accepted one to the pages that connect. The second stands in for a machine's exporter. The third is the poller, which reads the exporter and sends its values to the update server. The fourth is the playground.

Open `http://localhost:5173/?updates=http://127.0.0.1:8787/events` and put this in the editor:

```mariner
server web "**Web** server"
database db
web ==> db [id: wan1]
```

Green dots appear within a few seconds. Select the server or the link to list its metrics, and tick one to show it.

## Send your own values

A value is a [metric](/learn/live-data#metric) on a node or link, sent in a batch keyed by the node's id:

```ts
import type { LiveBatch } from "mariner";

const batch: LiveBatch = { web: { up: true, cpu: { value: 42, unit: "%" } } };
```

A value needs no `{ "value": … }` around it unless it has a unit. A metric that stops arriving becomes [stale](/learn/live-data#stale) after the stale timeout, and is drawn grey. Set the timeout in the diagram's header with `%%{ stale-after: 600 }%%`, in seconds, for slow readings.

Run the update server with the diagram's file, `pnpm update-server diagram.mariner`, and it names each id a batch sends that the diagram does not have.

## Poll from a config file

The poller reads a YAML file and sends the values it names. `examples/live/poller.yaml` is a full example. Each target has an `id` (the node or link it updates), a `host` and `port` for its exporter, and the `metrics` to send. A `calculate` entry asks for a built-in value, such as `cpu`, `ram` or `disk`. A `metric` entry sends an exporter metric as it is.

The server's address, port and allowed origins are set with the variables in [the environment reference](/reference/environment#MARINER_TOKEN). The token only lets a client write; it is never sent to the browser.
