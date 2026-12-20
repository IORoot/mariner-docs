# Live data

A diagram can show values that change while it is on screen. Three ideas cover them.

## Metric {#metric}

A named live value on a Node or Link, such as `cpu`. Only its latest value is kept, and it is never written into the Source. The values reach a diagram through [`createUpdateServer`](/reference/update-server#createUpdateServer) and [`connectUpdates`](/reference/mariner#connectUpdates).

## Stale {#stale}

Said of a Metric whose value is older than the stale timeout: what it says can no longer be trusted. A stale Metric is drawn grey.

## Poller {#poller}

The service that fetches machine metrics and sends them to Mariner as Metrics. Mariner itself fetches nothing. How it works and how to run it is in [Poller](/live-data/poller).
