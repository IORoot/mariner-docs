# Quick start

The fastest way to try Mariner is the [playground](https://marinerjs.com/playground/): open it, type, and the diagram draws itself. There is nothing to install.

## Try it here

Change the text, and the diagram changes with it:

```mariner editable
server web "Web"
database db "Orders"
web --> db
```

Each line is a thing or a connection. `server web "Web"` is a server with the id `web` and the label "Web", and `web --> db` draws a line between two ids. Add `cache redis "Cache"` on a new line, then `web --> redis`.

## Use the playground

Open the [playground](https://marinerjs.com/playground/) and click **New**, or start from a template.

![The playground, with a diagram's text on the left and the diagram on the right](/guides/overview.png)

[Use the playground](/guides/use-the-playground) shows what is in it.

## Put a diagram on your own page

Install the library, write the diagram in a `<pre class="mariner">` element, and call `run()`:

```sh
npm install mariner-js
```

Pick what your page is built with:

| You use | Start here |
| --- | --- |
| HTML and JavaScript | [On a web page](/quick-start/browser) |
| React | [In React](/quick-start/react) |
| Astro | [In Astro](/quick-start/astro) |
| Docusaurus | [In Docusaurus](/quick-start/docusaurus) |
| Markdown, with remark | [With remark](/quick-start/remark) |
| Markdown, with markdown-it | [With markdown-it](/quick-start/markdown-it) |

## Then

- Show CPU, memory and bandwidth on a diagram: [Live updates](/quick-start/live-updates).
- Let an AI draw it for you: [Connect an AI over MCP](/agents/connect-over-mcp).
- Learn every statement: [Syntax](/syntax/).
