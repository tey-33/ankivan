// All cards of a deck with search; a tap opens the card for editing.
import { S, IX, deckTree } from "../store.js";
import { h, rich, plural, fill } from "../util.js";
import { icons } from "../icons.js";
import { go } from "../main.js";

let lastQuery = {};
const SHOW = 80;

export default function list(root, did) {
  const decks = deckTree(did);
  const seen = new Set();
  const notes = S.snap.cards.filter((c) => decks.has(c.did) && !seen.has(c.nid) && seen.add(c.nid));
  const input = h("input.search", { type: "search", placeholder: "Пошук за словом чи перекладом", "aria-label": "Пошук", autocapitalize: "off" });
  input.value = lastQuery[did] || "";
  const out = h("div");
  function draw() {
    lastQuery = { [did]: input.value };
    const q = input.value.trim().toLowerCase();
    const hits = q ? notes.filter((c) => (c.tp + " " + c.dp).toLowerCase().includes(q)) : notes;
    fill(out,
      h("p.muted", {}, plural(hits.length, "картка", "картки", "карток") + (hits.length > SHOW ? `, показано ${SHOW}` : "")),
      h("ul.term-list", {}, hits.slice(0, SHOW).map((c) => h("li" + (c.paused ? ".paused" : ""), { onclick: () => go(`#/note/${c.nid}`) }, rich(c.qs), rich(c.ds)))));
  }
  input.addEventListener("input", draw);
  root.append(
    h("header.topbar", {},
      h("button.icon-btn", { html: icons.back, "aria-label": "Назад", onclick: () => go(`#/deck/${did}`, { replace: true }) }),
      h("div.title", {}, IX.decks.get(did).name),
      h("button.icon-btn", { "aria-label": "Додати картку", style: { fontSize: "26px" }, onclick: () => go(`#/deck/${did}/add`) }, "+")),
    h("div.page", {}, input, out));
  draw();
}
