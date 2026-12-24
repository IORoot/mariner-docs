# Live updates

Send values to a diagram and watch it change. A [Node](/learn/what-is-in-a-diagram#node) server takes updates over HTTP, and each page that shows the diagram connects to the server's event stream.

Install the library from npm:

```sh
npm install mariner-js
```

The code on this page is a runnable project in [`quick-starts/live-updates`](https://github.com/IORoot/mariner-docs/tree/main/quick-starts/live-updates).

This script starts a server, posts one update, and fails if the server does not accept it:

<<< ../quick-starts/live-updates/build.ts

On the page, connect the diagram's view to the server's event stream. Each update the server accepts then reaches the view:

```ts fold=1-2
import { connectUpdates, render } from "mariner-js";
declare const element: HTMLElement;
const view = await render("server web \"Web\"", element);
if (view) connectUpdates(view, "http://127.0.0.1:8787/events");
```

A green dot shows that the server is up. Any other metric starts hidden: select the node and tick the metric, or call `setMetricShown` on the view, as in [Showing a metric](/live-data/values#showing-a-metric).

Every request and reply is in the [update API](/api/update-api). The server is documented in [`createUpdateServer`](/reference/update-server#createUpdateServer), and the client in [`connectUpdates`](/reference/mariner#connectUpdates).
