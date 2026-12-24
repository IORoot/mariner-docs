# In Docusaurus

Draw every `mariner` block in your Docusaurus pages. Docusaurus shows all code blocks with one component of its theme, so you wrap that component and draw the diagrams yourself.

You need a version of mariner-js later than 0.4.2. That version leaves out a font file, and Docusaurus stops the build with `Module not found: Can't resolve '../fonts/…'`.

```sh
npm install mariner-js
```

## 1. Add the component

Save the component from [In React](/quick-start/react#the-component) as `src/components/Mariner.tsx`.

## 2. Wrap the code block

Save this as `src/theme/CodeBlock/index.tsx`:

```text
import CodeBlock from "@theme-original/CodeBlock";
import type { Props } from "@theme/CodeBlock";
import { Mariner } from "@site/src/components/Mariner";

export default function CodeBlockWrapper(props: Props) {
  if (props.className !== "language-mariner") return <CodeBlock {...props} />;
  const title = /title="(.*?)"/.exec(props.metastring ?? "")?.[1];
  return <Mariner source={String(props.children)} label={title ?? "Diagram"} />;
}
```

Every other language still goes to Docusaurus's own component.

## 3. Write a diagram

In any page, with a title that says what it shows:

````text
```mariner title="A web server that sends SQL to the orders database"
server web "Web server"
database db "Orders" [right-of: web, gap: 10]
web --> db : SQL
```
````

Restart `npm start` after you add the theme file, because Docusaurus looks for those only when it starts. If the build still can't find the font after you update mariner-js, run `npx docusaurus clear`.

## Why not the remark plugin?

[`remarkMariner`](/reference/remark#remarkMariner) makes a `<pre>` for each diagram, and Docusaurus's theme takes every `<pre>` away. The text of the diagram is left on the page as a paragraph.
