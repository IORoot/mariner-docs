# Update API

The update API sends live values to diagrams that are on screen. It has two endpoints for writing and one for reading. This page describes each request and reply. To start the server and choose its port and token, see [Update server](/live-data/update-server).

The examples use the address `http://127.0.0.1:8787` and the token `dev-token`.

## POST /update {#post-update}

Post `up: false` for a node and it turns red on every page that shows it:

<video src="/guides/up-and-down.mp4" poster="/guides/up-and-down.jpg" aria-label="A server turns red when up is false, and goes back when up is true" controls loop muted playsinline preload="none"></video>

Sets values on nodes and links.

```sh
curl -X POST http://127.0.0.1:8787/update \
  -H "x-mariner-token: dev-token" \
  -H "content-type: application/json" \
  -d '{"web": {"up": true, "cpu": {"value": 42, "unit": "%"}}, "ghost": {"cpu": 1}}'
```

### Request

The body is a JSON object, called a batch. Its keys are the ids of [nodes](/learn/what-is-in-a-diagram#node) and [links](/learn/what-is-in-a-diagram#link). Under each id are [metrics](/learn/live-data#metric) by name:

| Part | Type | Meaning |
| --- | --- | --- |
| Id | string | A node's id, or a link's [`id`](/reference/block-language#id). |
| Name of the metric | string | Any name. `up`, `bw-up` and `bw-down` [have a meaning](/live-data/values). |
| Value | number, string, boolean or object | The new value, or `{ "value": …, "unit": "…" }` to give it a unit. |

A metric the batch leaves out keeps its last value. The largest body is 1 MiB. The type is [`LiveBatch`](/reference/mariner#LiveBatch).

A link without an `id` attribute has [an id made from its ends](/reference/block-language#id), such as `web>db`. Give a link its own `id`, so that values still reach it after you change its ends.

### Reply

`200`, with the ids that were not applied:

```text
{"rejected":[{"id":"ghost","reason":"unknown id"}]}
```

The other ids in the batch were applied, so a `200` does not mean that every id was known. Check that `rejected` is empty. The type is [`LiveReply`](/reference/mariner#LiveReply).

The server only knows which ids exist if it was started with the diagram's file. Without the file it accepts every id, and each page ignores the ones it doesn't have.

## DELETE /update/&lt;id&gt;/&lt;metric&gt; {#delete-a-metric}

Takes one metric off one node or link, with its value and its place in the list.

```sh
curl -X DELETE http://127.0.0.1:8787/update/web/cpu -H "x-mariner-token: dev-token"
```

There is no body. Percent-encode the id and the metric if they hold a character such as `/`, `>` or `#`: the link `web>db` is `/update/web%3Edb/bw-up`.

The reply has the same shape as for `POST /update`. Deleting a metric that was never sent succeeds. If the metric is sent again later, it comes back hidden.

## GET /events {#get-events}

A stream of every change the server accepts, as [Server-Sent Events](https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events). Most pages use [`connectUpdates`](/reference/mariner#connectUpdates), which reads the stream and applies it for you. Read this section if you are writing your own client.

The stream needs no token, because it only gives values out. Instead, the request's `Origin` must be one of [`MARINER_ORIGINS`](/live-data/update-server#MARINER_ORIGINS). A browser sends that header by itself. In `curl`, give it by hand:

```sh
curl -N http://127.0.0.1:8787/events -H "Origin: http://localhost:5173"
```

There are two events. `update` holds a batch without the rejected ids, and `remove` holds one deleted metric:

```text
retry: 1000

event: update
data: {"web":{"up":true,"cpu":{"value":42,"unit":"%"}}}

event: remove
data: {"id":"web","metric":"cpu"}
```

The server keeps no values. A page that connects sees nothing until the next update, and a page that reconnects misses what was sent in between. Send every value on a schedule, not only when it changes.

## Errors

| Status | Body | Why |
| --- | --- | --- |
| `400` | `not a batch` | The body is not JSON, or not in the shape of a batch. A `null` value is one cause. |
| `400` | `not a metric` | The `DELETE` path doesn't have both an id and a metric. |
| `401` | `unauthorised` | The token is missing or wrong. The reply doesn't say which. |
| `403` | empty | The origin may not read `/events`, or the request didn't send one. |
| `404` | empty | There is no such path. |
| `405` | empty | `/update` was sent something other than `POST` or `DELETE`. |
| `413` | `too large` | The body is over 1 MiB. |
| `500` | empty | The server's own `update` or `remove` function threw. |

A request that gets an error changes nothing. The token is checked before the body is read.

## Browsers can't post

The replies to `/update` carry no CORS headers, so a page on another origin can't use it. This is deliberate: a page that could post would have to hold the token. Post from a server or a script.

## Put the API in your own server

In Node.js, [`createUpdateServer`](/reference/update-server#createUpdateServer) gives you this whole server. Pass it [`diagramTargets`](/reference/update-server#diagramTargets) to reject unknown ids:

```ts
import { parse } from "mariner-js";
import { createUpdateServer, diagramTargets } from "mariner-js/update-server";

const map = await parse('server web "Web"');
const server = createUpdateServer({
  token: process.env.MARINER_TOKEN ?? "dev-token",
  origins: ["https://status.example.com"],
  ...diagramTargets(map),
});
server.listen(8787, "127.0.0.1");
```

For a framework that uses the standard `Request` and `Response`, [`createUpdateHandler`](/reference/mariner#createUpdateHandler) gives the two writing endpoints as one function. It has no `/events`, so your `update` and `remove` must pass each change on to your pages:

```ts
import { createUpdateHandler, type LiveBatch } from "mariner-js";
declare const publish: (change: LiveBatch | { id: string; metric: string }) => void;

export const handle: (request: Request) => Promise<Response> = createUpdateHandler({
  token: process.env.MARINER_TOKEN ?? "dev-token",
  update(batch) {
    publish(batch);
    return { rejected: [] };
  },
  remove(id, metric) {
    publish({ id, metric });
    return { rejected: [] };
  },
});
```
