# Icons

An icon is a small picture placed on an object. It is drawn on one of the object's faces. The icons themselves come from the host, which registers them by name, so a diagram can only use icons the host has registered.

```mariner animate zoom=2
server web "Web" [icon: star on front]
```

## Faces

Four faces can take an icon: `front`, `top`, `left` and `right`. Not every entity type has every face. A server has a `front` and a `top`, so an icon on another face is an error. Write the face after the name:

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

Add `crisp` to an icon to draw it sharp:

```mariner zoom=2
server web "Web" [icon: cloud on top, crisp]
```

## Registering icons

The host registers icons with [`registerIcons`](/reference/mariner#registerIcons), mapping each name to an image. The docs site registers four sample icons, `star`, `lock`, `bolt` and `cloud`, and these are the ones shown above. Register your own before the diagram is drawn. [`registerIcons`](/reference/mariner#registerIcons) is listed in the mariner reference.

The idea is explained in [Icon](/learn/what-is-in-a-diagram#icon) and [Icon slot](/learn/kinds-of-thing#icon-slot) in Learn.
