# Draw a system of services

This guide draws several services that work together: who calls whom, who owns which data, and what happens in the background. The example is a shop with an API gateway, three services and a queue. The [complete diagram](#the-complete-diagram) is at the end.

You need to know how to write [nodes](/learn/what-is-in-a-diagram#node) and [links](/learn/what-is-in-a-diagram#link). If you don't yet, read [Syntax](/syntax/) first.

## 1. Lay out the tiers

Put each tier on a [platform](/learn/what-is-in-a-diagram#platform) of its own, and each platform `below` the last. A request then goes down the page:

```mariner
subnet edge "Edge" {
  gateway gw "API gateway"
}
cluster services "Services" [below: edge, gap: 10] {
  container users "Users"
  container orders "Orders" [right-of: users, gap: 8]
}
subnet data "Data" [below: services, gap: 10] {
  database users-db "Users"
  database orders-db "Orders" [right-of: users-db, gap: 8]
}
```

Within a tier, place the nodes side by side with `right-of`. Keep the same order in each tier, so that each service is above its own database and few links cross.

## 2. Tell calls and events apart

This is the most useful thing a service diagram can show. A call waits for an answer, so if the other side is down, the caller fails too. An event doesn't wait. Draw calls solid and events dashed, and give events a colour of their own:

```mariner
container orders "Orders"
queue events "Order events" [right-of: orders, gap: 14]
container emails "Emails" [right-of: events, gap: 14]
orders -.-> events : OrderPlaced [color: orange]
events -.-> emails : OrderPlaced [color: orange]
```

## 3. Show who owns the data

Give each service its own database, and draw a link only from the service that writes to it. If two services point at one database, the diagram has found something to talk about.

## The complete diagram

```mariner height=640px zoom=0.6
%% A shop: three services, each with its own data.
cloud clients "Web and mobile"

subnet edge "Edge" [below: clients, gap: 10] {
  gateway gw "API gateway"
  vault auth "Sign-in" [right-of: gw, gap: 12]
}
cluster services "Services" [below: edge, gap: 12] {
  container users "Users"
  container orders "Orders" [right-of: users, gap: 12]
  container payments "Payments" [right-of: orders, gap: 12]
  container emails "Emails" [right-of: payments, gap: 12]
}
subnet data "Data" [below: services, gap: 14] {
  database users-db "Users"
  database orders-db "Orders" [right-of: users-db, gap: 12]
  kafka events "Order events" [right-of: orders-db, gap: 12]
}
cloud bank "Card payments" [right-of: services, gap: 16]

%% Calls: the caller waits.
clients ==> gw : HTTPS [id: public]
gw --> auth : who is this? [id: gw-auth]
gw --> users : HTTP [id: gw-users]
gw --> orders : HTTP [id: gw-orders]
orders --> payments : gRPC [id: orders-payments]
payments --> bank : HTTPS [id: payments-bank]
users --> users-db : SQL [id: users-sql]
orders --> orders-db : SQL [id: orders-sql]

%% Events: nobody waits.
orders -.-> events : OrderPlaced [id: orders-emit, color: orange]
events -.-> emails : OrderPlaced [id: emails-hear, color: orange]
```

## Next steps

- **Watch it live.** Send each service's state as `up`, and each link's use as `bw-up` and `bw-down`. A service that is down turns red. See [Values in a diagram](/live-data/values).
- **Follow one request.** Copy the diagram, and set [`traffic`](/syntax/traffic) on the links of that request. Turn it off on the rest with `traffic: none`.
- **Show where the services run.** See [Draw a Kubernetes cluster](/guides/draw-a-kubernetes-cluster) or [Draw a cloud application](/guides/draw-a-cloud-application).
