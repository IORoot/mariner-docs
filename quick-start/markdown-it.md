# With markdown-it

Draw diagrams in Markdown rendered by markdown-it, which VitePress uses. The plugin turns each `mariner` fence into a block for the browser to draw.

Install the library from npm:

```sh
npm install mariner-js markdown-it
```

The code on this page is a runnable project in [`quick-starts/markdown-it`](https://github.com/IORoot/mariner-docs/tree/main/quick-starts/markdown-it).

This script renders a Markdown string, and fails if the fence did not become a `mariner` block:

<<< ../quick-starts/markdown-it/build.ts

The plugin is documented in [`marinerMarkdownIt`](/reference/markdown-it#marinerMarkdownIt). In a VitePress site, add it with `markdown.config` in `.vitepress/config`, as this site does for its own fences.
