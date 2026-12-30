// Adding and changing a card, with pictures, audio and video.
import { S, IX, save, addEvent } from "../store.js";
import { syncNow } from "../net.js";
import { storeMedia } from "../media.js";
import { h, rich, fill } from "../util.js";
import { renderCard, unescapeHtml } from "../render.js";
import { icons } from "../icons.js";
import { go, toast } from "../main.js";

export const noDeckCheck = true;

const NAMES = { Front: "Питання", Back: "Відповідь", German: "Німецькою", English: "Переклад", "Plural and inflected forms": "Множина / форми", "Sample sentence": "Приклад", Picture: "Картинка", Audio: "Аудіо" };
const MEDIA = /<img\b[^>]*>|\[sound:[^\]]+\]/gi;
const MAX_MB = 20;

const enc = (t) => t.trim().replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/\n/g, "<br>");

/** A field split into plain text and attachments; `raw` if it has other markup. */
function split(html) {
  const media = html.match(MEDIA) || [];
  const rest = html.replace(MEDIA, "").replace(/(<br\s*\/?>)+\s*$/i, "");
  const text = rest.replace(/<br\s*\/?>/gi, "\n");
  return /<[a-z/]/i.test(text) ? { raw: true, text: html, media: [] } : { raw: false, text: unescapeHtml(text), media };
}

async function shrink(file) {
  if (!/^image\/(jpeg|png|webp|heic|heif)$/i.test(file.type)) return { data: file, ext: null };
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const k = Math.min(1, 1600 / Math.max(img.naturalWidth, img.naturalHeight));
    if (k === 1 && file.size < 400_000 && !/hei/i.test(file.type)) return { data: file, ext: null };
    const c = h("canvas", { width: Math.round(img.naturalWidth * k), height: Math.round(img.naturalHeight * k) });
    const x = c.getContext("2d");
    x.fillStyle = "#fff";
    x.fillRect(0, 0, c.width, c.height);
    x.drawImage(img, 0, 0, c.width, c.height);
    return { data: await new Promise((r) => c.toBlob(r, "image/jpeg", 0.85)), ext: "jpg" };
  } finally { URL.revokeObjectURL(url); }
}

