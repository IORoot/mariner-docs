// Run with: node --test checks/behind.check.ts
import assert from "node:assert/strict";
import { test } from "node:test";
import { isBehind } from "./behind.ts";

const missing = (name: string) =>
  `reference/mariner.md:1 (ts block, line 1): error TS2305: Module '"mariner-js"' has no exported member '${name}'.`;

test("what a release adds, renames or removes only warns", () => {
  for (const problem of [
    'no entry for block attribute "top-label"',
    'entry "deboss" is not a block attribute',
    "no entry for variable MARINER_TRUSTED_ADDRESS",
    "entry MARINER_OLD is not read by the source",
    'no Reference entry for export "topLabelOn" of mariner-js',
    'no Reference entry for export "x" of mariner-js/update-server',
    'no Learn heading for the term "Top label" (#top-label)',
    missing("parse"),
  ])
    assert.equal(isBehind(problem), true, problem);
});

test("docs that are wrong still fail", () => {
  for (const problem of [
    missing("prase"),
    'reference/block-language.md:1: mariner block does not parse: 1:15: Unknown node attribute "x"',
    'the term "Node" has 2 Learn headings',
    'learn/index.md: "Node" is mentioned before its home (#node)',
    "mariner.md: two entries are named parse",
  ])
    assert.equal(isBehind(problem), false, problem);
});
