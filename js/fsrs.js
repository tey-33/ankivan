// FSRS-6 (the spaced-repetition algorithm Anki uses), default parameters, with
// Anki's learning steps around it. Pure: the same card and the same answers
// always give the same schedule, so every device computes identical dates.

const W = [0.212, 1.2931, 2.3065, 8.2956, 6.4133, 0.8334, 3.0194, 0.001, 1.8722, 0.1666, 0.796,
  1.4835, 0.0614, 0.2629, 1.6483, 0.6014, 1.8729, 0.5425, 0.0912, 0.0658, 0.1542];
const DECAY = -W[20];
const FACTOR = Math.pow(0.9, 1 / DECAY) - 1;
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

export const DEFAULTS = { retention: 0.9, steps: [1, 10], relearn: [10], max: 36500 };

const initS = (g) => Math.max(W[g - 1], 0.001);
const initD = (g) => W[4] - Math.exp(W[5] * (g - 1)) + 1;

export const retrievability = (s, days) => Math.pow(1 + (FACTOR * days) / s, DECAY);

/** New memory state {s, d} after answering g (1..4), `days` since last review. */
export function nextMemory(mem, g, days) {
  if (!mem?.s) return { s: initS(g), d: clamp(initD(g), 1, 10) };
  const { s, d } = mem;
  const r = retrievability(s, days);
  let ns;
  if (days === 0) {
    let inc = Math.exp(W[17] * (g - 3 + W[18])) * Math.pow(s, -W[19]);
    if (g >= 2) inc = Math.max(inc, 1);
    ns = s * inc;
  } else if (g === 1) {
    ns = Math.min(
      W[11] * Math.pow(d, -W[12]) * (Math.pow(s + 1, W[13]) - 1) * Math.exp((1 - r) * W[14]),
      s / Math.exp(W[17] * W[18]));
  } else {
    ns = s * (1 + Math.exp(W[8]) * (11 - d) * Math.pow(s, -W[9]) * (Math.exp((1 - r) * W[10]) - 1)
      * (g === 2 ? W[15] : 1) * (g === 4 ? W[16] : 1));
  }
  const damped = d + (-W[6] * (g - 3) * (10 - d)) / 9;
  return { s: clamp(ns, 0.001, 36500), d: clamp(W[7] * (initD(4) - damped) + damped, 1, 10) };
}

const rawInterval = (s, cfg) => (s / FACTOR) * (Math.pow(cfg.retention, 1 / DECAY) - 1);

/** The range Anki may spread an interval over, so cards don't clump together. */
export function fuzzRange(ivl, min, max) {
  min = Math.min(min, max);
  const x = clamp(ivl, min, max);
  let delta = 0;
  if (x >= 2.5) {
    delta = 1;
    for (const [a, b, f] of [[2.5, 7, 0.15], [7, 20, 0.1], [20, Infinity, 0.05]]) delta += f * Math.max(Math.min(x, b) - a, 0);
  }
  let lo = clamp(Math.round(x - delta), min, max), hi = clamp(Math.round(x + delta), min, max);
  if (hi === lo && hi > 2 && hi < max) hi = lo + 1;
  return [lo, hi];
}

/** Repeatable "random" number 0..1 for a card's n-th answer. */
export function seeded(id, n) {
  let x = (Math.floor(id % 4294967291) ^ Math.imul(n + 1, 2654435761)) >>> 0;
  x = Math.imul(x ^ (x >>> 16), 2246822507);
  x = Math.imul(x ^ (x >>> 13), 3266489909);
  return ((x ^ (x >>> 16)) >>> 0) / 4294967296;
}

/**
 * The four possible next states of a card.
 * card: {type 0 new|1 learning|2 review|3 relearning, due (day, or ms while
 * learning), ivl, reps, lapses, left, s, d, last(ms)}
 * at: ms now; day: today's day number; lastDay: day of the previous answer.
 */
export function nextStates(card, id, at, day, lastDay, cfg = DEFAULTS) {
  const days = card.last ? Math.max(0, day - lastDay) : 0;
  const mem = [1, 2, 3, 4].map((g) => nextMemory(card, g, days));
  const fz = seeded(id, card.reps || 0);
  const ivl = (g, min) => {
    const [lo, hi] = fuzzRange(rawInterval(mem[g - 1].s, cfg), min, cfg.max);
    return Math.floor(lo + fz * (1 + hi - lo));
  };
  const base = (g) => ({ ...card, ...mem[g - 1], reps: (card.reps || 0) + 1, last: at });
  const toReview = (g, n) => ({ ...base(g), type: 2, ivl: n, due: day + n, left: 0 });
  const toStep = (g, type, steps, idx, mins, keepIvl) => ({
    ...base(g), type, left: steps.length - idx, due: at + mins * 60000, ivl: keepIvl,
  });

  if (card.type === 2) {
    const floor = (g) => (rawInterval(mem[g - 1].s, cfg) > card.ivl ? card.ivl + 1 : 0);
    const hard = ivl(2, Math.max(1, floor(2)));
    const good = ivl(3, Math.max(hard + 1, floor(3)));
    const easy = ivl(4, Math.max(good + 1, floor(4)));
    const lapse = ivl(1, 1);
    const again = cfg.relearn.length ? toStep(1, 3, cfg.relearn, 0, cfg.relearn[0], lapse) : toReview(1, lapse);
    again.lapses = (card.lapses || 0) + 1;
    return [again, toReview(2, hard), toReview(3, good), toReview(4, easy)];
  }
  const re = card.type === 3;
  const type = re ? 3 : 1;
  const steps = re ? cfg.relearn : cfg.steps;
  const keep = re ? card.ivl : 0;
  const i = card.type === 0 ? 0 : clamp(steps.length - (card.left || steps.length), 0, Math.max(steps.length - 1, 0));
  if (!steps.length) return [1, 2, 3, 4].map((g) => toReview(g, ivl(g, 1)));
  const hardMins = i > 0 ? steps[i] : steps.length > 1 ? (steps[0] + steps[1]) / 2 : Math.min(steps[0] * 1.5, steps[0] + 1440);
  const good = i + 1 < steps.length ? toStep(3, type, steps, i + 1, steps[i + 1], keep) : toReview(3, ivl(3, 1));
  const easy = toReview(4, ivl(4, good.type === 2 ? good.ivl + 1 : 1));
  return [toStep(1, type, steps, 0, steps[0], re ? ivl(1, 1) : keep), toStep(2, type, steps, i, hardMins, keep), good, easy];
}

/** "<10 хв", "4 д", "1.2 міс" for the answer buttons. */
export function intervalLabel(next, at) {
  if (next.type !== 2) return `<${Math.max(1, Math.round((next.due - at) / 60000))} хв`;
  const n = next.ivl;
  if (n < 30) return `${n} д`;
  if (n < 365) return `${Math.round(n / 3.04) / 10} міс`;
  return `${Math.round(n / 36.5) / 10} р`;
}