async function attach(file) {
  const { data, ext } = await shrink(file);
  if (data.size > MAX_MB * 1048576) throw new Error(`Файл завеликий: до ${MAX_MB} МБ`);
  const e = ext || (file.name.split(".").pop() || "").toLowerCase().replace(/[^a-z0-9]/g, "") || "bin";
  const name = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}.${e}`;
  await storeMedia(name, await data.arrayBuffer());
  S.uploads.push(name);
  await save("uploads");
  return /^image\//.test(file.type) ? `<img src="${name}">` : `[sound:${name}]`;
}

export default function edit(root, id) {
  const adding = location.hash.startsWith("#/deck/");
  const note = adding ? null : S.model.notes.get(id);
  if (!adding && !note) { go("#/", { replace: true }); return; }
  let did = adding ? id : note.did ?? note.cards[0].did;
  if (!IX.decks.has(did)) { go("#/", { replace: true }); return; }
  let type = S.model.types.get(note ? note.mid : S.settings.addType === 2 ? 2 : 1);
  const back = () => go(adding ? `#/deck/${id}` : `#/deck/${did}/list`, { replace: true });

  const form = h("div.stack.editor");
  const preview = h("div");
  let fields = [];

  function field(name, html) {
    const f = { name, html, ...split(html || ""), dirty: false };
    const area = h("textarea", { rows: 2, "aria-label": NAMES[name] || name, autocapitalize: "off" });
    area.value = f.text;
    const list = h("div.attached");
    const drawMedia = () => fill(list, f.media.map((m, i) => {
      const src = m.match(/\[sound:([^\]]+)\]/)?.[1];
      return h("div", {},
        src ? h("span", {}, /\.(mp4|mov|webm|m4v)$/i.test(src) ? "🎬 Відео" : "🔊 Аудіо")
          : rich(renderCard({ fields: ["x"], tmpls: [{ q: "{{x}}", a: "" }] }, [m], 0).q),
        h("button.icon-btn", { html: icons.close, "aria-label": "Прибрати файл", onclick: () => { f.media.splice(i, 1); f.dirty = true; drawMedia(); draw(); } }));
    }));
    area.addEventListener("input", () => { f.text = area.value; f.dirty = true; draw(); });
    const pick = h("input", { type: "file", accept: "image/*,audio/*,video/*", hidden: true });
    pick.addEventListener("change", async () => {
      const file = pick.files[0];
      pick.value = "";
      if (!file) return;
      try { f.media.push(await attach(file)); f.dirty = true; drawMedia(); draw(); }
      catch (e) { toast(e.message || "Не вдалося додати файл"); }
    });
    drawMedia();
    f.area = area;
    f.value = () => (!f.dirty ? f.html || "" : f.raw ? f.text + f.media.join("") : [enc(f.text), ...f.media].filter(Boolean).join("<br>"));
    f.el = h("div.field", {},
      h("div.field-head", {}, h("label", {}, NAMES[name] || name),
        h("button.chip", { onclick: () => pick.click() }, "+ Файл")),
      area, list, pick,
      f.raw ? h("small.muted", {}, "Тут є оформлення HTML, змінюйте обережно.") : null);
    return f;
  }

  const values = () => fields.map((f) => f.value());
  function draw() {
    const c = renderCard(type, values(), 0);
    fill(preview, c.tp || /<img|<video|av-btn/.test(c.q) ? [h("div.section-title", {}, "Вигляд"), h("ul.term-list", {}, h("li", {}, rich(c.q), rich(c.d)))] : null);
  }

  function build(vals) {
    fields = type.fields.map((n, i) => field(n, vals[i] || ""));
    const main = fields.filter((f) => NAMES[f.name]), other = fields.filter((f) => !NAMES[f.name]);
    const decks = h("select", { "aria-label": "Колода" }, S.model.decks.map((d) => h("option", { value: String(d.id), selected: d.id === did }, d.name)));
    decks.addEventListener("change", () => { did = Number(decks.value); });
    const seg = adding ? h("div.seg", {}, [[1, "Один бік"], [2, "У два боки"]].map(([t, l]) => h("button" + (type.id === t ? ".on" : ""), {
      onclick: () => { S.settings.addType = t; save("settings"); const v = values(); type = S.model.types.get(t); build(v); },
    }, l))) : null;
    const paused = !adding && S.model.cards.find((c) => c.nid === id)?.paused;
    fill(form,
      seg, main.map((f) => f.el),
      other.length ? h("details", {}, h("summary", {}, "Інші поля"), h("div.stack", {}, other.map((f) => f.el))) : null,
      h("div.field", {}, h("div.field-head", {}, h("label", {}, "Колода")), decks),
      h("button.btn.primary.big.wide", { onclick: submit }, adding ? "Додати картку" : "Зберегти"),
      adding ? null : h("button.btn.outline.wide", { onclick: () => { addEvent({ k: "s", id, v: paused ? 0 : 1 }); toast(paused ? "Картка знову в навчанні" : "Картку призупинено"); done(); } }, paused ? "Повернути в навчання" : "Призупинити картку"),
      adding ? null : h("button.btn.danger.wide", { onclick: remove }, "Видалити картку"),
      preview);
    draw();
  }

  function done() { syncNow().catch(() => {}); if (!adding) back(); }

  function submit() {
    const f = values();
    if (!f[0]?.trim() && !f.some((x) => x.trim())) { toast("Картка порожня"); return; }
    if (adding && (!f[0].trim() || !f[1].trim())) { toast("Заповніть і питання, і відповідь"); return; }
    addEvent({ k: "n", id: adding ? Date.now() * 1000 + Math.floor(Math.random() * 499) * 2 : id, did, mid: type.id, f });
    toast(adding ? "Додано" : "Збережено");
    done();
    if (adding) { build([]); fields[0].area.focus(); }
  }

  function remove() {
    if (!confirm("Видалити цю картку?")) return;
    addEvent({ k: "dn", id });
    toast("Видалено");
    done();
  }

  root.append(
    h("header.topbar", {},
      h("button.icon-btn", { html: icons.back, "aria-label": "Назад", onclick: back }),
      h("div.title", {}, adding ? "Нова картка" : "Зміна картки"),
      h("div", { style: { width: "42px" } })),
    h("div.page", {}, form));
  build(note ? note.f : []);
  if (adding) fields[0].area.focus();
}
