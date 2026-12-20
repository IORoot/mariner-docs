# On a web page

Draw a diagram on any web page. The page holds a `mariner` block, and one call draws it.

Until the packages are published, the quick starts run from this repository. From the repository root:

```sh
pnpm install
pnpm --dir site/quick-starts/browser build
```

The build type-checks the code below and bundles it. The page is in `site/quick-starts/browser/index.html`:

<<< ../quick-starts/browser/index.html

The script draws every `mariner` block on the page. It is `main.ts`:

<<< ../quick-starts/browser/main.ts

`run()` is documented in [`run`](/reference/mariner#run). It returns the views it drew, so you can hold on to one to change the diagram later.

To see the page, serve the build with `pnpm --dir site/quick-starts/browser exec vite preview`.
