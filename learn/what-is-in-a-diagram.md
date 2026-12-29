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

## Top label {#top-label}

A Platform's Label, written flat on its top face along the edge from the bottom corner to the right corner. It is shown beside the floating Label, not instead of it. Every Platform has one unless it is turned off, for the whole diagram or for one Platform, with [`top-label`](/reference/block-language#top-label). Its letters are sized, aligned and coloured with [`top-label-size`](/reference/block-language#top-label-size), [`top-label-align`](/reference/block-language#top-label-align) and [`top-label-color`](/reference/block-language#top-label-color).

## Platform depth {#platform-depth}

How thick a Platform is, from its top face down. It is 1 Unit unless said, from 0, which is flat, to 4, and need not be a whole number. What stands on the Platform moves up or down with its top face. Set it for the whole diagram or for one Platform with [`platform-depth`](/reference/block-language#platform-depth). [`platform-radius`](/reference/block-language#platform-radius) rounds a Platform's corners in the same way.

## Text {#text}

An Object that is only words, its Label, lying flat on the ground or a Platform and seen at the diagram's angle. Its size is the box the words wrap in. See [`text`](/syntax/entity-types#text) in the entity types for an example.

## Icon {#icon}

A small picture placed on a face of a Node.

## Level {#level}

A self-contained part of a diagram with its own Nodes and Links, such as a floor or a building. A diagram can hold several Levels, written as `level "Building 1" { ... }`, and one is shown at a time. The first Level opens first. A stack of plates in the bottom right switches between them.

## Layer {#layer}

One named set of Links over a Level's Nodes, such as network or power, written as `layer "Network" { ... }` inside a Level. One Layer is shown at a time, so Links that would cross on one picture can each have a Layer of their own. A Link outside any Layer shows on all of its Level's Layers.
