/** Runs the docs checks and reports every failure. Exits 1 if a check failed on the docs' own content.
 *
 * Problems in the library's own files (its README, its specs, its exports) come with each release, so they are
 * reported as warnings and do not fail the build: the docs catch up after. */
import { checkCoverage } from "./coverage.ts";
import { checkCrossLinks } from "./cross-links.ts";
import { checkExamples } from "./examples.ts";
import { checkLearning } from "./learning.ts";
import { checkLinks } from "./links.ts";
import { checkUrls } from "./urls.ts";

const checks: [string, () => string[] | Promise<string[]>][] = [
  ["examples", checkExamples],
  ["coverage", checkCoverage],
  ["cross-links", checkCrossLinks],
  ["links", checkLinks],
  ["learning order", checkLearning],
  ["redirects", checkUrls],
];

/** The library's own README, specs and exports, checked from the repo's clone of mariner.js and mariner-poller. */
const fromLibrary = (problem: string) => /^mariner(-poller)?\//.test(problem) || problem.endsWith("of mariner-js");

let failed = 0;
for (const [name, check] of checks) {
  const problems = await check();
  const own = problems.filter((problem) => !fromLibrary(problem));
  const library = problems.filter(fromLibrary);
  if (own.length === 0) console.log(`ok    ${name}`);
  else {
    failed += 1;
    console.log(`FAIL  ${name}`);
    for (const problem of own) console.log(`      ${problem}`);
  }
  if (library.length > 0) {
    console.log(`WARN  ${name}: ${library.length} in the library's own files, to document after the release`);
    for (const problem of library) console.log(`      ${problem}`);
  }
}
process.exit(failed === 0 ? 0 : 1);
