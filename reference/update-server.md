# mariner-js/update-server

A Node HTTP server for live values, run as described in [Update server](/live-data/update-server) under Live data. It takes updates at `POST /update`, lets a client delete one metric, and streams every accepted change to connected pages at `GET /events`. The pages read the stream with [`connectUpdates`](/reference/mariner#connectUpdates). The server runs in Node, not the browser.

## createUpdateServer {#createUpdateServer}

Returns a Node `Server`, not yet listening. Each update must carry the `token`, sent in the [`TOKEN_HEADER`](/reference/mariner#TOKEN_HEADER) header; a request without it gets a 401. A `POST /update` body is a [`LiveBatch`](/reference/mariner#LiveBatch), and the reply is a [`LiveReply`](/reference/mariner#LiveReply). A `DELETE /update/<id>/<metric>` removes one metric. With no `update` or `remove`, the server accepts everything and leaves unknown ids to the pages. Listen on `127.0.0.1` unless other machines must reach it. See [Metric](/learn/live-data#metric) in Learn.

```ts fold=1-2
import { createUpdateServer } from "mariner-js/update-server";
const server = createUpdateServer({
  token: "example-token",
  origins: ["http://localhost:5173"],
  update: () => ({ rejected: [] }),
});
server.listen(8787, "127.0.0.1");
```

## diagramTargets {#diagramTargets}

The `update` and `remove` for a server that knows its diagram but draws nothing. They name each id the diagram does not have, so a client learns which of its ids are wrong. `map` may be a function, for a diagram that changes. Pass the result to [`createUpdateServer`](#createUpdateServer). See [Metric](/learn/live-data#metric) in Learn.

```ts fold=1-2
import { diagramTargets } from "mariner-js/update-server";
import { parse } from "mariner-js";
const targets = diagramTargets(await parse("server web \"Web\""));
```

## UpdateServerOptions {#UpdateServerOptions}

The options of [`createUpdateServer`](#createUpdateServer): the `token` (required), the `origins` allowed to read the stream (none by default), and the optional `update` and `remove` that apply each change. See [Metric](/learn/live-data#metric) in Learn.

```ts
import type { UpdateServerOptions } from "mariner-js/update-server";

const options: UpdateServerOptions = { token: "example-token", origins: ["http://localhost:5173"] };
```
