/**
 * Cross-links. Learn, Guides and quick starts must link every mention of an export, in inline
 * code, to its Reference entry. Every Reference entry must link to Learn.
 */
import { join } from "node:path";
import { headingIds, markdownPages, parseMarkdown, read, SITE, type MdNode } from "./lib.ts";
import { publicExports } from "./exports.ts";

/** Every Reference entry, as `page#anchor`. */
const entries = (): string[] =>
  markdownPages()
    .filter((page) => page.startsWith("reference/"))
    .flatMap((page) => headingIds(read(join(SITE, page))).map((id) => `${page}#${id}`));

/** Whether the section under the heading with this id links into Learn. */
const linksToLearn = (page: string, id: string): boolean =>
  read(join(SITE, page))
    .split(/^(?=#{1,6} )/m)
    .some((section) => headingIds(section).includes(id) && /\]\(\/learn\//.test(section));

export const checkCrossLinks = (): string[] => {
  const problems: string[] = [];
  const exports = new Set(publicExports().map(({ name }) => name));
  // Learn and Guides: an export named in inline code must link to its entry.
  for (const page of markdownPages().filter((p) =>
    /^(learn|guides|quick-start|syntax|live-data|agents|renderers|api|extend)\//.test(p),
  )) {
    const visit = (node: MdNode, inLink: boolean): void => {
      if (node.type === "inlineCode" && !inLink && exports.has(node.value ?? "")) {
        problems.push(`${page}: "${node.value}" is not linked to its Reference entry`);
      }
      for (const child of node.children ?? []) visit(child, inLink || node.type === "link");
    };
    visit(parseMarkdown(read(join(SITE, page))), false);
  }
  // Reference: every entry links to Learn.
  for (const entry of entries()) {
    const [page, id] = entry.split("#") as [string, string];
    if (!linksToLearn(page, id)) problems.push(`${entry}: no link to a Learn heading`);
  }
  return problems;
};
