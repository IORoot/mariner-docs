# Draw how code is laid out

A code diagram shows the modules of a program, what is in them, and which part uses which. This guide draws a small TypeScript ordering service. The [complete diagram](#the-complete-diagram) is at the end.

Mariner has types for the parts of 20 languages, such as `python-…`, `go-…` and `java-…`. Find yours under [Software and code](/syntax/entity-types#products-software-and-code). The steps are the same for each.

You need to know how to write [nodes](/learn/what-is-in-a-diagram#node) and [links](/learn/what-is-in-a-diagram#link). If you don't yet, read [Syntax](/syntax/) first.

## 1. Draw the modules as layers

Start with the folders or modules, and leave out what is in them. Put the outermost layer at the top and the innermost at the bottom. Good code depends in one direction, so the arrows should all go the same way:

```mariner
ts-module http "http"
ts-module domain "domain" [below: http, gap: 10]
ts-module storage "storage" [below: domain, gap: 10]
http --> domain
storage --> domain
```

An arrow that goes against the others is often the most useful thing in the picture.

## 2. Add the classes that matter

Put the main classes, interfaces and functions in each module, with their public methods. You don't need all of them. A diagram with every private field is harder to read than the code:

```mariner
ts-module domain "domain" {
  ts-class order "Order" {
    ts-property items "items"
    ts-method total "total()" [right-of: items, gap: 6]
  }
  ts-interface repo "OrderStore" [right-of: order, gap: 12]
}
```

## 3. Draw each kind of relationship its own way

UML has a set way to draw each relationship, and readers may know it already. This is how to write them:

| Relationship | Write | You get |
| --- | --- | --- |
| Calls or uses | `a --> b : calls` | A line with an arrow |
| Extends | `a --> b [end-head: triangle]` | A line with a hollow triangle |
| Implements | `a -.-> b [end-head: triangle]` | A dashed line with a hollow triangle |
| Is made of | `a --- b [start-head: diamond]` | A line with a filled diamond |
| Holds, but does not own | `a --- b [start-head: diamond-open]` | A line with a hollow diamond |
| Sends an event to | `a -.-> b : emits` | A dashed line with an arrow |

```mariner
ts-class sql "SqlOrderStore"
ts-interface repo "OrderStore" [right-of: sql, gap: 16]
ts-class base "Store" [below: sql, gap: 12]
sql -.-> repo : implements [end-head: triangle]
sql --> base : extends [end-head: triangle]
```

The other shapes are in [Ends](/syntax/links#ends).

## The complete diagram

```mariner height=640px zoom=0.65
%% The ordering service. Dependencies point at the domain.
ts-module http "http" {
  ts-class orders-route "OrderRoutes" {
    ts-method post-order "post()"
    ts-method get-order "get()" [right-of: post-order, gap: 6]
  }
  ts-function auth "requireUser()" [right-of: orders-route, gap: 12]
}

ts-module domain "domain" [below: http, gap: 16] {
  ts-class order "Order" {
    ts-property items "items"
    ts-method total "total()" [right-of: items, gap: 6]
  }
  ts-interface repo "OrderStore" [right-of: order, gap: 12]
  ts-event placed "OrderPlaced" [right-of: repo, gap: 12]
}

ts-module storage "storage" [below: domain, gap: 16] {
  ts-class sql-store "SqlOrderStore" {
    ts-method save "save()"
    ts-method find "find()" [right-of: save, gap: 6]
  }
}
ts-module mail "mail" [right-of: storage, gap: 16] {
  ts-listener receipt "sendReceipt()"
}

%% Calls
post-order --> auth : checks [id: post-auth]
post-order --> total : prices [id: post-total]
post-order --> repo : saves [id: post-save]
get-order --> repo : reads [id: get-read]
total --> items : adds up [id: total-items]

%% Types
sql-store -.-> repo : implements [id: store-implements, end-head: triangle]

%% Events
save -.-> placed : emits [id: save-emits]
placed -.-> receipt : heard by [id: receipt-hears]
```

## Next steps

- **Keep it true.** Put the diagram in a Markdown file beside the code, and change both in the same pull request. The [remark](/quick-start/remark) and [markdown-it](/quick-start/markdown-it) quick starts show it in your docs.
- **Make it from the code.** A diagram is only text, so a script can write one. Check what it writes with [`parse`](/reference/mariner#parse).
- **Draw the database too.** Tables and the links between them have [their own operators](/syntax/links#relationship-operators).
- **Show where it runs.** Draw [the stack under it](/guides/draw-a-software-stack), and [link the two diagrams](/guides/link-diagrams-together).
