/** Shared helpers for the docs checks: the site's files, its Markdown, and its built HTML. */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import remarkParse from "remark-parse";
import { unified } from "unified";

export const SITE = new URL("..", import.meta.url).pathname;
/** This repo: the docs site, with its quick starts and checks. */
export const REPO = SITE;
/** The mariner.js checkout, read by the checks that need its source (not in the npm package). Set MARINER_REPO if it is not at ../mariner. */
export const MARINER = resolve(SITE, process.env.MARINER_REPO ?? "../mariner");
/** The mariner-poller checkout, which the poller-config check reads. Set MARINER_POLLER_REPO if it is not at ../mariner-poller. */
export const POLLER = resolve(SITE, process.env.MARINER_POLLER_REPO ?? "../mariner-poller");
export const DIST = join(SITE, ".vitepress", "dist");

/** The other checkouts the checks read. In CI they sit inside the site's folder, and are not the docs. */
const OTHER_REPOS = new Set([MARINER, POLLER].map((repo) => resolve(repo)));

/** Every file under `dir` with one of `extensions`, skipping build output, dependencies and other checkouts. */
export const filesUnder = (dir: string, extensions: readonly string[]): string[] => {
  const found: string[] = [];
  for (const name of readdirSync(dir)) {
    if (name === "node_modules" || name === "dist" || name === "cache" || name.startsWith(".check")) continue;
    const path = join(dir, name);
    if (OTHER_REPOS.has(resolve(path))) continue;
    if (statSync(path).isDirectory()) found.push(...filesUnder(path, extensions));
    else if (extensions.some((ext) => name.endsWith(ext))) found.push(path);
  }
  return found.sort();
};

/** The site's Markdown pages, as paths relative to the site root. */
export const markdownPages = (): string[] =>
  filesUnder(SITE, [".md"])
    .map((path) => relative(SITE, path))
    .filter((page) => !page.startsWith("docs/"));

/** A node of a Markdown syntax tree, as remark gives it. */
export interface MdNode {
  type: string;
  lang?: string | null;
  meta?: string | null;
  value?: string;
  url?: string;
  depth?: number;
  children?: MdNode[];
}

const processor = unified().use(remarkParse);

export const parseMarkdown = (text: string): MdNode => processor.parse(text) as unknown as MdNode;

/** Every node of a tree, depth first. */
export const walk = (node: MdNode, visit: (node: MdNode) => void): void => {
  visit(node);
  for (const child of node.children ?? []) walk(child, visit);
};

/** The custom ids on headings: `## Name {#id}` gives `id`. */
export const headingIds = (text: string): string[] =>
  [...text.matchAll(/^#{1,6} .*\{#([^}\s]+)\}\s*$/gm)].map((match) => match[1]!);

export const read = (path: string): string => readFileSync(path, "utf8");
