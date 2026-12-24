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

## Emblem {#emblem}

The small model on a Platform that says what holds the rest, such as MySQL's dolphin on a MySQL with databases in it. Only a kind of Node that is made to hold others has one.

## Collapsed {#collapsed}

Said of a Platform shown closed, as a single block with a count of what it holds. A [`View`](/reference/mariner#View) opens or closes Collapsed Platforms by their ids.

## Link {#link}

A joining of one Node to another, with a direction or none. The arrow a Link is written with is a [`LinkOperator`](/reference/mariner#LinkOperator).

## Connection {#connection}

The name shown in the Library panel, and in the settings, for a Link the author draws.

## Head {#head}

The shape drawn on an end of a Link: an arrow, a diamond, a circle, an entity relationship marker, or none. Each end has its own shape, colour and size, and the point of a Head is on the end of the line.

## Loose end {#loose-end}

The end of a Link that is left at a spot on the ground, joined to nothing.

::: details More detail

A Link's shape can be set by hand with the [`via`](/reference/block-language#via) attribute, which lists the points it passes through.

:::

## Route {#route}

The square-cornered path a Link takes. It is found automatically until someone shapes it by hand.

## Traffic {#traffic}

What moves along a Link to show which way it flows. The names it can take are listed as [`TRAFFIC`](/reference/mariner#TRAFFIC).

## Label {#label}

The words shown for a Node or Link. A Node without one shows its id.

## Text {#text}

An Object that is only words, its Label, lying flat on the ground or a Platform and seen at the diagram's angle. Its size is the box the words wrap in. See [`text`](/syntax/entity-types#text) in the entity types for an example.

## Icon {#icon}

A small picture placed on a face of a Node.
