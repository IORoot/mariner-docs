/** Gives what fails a second go, as a page is slow to draw when the computer is busy. */

/** Runs jobs, and calls `fail` with what is wrong for each that failed. `isAgain` is for those on their second go. */
type Run<T> = (jobs: readonly T[], fail: (job: T, problems: string[]) => void, isAgain: boolean) => Promise<void>;

/**
 * `failures` are what is still wrong the second time, and `slow` what was wrong only the first. With more than `most`
 * failed jobs it is the site that is wrong, not the computer that is busy, so there is no second go.
 */
export const tryTwice = async <T>(jobs: readonly T[], run: Run<T>, most: number) => {
  const first = new Map<T, string[]>();
  await run(jobs, (job, problems) => void first.set(job, problems), false);
  if (!first.size || first.size > most) return { failures: [...first.values()].flat(), slow: [] };
  const second = new Map<T, string[]>();
  await run([...first.keys()], (job, problems) => void second.set(job, problems), true);
  return {
    failures: [...second.values()].flat(),
    slow: [...first].flatMap(([job, problems]) => (second.has(job) ? [] : problems)),
  };
};
