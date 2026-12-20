import MarkdownIt from "markdown-it";
import { marinerMarkdownIt } from "mariner-js/markdown-it";

const md = new MarkdownIt().use(marinerMarkdownIt);

const html = md.render(`# Network

\`\`\`mariner
cloud internet "Internet"
server web "Web"
internet --> web : HTTPS
\`\`\`
`);
// The plugin turns the fence into a block for run() to draw.
if (!html.includes('<pre class="mariner">')) {
  console.error(html);
  process.exit(1);
}
console.log(html);
