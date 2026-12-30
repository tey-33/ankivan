// Turning a note (its fields + the note type's templates) into card sides.
// Pure functions, no DOM: also run by the tests in node.

const ENT = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: "\u00a0", auml: "ä", ouml: "ö", uuml: "ü", Auml: "Ä", Ouml: "Ö", Uuml: "Ü", szlig: "ß", ndash: "–", mdash: "—", hellip: "…", rarr: "→", larr: "←", laquo: "«", raquo: "»", bdquo: "„", ldquo: "“", rdquo: "”", lsquo: "‘", rsquo: "’", deg: "°", times: "×", middot: "·", eacute: "é", shy: "\u00ad", Omega: "Ω", micro: "µ" };

export function unescapeHtml(s) {
  return s.replace(/&(#x[0-9a-f]+|#\d+|\w+);/gi, (m, e) => {
    if (e[0] === "#") {
      const n = /^#x/i.test(e) ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
      return n > 0 && n <= 0x10ffff ? String.fromCodePoint(n) : m;
    }
    return ENT[e] ?? m;
  });
}

export const escapeHtml = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#x27;" }[c]));

export function plain(text) {
  return unescapeHtml(text
    .replace(/<(style|script)[^>]*>[\s\S]*?<\/\1>/gi, " ")
    .replace(/<(button|video)[^>]*>[\s\S]*?<\/\1>/gi, " ")
    .replace(/<br\s*\/?>|<\/div>|<\/p>|<\/li>/gi, " ")
    .replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();
}

// ---------------------------------------------------------------- templates

const isBlank = (s) => !s || !s.replace(/<br\s*\/?>|<\/?div>|&nbsp;|\s/gi, "");

function fillTemplate(tpl, fields) {
  // innermost sections first, so nested ones work
  const sec = /\{\{([#^])\s*([^{}]+?)\s*\}\}((?:(?!\{\{[#^/])[\s\S])*?)\{\{\/\s*\2\s*\}\}/;
  let m;
  while ((m = sec.exec(tpl))) {
    const full = !isBlank(fields[m[2]]);
    tpl = tpl.slice(0, m.index) + (full === (m[1] === "#") ? m[3] : "") + tpl.slice(m.index + m[0].length);
  }
  return tpl.replace(/\{\{([^{}#^/][^{}]*)\}\}/g, (_, name) => {
    const bits = name.split(":");
    const v = fields[bits.pop().trim()] ?? "";
    return bits.includes("text") ? escapeHtml(plain(v)) : v;
  });
}

const VIDEO = /\.(mp4|mov|webm|m4v|ogv)$/i;

/** Media names stay symbolic ("media:x.png"); the page swaps in real URLs. */
function mediaTags(s) {
  return s
    .replace(/\[sound:([^\]]+)\]/g, (_, raw) => {
      const src = "media:" + encodeURIComponent(unescapeHtml(raw));
      return VIDEO.test(raw)
        ? `<video src="${src}" controls playsinline preload="metadata"></video>`
        : `<button class="av-btn" data-src="${src}" aria-label="Play">▶</button>`;
    })
    .replace(/(<(?:img|source|video)\b[^>]*?\ssrc\s*=\s*)(?:"([^"]*)"|'([^']*)'|([^\s>]+))/gi, (m, pre, a, b, c) => {
      const v = a ?? b ?? c;
      if (/^([a-z][a-z0-9+.-]*:|\/|#)/i.test(v)) return m;
      let name = unescapeHtml(v);
      try { name = decodeURIComponent(name); } catch { /* keep raw */ }
      return `${pre}"media:${encodeURIComponent(name)}"`;
    });
}

// ---------------------------------------------------------------- the word itself

// Parts of a card side that are context, not the answer itself:
// examples are shown after answering, plurals next to the word, attrs dropped,
// alternatives are other accepted answers.
const EXAMPLE = new Set(["sentence", "example", "examples", "hint", "extra", "notes"]);
const PLURAL = new Set(["plural", "plurals", "inflection", "inflections"]);
const ALT = new Set(["alts", "alternatives"]);
const VOID = new Set(["br", "img", "hr", "input", "meta", "link", "source", "wbr", "area", "col", "embed", "track"]);

function kindOf(tag) {
  const attr = (n) => tag.match(new RegExp(`\\s${n}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, "i"))?.slice(1).find((x) => x !== undefined) || "";
  const cls = attr("class").split(/\s+/);
  if (attr("style").replace(/ /g, "").toLowerCase().includes("display:none") || cls.includes("attrs")) return "drop";
  if (cls.some((c) => ALT.has(c))) return "alt";
  if (cls.some((c) => PLURAL.has(c))) return "plural";
  if (cls.some((c) => EXAMPLE.has(c))) return "example";
  return null;
}

const trimBr = (s) => s.replace(/\(\s*\)/g, "").trim().replace(/(\s*<br\s*\/?>\s*)+$/i, "").replace(/^(\s*<br\s*\/?>\s*)+/i, "").trim();

/** [html of the word + plural, plain text to type/match, html of examples] */
export function coreSide(side) {
  const parts = { alt: [], plural: [], example: [] };
  let out = "", buf = "", kind = null, depth = 0;
  for (const t of side.match(/<!--[\s\S]*?-->|<\/?[a-z][^>]*>|[^<]+|</gi) || []) {
    const m = t.match(/^<(\/?)([a-z][a-z0-9]*)/i);
    const name = m?.[2].toLowerCase();
    if (m && !m[1] && !VOID.has(name) && !t.endsWith("/>")) {
      if (kind) depth++;
      else if ((kind = kindOf(t))) { depth = 1; buf = ""; continue; }
    } else if (m?.[1] && kind && --depth === 0) {
      if (kind !== "drop") parts[kind].push(buf);
      kind = null;
      continue;
    }
    if (kind) buf += t; else out += t;
  }
  const word = trimBr(out);
  let text = plain(word);
  if (!text && !/<img|<video|av-btn/i.test(word)) return [side, plain(side), ""];
  for (const alt of parts.alt) {
    for (const a of plain(alt).split(/[,;]\s*/)) if (a && !text.includes(a)) text += " / " + a;
  }
  const pl = parts.plural.map(plain).join(" ").trim().replace(/^(Plural|Pl\.?|Plural forms?)\s*:\s*/i, "");
  let shown = word;
  if (pl) {
    let tag;
    if (/^((no|kein) plural|nur sg\.?|-)$/i.test(pl)) tag = "без мн.";
    else if (pl.includes(";") || pl.split(",").length > 2) tag = pl.split(/[;,]/).map((x) => x.trim()).filter(Boolean).join(" · ");
    else tag = "Pl. " + pl;
    shown += ` <span class="pl-tag">${escapeHtml(tag)}</span>`;
  }
  return [shown, text, parts.example.filter((x) => plain(x)).map((x) => `<div class="ex">${trimBr(x)}</div>`).join("")];
}

/** Everything the views need: q/a full sides, d answer part, qs/ds the word,
 *  tp/dp plain text, qx/dx example sentences. */
export function renderCard(type, fields, ord) {
  const t = type.tmpls[ord];
  if (!t) return { q: "", a: "", d: "", qs: "", ds: "", qx: "", dx: "", tp: "", dp: "" };
  const map = Object.fromEntries(type.fields.map((n, i) => [n, fields[i] ?? ""]));
  const q = mediaTags(fillTemplate(t.q, map));
  const a = mediaTags(fillTemplate(t.a.replace(/\{\{\s*FrontSide\s*\}\}/g, "\u0001"), map)).replace(/\u0001/g, () => q);
  const parts = a.split(/<hr[^>]*id\s*=\s*["']?answer["']?[^>]*>/i);
  const d = (parts.length > 1 ? parts.slice(1).join("") : a).trim();
  const [qs, tp, qx] = coreSide(q);
  const [ds, dp, dx] = coreSide(d);
  return { q, a, d, qs, ds, qx, dx, tp, dp };
}

/** Media names used by a note's fields. */
export function mediaIn(fields) {
  const out = new Set();
  for (const f of fields) {
    for (const m of f.matchAll(/\[sound:([^\]]+)\]/g)) out.add(unescapeHtml(m[1]));
    for (const m of mediaTags(f).matchAll(/media:([^"'\s>]+)/g)) out.add(decodeURIComponent(m[1]));
  }
  return out;
}
