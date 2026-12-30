import { S, save, mergeStats, clearDevice } from "../store.js";
import { net, onNet, syncNow, cacheMedia, token, repo, setToken } from "../net.js";
import { MEDIA_CACHE } from "../media.js";
import { h, fill } from "../util.js";
import { icons } from "../icons.js";
import { go, toast, keyForm, keySteps } from "../main.js";
import { widgetCode } from "../widget-code.js";
import { VERSION, BUILD } from "../version.js";
import { withTabs } from "../nav.js";

const ago = (ts) => {
  if (!ts) return "ніколи";
  const s = Math.round((Date.now() - ts) / 1000);
  if (s < 60) return "щойно";
  if (s < 3600) return `${Math.round(s / 60)} хв тому`;
  if (s < 86400) return `${Math.round(s / 3600)} год тому`;
  return new Date(ts).toLocaleString("uk-UA");
};

export default function settings(root) {
  const status = h("div"), rest = h("div");
  root.append(
    h("header.topbar", {},
      h("button.icon-btn", { html: icons.back, "aria-label": "Назад", onclick: () => go("#/", { replace: true }) }),
      h("div.title", {}, "Налаштування"),
      h("div", { style: { width: "42px" } })),
    h("div.page", {}, status, rest));
  withTabs(root, "settings");

  async function drawStatus() {
    let storage = "—";
    try {
      const est = await navigator.storage?.estimate?.();
      if (est) storage = `${(est.usage / 1048576).toFixed(0)} МБ`;
    } catch { /* ignore */ }
    const row = (a, b) => h("div", {}, h("span", {}, a), h("span", {}, b));
    fill(status,
      h("div.section-title", {}, "Синхронізація"),
      h("div.list-card", {},
        row("Остання", net.syncing ? "триває…" : ago(net.lastSync)),
        row("Зміни в черзі", String(S.pending.length + S.uploads.length)),
        row("Звуки й картинки офлайн", net.media.total ? `${net.media.cached} / ${net.media.total}` : "—"),
        row("Зайнято на пристрої", storage)),
      net.error ? h("p.error", { style: { margin: "10px 4px" } }, net.error) : null,
      h("div.stack", { style: { marginTop: "12px" } }, h("button.btn.primary.wide", { onclick: doSync, disabled: net.syncing }, "Синхронізувати зараз")));
  }

  function drawRest() {
    const old = h("textarea", { rows: 3, placeholder: "Вставте сюди текст зі старого Ankivan", "aria-label": "Прогрес зі старого Ankivan" });
    fill(rest,
      h("div.section-title", {}, "Ключ GitHub"),
      h("details", {}, h("summary", {}, token() ? "Змінити ключ" : "Під'єднати"),
        keySteps(), keyForm(() => { toast("Під'єднано"); drawRest(); drawStatus(); })),
      h("div.section-title", {}, "Віджет на головний екран"),
      h("p.muted", { style: { fontSize: "14px", margin: "0 4px 10px" } },
        "Встановіть безкоштовний Scriptable з App Store і вставте цей код у новий скрипт. У коді є ваш ключ, тому нікому його не показуйте."),
      h("button.btn.outline.wide", { onclick: () => copy(widgetCode(repo(), token()), "Скопійовано! Тепер вставте в Scriptable") }, "Скопіювати код віджета"),
      h("div.section-title", {}, "Прогрес тренувань"),
      h("details", {}, h("summary", {}, "Перенести зі старого Ankivan"),
        h("div.stack.editor", {},
          h("p.muted", { style: { margin: 0, fontSize: "14px" } }, "У старому застосунку: Налаштування → «Скопіювати прогрес тренувань». Рекорди, граматика й заучування додадуться до теперішніх."),
          old, h("button.btn.wide", { onclick: () => {
            try {
              const o = JSON.parse(old.value);
              if (!o || typeof o !== "object") throw 0;
              delete o.resetAt;
              mergeStats({ ...o, resetAt: S.stats.resetAt });
              save("stats");
              old.value = "";
              syncNow().catch(() => {});
              toast("Перенесено");
            } catch { toast("Це не схоже на прогрес з Ankivan"); }
          } }, "Перенести"))),
      h("div.stack", { style: { marginTop: "12px" } },
        h("button.btn.ghost.wide", { onclick: resetPractice }, "Скинути прогрес заучування та рекорди"),
        h("button.btn.danger.wide", { onclick: disconnect }, "Від'єднати цей пристрій")),
      h("p.muted", { style: { fontSize: "12px", textAlign: "center", opacity: 0.7, margin: "20px 0 0" } }, `Ankivan v${VERSION} · ${BUILD}`));
  }

  async function doSync() {
    try { await syncNow({ quiet: false }); toast("Синхронізовано"); }
    catch (e) { toast(e.message === "offline" ? "Немає інтернету" : e.message); }
    cacheMedia();
  }

  async function copy(text, msg) {
    try { await navigator.clipboard.writeText(text); toast(msg); } catch { toast("Не вдалося скопіювати"); }
  }

  function resetPractice() {
    if (!confirm("Скинути прогрес заучування, граматики й рекорди ігор на всіх пристроях? Розклад карток не зміниться.")) return;
    S.stats = { resetAt: Date.now() };
    save("stats");
    syncNow().catch(() => {});
    toast("Скинуто");
  }

  async function disconnect() {
    const n = S.pending.length + S.uploads.length;
    if (!confirm((n ? `Увага: ${n} змін ще не надіслано, вони пропадуть. ` : "") + "Прибрати ключ і картки з цього пристрою? У репозиторії все залишиться.")) return;
    setToken("");
    await clearDevice();
    await caches.delete(MEDIA_CACHE);
    location.hash = "#/";
    location.reload();
  }

  drawStatus();
  drawRest();
  return onNet(drawStatus);
}
