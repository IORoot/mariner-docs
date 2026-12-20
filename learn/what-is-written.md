# What is written about a thing

The text of a diagram says what things are and how they look, in three forms.

## Attribute {#attribute}

One `key: value`, or bare flag, written in square brackets on a Node or Link. The [block language](/reference/block-language) lists every attribute.

## Header {#header}

The `%%{ }%%` line at the top of a Source. It holds key-and-value pairs that apply to the whole diagram.

## Setting {#setting}

One `key: value` written in the Header, applying to the whole diagram.

::: details More detail

A setting whose name begins with `text-` sets how every label looks. A label's own attribute takes precedence over it.

:::

## Look {#look}

The Attributes or Settings that say how a Label is shown and where clicking it leads. A Label's own Look wins over the diagram's.

## Placement {#placement}

Where the Source puts a Node: at a spot, or beside another Node.

::: details More detail

A Node can be placed at a spot with [`at`](/reference/block-language#at), or beside another Node with [`right-of`](/reference/block-language#right-of), [`left-of`](/reference/block-language#left-of), [`above`](/reference/block-language#above) or [`below`](/reference/block-language#below).

:::
