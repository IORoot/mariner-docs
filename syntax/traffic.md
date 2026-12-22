# Traffic

Traffic is the moving mark drawn along a link, to show data flowing. A link without traffic is still drawn, and traffic does not change where the link goes.

Set the mark with `traffic:`. The names are `pulses`, `comet`, `gradient`, `dashes`, `packets`, `chevrons`, `dots`, `pixels`, and `none`.

```mariner animate zoom=2
server web "Web"
database db "Orders"
web --> db [traffic: pulses]
```

## Each name

```mariner zoom=2
server a "A"
server b "B"
a --> b [traffic: pulses]
```

```mariner zoom=2
server a "A"
server b "B"
a --> b [traffic: comet]
```

```mariner zoom=2
server a "A"
server b "B"
a --> b [traffic: gradient]
```

```mariner zoom=2
server a "A"
server b "B"
a --> b [traffic: dashes]
```

```mariner zoom=2
server a "A"
server b "B"
a --> b [traffic: packets]
```

```mariner zoom=2
server a "A"
server b "B"
a --> b [traffic: chevrons]
```

```mariner zoom=2
server a "A"
server b "B"
a --> b [traffic: dots]
```

```mariner zoom=2
server a "A"
server b "B"
a --> b [traffic: pixels]
```

`pixels` is a band four lanes wide of small squares that touch, each lane moving at its own speed. The band is always one unit across, whatever the thickness of the link.

```mariner zoom=2
server a "A"
server b "B"
a --> b [traffic: none]
```

## Colour and opacity

`traffic-color` sets the colour of the mark, and `traffic-opacity` how solid it is, from 0 to 1:

```mariner zoom=2
server a "A"
server b "B"
a --> b [traffic: comet, traffic-color: orange, traffic-opacity: 0.6]
```

## Width

`traffic-width` sets how wide the whole mark is, in units greater than 0 and up to 5. It does not depend on `thickness`, so a thin link can carry a wide band. Without it, the mark keeps the width of its pattern, scaled with the thickness of the link:

```mariner zoom=2
server a "A"
server b "B"
a --> b [traffic: pixels, traffic-width: 0.4]
```

The idea of traffic is in [Traffic](/learn/what-is-in-a-diagram#traffic) in Learn. Live values can change the traffic while the diagram is shown; see [Send live values](/live-data/send-values).
