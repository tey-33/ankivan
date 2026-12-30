// Audio/TTS playback that works on iOS and from the offline cache.
import { readMedia } from "./media.js";

const player = new Audio();
let unlocked = false;
let queue = [];
let objectUrl = null;

// iOS only allows playback after a user gesture: "unlock" our one element on the first tap.
function unlock() {
  if (unlocked) return;
  unlocked = true;
  player.muted = true;
  player.src = silentWav();
  player.play().catch(() => {}).finally(() => { player.pause(); player.muted = false; });
}
function silentWav() {
  const n = 800, buf = new ArrayBuffer(44 + n), v = new DataView(buf);
  const w = (o, s) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  w(0, "RIFF"); v.setUint32(4, 36 + n, true); w(8, "WAVEfmt "); v.setUint32(16, 16, true);
  v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 8000, true);
  v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true);
  w(36, "data"); v.setUint32(40, n, true);
  for (let i = 0; i < n; i++) v.setUint8(44 + i, 128);
  let s = "";
  new Uint8Array(buf).forEach((b) => (s += String.fromCharCode(b)));
  return "data:audio/wav;base64," + btoa(s);
}
document.addEventListener("touchend", unlock, { once: true, capture: true });
document.addEventListener("click", unlock, { once: true, capture: true });

player.addEventListener("ended", () => next());
player.addEventListener("error", () => next());

async function next() {
  const item = queue.shift();
  if (!item) return;
  if (item.tts) {
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(item.tts);
    if (item.lang) u.lang = item.lang;
    u.onend = () => next();
    u.onerror = () => next();
    speechSynthesis.speak(u);
    return;
  }
  try {
    const blob = await readMedia(decodeURIComponent(item.src.replace(/^media:/, "")));
    if (!blob) throw new Error("not downloaded yet");
    if (objectUrl) URL.revokeObjectURL(objectUrl);
    objectUrl = URL.createObjectURL(blob);
    player.src = objectUrl;
    await player.play();
  } catch {
    next();
  }
}

export function play(items) {
  stop();
  queue = items.slice();
  next();
}

export function stop() {
  queue = [];
  player.pause();
  try { speechSynthesis.cancel(); } catch { /* ignore */ }
}

export function itemsIn(root) {
  return [...root.querySelectorAll(".av-btn")].map(itemOf);
}

export function itemOf(btn) {
  return btn.dataset.tts ? { tts: btn.dataset.tts, lang: btn.dataset.lang } : { src: btn.dataset.src };
}

// Any ▶ button in the main document plays its sound.
document.addEventListener("click", (e) => {
  const b = e.target.closest?.(".av-btn");
  if (!b) return;
  e.stopPropagation();
  e.preventDefault();
  play([itemOf(b)]);
}, true);
