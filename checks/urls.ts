/**
 * Writes `site/urls.txt`: every page and every heading anchor of the built site, sorted.
 * With `DOCS_BASE` set to a git revision, it also checks that every URL the base had
 * and this build lacks has an entry in `redirects.json`, and that each redirect points
 * at a URL this build has. CI diffs `urls.txt` against the committed copy.
 */
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { DIST, read, REPO, SITE } from "./lib.ts";

const htmlFiles = (dir: string): string[] =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return name === "assets" ? [] : htmlFiles(path);
    return name.endsWith(".html") ? [path] : [];
  });

/** Every page's URL and every content heading's or alias's anchor, as `url` or `url#anchor`. */
export const builtUrls = (): string[] => {
  const urls = new Set<string>();
  for (const file of htmlFiles(DIST)) {
    const rel = relative(DIST, file)
      .replace(/\.html$/, "")
      .replace(/(^|\/)index$/, "");
    const url = `/${rel}`.replace(/\/$/, "") || "/";
    urls.add(url);
    // The changelogs' headings come and go with their versions.
    if (url.startsWith("/changelog")) continue;
    const html = readFileSync(file, "utf8");
    for (const match of html.matchAll(/<h[1-6] id="([^"]+)"|<a id="([^"]+)"/g)) {
      urls.add(`${url === "/" ? "" : url}#${match[1] ?? match[2]}`.replace(/^$/, "/"));
    }
  }
  return [...urls].sort();
};

const baseUrls = (rev: string): string[] | undefined => {
  try {
    return execFileSync("git", ["show", `${rev}:urls.txt`], { cwd: REPO, encoding: "utf8" })
      .split("\n")
      .filter(Boolean);
  } catch {
    return undefined; // the base has no list yet
  }
};

export const checkUrls = (): string[] => {
  if (!existsSync(DIST)) return ["no built site: run the build before the checks"];
  const urls = builtUrls();
  writeFileSync(join(SITE, "urls.txt"), `${urls.join("\n")}\n`);
  const base = process.env.DOCS_BASE;
  if (!base) return [];
  const before = baseUrls(base);
  if (!before) return [];
  const now = new Set(urls);
  const redirects: Record<string, string> = JSON.parse(read(join(SITE, "redirects.json")));
  const problems: string[] = [];
  for (const url of before) {
    if (now.has(url)) continue;
    const target = redirects[url];
    if (target === undefined) problems.push(`${url} left the URL list with no redirect or alias`);
    else if (!now.has(target)) problems.push(`${url} redirects to ${target}, which does not exist`);
  }
  return problems;
};
