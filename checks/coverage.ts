/**
 * Every public export has a Reference entry, and every entry names a public export.
 * The non-export entries are checked against their own source: the attribute tables,
 * and each MARINER_ variable read in the packages.
 */
import { readdirSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { publicExports } from "./exports.ts";
import { filesUnder, headingIds, MARINER, read, SITE } from "./lib.ts";

/** The attribute tables, read from the mariner checkout: they are not a public export. */
const { HEADER_SETTINGS, LINK_ATTRIBUTES, NODE_ATTRIBUTES } = (await import(
  pathToFileURL(join(MARINER, "packages/core/src/attributes.ts")).href
)) as Record<"HEADER_SETTINGS" | "LINK_ATTRIBUTES" | "NODE_ATTRIBUTES", readonly { readonly name: unknown }[]>;

/** Which Reference page documents which entry point. */
const PAGE_FOR_ENTRY: Record<string, string> = {
  "mariner-js": "mariner.md",
  "mariner-js/remark": "remark.md",
  "mariner-js/markdown-it": "markdown-it.md",
  "mariner-js/update-server": "update-server.md",
};

const anchorsOf = (page: string): string[] => headingIds(read(join(SITE, "reference", page)));

const exportProblems = (): string[] => {
  const problems: string[] = [];
  const exports = publicExports();
  const want = new Set(exports.map(({ entry, name }) => `${entry}\t${name}`));
  const have = new Set<string>();
  for (const [entry, page] of Object.entries(PAGE_FOR_ENTRY)) {
    for (const id of anchorsOf(page)) {
      const key = `${entry}\t${id}`;
      if (have.has(key)) problems.push(`${page}: two entries are named ${id}`);
      have.add(key);
      if (!want.has(key)) problems.push(`${page}: entry "${id}" is not a public export of ${entry}`);
    }
  }
  for (const key of want) {
    if (!have.has(key)) {
      const [entry, name] = key.split("\t");
      problems.push(`no Reference entry for export "${name}" of ${entry}`);
    }
  }
  return problems;
};

const attributeProblems = (): string[] => {
  const names = new Set(
    [...NODE_ATTRIBUTES, ...LINK_ATTRIBUTES, ...HEADER_SETTINGS].map((attribute) => String(attribute.name)),
  );
  const documented = new Set(anchorsOf("block-language.md"));
  return [
    ...[...names].filter((name) => !documented.has(name)).map((name) => `no entry for block attribute "${name}"`),
    ...[...documented].filter((name) => !names.has(name)).map((name) => `entry "${name}" is not a block attribute`),
  ];
};

/** The MARINER_ names read by the packages' source, not counting comments' `MARINER_*` wildcards. */
const environmentInSource = (): Set<string> => {
  const names = new Set<string>();
  for (const pkg of readdirSync(join(MARINER, "packages"))) {
    const src = join(MARINER, "packages", pkg, "src");
    try {
      for (const file of filesUnder(src, [".ts", ".mjs"])) {
        for (const match of read(file).matchAll(/MARINER_[A-Z0-9_]*[A-Z0-9](?![A-Z0-9_*])/g)) names.add(match[0]);
      }
    } catch {
      // A package with no src folder has nothing to read.
    }
  }
  return names;
};

/** Where each MARINER_ variable is documented: with the feature it configures. */
const ENVIRONMENT_PAGES = ["live-data/update-server.md", "agents/mcp-settings.md"];

const environmentProblems = (): string[] => {
  const documented = new Set(ENVIRONMENT_PAGES.flatMap((page) => headingIds(read(join(SITE, page)))));
  const used = environmentInSource();
  return [
    ...[...used].filter((name) => !documented.has(name)).map((name) => `no entry for variable ${name}`),
    ...[...documented].filter((name) => !used.has(name)).map((name) => `entry ${name} is not read by the source`),
  ];
};

export const checkCoverage = (): string[] => [...exportProblems(), ...attributeProblems(), ...environmentProblems()];
