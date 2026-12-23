# node_exporter

`node_exporter` is a small program from the Prometheus project that runs on a machine and publishes what the machine is doing: its CPU, memory, disks and network. The [poller](/live-data/poller) reads it, so a diagram can show a real machine's values. Mariner never talks to `node_exporter` itself.

## How the parts fit together

```mariner height=480px
%%{ renderer: standard }%%
server web "Web server"
server db "Database server"
server poller "Poller"
server updates "Update server"
laptop page "Diagram page"

web --> poller : /metrics
db --> poller : /metrics
poller --> updates : POST /update
updates --> page : live values
```

Each machine runs its own `node_exporter`, which listens on a port and answers requests for `/metrics`. The poller asks each one on a schedule, works out the values, and sends them to the update server. The update server passes them on to every page showing the diagram. The arrows show which way the data flows: the poller starts each request, and `node_exporter` only answers.

Two machines can share one `node_exporter` port number, because each has its own address. In the diagram, each machine is a [Node](/learn/what-is-in-a-diagram#node) with its own id, and the poller's config names that id for each target.

## What node_exporter publishes

`node_exporter` answers `GET /metrics` with plain text in the Prometheus format. Each line is a [metric](/learn/live-data#metric) name, its labels in braces, and a number:

```text
node_cpu_seconds_total{cpu="0",mode="idle"} 18234.5
node_memory_MemTotal_bytes 17179869184
node_filesystem_avail_bytes{mountpoint="/"} 40213381120
node_network_receive_bytes_total{device="eth0"} 918273645
```

Many of these are counters that only go up, such as the seconds a CPU has spent idle. One reading says little on its own. The poller keeps the last reading and compares it with the new one, which is how it gets a percentage or a speed. That is why CPU and bandwidth appear on the second poll. See [How the poller works](/live-data/poller#how-it-works).

## What the poller reads

The poller's built-in calculations read these `node_exporter` metrics:

| Calculation | Reads | What it becomes |
| --- | --- | --- |
| `cpu` | `node_cpu_seconds_total`, for each mode | The percentage of time busy since the last reading, over all CPUs. |
| `ram` | `node_memory_MemTotal_bytes` and `node_memory_MemAvailable_bytes` | The percentage of memory in use. |
| `disk` | `node_filesystem_size_bytes` and `node_filesystem_avail_bytes`, for each mount point | The percentage used of each filesystem. |
| `uptime` | `node_boot_time_seconds` | The time since boot, such as `3d 4h`. |
| `bandwidth` | `node_network_receive_bytes_total`, `node_network_transmit_bytes_total` and `node_network_speed_bytes`, for one `device` | The speed each way, and the percentage of the [link](/learn/what-is-in-a-diagram#link)'s speed in use. |

On macOS, `node_exporter` publishes no `MemAvailable`, so the poller works memory out from `node_memory_internal_bytes`, `purgeable`, `wired`, `compressed` and `total`, the same way Activity Monitor does. macOS also reports no interface speed, so a link target there needs `speed`. See [links](/live-data/poller#links).

Any other metric `node_exporter` publishes can be sent as it is, with a `metric` entry, such as `node_load1`. See [metrics](/live-data/poller#metrics).

## Install and run it

On Linux, install it from your distribution's packages, or download it from the [node_exporter releases](https://github.com/prometheus/node_exporter/releases). It listens on port 9100 by default:

```sh
node_exporter
```

Check that it answers:

```sh
curl http://127.0.0.1:9100/metrics
```

On a Mac, install it with Homebrew and pick a port:

```sh
brew install node_exporter
node_exporter --web.listen-address=127.0.0.1:9101
```

Then point a target at it with `host` and `port`. `examples/poller-mac.yaml` in the poller's repo is a full config for a Mac.

## Keep it private

`node_exporter` has no password by default, and its metrics describe the machine. Run it on a network the poller can reach and others cannot, or bind it to a private address with `--web.listen-address`. The poller connects over plain HTTP, so the machine and the poller should be on a trusted network.

## Windows

On Windows, `windows_exporter` does the same job, with its `cpu`, `memory`, `logical_disk` and `net` collectors. The poller reads its metrics too, and the config is the same apart from the port and the names of the drives and network devices.
