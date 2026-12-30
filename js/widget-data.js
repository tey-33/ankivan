// What the home-screen widget needs, for the coming days too (it can't
// compute the schedule itself).
import { S } from "./store.js";

export function widgetData() {
  const m = S.model, now = Date.now(), today = m.today(now);
  const all = new Set(m.decks.map((d) => d.id));
  const lim = new Map(m.decks.map((d) => [d.id, d]));
  const limits = (id) => ({ new: lim.get(id).new_limit, review: lim.get(id).review_limit });
  const due = {};
  for (let i = 0; i < 30; i++) due[today + i] = m.queue(all, limits, now + i * 864e5).length;
  const heat = {};
  for (const [d, n] of m.heat()) if (d > today - 400) heat[d] = n;
  return { roll: m.roll, due, heat, updated: now };
}
