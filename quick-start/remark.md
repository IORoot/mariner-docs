# With remark

Draw diagrams in Markdown that a remark pipeline renders. The plugin turns each `mariner` fence into a block for the browser to draw.

Install the library from npm:

```sh
npm install mariner-js remark-parse remark-rehype rehype-stringify unified
```

The code on this page is a runnable project in [`quick-starts/remark`](https://github.com/IORoot/mariner-docs/tree/main/quick-starts/remark).

This script runs a pipeline on a Markdown string, and fails if the fence did not become a `mariner` block:

<<< ../quick-starts/remark/build.ts

The plugin is documented in [`remarkMariner`](/reference/remark#remarkMariner). The page that shows the output must then call [`run`](/reference/mariner#run), as in [On a web page](/quick-start/browser).

Astro uses remark too, and [In Astro](/quick-start/astro) has the set-up for it. Docusaurus needs [a component instead](/quick-start/docusaurus).
