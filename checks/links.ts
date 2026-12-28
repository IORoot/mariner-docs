/**
 * Every internal link's anchor resolves to an id on the page it points to. VitePress
 * checks the pages (its dead-link check, on in config.mts); it does not check anchors
 * (spike S2), so this does, against the built HTML.
 */
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { DIST, markdownPages, parseMarkdown, read, SITE, walk, type MdNode } from "./lib.ts";

/** The built file a site path is served from: `/reference/mariner` is a page, `/learn/` is its folder's index. */
const htmlFor = (path: string): string => {
  if (path === "/" || path.endsWith("/")) return join(DIST, path, "index.html");
  return join(DIST, `${path.replace(/^\//, "")}.html`);
};

const idsIn = (file: string): Set<string> =>
  new Set([...readFileSync(file, "utf8").matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]!));

export const checkLinks = (): string[] => {
  if (!existsSync(DIST)) return ["no built site: run the build before the checks"];
  const problems: string[] = [];
  for (const page of markdownPages()) {
    const here = `/${page.replace(/index\.md$/, "").replace(/\.md$/, "")}`;
    walk(parseMarkdown(read(join(SITE, page))), (node: MdNode) => {
      // Screenshots and videos in public/guides.
      for (const [, file] of `${node.url ?? ""} ${node.type === "html" ? node.value : ""}`.matchAll(
        /(\/guides\/[\w-]+\.(?:png|jpg|mp4))/g,
      )) {
        if (!existsSync(join(SITE, "public", file!))) problems.push(`${page}: no picture ${file}`);
      }
      if (node.type !== "link" || !node.url) return;
      const [pathPart, hash] = node.url.split("#") as [string, string | undefined];
      if (!pathPart.startsWith("/") && pathPart !== "") return; // external or relative to the file
      const target = pathPart === "" ? here : pathPart;
      const file = htmlFor(target);
      if (!existsSync(file)) {
        problems.push(`${page}: link to ${node.url}: no page ${target}`);
        return;
      }
      if (hash !== undefined && !idsIn(file).has(hash)) {
        problems.push(`${page}: link to ${node.url}: no anchor #${hash} on ${target}`);
      }
    });
  }
  return problems;
};
