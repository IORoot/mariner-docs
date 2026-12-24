# Draw a database

A database diagram shows the tables, the columns that matter, and how the tables are joined. This guide draws the database of a small shop. The [complete diagram](#the-complete-diagram) is at the end.

You need to know how to write [nodes](/learn/what-is-in-a-diagram#node) and [links](/learn/what-is-in-a-diagram#link). If you don't yet, read [Syntax](/syntax/) first.

## 1. Draw a table and its columns

A `sql-table` can hold other things, so put its columns inside it. Mark the keys in the text, in bold:

```mariner
sql-table orders "orders" {
  sql-column orders-id "**id** PK"
  sql-column orders-customer "**customer_id** FK" [below: orders-id, gap: 3]
  sql-column orders-placed "placed_at" [below: orders-customer, gap: 3]
}
```

Every id in a diagram must be different, and most tables have an `id` column. Starting each id with the name of its table, as in `orders-id`, keeps them apart.

Leave out the columns that everyone expects, such as `created_at`. A reader wants the keys, and the few columns that explain the table.

## 2. Join the tables

Database diagrams mark each end of a line with how many rows can be there. This is called crow's foot notation. Each end has a mark for the fewest and a mark for the most:

| At the end of the line | Left end | Right end |
| --- | --- | --- |
| Exactly one | `\|\|` | `\|\|` |
| None or one | `\|o` | `o\|` |
| One or more | `}\|` | `\|{` |
| None or more | `}o` | `o{` |

Put a left end, `--` and a right end together. This says that one customer has any number of orders, and that each order has exactly one customer:

```mariner
sql-table customers "customers"
sql-table orders "orders" [right-of: customers, gap: 18]
customers ||--o{ orders : places [arrowSize: 2, traffic: none]
```

The marks are small, and anything moving along the line hides them. So `arrowSize` makes them bigger, and `traffic: none` keeps the line still.

Read it from each side in turn, to check it: "a customer has none or more orders", then "an order has exactly one customer".

Use `..` in place of `--` for a dashed line. Many people use that for a join that the database doesn't enforce with a foreign key. The rest is in [Relationship operators](/syntax/links#relationship-operators).

## 3. Join many to many

A product is in many orders, and an order has many products. A database needs a table between them, so draw it:

```mariner
sql-table orders "orders"
sql-table lines "order_lines" [right-of: orders, gap: 16]
sql-table products "products" [right-of: lines, gap: 16]
orders ||--|{ lines : has [arrowSize: 2, traffic: none]
products ||--o{ lines : "is in" [arrowSize: 2, traffic: none]
```

## 4. Add views and code

A view, a trigger or a stored procedure has a type of its own. Draw a dashed arrow from it to what it reads or changes:

```mariner
sql-table orders "orders"
sql-view sales "daily_sales" [right-of: orders, gap: 16]
sql-trigger stock "reserve_stock" [below: orders, gap: 14]
sales -.-> orders : reads
orders -.-> stock : "on insert"
```

There are also types for `sql-schema`, `sql-index`, `sql-constraint`, `sql-function` and `sql-sequence`.

## 5. Put them in a schema

A `sql-schema` holds tables, and a database product such as `postgresql` holds schemas. With both, one diagram can show which service owns which tables. Colour each schema, so that a line that crosses from one to another stands out.

A crowded diagram hides a label that would cover another. If the name of a table goes missing, move it to an empty side with [`text-position`](/reference/block-language#text-position).

## The complete diagram

```mariner height=640px zoom=0.62
%% The shop's database: who ordered what, and what is left.
postgresql pg "PostgreSQL" {
  sql-schema sales "sales" {
    sql-table customers "customers" [text-position: left] {
      sql-column customers-id "**id** PK"
    }
    sql-table orders "orders" [right-of: customers, gap: 18] {
      sql-column orders-id "**id** PK"
      sql-column orders-customer "**customer_id** FK" [below: orders-id, gap: 3]
    }
    sql-table lines "order_lines" [below: orders, gap: 16, text-position: left] {
      sql-column lines-order "**order_id** FK"
      sql-column lines-product "**product_id** FK" [below: lines-order, gap: 3]
    }
    sql-view daily "daily_sales" [left-of: lines, gap: 18]
  }
  sql-schema stock "stock" [right-of: sales, gap: 10, color.body: #8cc7a4] {
    sql-table products "products" {
      sql-column products-id "**id** PK"
      sql-column products-left "in_stock" [below: products-id, gap: 3]
    }
  }
}
customers ||--o{ orders : places [arrowSize: 2, traffic: none]
orders ||--|{ lines : has [arrowSize: 2, traffic: none]
products ||--o{ lines : "is in" [arrowSize: 2, traffic: none]
daily -.-> lines : reads
```

## Next steps

- **Show where it runs.** Put the database in a server or a cloud account, and link the two diagrams: this is in [the guide to linked diagrams](/guides/link-diagrams-together).
- **Show who uses it.** [Draw how code is laid out](/guides/draw-the-layout-of-code) has the types for the classes that read these tables.
- **Too many tables?** Draw one diagram for each schema. Past about 20 tables, the lines are hard to follow.
