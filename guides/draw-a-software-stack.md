# Draw a software stack

A stack diagram shows what software runs on a machine, what runs inside that software, and how a request passes through it. This guide draws a Node.js web shop on one Ubuntu server. The [complete diagram](#the-complete-diagram) is at the end.

You need to know how to write [nodes](/learn/what-is-in-a-diagram#node) and [links](/learn/what-is-in-a-diagram#link). If you don't yet, read [Syntax](/syntax/) first.

## 1. Start with the machine

Software types, such as `ubuntu`, `nginx` and `postgresql`, are [nestable](/syntax/platforms#nestable-types). Put braces after one, and what you write inside stands on it. So the operating system holds the programs:

```mariner
ubuntu host "Ubuntu 24.04" {
  nginx web "nginx"
  nodejs node "Node.js 22" [below: web, gap: 10]
  postgresql pg "PostgreSQL 17" [below: node, gap: 10]
}
```

`below` puts each layer under the one before, in the order that a request meets them. The [software types](/syntax/entity-types#products-software-and-code) are all in one list.

## 2. Put in what each program runs

Give each program its own braces. A web server holds virtual hosts, a runtime holds applications, and a database server holds databases:

```mariner
ubuntu host "Ubuntu 24.04" {
  nginx web "nginx" {
    virtual-host shop-host "shop.example.com"
    virtual-host api-host "api.example.com" [right-of: shop-host, gap: 8]
  }
  nodejs node "Node.js 22" [below: web, gap: 12] {
    nextjs shop "Shop"
    express api "API" [right-of: shop, gap: 10]
  }
}
```

Use a product's own type where there is one, such as `nextjs`. Use `application`, `scheduled-job` or `config-file` for your own code.

## 3. Follow a request

Now add the links. Give each one a [label](/learn/what-is-in-a-diagram#label) that says how the two parts talk to each other, not only that they do. `HTTP :3000` helps somebody at three in the morning, and `connects to` does not.

Use the kind of line to say what kind of link it is:

| Line | Use it for |
| --- | --- |
| `-->` | A request |
| `-.->` | Something in the background: a job, an event, or a file that is read at the start |
| `==>` | The busiest path, or the most important one |

## The complete diagram

```mariner height=640px zoom=0.67
%% A web shop on one Ubuntu server.
client visitors "Visitors"

ubuntu host "Ubuntu 24.04" [below: visitors, gap: 12] {
  nginx web "nginx" {
    virtual-host shop-host "shop.example.com"
    virtual-host api-host "api.example.com" [right-of: shop-host, gap: 8]
    config-file tls "TLS certificates" [right-of: api-host, gap: 8]
  }
  nodejs node "Node.js 22" [below: web, gap: 14] {
    nextjs shop "Shop"
    express api "API" [right-of: shop, gap: 8]
    scheduled-job emails "Order emails" [right-of: api, gap: 8]
  }
  postgresql pg "PostgreSQL 17" [below: node, gap: 14] {
    database shop-db "shop"
  }
  redis cache "Redis" [right-of: pg, gap: 12]
}

%% The request path
visitors ==> shop-host : HTTPS :443 [id: visit]
shop-host --> shop : HTTP :3000 [id: shop-proxy]
api-host --> api : HTTP :4000 [id: api-proxy]
shop --> api : JSON [id: shop-api]
api --> shop-db : SQL :5432 [id: api-sql]
api --> cache : sessions :6379 [id: api-cache]

%% In the background
tls -.-> api-host : read at start [id: tls-files]
emails -.-> shop-db : unsent orders [id: emails-sql]
```

## Next steps

- **Show what is up.** Each node and link has an id, so you can [send live values](/live-data/send-values) to it. The [poller](/live-data/poller) sends a machine's CPU, memory and disk.
- **Go a level deeper.** Give `shop` its own diagram of [how its code is laid out](/guides/draw-the-layout-of-code), and [link the two](/guides/link-diagrams-together).
- **More than one machine.** See [Draw a system of services](/guides/draw-a-system-of-services).
