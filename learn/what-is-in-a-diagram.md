# What is in a diagram

These ideas name the parts of a diagram and how they connect.

## Node {#node}

Anything the diagram names with an id. Each id given in the Source makes a Node, and an [`ElementRef`](/reference/mariner#ElementRef) refers to one by its kind and id.

## Object {#object}

A Node that stands on its own, such as a server or a database. No other Node stands on it.

## Platform {#platform}

A Node that others stand on, because its type says so or because it holds other Nodes. A region, a subnet or a rack is a Platform.

## Home {#home}

The Platform an Object belongs to most, when it stands on several. Its other Platforms share it.

## Collapsed {#collapsed}

Said of a Platform shown closed, as a single block with a count of what it holds. A [`View`](/reference/mariner#View) opens or closes Collapsed Platforms by their ids.

## Link {#link}

A joining of one Node to another, with a direction or none. The arrow a Link is written with is a [`LinkOperator`](/reference/mariner#LinkOperator).

## Connection {#connection}

The name shown in the Library panel and the toolbar for a Link the author draws.

## Loose end {#loose-end}

The end of a Link that is left at a spot on the ground, joined to nothing.

::: details More detail

A Link's shape can be set by hand with the [`via`](/reference/block-language#via) attribute, which lists the points it passes through.

:::

## Branch {#branch}

A Link that starts from a point along another Link, so one line splits into several. The point is a number of grid steps from the start of the parent's route, and a Branch's id is the parent's id with the next index. See [Branches](/syntax/links#branches).

## Merge {#merge}

A Link that ends on a point along another Link, or on a Node that several Links already end on. See [Merges](/syntax/links#merges).

## Route {#route}

The square-cornered path a Link takes. It is found automatically until someone shapes it by hand.

## Traffic {#traffic}

What moves along a Link to show which way it flows. The names it can take are listed as [`TRAFFIC`](/reference/mariner#TRAFFIC).

## Label {#label}

The words shown for a Node or Link. A Node without one shows its id.

## Icon {#icon}

A small picture placed on a face of a Node.
