# Icons

An icon is a small picture placed on an object. It is drawn on one of the object's faces. An icon is either a name the host has registered, or the path or URL of an image.

```mariner animate zoom=2
server web "Web" [icon: star on front]
```

## Faces

Every node can take an icon on four faces: `front`, `top`, `left` and `right`. An entity type can name more places of its own, called icon slots. Any other name is an error. Write the face after the icon's name:

```mariner zoom=2
server web "Web" [icon: lock on front]
```

```mariner zoom=2
server web "Web" [icon: bolt on top]
```

Several icons can go on one node by repeating the `icon` attribute:

```mariner zoom=2
server web "Web" [icon: star on top, icon: lock on front]
```

## Crisp

Add `crisp` to draw a node's icons sharp and in their own colours. It applies to every icon on the node:

```mariner zoom=2
server web "Web" [icon: cloud on top, crisp]
```

## Icons from a URL

Where the icon is not a registered name, it is read as an image path or URL. The playground's icon picker offers the logos of [Simple Icons](https://simpleicons.org), and writes them as `https://cdn.simpleicons.org/<name>`, with an optional colour after it as `https://cdn.simpleicons.org/<name>/<hex>`, where the hex has no `#`:

```text
server web "Web" [icon: https://cdn.simpleicons.org/github on front]
```

The page loads the image when the diagram is drawn. A host can turn this off with [`setIconUrlLoading`](/reference/mariner#setIconUrlLoading).

## Registering icons

The host registers icons with [`registerIcons`](/reference/mariner#registerIcons), mapping each name to an image. The docs site registers four sample icons, `star`, `lock`, `bolt` and `cloud`, and these are the ones shown above. Register your own before the diagram is drawn. [`registerIcons`](/reference/mariner#registerIcons) is listed in the mariner reference.

The idea is explained in [Icon](/learn/what-is-in-a-diagram#icon) and [Icon slot](/learn/kinds-of-thing#icon-slot) in Learn.
