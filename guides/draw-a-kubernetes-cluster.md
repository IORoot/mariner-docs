# Draw a Kubernetes cluster

A cluster can be drawn in two ways, and each answers a different question. This guide draws both, as two diagrams. Together they are too much for one picture.

| Question | Draw |
| --- | --- |
| What runs in the cluster, and what talks to what? | [The workloads](#draw-the-workloads), by namespace |
| Which machine is it on, and what happens if one fails? | [The nodes](#draw-the-nodes), by machine |

You need to know how to write [nodes](/learn/what-is-in-a-diagram#node) and [links](/learn/what-is-in-a-diagram#link). If you don't yet, read [Syntax](/syntax/) first. This guide says "machine" for a Kubernetes node, because Mariner has a meaning of its own for the word.

## Which type to use

| In Kubernetes | Write |
| --- | --- |
| The cluster | `kubernetes`, or `cluster` for a plainer platform |
| A namespace | `zone` |
| A machine | `rack`, with a `server` in it if you show the kubelet |
| A Deployment or a Pod | `container` |
| A Service or an Ingress | `load-balancer` |
| A StatefulSet | The product's own type, such as `postgresql`, or `database` |
| A CronJob | `scheduled-job` |
| A ConfigMap or a Secret | `config-file` |
| A PersistentVolume | `nas` |

## Draw the workloads

Give each namespace a platform. Draw one node for each Deployment, and put the number of replicas in the label. Ten boxes for ten equal Pods tell the reader nothing more than `× 10`.

```mariner height=640px zoom=0.57
%% What runs in the cluster, by namespace.
cloud internet "Internet"
kubernetes k8s "Production cluster" [below: internet, gap: 12] {
  zone ingress-ns "ingress" {
    load-balancer ingress "Ingress"
  }
  zone shop-ns "shop" [below: ingress-ns, gap: 12] {
    container web "**web** × 3"
    container api "**api** × 4" [right-of: web, gap: 10]
    scheduled-job report "nightly report" [right-of: api, gap: 10]
  }
  zone data-ns "data" [below: shop-ns, gap: 12] {
    postgresql pg "**postgres** × 2"
    redis cache "redis" [right-of: pg, gap: 10]
  }
  zone monitoring-ns "monitoring" [right-of: ingress-ns, gap: 16] {
    prometheus prom "Prometheus"
    grafana graf "Grafana" [right-of: prom, gap: 10]
  }
}

%% Requests
internet ==> ingress : HTTPS [id: public]
ingress --> web : / [id: ingress-web]
ingress --> api : /api [id: ingress-api]
web --> api : HTTP [id: web-api]
api --> pg : SQL [id: api-sql]
api --> cache : sessions [id: api-cache]

%% In the background
report -.-> pg : reads orders [id: report-sql]
prom -.-> api : scrapes [id: prom-api]
graf --> prom : queries [id: graf-prom]
```

## Draw the nodes

Now each platform is a machine. Draw every Pod, because where each one is placed is the point. Give the copies of one Deployment the same colour, so that the eye groups them:

```mariner height=480px zoom=0.7
%%{ renderer: clean }%%
%% Where it runs, by machine.
switch lan "Cluster network"
rack m1 "machine 1" [below: lan, gap: 12] {
  container web-1 "web" [color.body: orange, color.accent: orange]
  container api-1 "api" [right-of: web-1, gap: 6, color.body: teal, color.accent: teal]
}
rack m2 "machine 2" [right-of: m1, gap: 10] {
  container web-2 "web" [color.body: orange, color.accent: orange]
  container api-2 "api" [right-of: web-2, gap: 6, color.body: teal, color.accent: teal]
}
rack m3 "machine 3" [right-of: m2, gap: 10] {
  container api-3 "api" [color.body: teal, color.accent: teal]
  postgresql pg "postgres" [right-of: api-3, gap: 6]
}
nas disk "Volume" [below: m3, gap: 12]

lan --- m1 [id: lan-1]
lan --- m2 [id: lan-2]
lan --- m3 [id: lan-3]
pg --> disk : 100 GB [id: pg-disk]
```

This one shows a problem that the first one hides. If machine 3 fails, `postgres` has nowhere to go.

## Next steps

- **Watch the machines.** Run [node_exporter](/live-data/node-exporter) on each one, and send its values to `m1`, `m2` and `m3`.
- **Make it from your manifests.** [Mariner importer](https://ioroot.github.io/mariner-importer/) reads Kubernetes manifests and Docker Compose files.
- **Join the two diagrams.** See [Linking diagrams together](/guides/link-diagrams-together).
