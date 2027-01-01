import { S, IX } from "../store.js";
import { net, onNet, syncNow, AuthError } from "../net.js";
import { h, plural } from "../util.js";
import { icons, deckColor } from "../icons.js";
import { dueCounts, cardCount, activity } from "../cards.js";
import { go, toast, logoSvg } from "../main.js";
import { withTabs, brand } from "../nav.js";
import { portionPrefs, portionUrl, batchPreview } from "../session.js";

export function statusPill() {
  const pill = h("span.status-pill", {}, h("i"), h("span"));
  const upd = () => {
    const pend = S.pending.length;
    let text, cls;
    if (net.syncing) { text = "Синхронізація…"; cls = "on"; }
    else if (net.damage) { text = "Синхронізацію зупинено"; cls = "off"; }
    else if (net.online === false) { text = pend ? `Офлайн · ${pend} в черзі` : "Офлайн"; cls = "off"; }
    else if (net.online) { text = pend ? `${pend} в черзі` : "Синхронізовано"; cls = "on"; }
    else { text = "…"; cls = ""; }
    pill.className = "status-pill " + cls;
    pill.lastChild.textContent = text;
  };
  upd();
  return { el: pill, upd };
}

export function deckCard(d, { small = false } = {}) {
  const c = dueCounts(d.id);
  const n = cardCount(d.id);
  const num = (v, cls) => h("span." + (v ? cls : "z"), {}, v);
  return h("button.deck-card", { onclick: () => go(`#/deck/${d.id}`) },
    h("div.deck-icon", { style: { background: deckColor(d.id) } }, (d.name.trim()[0] || "?").toUpperCase()),
    h("div.deck-meta", {}, h("b", {}, d.name), h("span", {}, plural(n, "картка", "картки", "карток"))),
    h("div.due", {}, num(c.new, "n"), num(c.learn, "l"), num(c.review, "r")),
  );
}

function streakCard(act) {
  const word = (n) => (n % 10 === 1 && n % 100 !== 11 ? "день" : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? "дні" : "днів");
  // heatmap: 15 columns (weeks) x 7 rows, oldest top-left, today bottom-right
  const max = Math.max(1, ...act.heat);
  const level = (v) => (v === 0 ? 0 : v < max * 0.25 ? 1 : v < max * 0.5 ? 2 : v < max * 0.8 ? 3 : 4);
  const cells = [];
  for (let i = act.heat.length - 1; i >= 0; i--) {
    cells.push(h("i.l" + level(act.heat[i]), { title: `${act.heat[i]} повт., ${i} дн. тому` }));
  }
  const hint = act.active
    ? `Сьогодні: ${act.today} повторень ✓`
    : act.streak
      ? "Повторіть сьогодні хоч кілька карток, щоб не втратити стрік"
      : "Почніть стрік — повторіть кілька карток сьогодні";
  return h("section.streak-card", {},
    h("div.streak-top", {},
      h("div.flame" + (act.active ? ".lit" : ""), {}, "🔥"),
      h("div", { style: { flex: 1 } },
        h("div.streak-num", {}, `${act.streak} ${word(act.streak)}`),
        h("div.streak-sub", {}, act.active ? "поспіль · сьогодні зараховано" : "поспіль"),
      ),
      h("div.streak-best", {}, h("b", {}, act.best), h("span", {}, "рекорд")),
    ),
    h("div.heat", {}, cells),
    h("div.streak-hint" + (act.active ? "" : ".warn"), {}, hint),
  );
}

export default function home(root) {
  const syncBtn = h("button.icon-btn", { "aria-label": "Синхронізувати", html: icons.sync, onclick: manualSync });
  const pill = statusPill();
  const list = h("div");
  const banner = h("div.banner", { hidden: true });

  root.append(
    h("div.home-head", {},
      brand("Ankivan"),
      syncBtn,
    ),
    h("div", { style: { padding: "0 18px" } }, pill.el),
    banner,
    list,
  );

  withTabs(root, "cards");

  function draw() {
    const top = IX.children.get(0) || [];
    let due = 0;
    let firstDue = null;
    for (const d of top) {
      const c = dueCounts(d.id);
      const sum = c.new + c.learn + c.review;
      due += sum;
      if (sum && !firstDue) firstDue = d;
    }
    const prefs = portionPrefs();
    const n = firstDue ? batchPreview(firstDue.id, prefs.size === "all" ? Infinity : prefs.size).total : 0;
    const today = h("section.today", {},
      h("h2", {}, "Сьогодні до повторення"),
      h("div.big", {}, due),
      h("div.sub", {}, due
        ? (top.length > 1 ? `Почнемо з «${firstDue.name}». ` : "") + "Невеликими порціями — і готово."
        : "Усе повторено. Можна пограти або позаучувати 🎉"),
      firstDue ? h("button.btn.wide", { onclick: () => go(portionUrl(firstDue.id, prefs)) },
        h("span", { html: icons.play }), `Вчити порцію · ${n}`) : null,
    );
    const act = activity();
    const decks = h("div.page", {},
      act ? streakCard(act) : null,
      h("div.title-row", {}, h("div.section-title", {}, "Колоди"),
        h("button.chip", { onclick: () => go("#/newdeck") }, "+ Нова колода")),
      top.length ? top.map((d) => deckCard(d)) : h("div.empty-state", {}, h("div.emoji", {}, "🗂️"), "Колод поки немає. Створіть першу кнопкою «Нова колода»."),
    );
    list.replaceChildren(today, decks);

    banner.hidden = !net.error;
    if (net.error) banner.replaceChildren(net.error + ". ", h("a", { href: "#/settings" }, "Налаштування"));
  }

  async function manualSync() {
    syncBtn.classList.add("spin");
    try {
      const ok = await syncNow({ quiet: false });
      if (ok) toast("Синхронізовано");
    } catch (e) {
      toast(e instanceof AuthError ? e.message : "Немає інтернету. Працюємо офлайн.");
    } finally {
      syncBtn.classList.remove("spin");
    }
  }

  draw();
  let lastVersion = S.snap.version;
  const off = onNet(() => {
    pill.upd();
    syncBtn.classList.toggle("spin", net.syncing);
    if (S.snap.version !== lastVersion || !net.syncing) { lastVersion = S.snap.version; draw(); }
  });
  return off;
}
