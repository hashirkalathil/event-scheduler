/** Overlap rules for programmes on one day. Kept free of Firebase so it can be unit-tested. */
type Timed = { time: string; endTime?: string };
type Ranked = Timed & { id: string; priority: "high" | "medium" | "low" };

const minutes = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5));

/** Start and end in minutes. A programme with no end time is a single moment. */
export function span(e: Timed) {
  const start = minutes(e.time);
  return { start, end: e.endTime ? minutes(e.endTime) : start };
}

export function overlaps(a: Timed, b: Timed) {
  const x = span(a), y = span(b);
  return x.start === y.start || (x.start < y.end && y.start < x.end);
}

/** Splits a time-sorted list into runs of programmes that overlap one another. */
export function clashGroups<T extends Timed>(list: T[]): T[][] {
  const groups: T[][] = [];
  for (const e of list) {
    const last = groups.at(-1);
    if (last?.some((m) => overlaps(m, e))) last.push(e);
    else groups.push([e]);
  }
  return groups;
}

const rank = { high: 0, medium: 1, low: 2 };

/**
 * The programme to highlight. If several are running, the highest priority wins (then the earliest start),
 * and the others are "also now". If none is running, the next one to start is highlighted.
 */
export function pickNow<T extends Ranked>(list: T[], now: string): { mainId?: string; alsoNow: string[] } {
  const at = minutes(now);
  const running = list.filter((e) => {
    const { start, end } = span(e);
    return start === at || (start <= at && at < end);
  });
  if (!running.length) return { mainId: list.find((e) => span(e).start > at)?.id, alsoNow: [] };
  const [main, ...rest] = [...running].sort((a, b) => rank[a.priority] - rank[b.priority] || a.time.localeCompare(b.time));
  return { mainId: main.id, alsoNow: rest.map((e) => e.id) };
}
