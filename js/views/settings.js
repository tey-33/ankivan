import { S, save, mergeStats, clearDevice } from "../store.js";
import { net, onNet, syncNow, cacheMedia, token, repo, setToken, repair, restore } from "../net.js";
import { listBackups, openBackup, backupFile, readBackupFile } from "../backup.js";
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
  const status = h("div"), copies = h("div"), rest = h("div");
  root.append(
    h("header.topbar", {},
      h("button.icon-btn", { html: icons.back, "aria-label": "Назад", onclick: () => go("#/", { replace: true }) }),
      h("div.title", {}, "Налаштування"),
      h("div", { style: { width: "42px" } })),
    h("div.page", {}, status, copies, rest));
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

  // ---- backup copies

  const when = (t) => new Date(t).toLocaleString("uk-UA", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });
  const small = (...x) => h("p.muted", { style: { fontSize: "14px", margin: "0 4px 10px" } }, ...x);
  let busy = false;

  function alarm() {
    return h("div.damage", {},
      h("b", {}, "У сховищі на GitHub зникли дані"),
      h("p", {}, "На цьому пристрої нічого не змінено. Якщо це зробили не ви, спершу ",
        h("a", { href: "https://github.com/settings/personal-access-tokens", target: "_blank", rel: "noopener" }, "видаліть старий ключ на GitHub"),
        ", створіть новий і вставте його нижче. Потім поверніть дані."),
      h("button.btn.primary.wide", { disabled: busy, onclick: () => work(async () => {
        const lost = await repair();
        toast(lost ? `Повернуто, але ${lost} файлів зі звуками тут немає. Відкрийте Ankivan на іншому пристрої` : "Дані повернуто у сховище", 5000);
      }) }, "Повернути дані з цього пристрою"),
      h("p", {}, "Якщо ви щойно відновили стару копію на іншому пристрої, прийміть зміни."),
      h("button.btn.ghost.wide", { disabled: busy, onclick: () => {
        if (confirm("Прийняти те, що зараз у сховищі? Поточний стан цього пристрою залишиться в резервних копіях.")) work(async () => { await syncNow({ quiet: false, accept: true }); toast("Прийнято"); });
      } }, "Прийняти зміни"));
  }

  async function drawCopies() {
    const list = await listBackups();
    const file = h("input", { type: "file", accept: ".json,application/json", hidden: true, onchange: () => {
      const f = file.files[0];
      file.value = "";
      if (f) work(async () => goBack(await readBackupFile(f)));
    } });
    fill(copies,
      net.damage ? alarm() : null,
      h("div.section-title", {}, "Резервні копії"),
      small("Щодня на цьому пристрої зберігається копія карток і прогресу. Ключ GitHub до неї не має доступу."),
      h("div.list-card", {}, h("div", {}, h("span", {}, "Остання копія"), h("span", {}, list[0] ? when(list[0].at) : "з'явиться після синхронізації"))),
      list.length ? h("details", {}, h("summary", {}, "Повернутися до копії"),
        h("div.list-card.copies", {}, list.map((b) => h("div", {}, h("span", {}, when(b.at)),
          h("button.btn.small", { disabled: busy, onclick: () => work(async () => goBack(await openBackup(b))) }, "Відновити"))))) : null,
      h("div.stack", { style: { marginTop: "12px" } },
        list.length ? h("button.btn.outline.wide", { disabled: busy, onclick: saveFile }, "Зберегти копію у файл") : null,
        h("button.btn.ghost.wide", { disabled: busy, onclick: () => file.click() }, "Відновити з файлу"), file));
  }

  async function goBack(b) {
    if (!confirm(`Повернути картки й прогрес на ${when(b.at)} на всіх пристроях? Усе, що зроблено пізніше, зникне, але теперішній стан збережеться окремою копією.`)) return;
    toast("Відновлюю…", 60000);
    await restore(b);
    toast("Відновлено");
  }

  async function work(fn) {
    if (busy) return;
    busy = true;
    drawCopies();
    try { await fn(); } catch (e) { toast(e.message === "offline" ? "Немає інтернету" : e.message, 5000); }
    busy = false;
    drawStatus();
    drawCopies();
  }

  async function saveFile() {
    try {
      const f = await backupFile();
      if (/iPhone|iPad|Android/i.test(navigator.userAgent) && navigator.canShare?.({ files: [f] })) { await navigator.share({ files: [f] }); return; }
      const url = URL.createObjectURL(f);
      h("a", { href: url, download: f.name }).click();
      setTimeout(() => URL.revokeObjectURL(url), 60000);
    } catch (e) { if (e.name !== "AbortError") toast("Не вдалося зберегти файл"); }
    drawCopies();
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
    if (!confirm((n ? `Увага: ${n} змін ще не надіслано, вони пропадуть. ` : "") + "Прибрати ключ, картки й резервні копії з цього пристрою? У репозиторії все залишиться.")) return;
    setToken("");
    await clearDevice();
    await caches.delete(MEDIA_CACHE);
    location.hash = "#/";
    location.reload();
  }

  drawStatus();
  drawCopies();
  drawRest();
  let wasBusy = net.syncing;
  return onNet(() => {
    drawStatus();
    if (wasBusy && !net.syncing && !busy) drawCopies();
    wasBusy = net.syncing;
  });
}
