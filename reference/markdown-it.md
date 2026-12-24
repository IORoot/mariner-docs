# mariner-js/markdown-it

A [markdown-it](https://github.com/markdown-it/markdown-it) plugin, used by VitePress and other markdown-it sites. It turns each `mariner` fence into a block that [`run`](/reference/mariner#run) draws in the browser. Its one export is the plugin.

## marinerMarkdownIt {#marinerMarkdownIt}

The plugin. Add it with `use`. A fence in the `mariner` language, or the old name `inframap`, is rendered as a `pre` with the class `mariner`, inside a `v-pre` wrapper so that Vue does not read its text as a template. See [Source](/learn/from-text-to-picture#source) in Learn.

```ts fold=1-2
import MarkdownIt from "markdown-it";
import { marinerMarkdownIt } from "mariner-js/markdown-it";
const md = new MarkdownIt().use(marinerMarkdownIt);
```
