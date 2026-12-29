# Kinds of thing

Nodes come in kinds, and each kind is drawn with parts the reader can name.

## Colour role {#colour-role}

A named part of a kind of Node that takes a colour, such as its body or accent.

::: details More detail

A kind of Node names its colour roles when it is defined, as an [`EntityType`](/reference/mariner#EntityType). A [`Theme`](/reference/mariner#Theme) gives each role its colour.

:::

## Icon slot {#icon-slot}

A named place on a kind of Node where an Icon can go.

::: details More detail

An [`icon`](/reference/block-language#icon) attribute puts an Icon into one of the slots its kind offers, on the side named in the attribute.

:::

## Entity type {#entity-type}

What a kind of Node is, such as `server`, whichever Renderer draws it: its size, its Icon slots and its Colour roles. The names of the registered kinds are listed by [`entityTypeNames`](/reference/mariner#entityTypeNames).

## Flat shape {#flat-shape}

One of the shapes of a [Mermaid](https://mermaid.js.org) flowchart, lying on the ground with its Label written on top. Its name is `flat-` and what Mermaid calls it, such as `flat-diamond`. [Flat shapes](/syntax/entity-types#flat-shapes) lists them all.

::: details More detail

A Flat shape is drawn afresh for the size it is given, so its lines and corners aren't stretched, and it is as high at any size. The plain solids, such as `diamond` and `sphere`, are not Flat shapes.

:::

## Skin {#skin}

How one Renderer draws one Entity type.

::: details More detail

Skins are given for each renderer in an [`EntityPack`](/reference/mariner#EntityPack), beside the kinds themselves.

:::

## Pack {#pack}

A set of Entity types and Skins that is added together.

::: details More detail

[`registerEntities`](/reference/mariner#registerEntities) adds a pack. A later pack replaces what an earlier one had under the same name.

:::

## Theme {#theme}

The colours that belong to one Renderer. It is not something a user picks.

## Colour theme {#colour-theme}

A set of colours a person saves and applies to Objects. A Colour theme is chosen by hand, where a Theme is what a Renderer draws with.

::: details More detail

The two are easy to confuse because both are sets of colours. The Theme belongs to the Renderer; a Colour theme belongs to the person who made it.

:::
