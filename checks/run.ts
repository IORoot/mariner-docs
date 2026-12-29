/** Runs the docs checks and reports every failure. Exits 1 if a check failed on the docs' own content.
 *
 * What a release adds or renames comes before the docs for it, so that is reported as a warning and does not
 * fail the build: the docs catch up after (see behind.ts). */
import { isBehind } from "./behind.ts";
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

let failed = 0;
for (const [name, check] of checks) {
  const problems = await check();
  const own = problems.filter((problem) => !isBehind(problem));
  const behind = problems.filter(isBehind);
  if (own.length === 0) console.log(`ok    ${name}`);
  else {
    failed += 1;
    console.log(`FAIL  ${name}`);
    for (const problem of own) console.log(`      ${problem}`);
  }
  if (behind.length > 0) {
    console.log(`WARN  ${name}: ${behind.length} where the docs are behind the library`);
    for (const problem of behind) console.log(`      ${problem}`);
  }
}
process.exit(failed === 0 ? 0 : 1);
