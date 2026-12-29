// Run with: node --test images/retry.check.ts
import assert from "node:assert/strict";
import { test } from "node:test";
import { tryTwice } from "./retry.ts";

/** Runs jobs that each fail as many times as they say, and notes which ran. */
const trial = async (jobs: readonly { name: string; fails: number }[], most = 8) => {
  const ran: string[] = [];
  const result = await tryTwice(
    jobs,
    async (some, fail, isAgain) => {
      for (const job of some) {
        ran.push(job.name);
        if (job.fails > (isAgain ? 1 : 0)) fail(job, [`${job.name} is wrong`]);
      }
    },
    most,
  );
  return { ...result, ran };
};

test("only what failed runs again, and only what fails twice is a failure", async () => {
  const jobs = [
    { name: "good", fails: 0 },
    { name: "slow", fails: 1 },
    { name: "bad", fails: 2 },
  ];
  assert.deepEqual(await trial(jobs), {
    failures: ["bad is wrong"],
    slow: ["slow is wrong"],
    ran: ["good", "slow", "bad", "slow", "bad"],
  });
});

test("nothing runs again when too much failed", async () => {
  const jobs = ["a", "b", "c"].map((name) => ({ name, fails: 1 }));
  const { failures, slow, ran } = await trial(jobs, 2);
  assert.deepEqual([failures.length, slow.length, ran.length], [3, 0, 3]);
});
