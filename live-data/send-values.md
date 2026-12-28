# Send values

Post a JSON batch to the [update server](/live-data/update-server), and the diagram shows it. The [poller](/live-data/poller) builds these batches from a machine's exporter. A script can send them itself, as this page shows.

## A batch

A batch is keyed by the id of a node or link in the diagram. Each id holds its [metrics](/learn/live-data#metric) by name:

```ts
import type { LiveBatch } from "mariner-js";

const batch: LiveBatch = { web: { up: true, cpu: { value: 42, unit: "%" } } };
```

A value needs no `{ "value": … }` around it unless it has a unit.

## Post a batch

Post the batch as JSON to `/update`, with the token in the [`TOKEN_HEADER`](/reference/mariner#TOKEN_HEADER) header:

```ts
const response = await fetch("http://127.0.0.1:8787/update", {
  method: "POST",
  headers: { "content-type": "application/json", "x-mariner-token": "dev-token" },
  body: JSON.stringify({ web: { up: true, cpu: { value: 42, unit: "%" } } }),
});
const { rejected } = await response.json();
```

Select `web` in the diagram and tick `cpu` to show it:

![A server with the posted value, cpu 42 %, under it](/guides/sent-values.png)

The reply lists each id Mariner could not apply, and why. The rest were applied. A missing or wrong token gets a 401.

## Stale values

A metric that stops arriving becomes [stale](/learn/live-data#stale) after the stale timeout, and is drawn grey. The timeout is 60 seconds unless the diagram sets its own. Set it in the diagram's header with `%%{ stale-after: 600 }%%`, in seconds, for slow readings. See [the header setting](/syntax/header#stale-after).

## Check the ids

Run the update server with the diagram's file, `pnpm update-server diagram.mariner`, and it names each id a batch sends that the diagram does not have. Without the file, the server accepts every id.
