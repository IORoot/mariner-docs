/** Tells docs that are behind the library, which a release causes, from docs that are broken. */
import { join } from "node:path";
import { headingIds, read, SITE } from "./lib.ts";

const BEHIND = [
  // The library's own README and specs.
  /^mariner(-poller)?\//,
  // An export, attribute, setting or variable that was added, renamed or removed.
  /of mariner-js(\/[\w-]+)?$/,
  /^no entry for (block attribute|variable) /,
  /^entry .* is not (a block attribute|read by the source)$/,
  // A new glossary term.
  /^no Learn heading for the term /,
];

const documented = new Set(headingIds(read(join(SITE, "reference/mariner.md"))));

/** An example of an export that has a Reference entry is stale. One of a name with no entry is a mistake in the docs. */
export const isBehind = (problem: string): boolean => {
  const missing = /Module '"mariner-js"' has no exported member (?:named )?'(\w+)'/.exec(problem);
  return missing ? documented.has(missing[1]!) : BEHIND.some((pattern) => pattern.test(problem));
};
