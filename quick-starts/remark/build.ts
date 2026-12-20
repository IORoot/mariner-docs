import rehypeStringify from "rehype-stringify";
import remarkParse from "remark-parse";
import remarkRehype from "remark-rehype";
import { unified } from "unified";
import { remarkMariner } from "mariner-js/remark";

const markdown = `# Network

\`\`\`mariner
cloud internet "Internet"
server web "Web"
internet --> web : HTTPS
\`\`\`
`;

const html = String(
  await unified().use(remarkParse).use(remarkMariner).use(remarkRehype).use(rehypeStringify).process(markdown),
);
// The plugin turns the fence into a <pre class="mariner"> for run() to draw.
if (!html.includes('<pre class="mariner">')) {
  console.error(html);
  process.exit(1);
}
console.log(html);
