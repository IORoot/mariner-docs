# mariner-js/remark

A [remark](https://github.com/remarkjs/remark) plugin for Markdown sites. It turns each `mariner` fence into a block that [`run`](/reference/mariner#run) draws in the browser. Its one export is the plugin.

## remarkMariner {#remarkMariner}

The plugin. Add it with `use`, before the step that turns Markdown into HTML. A fence in the `mariner` language, or the old name `inframap`, becomes a `pre` with the class `mariner`. See [Source](/learn/from-text-to-picture#source) in Learn.

```ts fold=1-2
import { remarkMariner } from "mariner-js/remark";
import remarkParse from "remark-parse";
import { unified } from "unified";
const processor = unified().use(remarkParse).use(remarkMariner);
```
