# Live values

A live value shows on the diagram under its node or link, once you tick it. A node that is down turns red.

![A server with cpu 42 % under it, and the list where the metric is ticked](/guides/sent-values.png)

The diagram text does not hold the values. They arrive as batches, and the diagram keeps only the latest value of each metric. The source is never changed by them.

A diagram is drawn without values, so to see them, run the update server and connect a page to it, as in [Send live values to a diagram](/live-data/send-values).

## A batch
A batch is keyed by the id of a node or link. Each id holds its metrics by name. A metric is a value on its own, or an object with a `value` and a `unit`:

```ts
import type { LiveBatch } from "mariner-js";

const batch: LiveBatch = {
  web: { up: true, cpu: { value: 42, unit: "%" } },
  wan1: { "bw-up": { value: 72, unit: "%" }, "bw-down": { value: 30, unit: "%" } },
};
```

The metric names `up`, `bw-up` and `bw-down` have a meaning, as described below. Any other name is shown as it is written.

## Showing a metric

A new metric starts hidden, so that a machine with thirty metrics doesn't fill the diagram. Only the dot for `up` shows by itself. To show another one, select the node or link and tick it in the list, or call `setMetricShown` on the [view](/api/javascript#show-live-values). The list has every metric that has arrived. A metric that a [template](#lay-out-the-values) names shows without a tick.

## Lay out the values

Values are drawn as bars unless you say otherwise. To lay them out your own way, write a [Live data template](/learn/live-data#live-data-template): HTML with a placeholder wherever a value goes.

![Two servers with live values: the first has the default bars, and the second has a table laid out by its own template](/guides/live-template.png)

The quickest way is in the playground. Select a node or link, open **Live data label** in its properties, and click **Table**, **Bars**, **Chips** or **Inline**. Then change the HTML it writes. **Live data label** in [Settings](/learn/what-is-written#setting) does the same for every label.

In the text, it is the [`live-template`](/reference/block-language#live-template) attribute:

```text
server web "Web" [live-template: "<b>{{cpu}}</b> of cpu, {{ram}} of ram"]
```

| Write | To get |
| --- | --- |
| `{{cpu}}` | The value and unit of `cpu`. |
| `{{cpu.value}}`, `{{cpu.unit}}`, `{{cpu.label}}`, `{{cpu.colour}}` | One part of it. |
| `{{#cpu}}…{{/cpu}}` | What is inside, only when `cpu` has a value. |
| `{{#metrics}}…{{/metrics}}` | What is inside, once for each ticked metric. Use `{{label}}`, `{{value}}`, `{{unit}}` and `{{colour}}` in it. |
| `{{#percent}}…{{/percent}}` | Inside `{{#metrics}}`, what is shown only for a percentage. |

A metric with no value gives nothing. A name can hold dots, slashes and spaces, as in `{{disk./Volumes/Data}}`.

The HTML can use tables, SVG shapes, `<style>` and layout CSS, and a `<style>` applies only inside its own label. Scripts, images, forms, `url()` and positioning are taken out. A picture saved as a PNG or PDF leaves out a template's borders and SVG.

## Up and down
A value of `up: false` marks the node as down. Its body, accent and light turn red until `up` is true again.

<video src="/guides/up-and-down.mp4" poster="/guides/up-and-down.jpg" aria-label="A server turns red when up is false, and goes back when up is true" controls loop muted playsinline preload="none"></video>

```ts
import type { LiveBatch } from "mariner-js";

const down: LiveBatch = { web: { up: false } };
```

## Percentages
A value with the unit `%` is drawn in a colour band. The defaults are green from 0, amber from 70 and red from 90. A node or link can have its own bands, set on screen, and these are view state rather than part of the diagram.

## Bandwidth
`bw-up` and `bw-down` say how much of a link is in use each way, as a percentage from 0 to 100. The higher of the two sets how the link is drawn: a link at 100 is twice as thick as an idle one. Give them the unit `%` and the link also takes the colour of its [band](#percentages). To send a speed such as 120 Mbps, work out its share of the link's capacity first. A link's [traffic](/syntax/traffic) is set in the source, separately from its values:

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

See [Stale](/learn/live-data#stale) in Learn for the idea, and [the header setting](/syntax/header#stale-after) for how to change it.

## What is kept

Only the latest value of each metric is kept, in memory. Nothing is written to history, so the diagram cannot show a graph over time. A value that is not named in a later batch keeps its last value.

The ideas are in [Live data](/learn/live-data) in Learn, and the update server is described in [mariner-js/update-server](/reference/update-server).
