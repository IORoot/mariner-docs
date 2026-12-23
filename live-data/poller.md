# Poller

The poller is a separate service. It reads machines' exporters, turns what they report into [metrics](/learn/live-data#metric), and sends them to the [update server](/live-data/update-server). Mariner itself fetches nothing: the poller is the only part that knows about machines.

## How it works

The poller runs until it is stopped. Once a second it looks for what is due, and for each target that is due it:

1. Fetches `http://<host>:<port>/metrics` from the machine's exporter, with a timeout. The exporter answers in the Prometheus text format.
2. Works out each value. Percentages such as CPU and bandwidth are calculated from two readings, so they start on the second poll.
3. Sends one batch for the whole cycle to the update server, with the token in the [`TOKEN_HEADER`](/reference/mariner#TOKEN_HEADER) header.

Each target is scraped on its own [interval](#intervals). A target whose scrape or post has not finished is not scraped again until it has. A target that does not answer is sent as `up: false`, which turns its node red. See [Up and down](/live-data/values#up-and-down).

## Run it

```sh
pnpm poller examples/poller.yaml
```

Run it from the `mariner-poller` repo. The config file is read when the poller starts, and again each time it changes. A changed file that is wrong is reported with the line at fault, and the poller keeps running on the last good config. Problems are written to standard error. The poller does not stop for them.

## Connect it

The poller needs three things to match:

- **The endpoint and token.** `endpoint` is the update server's `/update` URL, and `token` is its [`MARINER_TOKEN`](/live-data/update-server#MARINER_TOKEN). The update server must be running, or the poller reports that it could not send.
- **The ids.** Each target's `id` is the id of a node or link in the diagram. Run the update server with the diagram's file to have it name any id the diagram does not have.
- **The exporter.** Each target's `host` and `port` must serve `/metrics`. See [Exporters](#exporters).

## The config file

The file is YAML. `examples/poller.yaml` is a full example.

```yaml
endpoint: http://127.0.0.1:8787/update
token: dev-token
interval: 30
targets:
  - id: web
    host: 127.0.0.1
    port: 9100
    interval: 5
  - id: wan1
    host: 127.0.0.1
    port: 9100
    interface: eth0
    interval: 5
  - id: db
    host: 127.0.0.1
    port: 9100
    metrics:
      - calculate: cpu
      - { calculate: ram, name: memory }
      - { calculate: disk, mount: /, name: root, interval: 30 }
      - { metric: node_load1, name: load }
```

The top level holds these keys:

| Key | Says |
|---|---|
| `endpoint` | The update server's `/update` URL. Required. |
| `token` | The token the update server checks. Required. |
| `interval` | Seconds between scrapes of each target. Default `30`. A target or metric may set its own. |
| `timeout` | Seconds before a scrape or a post is given up. Default `10`. |
| `targets` | The list of machines to poll. Required. |

Each target has these keys:

| Key | Says |
|---|---|
| `id` | The id of the node or link the values are sent under. Required. Each target's id must be unique. |
| `host`, `port` | Where the machine's exporter listens. Required. |
| `interface` | Makes the target a link target. It sends `bw-up`, `bw-down`, `↑` and `↓` for this network device, and nothing else. |
| `speed` | The interface's speed in Mbit/s, for an exporter that does not report one. It is needed for the [bandwidth](#links) of a link target. |
| `interval` | Seconds between scrapes of this target. |
| `metrics` | What to send. The entries are listed [below](#metrics). |

Intervals are whole seconds. A reading may come a little early, so a timer that fires slightly soon does not miss a turn.

## Metrics

Without `metrics`, an object target sends its CPU, its RAM, its uptime and every disk. A link target with `interface` sends its bandwidth. With `metrics`, the target sends only what is listed. Each entry is either a built-in calculation or an exporter metric sent as it is:

```text
metrics:
  - calculate: cpu                      # percentage busy
  - { calculate: ram, name: memory }    # percentage in use
  - calculate: uptime                   # time since boot, as 3d 4h
  - calculate: disk                     # disk./ and disk.C:, for each drive
  - { calculate: disk, mount: "C:" }    # one drive only
  - { metric: node_load1, name: load }
  - { metric: node_hwmon_temp_celsius, labels: { chip: cpu }, name: temp, unit: C, interval: 300 }
```

Each entry takes one of these keys:

| Key | Says |
|---|---|
| `calculate` | One of `cpu`, `ram`, `disk`, `uptime` or `bandwidth`. |
| `metric` | An exporter metric's name, sent as it is. Needs a `name`. |
| `labels` | Picks one sample of `metric` when it has several. |
| `name` | The metric's name in Mariner. A calculation has a default. |
| `unit` | For `metric`: the unit the value is shown in. |
| `mount` | For `disk`: one mount point or drive, such as `/` or `C:`. |
| `interval` | Seconds between readings of this metric, in place of the target's. |

The names `up`, `bw-up`, `bw-down`, `↑` and `↓` are the poller's own, and no entry can take them.

### The calculations

- **`cpu`** is the percentage of time the machine was busy since the last reading, over all its CPUs. It is named `cpu` unless given a name.
- **`ram`** is the percentage of memory in use. On macOS, that is app memory, wired and compressed memory, the same as Activity Monitor counts. It is named `ram` unless given a name.
- **`uptime`** is the time since the machine booted, in days and hours, such as `3d 4h`. It is named `uptime` unless given a name.
- **`disk`** is the percentage used of each filesystem or drive, named `disk.<mount point>`, such as `disk./` or `disk.C:`. Network shares, macOS's system volumes, and Windows volumes without a drive letter are left out, unless `mount` names one. A `name` given together with `mount` is the whole name.
- **`bandwidth`** is the percentage of the interface's speed used each way, sent as `bw-down` and `bw-up`, together with the speeds `↓` and `↑` in Mbit/s. It needs the target's `interface`, and a name cannot be given to it.

### Exporters

The calculations read [`node_exporter`](https://github.com/prometheus/node_exporter) on Linux and macOS, and `windows_exporter` on Windows, with its `cpu`, `memory`, `logical_disk` and `net` collectors. Any metric the exporter reports can be sent with a `metric` entry.

How `node_exporter` works with the poller is in [node_exporter](/live-data/node-exporter). `node_exporter` listens on port 9100 by default. On a Mac, run it on another port and point the poller at it:

```sh
brew install node_exporter
node_exporter --web.listen-address=127.0.0.1:9101
pnpm poller examples/poller-mac.yaml
```

## Links

A link target gives a link its bandwidth. The poller reads the interface's byte counters, and works out two things each way between two readings: the data moved, as `↑` (sent) and `↓` (received) in Mbit/s, and the percentage of the interface's speed that is, as `bw-up` and `bw-down`. The percentages set the line's thickness and colour. Tick `↑` and `↓` to read the speeds on the link. The speed comes from the exporter. macOS reports none, so give it as `speed`, in Mbit/s:

```text
  - id: wan1
    host: 127.0.0.1
    port: 9101
    interface: en0
    speed: 1000
```

If the exporter reports no speed and `speed` is not given, the poller reports it and sends `↑` and `↓` without the percentages.

## Up and down

`up` is sent with each poll of a target, and is `true` when its scrape succeeds. When a scrape fails, the target is sent as `up: false`, and its counters are forgotten. The next good scrape then starts a new pair of readings, so a percentage that needs two readings comes back one poll later.

## Intervals

Each target is scraped every `interval` seconds. A metric may set its own, and a metric is sent only when its own interval is due. The stale timeout is 60 seconds by default, so a value read less often than that looks [stale](/learn/live-data#stale) between readings. Lengthen the timeout for slow readings, with `%%{ stale-after: 600 }%%` in the diagram's header. See [the header setting](/syntax/header#stale-after).

## Messages

The poller writes each problem to standard error, with the id it concerns:

| Message | What to do |
|---|---|
| `config error in <file>, line N: …` | Fix the line named. The previous config keeps running. |
| `<id>: <metric> is not in the scrape` | A metric you listed is not reported. Check the exporter and its collectors. |
| `<id>: <metric> matches N samples: narrow it with labels` | Add `labels` to pick one sample. |
| `<id>: interface <name> is not in the scrape` | Check the `interface` name against the exporter's. |
| `<id>: interface <name> has no speed in the scrape` | Give the target a `speed`. |
| `update refused: <status> <body>` | The update server refused the batch. A 401 means the token is wrong. |
| `could not send to <endpoint>: …` | The update server is not reachable. |
| `<id>: unknown id, so Mariner did not apply its values` | The diagram has no node or link with that id. |

A metric the poller takes by default is left out silently when the exporter does not report it. Only a metric you list is reported.
