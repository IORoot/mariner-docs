/**
 * The learning-order check. Every glossary term has one Learn heading (its home). In
 * Learn, no term is mentioned in prose before its home, in reading order. In Guides and
 * quick starts, the first prose mention of each term links to its home.
 */
import { join } from "node:path";
import { headingIds, MARINER, markdownPages, parseMarkdown, read, SITE, type MdNode } from "./lib.ts";

/** Learn's pages in reading order. Adding a page here puts its concepts in the order. */
export const LEARN_ORDER = [
  "learn/index.md",
  "learn/from-text-to-picture.md",
  "learn/what-is-in-a-diagram.md",
  "learn/kinds-of-thing.md",
  "learn/what-is-written.md",
  "learn/live-data.md",
  "learn/looking-and-changing.md",
] as const;

/** Each glossary term, in its glossary spelling, from the bold names in `GLOSSARY.md`. */
export const glossaryTerms = (): string[] =>
  [...read(join(MARINER, "GLOSSARY.md")).matchAll(/^\*\*(.+?)\*\*:/gm)].map((match) => match[1]!);

export const slugOf = (term: string): string => term.toLowerCase().replace(/ /g, "-");

// `Node.js` is the runtime, not the term, so a term followed by `.js` does not match.
const wordPattern = (term: string): RegExp => {
  const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, (char) => "\\" + char);
  return new RegExp(`\\b${escaped}(s)?\\b(?!\\.js)`);
};

/** The text of a node's children, without inline code. */
const proseOf = (node: MdNode): string => {
  if (node.type === "text") return node.value ?? "";
  return (node.children ?? []).map(proseOf).join("");
};

const homesProblems = (terms: string[], homes: Map<string, string[]>): string[] => {
  const problems: string[] = [];
  for (const term of terms) {
    const count = homes.get(slugOf(term))?.length ?? 0;
    if (count === 0) problems.push(`no Learn heading for the term "${term}" (#${slugOf(term)})`);
    if (count > 1) problems.push(`the term "${term}" has ${count} Learn headings`);
  }
  return problems;
};

/** The terms with a home. A term new in a release has none yet: that is one problem, not one per mention. */
const termsWithHomes = (): string[] => {
  const ids = new Set(LEARN_ORDER.flatMap((page) => headingIds(read(join(SITE, page)))));
  return glossaryTerms().filter((term) => ids.has(slugOf(term)));
};

export const checkLearnOrder = (): string[] => {
  const terms = termsWithHomes();
  const problems: string[] = [];
  const homes = new Map<string, string[]>();
  const homed = new Set<string>();
  for (const page of LEARN_ORDER) {
    const text = read(join(SITE, page));
    const tree = parseMarkdown(text);
    // Headings are the only place a home is, so each one's raw text is read for its anchor.
    const visit = (node: MdNode): void => {
      const offsets = (node as MdNode & { position?: { start: { offset: number }; end: { offset: number } } }).position;
      if (node.type === "heading" && offsets) {
        const raw = text.slice(offsets.start.offset, offsets.end.offset);
        for (const id of headingIds(raw)) {
          const term = terms.find((t) => slugOf(t) === id);
          if (term) {
            homes.set(id, [...(homes.get(id) ?? []), page]);
            homed.add(term);
            return; // the home itself is not a mention
          }
        }
      }
      if (node.type === "text" && node.value) {
        for (const term of terms) {
          if (!homed.has(term) && wordPattern(term).test(node.value)) {
            problems.push(`${page}: "${term}" is mentioned before its home (#${slugOf(term)})`);
          }
        }
      }
      for (const child of node.children ?? []) visit(child);
    };
    visit(tree);
  }
  problems.push(...homesProblems(glossaryTerms(), homes));
  return problems;
};

/**
 * Guides, quick starts and the sections that act on Learn's ideas: the first prose mention of each
 * term must be a link to its home. Headings are titles, not prose, so they are not counted.
 */
export const checkFirstMentions = (): string[] => {
  const terms = termsWithHomes();
  const problems: string[] = [];
  for (const page of markdownPages().filter((p) =>
    /^(guides|quick-start|live-data|agents|renderers|api|extend)\//.test(p),
  )) {
    const seen = new Set<string>();
    const visit = (node: MdNode, linkedTo: string | undefined): void => {
      if (node.type === "heading") return;
      const here = node.type === "link" ? node.url : linkedTo;
      if (node.type === "text" && node.value) {
        for (const term of terms) {
          if (seen.has(term) || !wordPattern(term).test(node.value)) continue;
          seen.add(term);
          const ok = linkedTo !== undefined && linkedTo.includes("/learn/") && linkedTo.endsWith(`#${slugOf(term)}`);
          if (!ok) problems.push(`${page}: first mention of "${term}" is not a link to its Learn home`);
        }
      }
      for (const child of node.children ?? []) visit(child, here);
    };
    visit(parseMarkdown(read(join(SITE, page))), undefined);
  }
  return problems;
};

export const checkLearning = (): string[] => [...checkLearnOrder(), ...checkFirstMentions()];
