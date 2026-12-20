# With remark

Draw diagrams in Markdown that a remark pipeline renders. The plugin turns each `mariner` fence into a block for the browser to draw.

From the repository root:

```sh
pnpm install
pnpm --dir site/quick-starts/remark build
```

The build runs the pipeline below on a Markdown string, and fails if the fence did not become a `mariner` block:

<<< ../quick-starts/remark/build.ts

The plugin is documented in [`remarkMariner`](/reference/remark#remarkMariner). The page that shows the output must then call [`run`](/reference/mariner#run), as in [On a web page](/quick-start/browser).
