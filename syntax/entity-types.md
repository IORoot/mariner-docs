# Entity types

Every node has an entity type, the first word of its statement. The type says what the node looks like and whether it is an object or a platform. Each type has a live diagram below, drawn from the block under it. Any type can be used in a diagram as written here.

The names are also listed by [`entityTypeNames`](/reference/mariner#entityTypeNames), and the kinds of thing are explained in [Kinds of thing](/learn/kinds-of-thing) in Learn.

## Objects

Objects stand on the ground. Most of the types here are for infrastructure, devices and services.

### server

```mariner animate zoom=2
server server "server"
```

### vm

```mariner zoom=2
vm vm "vm"
```

### container

```mariner zoom=2
container container "container"
```

### function

```mariner zoom=2
function function "function"
```

### database

```mariner zoom=2
database database "database"
```

### cache

```mariner zoom=2
cache cache "cache"
```

### bucket

```mariner zoom=2
bucket bucket "bucket"
```

### queue

```mariner zoom=2
queue queue "queue"
```

### load-balancer

```mariner zoom=2
load-balancer loadbalancer "load-balancer"
```

### firewall

```mariner zoom=2
firewall firewall "firewall"
```

### router

```mariner zoom=2
router router "router"
```

### switch

```mariner zoom=2
switch switch "switch"
```

### gateway

```mariner zoom=2
gateway gateway "gateway"
```

### dns

```mariner zoom=2
dns dns "dns"
```

### cdn

```mariner zoom=2
cdn cdn "cdn"
```

### cloud

```mariner zoom=2
cloud cloud "cloud"
```

### user

```mariner zoom=2
user user "user"
```

### client

```mariner zoom=2
client client "client"
```

### laptop

```mariner zoom=2
laptop laptop "laptop"
```

### phone

```mariner zoom=2
phone phone "phone"
```

### nas

```mariner zoom=2
nas nas "nas"
```

### wifi-hotspot

```mariner zoom=2
wifi-hotspot wifihotspot "wifi-hotspot"
```

### camera

```mariner zoom=2
camera camera "camera"
```

### tv

```mariner zoom=2
tv tv "tv"
```

### tablet

```mariner zoom=2
tablet tablet "tablet"
```

### lightbulb

```mariner zoom=2
lightbulb lightbulb "lightbulb"
```

### power-strip

```mariner zoom=2
power-strip powerstrip "power-strip"
```

### speaker

```mariner zoom=2
speaker speaker "speaker"
```

### modem

```mariner zoom=2
modem modem "modem"
```

### access-point

```mariner zoom=2
access-point accesspoint "access-point"
```

### patch-panel

```mariner zoom=2
patch-panel patchpanel "patch-panel"
```

### ups

```mariner zoom=2
ups ups "ups"
```

### printer

```mariner zoom=2
printer printer "printer"
```

### cell-tower

```mariner zoom=2
cell-tower celltower "cell-tower"
```

### satellite-dish

```mariner zoom=2
satellite-dish satellitedish "satellite-dish"
```

### desk-phone

```mariner zoom=2
desk-phone deskphone "desk-phone"
```

### iot-hub

```mariner zoom=2
iot-hub iothub "iot-hub"
```

### games-console

```mariner zoom=2
games-console gamesconsole "games-console"
```

### printer-3d

```mariner zoom=2
printer-3d printer3d "printer-3d"
```

### laser-cutter

```mariner zoom=2
laser-cutter lasercutter "laser-cutter"
```

### vpn

```mariner zoom=2
vpn vpn "vpn"
```

### proxy

```mariner zoom=2
proxy proxy "proxy"
```

### tunnel

```mariner zoom=2
tunnel tunnel "tunnel"
```


## Plain shapes

Plain shapes are geometry with no meaning. They are useful for a diagram that is not about infrastructure.

### square

```mariner zoom=2
square square "square"
```

### rectangle

```mariner zoom=2
rectangle rectangle "rectangle"
```

### sphere

```mariner zoom=2
sphere sphere "sphere"
```

### triangle

```mariner zoom=2
triangle triangle "triangle"
```

### diamond

```mariner zoom=2
diamond diamond "diamond"
```

### torus

```mariner zoom=2
torus torus "torus"
```

### cylinder

```mariner zoom=2
cylinder cylinder "cylinder"
```

### tube

```mariner zoom=2
tube tube "tube"
```

### cone

```mariner zoom=2
cone cone "cone"
```

### pyramid

```mariner zoom=2
pyramid pyramid "pyramid"
```

### wedge

```mariner zoom=2
wedge wedge "wedge"
```


## Platforms

Platforms hold other nodes. See [Platforms](/syntax/platforms) for how nesting works.

### zone

```mariner zoom=2
zone zone "zone"
```

### region

```mariner zoom=2
region region "region"
```

### vpc

```mariner zoom=2
vpc vpc "vpc"
```

### subnet

```mariner zoom=2
subnet subnet "subnet"
```

### rack

```mariner zoom=2
rack rack "rack"
```

### cluster

```mariner zoom=2
cluster cluster "cluster"
```

