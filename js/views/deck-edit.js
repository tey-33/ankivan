// Deck name and daily limits, importing many cards at once, deleting a deck.
import { IX, addEvent, addEvents } from "../store.js";
import { syncNow } from "../net.js";
import { h, plural } from "../util.js";
import { cardCount } from "../cards.js";
import { icons } from "../icons.js";
import { go, toast } from "../main.js";

export const noDeckCheck = true;
const enc = (t) => t.trim().replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** One card per line: "front<Tab>back", or ";" / "," between them, quotes allowed. */
export function parseTable(text) {
  const lines = text.replace(/^\ufeff/, "").split(/\r?\n/).filter((l) => l.trim() && !l.startsWith("#"));
  const sep = ["\t", ";", " - ", " – ", ","].find((s) => lines.filter((l) => l.includes(s)).length >= lines.length * 0.8);
  if (!sep) return [];
  return lines.map((l) => {
    const cells = [];
    let cur = "", quoted = false;
    for (let i = 0; i < l.length; i++) {
      if (l[i] === '"' && (quoted || !cur)) {
        if (quoted && l[i + 1] === '"') { cur += '"'; i++; } else quoted = !quoted;
      } else if (!quoted && l.startsWith(sep, i) && (cells.length === 0 || sep.length === 1)) { cells.push(cur); cur = ""; i += sep.length - 1; }
      else cur += l[i];
    }
    cells.push(cur);
    return [cells[0]?.trim(), cells[1]?.trim()];
  }).filter(([a, b]) => a && b);
}

export default function deckEdit(root, did) {
  if (typeof did !== "number") did = null; // "#/newdeck" has no id
  const d = did ? IX.decks.get(did) : null;
  if (did && !d) { go("#/", { replace: true }); return; }
  const name = h("input.search", { type: "text", placeholder: "Наприклад: Фізика", "aria-label": "Назва колоди" });
  name.value = d?.name || "";
  const num = (v, label) => { const i = h("input.search", { type: "number", min: "0", max: "9999", inputmode: "numeric", "aria-label": label }); i.value = v; return i; };
  const fresh = num(d?.new_limit ?? 10, "Нових на день"), rev = num(d?.review_limit ?? 100, "Повторень на день");
  const field = (label, el) => h("div.field", {}, h("div.field-head", {}, h("label", {}, label)), el);
  const limit = (i, def) => { const n = parseInt(i.value, 10); return n >= 0 ? Math.min(n, 9999) : def; };

  function submit() {
    if (!name.value.trim()) { toast("Впишіть назву колоди"); return; }
    const id = d?.id || Date.now();
    addEvent({ k: "d", id, name: name.value.trim(), parent: d?.parent ?? null, new_limit: limit(fresh, 10), review_limit: limit(rev, 100) });
    syncNow().catch(() => {});
    toast("Збережено");
    go(`#/deck/${id}`, { replace: true });
  }

  const area = h("textarea", { rows: 6, "aria-label": "Картки списком", placeholder: "der Hund\tсобака\ndie Katze\tкішка" });
  const file = h("input", { type: "file", accept: ".txt,.csv,.tsv,text/*", hidden: true });
  const count = h("span.muted", {}, "");
  const recount = () => { const n = parseTable(area.value).length; count.textContent = area.value.trim() ? `Розпізнано: ${plural(n, "картка", "картки", "карток")}` : ""; };
  area.addEventListener("input", recount);
  file.addEventListener("change", async () => { if (file.files[0]) { area.value = await file.files[0].text(); recount(); } });
  function importAll() {
    const rows = parseTable(area.value);
    if (!rows.length) { toast("Не бачу пар «питання, відповідь»"); return; }
    const at = Date.now() * 1000;
    addEvents(rows.map(([a, b], i) => ({ k: "n", id: at + i * 2, did, mid: 1, f: [enc(a), enc(b)] })));
    syncNow().catch(() => {});
    toast(`Додано: ${plural(rows.length, "картка", "картки", "карток")}`);
    go(`#/deck/${did}`, { replace: true });
  }

  function remove() {
    if (!confirm(`Видалити колоду «${d.name}» і ${plural(cardCount(did), "картку", "картки", "карток")} у ній?`)) return;
    addEvent({ k: "dd", id: did });
    syncNow().catch(() => {});
    go("#/", { replace: true });
  }

  root.append(
    h("header.topbar", {},
      h("button.icon-btn", { html: icons.back, "aria-label": "Назад", onclick: () => go(d ? `#/deck/${did}` : "#/", { replace: true }) }),
      h("div.title", {}, d ? "Налаштування колоди" : "Нова колода"),
      h("div", { style: { width: "42px" } })),
    h("div.page", {}, h("div.stack.editor", {},
      field("Назва", name), field("Нових карток на день", fresh), field("Повторень на день", rev),
      h("button.btn.primary.big.wide", { onclick: submit }, d ? "Зберегти" : "Створити"),
      d ? [
        h("div.section-title", {}, "Додати багато карток"),
        h("p.muted", { style: { margin: 0, fontSize: "14px" } }, "Одна картка на рядок: питання, потім Tab, крапка з комою або кома, потім відповідь. Так само виглядає текстовий експорт з Anki чи Quizlet."),
        area, count,
        h("button.btn.outline.wide", { onclick: () => file.click() }, "Взяти з файлу"), file,
        h("button.btn.wide", { onclick: importAll }, "Додати всі"),
        h("div.section-title", {}, "Видалення"),
        h("button.btn.danger.wide", { onclick: remove }, "Видалити колоду"),
      ] : null)));
  if (!d) name.focus();
}
