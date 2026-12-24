# Link diagrams together

Infrastructure, the software on it and the code in that are three different pictures. This guide keeps them as three diagrams, and lets a reader click from one to the next.

You need two diagrams or more. [Draw a software stack](/guides/draw-a-software-stack) and [Draw how code is laid out](/guides/draw-the-layout-of-code) make two that go together.

## 1. Choose the levels

Each diagram should answer one question:

| Level | Question | Types to use |
| --- | --- | --- |
| Infrastructure | Which machines are there, and how are they connected? | `server`, `rack`, `subnet`, cloud products |
| Software | What runs on this machine? | `ubuntu`, `nginx`, `postgresql`, `application` |
| Code | What is this program made of? | `ts-class`, `python-module`, `go-package` |

## 2. Point down with `opens`

[`opens`](/reference/block-language#opens) makes a label a link to another diagram, by name. Say in the label that it can be clicked:

```mariner
server web "**Web server**\nsee what runs on it" [opens: "Web server"]
database db "Orders" [right-of: web, gap: 12]
web --> db : SQL
```

Then point back up from the other diagram, so that nobody gets stuck:

```mariner
server up "**Runs on**\nback to the network" [opens: "Network"]
ubuntu host "Ubuntu 24.04" [right-of: up, gap: 14] {
  nginx nginx "nginx"
  application shop "**Shop**\nsee the code" [right-of: nginx, gap: 8, opens: "Shop code"]
}
up --- host
```

## 3. Name the diagrams

In the [playground](/guides/use-the-playground), the name in `opens` is the name of a [saved diagram](/learn/from-text-to-picture#saved-diagram). It must match exactly. The templates **LAMP stack** and **Shop code** open each other, so load one and click its label to see it work.

A [share link](/learn/from-text-to-picture#share-link) carries one diagram only. To send somebody the whole set, use **Export**, then **Code**, which can put all your diagrams in one file.

## 4. Do it on your own page

On your own page, the view tells you which name was clicked and you decide what to show. Keep the diagrams by name, and draw the new one in the same view:

```ts
import { DEFAULT_CAMERA, parse, render } from "mariner-js";
declare const element: HTMLElement;

const diagrams: Record<string, string> = {
  Network: 'server web "Web server" [opens: "Web server"]',
  "Web server": 'server up "Back to the network" [opens: "Network"]',
};

const view = await render(diagrams.Network!, element);
view?.on("open", async (name) => {
  const source = diagrams[name];
  if (source === undefined) return console.warn(`There is no diagram called "${name}"`);
  view.setMap(await parse(source));
  view.setCamera(DEFAULT_CAMERA);
});
```

[`setMap`](/reference/mariner#View) keeps the camera where it was, which is wrong for a different diagram, so this puts it back to the start.

If each diagram has a page of its own, use [`href`](/reference/block-language#href) in place of `opens`. It is an ordinary link, and needs no code:

```mariner
server web "**Web server**" [href: https://example.com/diagrams/web-server]
```

## Next steps

- **Keep the ids the same.** If a machine has the id `web` in every diagram, one [batch](/live-data/send-values) of live values works for all of them.
- **Keep the names in one place.** A name in `opens` that matches nothing does nothing. If you generate your pages, check the names when you build.
