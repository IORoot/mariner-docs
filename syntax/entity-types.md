# Entity types

Every node has an entity type, the first word of its statement. The type says what the node looks like and whether it is an object or a platform. The general types each have a live diagram below, drawn from the block under it. [Products, software and code](#products-software-and-code) are listed by name at the end. Any type can be used in a diagram as written here.

The names are also listed by [`entityTypeNames`](/reference/mariner#entityTypeNames), [you can add your own](/extend/entity-types), and the kinds of thing are explained in [Kinds of thing](/learn/kinds-of-thing) in Learn.

## Objects

Objects stand on the ground. Most of the types here are for infrastructure, devices and services.

### server

```mariner
server server "server"
```

### vm

```mariner
vm vm "vm"
```

### container

```mariner
container container "container"
```

### function

```mariner
function function "function"
```

### database

```mariner
database database "database"
```

### cache

```mariner
cache cache "cache"
```

### bucket

```mariner
bucket bucket "bucket"
```

### queue

```mariner
queue queue "queue"
```

### load-balancer

```mariner
load-balancer loadbalancer "load-balancer"
```

### firewall

```mariner
firewall firewall "firewall"
```

### router

```mariner
router router "router"
```

### switch

```mariner
switch switch "switch"
```

### gateway

```mariner
gateway gateway "gateway"
```

### dns

```mariner
dns dns "dns"
```

### cdn

```mariner
cdn cdn "cdn"
```

### cloud

```mariner
cloud cloud "cloud"
```

### user

```mariner
user user "user"
```

### client

```mariner
client client "client"
```

### laptop

```mariner
laptop laptop "laptop"
```

### phone

```mariner
phone phone "phone"
```

### nas

```mariner
nas nas "nas"
```

### wifi-hotspot

```mariner
wifi-hotspot wifihotspot "wifi-hotspot"
```

### camera

```mariner
camera camera "camera"
```

### tv

```mariner
tv tv "tv"
```

### tablet

```mariner
tablet tablet "tablet"
```

### lightbulb

```mariner
lightbulb lightbulb "lightbulb"
```

### power-strip

```mariner
power-strip powerstrip "power-strip"
```

### speaker

```mariner
speaker speaker "speaker"
```

### modem

```mariner
modem modem "modem"
```

### access-point

```mariner
access-point accesspoint "access-point"
```

### patch-panel

```mariner
patch-panel patchpanel "patch-panel"
```

### ups

```mariner
ups ups "ups"
```

### printer

```mariner
printer printer "printer"
```

### cell-tower

```mariner
cell-tower celltower "cell-tower"
```

### satellite-dish

```mariner
satellite-dish satellitedish "satellite-dish"
```

### desk-phone

```mariner
desk-phone deskphone "desk-phone"
```

### iot-hub

```mariner
iot-hub iothub "iot-hub"
```

### games-console

```mariner
games-console gamesconsole "games-console"
```

### printer-3d

```mariner
printer-3d printer3d "printer-3d"
```

### laser-cutter

```mariner
laser-cutter lasercutter "laser-cutter"
```

### vpn

```mariner
vpn vpn "vpn"
```

### proxy

```mariner
proxy proxy "proxy"
```

### tunnel

```mariner
tunnel tunnel "tunnel"
```


## Plain shapes

Plain shapes are geometry with no meaning. They are useful for a diagram that is not about infrastructure.

### square

```mariner
square square "square"
```

### rectangle

```mariner
rectangle rectangle "rectangle"
```

### sphere

```mariner
sphere sphere "sphere"
```

### triangle

```mariner
triangle triangle "triangle"
```

### diamond

```mariner
diamond diamond "diamond"
```

### torus

```mariner
torus torus "torus"
```

### cylinder

```mariner
cylinder cylinder "cylinder"
```

### tube

```mariner
tube tube "tube"
```

### cone

```mariner
cone cone "cone"
```

### pyramid

```mariner
pyramid pyramid "pyramid"
```

### wedge

```mariner
wedge wedge "wedge"
```


## Flat shapes

To draw a flowchart, use the flat shapes. They are the shapes of [Mermaid's flowcharts](https://mermaid.js.org/syntax/flowchart.html), lying on the ground with the label written on top.

```mariner
flat-stadium start "Order placed"
flat-diamond stock "In stock?"
flat-document invoice "Send invoice"
flat-rectangle reorder "Order more"
start --> stock
stock --> invoice : yes
stock --> reorder : no
```

- **Size**: the words wrap inside the shape, and what doesn't fit ends in an ellipsis (…). Make room with [`size`](/reference/block-language#size), as `size: 20x14`. The lines and corners aren't stretched.
- **Label**: to float the label beside the shape instead, set [`text-style`](/reference/block-language#text-style) to `standard` or `callout`. The smallest shapes, such as `flat-filled-circle`, have no room for words, so their labels always float.
- **From Mermaid**: the playground turns a Mermaid flowchart into a diagram of these. See [Import](/guides/use-the-playground#import).

There are 52, and [`flatShapeNames`](/reference/mariner#flatShapeNames) lists them in code:

| Type | What it stands for |
| --- | --- |
| `flat-rectangle` | Process |
| `flat-rounded-rectangle` | Event |
| `flat-stadium` | Terminal point |
| `flat-circle` | Start |
| `flat-diamond` | Decision |
| `flat-hexagon` | Prepare conditional |
| `flat-lean-right` | Data input or output |
| `flat-lean-left` | Data output or input |
| `flat-trapezoid-bottom` | Priority action |
| `flat-trapezoid-top` | Manual operation |
| `flat-cylinder` | Database |
| `flat-lined-cylinder` | Disk storage |
| `flat-horizontal-cylinder` | Direct access storage |
| `flat-data-store` | Data store |
| `flat-framed-rectangle` | Subprocess |
| `flat-lined-rectangle` | Lined process |
| `flat-divided-rectangle` | Divided process |
| `flat-window-pane` | Internal storage |
| `flat-stacked-rectangle` | Multi-process |
| `flat-tagged-rectangle` | Tagged process |
| `flat-notched-rectangle` | Card |
| `flat-sloped-rectangle` | Manual input |
| `flat-half-rounded-rectangle` | Delay |
| `flat-curved-trapezoid` | Display |
| `flat-notched-pentagon` | Loop limit |
| `flat-bow-tie-rectangle` | Stored data |
| `flat-odd` | Odd |
| `flat-flag` | Paper tape |
| `flat-document` | Document |
| `flat-lined-document` | Lined document |
| `flat-stacked-document` | Multi-document |
| `flat-tagged-document` | Tagged document |
| `flat-triangle` | Extract |
| `flat-flipped-triangle` | Manual file |
| `flat-double-circle` | Stop, as a double circle |
| `flat-small-circle` | Start, small |
| `flat-framed-circle` | Stop |
| `flat-filled-circle` | Junction |
| `flat-crossed-circle` | Summary |
| `flat-filled-rectangle` | Fork or join |
| `flat-hourglass` | Collate |
| `flat-lightning-bolt` | Communication link |
| `flat-curly-brace` | Comment |
| `flat-curly-brace-right` | Comment, brace on the right |
| `flat-curly-braces` | Comment, braces on both sides |
| `flat-person` | Person |
| `flat-cloud` | Cloud |
| `flat-bang` | Bang |
| `flat-bucket` | Object storage bucket |
| `flat-folder` | Folder |
| `flat-browser` | Browser window |
| `flat-console` | Terminal window |


## Platforms

Platforms hold other nodes. See [Platforms](/syntax/platforms) for how nesting works.

### zone

```mariner
zone zone "zone"
```

### region

```mariner
region region "region"
```

### vpc

```mariner
vpc vpc "vpc"
```

### subnet

```mariner
subnet subnet "subnet"
```

### rack

```mariner
rack rack "rack"
```

### cluster

```mariner
cluster cluster "cluster"
```


## Text

[Text](/learn/what-is-in-a-diagram#text) is an object that is only words, for a heading over an area or a note beside something. The words are its label, in Markdown or HTML, and they lie flat at the diagram's angle.

```mariner
database db "Database"
text note "**Nightly backup**\nKept for 30 days" [right-of: db]
```

- **Size**: the box is 16×6 units unless [`size`](/reference/block-language#size) is given, as `size: 20x8`. Words wrap to its width. Where they don't all fit, the last line that does ends in an ellipsis (…). A larger box doesn't make the letters larger: [`text-size`](/reference/block-language#text-size) does.
- **Colour**: Text has no [colour roles](/learn/kinds-of-thing#colour-role), so `color` on it is an error. Use [`text-color`](/reference/block-language#text-color) for the words and [`text-bg`](/reference/block-language#text-bg) for a background, which it doesn't have otherwise.
- **Position**: [`text-position`](/reference/block-language#text-position) and [`text-offset`](/reference/block-language#text-offset) do nothing to Text. They move a label about its object, and here the words are the object. Place it as you would any other node: see [Placement](/syntax/placement).


## Products, software and code

These are written like any other type. The playground's [Library](/guides/use-the-playground#the-library) shows a picture of each. Software and most parts of code can [hold other nodes](/syntax/platforms#nestable-types).

```mariner
aws-lambda fn "Orders"
aws-dynamodb table "Orders table" [right-of: fn]
fn --> table
```

### Devices

`iphone`, `ipad`, `macbook-pro`, `imac`, `mac-mini`, `mac-studio`, `mac-pro`, `studio-display`, `apple-watch`, `airpods`, `vision-pro`, `apple-tv`, `homepod`, `windows-pc`, `alienware-laptop`, `dell-xps`, `framework-laptop`, `thinkpad`, `surface`, `chromebook`, `raspberry-pi`, `intel-nuc`, `dell-poweredge`, `hpe-proliant`, `supermicro-server`, `synology-nas`, `unifi-dream-machine`, `samsung-galaxy`, `google-pixel`, `playstation-5`, `xbox-series-x`, `nintendo-switch`, `steam-deck`, `meta-quest`, `amazon-echo`, `nest-thermostat`

### Azure

`azure-vm`, `azure-vm-scale-set`, `azure-app-service`, `azure-functions`, `azure-aks`, `azure-container-apps`, `azure-container-registry`, `azure-storage-account`, `azure-managed-disk`, `azure-sql-database`, `azure-postgresql`, `azure-cosmos-db`, `azure-redis`, `azure-app-gateway`, `azure-load-balancer`, `azure-front-door`, `azure-vpn-gateway`, `azure-expressroute`, `azure-dns`, `azure-bastion`, `azure-nat-gateway`, `azure-private-endpoint`, `azure-firewall`, `azure-nsg`, `azure-key-vault`, `azure-entra-id`, `azure-api-management`, `azure-service-bus`, `azure-event-hubs`, `azure-event-grid`, `azure-logic-apps`, `azure-monitor`, `azure-ai-foundry`, `azure-subscription`, `azure-resource-group`, `azure-vnet`, `azure-subnet`

### AWS

`aws-ec2`, `aws-auto-scaling`, `aws-lambda`, `aws-ecs`, `aws-eks`, `aws-fargate`, `aws-ecr`, `aws-s3`, `aws-ebs`, `aws-efs`, `aws-rds`, `aws-aurora`, `aws-dynamodb`, `aws-elasticache`, `aws-redshift`, `aws-load-balancer`, `aws-api-gateway`, `aws-cloudfront`, `aws-route-53`, `aws-internet-gateway`, `aws-nat-gateway`, `aws-transit-gateway`, `aws-direct-connect`, `aws-security-group`, `aws-network-firewall`, `aws-waf`, `aws-iam`, `aws-cognito`, `aws-secrets-manager`, `aws-sqs`, `aws-sns`, `aws-eventbridge`, `aws-step-functions`, `aws-kinesis`, `aws-cloudwatch`, `aws-bedrock`, `aws-account`, `aws-region`, `aws-vpc`, `aws-subnet`

### Google Cloud

`gcp-compute-engine`, `gcp-cloud-run`, `gcp-cloud-functions`, `gcp-gke`, `gcp-app-engine`, `gcp-artifact-registry`, `gcp-cloud-storage`, `gcp-persistent-disk`, `gcp-filestore`, `gcp-cloud-sql`, `gcp-spanner`, `gcp-firestore`, `gcp-bigtable`, `gcp-memorystore`, `gcp-bigquery`, `gcp-load-balancing`, `gcp-cloud-cdn`, `gcp-cloud-dns`, `gcp-cloud-nat`, `gcp-cloud-vpn`, `gcp-interconnect`, `gcp-cloud-router`, `gcp-cloud-firewall`, `gcp-cloud-armor`, `gcp-iam`, `gcp-secret-manager`, `gcp-pub-sub`, `gcp-workflows`, `gcp-dataflow`, `gcp-apigee`, `gcp-cloud-monitoring`, `gcp-vertex-ai`, `gcp-project`, `gcp-vpc`, `gcp-subnet`

### Software

`linux`, `ubuntu`, `debian`, `alpine`, `red-hat`, `fedora`, `freebsd`, `windows-server`, `apache`, `nginx`, `litespeed`, `iis`, `caddy`, `traefik`, `haproxy`, `envoy`, `varnish`, `tomcat`, `php`, `nodejs`, `bun`, `deno`, `javascript`, `typescript`, `python`, `java`, `dotnet`, `golang`, `rust`, `ruby`, `perl`, `mysql`, `mariadb`, `postgresql`, `sqlite`, `sql-server`, `oracle-database`, `mongodb`, `cassandra`, `clickhouse`, `neo4j`, `couchdb`, `influxdb`, `redis`, `valkey`, `memcached`, `elasticsearch`, `opensearch`, `kafka`, `rabbitmq`, `nats`, `mosquitto`, `etcd`, `laravel`, `symfony`, `django`, `flask`, `fastapi`, `express`, `nestjs`, `spring-boot`, `rails`, `react`, `nextjs`, `vue`, `nuxt`, `angular`, `svelte`, `jquery`, `wordpress`, `drupal`, `joomla`, `magento`, `ghost`, `nextcloud`, `moodle`, `keycloak`, `docker-engine`, `podman`, `kubernetes`, `helm`, `terraform`, `ansible`, `jenkins`, `gitlab`, `github-actions`, `argo-cd`, `nomad`, `airflow`, `prometheus`, `grafana`, `loki`, `opentelemetry`, `sentry`, `vault`, `consul`, `minio`, `proxmox`, `vmware`, `portainer`, `virtual-host`, `table`, `application`, `scheduled-job`, `config-file`

### C

`c-source-file`, `c-header`, `c-struct`, `c-union`, `c-enum`, `c-typedef`, `c-function`, `c-pointer`, `c-constant`, `c-variable`, `c-macro`

### C#

`csharp-namespace`, `csharp-class`, `csharp-interface`, `csharp-struct`, `csharp-record`, `csharp-enum`, `csharp-method`, `csharp-property`, `csharp-field`, `csharp-constant`, `csharp-variable`, `csharp-event`, `csharp-delegate`, `csharp-attribute`

### C++

`cpp-namespace`, `cpp-header`, `cpp-class`, `cpp-struct`, `cpp-template`, `cpp-enum`, `cpp-function`, `cpp-method`, `cpp-field`, `cpp-pointer`, `cpp-constant`, `cpp-variable`, `cpp-macro`

### Dart

`dart-library`, `dart-class`, `dart-mixin`, `dart-extension`, `dart-enum`, `dart-function`, `dart-method`, `dart-field`, `dart-constant`, `dart-variable`, `dart-future`, `dart-stream`

### Go

`go-package`, `go-struct`, `go-interface`, `go-function`, `go-method`, `go-field`, `go-constant`, `go-variable`, `go-pointer`, `go-goroutine`, `go-channel`

### Java

`java-package`, `java-class`, `java-abstract-class`, `java-interface`, `java-enum`, `java-record`, `java-method`, `java-field`, `java-constant`, `java-variable`, `java-annotation`

### JavaScript

`js-module`, `js-class`, `js-object`, `js-function`, `js-method`, `js-property`, `js-constant`, `js-variable`, `js-promise`, `js-event`, `js-listener`

### Kotlin

`kotlin-package`, `kotlin-class`, `kotlin-data-class`, `kotlin-interface`, `kotlin-object`, `kotlin-enum`, `kotlin-function`, `kotlin-method`, `kotlin-property`, `kotlin-constant`, `kotlin-variable`, `kotlin-coroutine`

### Objective-C

`objc-header`, `objc-class`, `objc-protocol`, `objc-category`, `objc-method`, `objc-property`, `objc-constant`, `objc-variable`, `objc-pointer`, `objc-block`, `objc-macro`

### PHP

`php-namespace`, `php-class`, `php-abstract-class`, `php-interface`, `php-trait`, `php-enum`, `php-function`, `php-method`, `php-property`, `php-constant`, `php-variable`, `php-event`, `php-listener`

### PowerShell

`powershell-module`, `powershell-script`, `powershell-cmdlet`, `powershell-class`, `powershell-function`, `powershell-parameter`, `powershell-variable`, `powershell-alias`, `powershell-pipeline`

### Python

`python-package`, `python-module`, `python-class`, `python-dataclass`, `python-function`, `python-method`, `python-attribute`, `python-constant`, `python-variable`, `python-decorator`, `python-generator`

### R

`r-package`, `r-script`, `r-data-frame`, `r-function`, `r-vector`, `r-list`, `r-variable`

### Ruby

`ruby-module`, `ruby-class`, `ruby-method`, `ruby-attribute`, `ruby-constant`, `ruby-variable`, `ruby-block`, `ruby-symbol`

### Rust

`rust-crate`, `rust-module`, `rust-struct`, `rust-enum`, `rust-trait`, `rust-impl`, `rust-function`, `rust-method`, `rust-field`, `rust-constant`, `rust-static`, `rust-variable`, `rust-macro`

### Scala

`scala-package`, `scala-class`, `scala-case-class`, `scala-object`, `scala-trait`, `scala-enum`, `scala-method`, `scala-value`, `scala-variable`

### Shell

`shell-script`, `shell-function`, `shell-variable`, `shell-argument`, `shell-alias`, `shell-pipe`

### SQL

`sql-schema`, `sql-table`, `sql-view`, `sql-column`, `sql-index`, `sql-constraint`, `sql-stored-procedure`, `sql-function`, `sql-trigger`, `sql-sequence`

### Swift

`swift-module`, `swift-class`, `swift-struct`, `swift-protocol`, `swift-extension`, `swift-enum`, `swift-actor`, `swift-function`, `swift-method`, `swift-property`, `swift-constant`, `swift-variable`, `swift-closure`

### TypeScript

`ts-namespace`, `ts-module`, `ts-class`, `ts-interface`, `ts-type-alias`, `ts-enum`, `ts-function`, `ts-method`, `ts-property`, `ts-constant`, `ts-variable`, `ts-event`, `ts-listener`
