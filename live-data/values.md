# Live values

A diagram can show values that change while it is on screen: a server's CPU, or a link's bandwidth. The diagram text does not hold the values. They arrive as batches, and the diagram keeps only the latest value of each metric. The source is never changed by them.

A picture is drawn with no values, so the examples on this page show source and code rather than pictures. To see values, run the update server and connect a page to it, as in [Send live values to a diagram](/guides/send-live-values).

## A batch
A batch is keyed by the id of a node or link. Each id holds its metrics by name. A metric is a value on its own, or an object with a `value` and a `unit`:

```ts
import type { LiveBatch } from "mariner";

const batch: LiveBatch = {
  web: { up: true, cpu: { value: 42, unit: "%" } },
  wan1: { "bw-up": { value: 120, unit: "Mbps" }, "bw-down": 80 },
};
```

The metric names `up`, `bw-up` and `bw-down` have a meaning, as described below. Any other name is shown as it is written.

## Up and down
A value of `up: false` marks the node as down. Its body, accent and light turn red until `up` is true again.

```ts
import type { LiveBatch } from "mariner";

const down: LiveBatch = { web: { up: false } };
```

## Percentages
A value with the unit `%` is drawn in a colour band. The defaults are green from 0, amber from 70 and red from 90. A node or link can have its own bands, set on screen, and these are view state rather than part of the diagram.

## Bandwidth
A link takes its bandwidth from the `bw-up` and `bw-down` metrics, in whatever unit the batch gives. A link's [traffic](/reference/diagrams/traffic) is set in the source, separately from its values:

```mariner
server web "Web"
database db "Orders"
web ==> db [traffic: packets]
```

## Stale
A value that stops arriving becomes stale after the stale timeout, and is drawn grey. The timeout is set in the header with `stale-after`, in seconds. Without one it is 60 seconds, which is two of the poller's default intervals:

```text
%%{ stale-after: 600 }%%
```

See [Stale](/reference/diagrams/header#stale-after) for the setting itself, and [Stale](/learn/live-data#stale) in Learn for the idea.

## What is kept

Only the latest value of each metric is kept, in memory. Nothing is written to history, so the diagram cannot show a graph over time. A value that is not named in a later batch keeps its last value.

The ideas are in [Live data](/learn/live-data) in Learn, and the update server is described in [mariner/update-server](/reference/update-server).
