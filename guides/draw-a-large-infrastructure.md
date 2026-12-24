# Draw a large infrastructure

This guide is for a diagram with fifty nodes or more, over several sites: offices, data centres and clouds. A diagram that size is easy to write and hard to read. Each step here keeps it readable. The [complete diagram](#the-complete-diagram) is at the end.

You need to know how to write [nodes](/learn/what-is-in-a-diagram#node), [platforms](/learn/what-is-in-a-diagram#platform) and [links](/learn/what-is-in-a-diagram#link). If you don't yet, read [Syntax](/syntax/) first.

## 1. Place the sites first

Write one platform for each site and place those by hand. Leave everything inside a site to be laid out later. The reader finds their way by the shape of the whole, so put the sites where people expect them: the internet at the top, the main site in the middle, branches to the side.

```mariner
cloud internet "Internet"
zone hq "Head office" [below: internet, gap: 12]
zone branches "Branches" [right-of: hq, gap: 14]
region dc "Data centre" [below: hq, gap: 14]
```

A `gap` of 8 to 10 between the things in one site, and 12 to 16 between sites, makes the groups easy to see.

## 2. Name things for the whole diagram

An id must be the only one of its name in the whole diagram. With many sites, `sw1` will be taken. Start each id with its site: `hq-core`, `east-router`, `dc-db`. Do the same for links. The ids are also the names that [live values](/live-data/send-values) are sent to, so choose ones you won't need to change.

## 3. Separate the cables from the traffic

In a large network, a cable and a connection over it are two different facts. Write them as two groups of links, with a comment above each:

```mariner
zone hq "Head office" {
  firewall hq-fw "Firewall"
  switch hq-core "Core switch" [right-of: hq-fw, gap: 10]
}
zone east "East branch" [right-of: hq, gap: 16] {
  router east-router "Router"
}
%% Cables
hq-fw --- hq-core : 10 Gb [id: hq-uplink]
%% Traffic over them
east-router -.-> hq-fw : IPsec tunnel [id: east-vpn, color: teal]
```

`---` has no arrow, because a cable goes both ways. A dashed line in a colour of its own suits a tunnel.

## 4. Show pairs, and leave out copies

Draw both halves of a redundant pair, because the pair is the point. Don't draw forty desks. One node that says `Finance, 40 desks` is better.

## 5. Close what most readers don't need

Mark a platform `collapsed`, and it starts as one block. Its links stay, and join the block instead. The reader opens it with a double-click:

```mariner
zone hq "Head office" {
  switch hq-core "Core switch"
}
rack dc "Data centre" [right-of: hq, gap: 14, collapsed] {
  server dc-app "App"
  database dc-db "Database"
}
hq-core --- dc-app : fibre
```

This lets one diagram serve two readers: the whole network at first sight, and the detail for whoever asks for it.

## The complete diagram

```mariner height=640px zoom=0.39
%% A company with a head office, two branches and a data centre.
cloud isp-a "Provider A"
cloud isp-b "Provider B" [right-of: isp-a, gap: 16]

zone hq "Head office" [below: isp-a, gap: 14] {
  subnet hq-edge "Edge" {
    firewall hq-fw-a "Firewall A"
    firewall hq-fw-b "Firewall B" [right-of: hq-fw-a, gap: 10]
    switch hq-core-a "Core A" [below: hq-fw-a, gap: 10]
    switch hq-core-b "Core B" [right-of: hq-core-a, gap: 8]
  }
  subnet hq-office "Office VLAN 10" [below: hq-edge, gap: 12] {
    client hq-staff "Finance, 40 desks"
    access-point hq-wifi "Wi-Fi" [right-of: hq-staff, gap: 10]
  }
}

zone branches "Branches" [right-of: hq, gap: 18] {
  zone east "East" {
    router east-router "Router"
    client east-staff "12 desks" [below: east-router, gap: 10]
  }
  zone west "West" [right-of: east, gap: 12] {
    router west-router "Router"
    client west-staff "8 desks" [below: west-router, gap: 10]
  }
}

region dc "Data centre" [below: hq, gap: 18] {
  rack dc-apps "Applications" {
    load-balancer dc-lb "Load balancer"
    server dc-app-a "App A" [below: dc-lb, gap: 10]
    server dc-app-b "App B" [right-of: dc-app-a, gap: 10]
  }
  rack dc-data "Data" [right-of: dc-apps, gap: 14] {
    database dc-db-a "Primary"
    database dc-db-b "Standby" [right-of: dc-db-a, gap: 10]
  }
  rack dc-backup "Backup" [right-of: dc-data, gap: 14, collapsed] {
    nas dc-nas "Snapshots, 30 days"
    server dc-backup-host "Backup server" [right-of: dc-nas, gap: 8]
  }
}

%% Cables
isp-a --- hq-fw-a : 1 Gb [id: hq-wan-a]
isp-b --- hq-fw-b : 1 Gb [id: hq-wan-b]
hq-fw-a --- hq-core-a [id: hq-a]
hq-fw-b --- hq-core-b [id: hq-b]
hq-core-a --- hq-core-b : stacked [id: hq-stack]
hq-core-a --- hq-staff [id: hq-desks]
hq-core-b --- hq-wifi [id: hq-air]
hq-core-a --- dc-lb : dark fibre [id: hq-dc, thickness: 0.4]
isp-b --- east-router [id: east-wan]
isp-b --- west-router [id: west-wan]
east-router --- east-staff [id: east-lan]
west-router --- west-staff [id: west-lan]

%% Tunnels
east-router -.-> hq-fw-b : IPsec [id: east-vpn, color: teal]
west-router -.-> hq-fw-b : IPsec [id: west-vpn, color: teal]

%% Requests
dc-lb --> dc-app-a [id: lb-a]
dc-lb --> dc-app-b [id: lb-b]
dc-app-b --> dc-db-a : SQL [id: app-sql]
dc-db-a -.-> dc-db-b : replication [id: db-copy, color: orange]
dc-db-b -.-> dc-nas : nightly [id: db-backup, color: orange]
```

## When one diagram is too many

Split a diagram when readers ask it two different questions, or when nobody ever looks at it with everything open. Give each site its own diagram, and keep one above them with a single node for each site. [Linking diagrams together](/guides/link-diagrams-together) shows how.

## Next steps

- **Watch it live.** Set up the [poller](/live-data/poller) for the machines, and send `bw-up` and `bw-down` for the links between sites.
- **Find a node by name.** The playground's [Infra tab](/guides/use-the-playground#the-infra-tab) lists every node and link, with a search box.
- **Let an AI help.** An AI that is [connected over MCP](/agents/connect-over-mcp) can add a site in the style of the ones that are there, and look at the result.
