// Boot + hash router.

import { S, loadAll } from "./store.js";
import { net, syncNow, setToken, token, repo, AuthError, DamageError, cacheMedia } from "./net.js";
import { preload } from "./media.js";
import { h } from "./util.js";
import * as audio from "./audio.js";

const app = document.getElementById("app");

const routes = [
  [/^#?\/?$/, () => import("./views/home.js")],
  [/^#\/settings$/, () => import("./views/settings.js")],
  [/^#\/grammar$/, () => import("./views/grammar.js")],
  [/^#\/grammar\/(t|mix)\/([\w-]+)$/, () => import("./views/grammar-topic.js")],
  [/^#\/grammar\/(t|mix)\/([\w-]+)\/go$/, () => import("./views/grammar-practice.js")],
  [/^#\/deck\/(\d+)$/, () => import("./views/deck.js")],
  [/^#\/newdeck$/, () => import("./views/deck-edit.js")],
  [/^#\/note\/(\d+)$/, () => import("./views/edit.js")],
  [/^#\/deck\/(\d+)\/add$/, () => import("./views/edit.js")],
  [/^#\/deck\/(\d+)\/edit$/, () => import("./views/deck-edit.js")],
  [/^#\/deck\/(\d+)\/list$/, () => import("./views/list.js")],
  [/^#\/deck\/(\d+)\/review$/, () => import("./views/review.js")],
  [/^#\/deck\/(\d+)\/cards$/, () => import("./views/flash.js")],
  [/^#\/deck\/(\d+)\/learn$/, () => import("./views/learn.js")],
  [/^#\/deck\/(\d+)\/test$/, () => import("./views/test.js")],
  [/^#\/deck\/(\d+)\/match$/, () => import("./views/match.js")],
  [/^#\/deck\/(\d+)\/blitz$/, () => import("./views/blitz.js")],
  [/^#\/deck\/(\d+)\/blaster$/, () => import("./views/blaster.js")],
];

let cleanup = null;
let renderSeq = 0;

export function go(hash, { replace = false } = {}) {
  if (replace) history.replaceState(null, "", hash);
  else history.pushState(null, "", hash);
  render();
}

export function back(fallback = "#/") {
  if (history.state?.depth > 0 || history.length > 1) {
    const before = location.hash;
    history.back();
    setTimeout(() => { if (location.hash === before) go(fallback, { replace: true }); }, 250);
  } else {
    go(fallback, { replace: true });
  }
}

let updateReady = false;
let swReg = null;

async function render() {
  if (updateReady) { location.reload(); return; }
  const seq = ++renderSeq;
  audio.stop();
  if (cleanup) { try { cleanup(); } catch (e) { console.error(e); } cleanup = null; }
  const [hash, qs] = (location.hash || "#/").split("?");
  const query = new URLSearchParams(qs || "");
  if (!S.snap) {
    app.replaceChildren(firstRun());
    return;
  }
  for (const [re, load] of routes) {
    const m = hash.match(re);
    if (!m) continue;
    const mod = await load();
    if (seq !== renderSeq) return;
    const root = h("div.view");
    app.replaceChildren(root);
    window.scrollTo(0, 0);
    const params = m.slice(1).map((x) => (/^\d+$/.test(x) ? Number(x) : x));
    if (params.length && !mod.noDeckCheck) {
      const { IX } = await import("./store.js");
      if (!IX.decks.has(params[0])) { go("#/", { replace: true }); return; }
    }
    cleanup = mod.default(root, ...params, query) || null;
    return;
  }
  go("#/", { replace: true });
}

// Enter on a finished screen (portion, deck, game over) presses its main
// button. Capture phase: only a summary that was already on screen before
// this key press counts, so the Enter that answers the last card never
// skips straight past the results.
window.addEventListener("keydown", (e) => {
  if (e.key !== "Enter" || e.repeat || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
  if (e.target.closest?.("input, textarea, button, a, select")) return;
  const visible = (el) => el && el.offsetParent !== null;
  const end = [...app.querySelectorAll(".summary, .summary-scroll, .enter-screen")].find(visible);
  if (!end) return;
  const scope = end.closest(".view") || app;
  const btn = [...scope.querySelectorAll(".btn.primary")].find(visible)
    || [...end.querySelectorAll(".btn")].find(visible);
  if (!btn) return;
  e.preventDefault();
  e.stopImmediatePropagation();
  btn.click();
}, true);

window.addEventListener("popstate", render);
window.addEventListener("hashchange", render);

// ---------------------------------------------------------------- toast

export function toast(msg, ms = 2600) {
  const t = document.getElementById("toast");
  t.textContent = msg;
  t.hidden = false;
  clearTimeout(toast._t);
  toast._t = setTimeout(() => (t.hidden = true), ms);
}

// ---------------------------------------------------------------- first run: the GitHub key

export const KEY_URL = "https://github.com/settings/personal-access-tokens/new?name=Ankivan&description=Ankivan&expires_in=366&contents=write";

/** Field for the key; calls onDone after it worked. */
export function keyForm(onDone) {
  const input = h("input.search", { type: "password", autocomplete: "off", placeholder: "github_pat_…", "aria-label": "Ключ GitHub" });
  const err = h("p.error", { hidden: true });
  const btn = h("button.btn.primary.wide", { onclick: submit }, "Під'єднати");
  async function submit() {
    const t = input.value.trim();
    if (!t) { input.focus(); return; }
    const old = token();
    setToken(t);
    btn.disabled = true;
    btn.textContent = "Завантажую картки…";
    err.hidden = true;
    try {
      await syncNow({ quiet: false });
      onDone();
    } catch (e) {
      if (e instanceof DamageError && S.snap) { onDone(); return; } // the key itself works
      if (old || e instanceof AuthError) setToken(old);
      err.textContent = e.message === "offline" ? "Немає інтернету" : e.message;
      err.hidden = false;
      btn.disabled = false;
      btn.textContent = "Під'єднати";
    }
  }
  input.addEventListener("keydown", (e) => e.key === "Enter" && submit());
  return h("div.stack", {}, input, btn, err);
}

export function keySteps() {
  const [, name] = repo().split("/");
  return h("ol.steps", {},
    h("li", {}, h("a", { href: KEY_URL, target: "_blank", rel: "noopener" }, "Відкрийте сторінку ключа на GitHub"), " і ввійдіть у свій акаунт."),
    h("li", {}, "У «Repository access» оберіть «Only select repositories» і репозиторій ", h("b", {}, name), "."),
    h("li", {}, "У «Permissions» має бути «Contents: Read and write»."),
    h("li", {}, "У «Expiration» оберіть найдовший термін (до року), інакше ключ доведеться міняти щомісяця."),
    h("li", {}, "Натисніть «Generate token», скопіюйте ключ і вставте сюди."));
}

function firstRun() {
  const ios = /iPhone|iPad/.test(navigator.userAgent) && !navigator.standalone;
  const box = h("div.first-run", {},
    h("div.logo-big", { html: logoSvg() }), h("h1", {}, "Ankivan"));
  if (token()) {
    const p = h("p.muted", {}, "Завантажую картки…");
    box.append(p);
    syncNow({ quiet: false }).then(render, (e) => { p.textContent = e.message === "offline" ? "Для першого запуску потрібен інтернет." : e.message; box.append(keySteps(), keyForm(render)); });
    return box;
  }
  if (ios) box.append(h("p.note", {}, "Спершу додайте застосунок на екран: «Поділитися» → «На Початковий екран». Далі відкрийте його з іконки й під'єднайте вже там."));
  box.append(h("p.muted", {}, "Картки лежать у вашому приватному репозиторії. Щоб їх прочитати, потрібен ключ. Він зберігається лише на цьому пристрої."), keySteps(), keyForm(render));
  return box;
}

export function logoSvg() {
  return `<svg viewBox="0 0 64 64" width="64" height="64" aria-hidden="true">
    <rect x="16" y="8" width="36" height="44" rx="7" fill="var(--accent-2)" transform="rotate(10 34 30)"/>
    <rect x="10" y="14" width="36" height="44" rx="7" fill="var(--accent)"/>
    <path d="M20 37l6 6 12-14" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`;
}

// ---------------------------------------------------------------- background sync

function maybeSync() {
  if (document.visibilityState !== "visible") return;
  syncNow().catch(() => {});
}

document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "hidden") { if (S.pending.length) syncNow().catch(() => {}); return; }
  swReg?.update().catch(() => {});
  if (Date.now() - net.lastSync > 60_000) maybeSync();
});
window.addEventListener("online", maybeSync);
setInterval(maybeSync, 3 * 60_000);

// ---------------------------------------------------------------- boot

(async function boot() {
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("sw.js", { updateViaCache: "none" }).then((r) => (swReg = r)).catch((e) => console.warn("SW", e));
    // A new version took over: reload so code and styles match (an old open
    // tab otherwise mixes new scripts with old styles). Not in the middle of
    // studying: then on the next screen change.
    const hadController = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      if (!hadController) return;
      updateReady = true;
      if (!/\/(review|cards|learn|test|match|blitz|blaster|add|edit|go$)|#\/newdeck|#\/note/.test(location.hash)) location.reload();
    });
  }
  navigator.storage?.persist?.().catch(() => {});
  await loadAll();
  await Promise.race([preload().catch(() => {}), new Promise((r) => setTimeout(r, 1500))]);
  render();
  if (S.snap) {
    maybeSync();
    cacheMedia();
  }
})();
