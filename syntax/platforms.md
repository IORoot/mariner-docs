# Platforms

A platform is a node that holds other nodes. A zone, a rack or a subnet is a platform, and so is a cluster. Nodes written inside its braces sit on it.

## Nesting

Write the platform's statement, end the line with `{`, write the nodes, and close with `}`:

```mariner animate zoom=2
zone lan "LAN" {
  server web "Web"
  database db "Orders"
}
```

Each node inside the braces has that platform as its home. A platform can hold another platform, so a rack can sit inside a zone.

```mariner zoom=2
zone lan "LAN" {
  rack r1 "Rack 1" {
    server web "Web"
  }
  server api "API"
}
```

## Also in
A node can belong to more than one platform. `also-in` names the other platforms, separated by spaces as `also-in: dmz lan`, and the node is drawn on each of them. Only objects can use it, and it names platforms only:

```mariner zoom=2
zone lan "LAN" {
  server web "Web"
}
zone dmz "DMZ"
server proxy "Proxy" [also-in: dmz]
```

## Collapsed
A collapsed platform is drawn as one block, with its contents hidden. Its links still reach it. The [`collapsed`](/reference/block-language#collapsed) flag sets this:

```mariner zoom=2
zone lan "LAN" [collapsed] {
  server web "Web"
  database db "Orders"
}
```

## Size

A platform is as large as what it holds, with room around it, and an empty one is 8 by 8 units. A `size` attribute sets its width and depth in whole units instead, as `size: 12x12`. See [Block language](/reference/block-language#size).

```mariner zoom=2
zone lan "LAN" [size: 12x8] {
  server web "Web"
}
```

## Nestable types

Software, such as `mysql` or `nginx`, and most parts of code, such as `php-class`, are objects that can also hold nodes. Put something in one and it is drawn as a platform, with its own model small in the corner as its [Emblem](/learn/what-is-in-a-diagram#emblem):

```mariner zoom=2
mysql db "MySQL" {
  database shop "Shop"
}
```

For the idea of a home, see [Home](/learn/what-is-in-a-diagram#home) in Learn.
