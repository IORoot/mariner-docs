# In Astro

Draw every `mariner` block in your Astro pages. A plugin prepares the blocks when the site is built, and a script draws them in the browser.

Install the library, and Astro's remark package, which runs the plugin:

```sh
npm install mariner-js @astrojs/markdown-remark
```

## 1. Add the plugin

In `astro.config.mjs`:

```text
import { unified } from "@astrojs/markdown-remark";
import { defineConfig } from "astro/config";
import { remarkMariner } from "mariner-js/remark";

export default defineConfig({
  markdown: { processor: unified({ remarkPlugins: [remarkMariner] }) },
});
```

This is for Astro 7. In Astro 6 and earlier, leave out `@astrojs/markdown-remark` and write `markdown: { remarkPlugins: [remarkMariner] }`.

The plugin is documented in [`remarkMariner`](/reference/remark#remarkMariner).

## 2. Draw the diagrams

Put this script in the layout that your pages use:

```text
<script>
  import { run } from "mariner-js";

  await run();
</script>
```

[`run`](/reference/mariner#run) draws every block on the page.

If your layout has Astro's `<ClientRouter />`, moving to another page does not load the page again. Draw on each arrival, and free the diagrams on the way out:

```text
<script>
  import { run, type View } from "mariner-js";

  let views: View[] = [];
  document.addEventListener("astro:page-load", async () => {
    views = await run();
  });
  document.addEventListener("astro:before-swap", () => {
    for (const view of views) view.dispose();
    views = [];
  });
</script>
```

## 3. Write a diagram

In any Markdown page that uses the layout:

````text
```mariner
server web "Web server"
database db "Orders" [right-of: web, gap: 10]
web --> db : SQL
```
````

The library's own [example site](https://github.com/IORoot/mariner.js/tree/main/examples/astro) is a complete Astro project.

## Next steps

- **Many diagrams on one page.** Draw each one as it is scrolled to: see [Speed up large diagrams](/guides/speed-up-large-diagrams#many-diagrams-on-one-page).
- **A component in place of Markdown.** The one in [In React](/quick-start/react) works in Astro with `client:visible`.
