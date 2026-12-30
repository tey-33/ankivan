// Blaster: answers fall as asteroids. Shoot the one that answers the question
// before it reaches your ship. Free play: 3 lives, endless, high score.
// Portion: every card until it is shot right once; the first try counts.

import { save, deckStats } from "../store.js";
import { h, rich, shuffle, vibrate, confetti, clamp } from "../util.js";
import { icons } from "../icons.js";
import { distractors } from "../cards.js";
import { studySet, sessionSummary, sessionFoot, nothingDue, again } from "../session.js";
import { go } from "../main.js";
import * as audio from "../audio.js";

const LIVES = 3;
const SHIP_SVG = `<svg viewBox="0 0 60 70" width="54" height="63" aria-hidden="true">
  <path d="M30 2 C40 14 44 30 44 46 L52 58 L52 64 L40 58 L20 58 L8 64 L8 58 L16 46 C16 30 20 14 30 2Z" fill="#e8ecff"/>
  <path d="M30 2 C36 10 39 18 40 26 L20 26 C21 18 24 10 30 2Z" fill="#ff5d8f"/>
  <circle cx="30" cy="36" r="6" fill="#4fd1ff" stroke="#1b2350" stroke-width="2"/>
  <path d="M22 58 L38 58 L34 66 L26 66Z" fill="#ffb02e"/>
</svg>`;

export default function blaster(root, did, query) {
  const { items, pool, session, limited } = studySet(did, query);
  const st = deckStats(did);

  const livesEl = h("span.bl-lives");
  const scoreEl = h("span.bl-score");
  const promptBox = h("div.bl-prompt");
  const rocksLayer = h("div.bl-rocks");
  const fxLayer = h("div.bl-fx");
  const ship = h("div.bl-ship", { html: SHIP_SVG });
  const field = h("div.bl-field", {}, rocksLayer, fxLayer, ship);
  const space = h("div.bl-space", {}, promptBox, field);
  const overlay = h("div.bl-overlay");

  root.classList.add("study", "blaster-view");
  root.append(
    h("header.topbar.bl-top", {},
      h("button.icon-btn", { html: icons.close, "aria-label": "Закрити", onclick: () => go(`#/deck/${did}`, { replace: true }) }),
      h("div.bl-hud", {}, livesEl, scoreEl),
    ),
    h("div.bl-stage", {}, space, overlay),
  );

  // ------------------------------------------------------------ state
  let queue = [], retry = new Set();
  let lives = LIVES, score = 0, streak = 0, right = 0, wrong = 0;
  let wave = null, raf = 0, last = 0, keyHandler = null, running = false;

  function hud() {
    livesEl.replaceChildren(...(session
      ? [h("span", {}, `🎯 ${session.results.size}/${items.length}`)]
      : Array.from({ length: LIVES }, (_, i) => h("i" + (i < lives ? "" : ".lost"), {}, "♥"))));
    scoreEl.textContent = score + (streak >= 3 ? ` · 🔥${streak}` : "");
  }

  // ------------------------------------------------------------ screens
  function intro() {
    running = false;
    rocksLayer.replaceChildren();
    promptBox.replaceChildren();
    overlay.hidden = false;
    overlay.replaceChildren(h("div.bl-card", {},
      h("div.bl-emoji", {}, "🚀"),
      h("h2", {}, "Бластер"),
      h("p", {}, "Відповіді летять астероїдами. Стріляйте (тап) у правильну, поки вона не долетіла до корабля."),
      h("p.bl-small", {}, session
        ? `Порція: ${items.length} карток. Перша спроба для кожної зараховується.`
        : `3 життя. Що довша серія, то швидше летять астероїди.`),
      !limited && st.blasterBest ? h("div.bl-best", {}, `Рекорд: ${st.blasterBest}`) : null,
      h("button.btn.primary.big.wide", { onclick: start }, "Старт"),
    ));
  }

  function start() {
    queue = shuffle(items);
    retry = new Set();
    lives = LIVES; score = 0; streak = 0; right = 0; wrong = 0;
    overlay.hidden = true;
    running = true;
    hud();
    nextWave();
    last = performance.now();
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(loop);
  }

  function gameOver() {
    running = false;
    wave = null;
    keyHandler = null;
    rocksLayer.replaceChildren();
    overlay.hidden = false;
    if (session) {
      overlay.replaceChildren(h("div.bl-card.bl-wide", {},
        sessionSummary(session, { emoji: "🚀", title: `${score} очок`,
          extra: h("p.muted", { style: { margin: 0 } }, `${right} влучань · ${wrong} промахів`) }),
        sessionFoot(session, "blaster"),
      ));
      if (!wrong) confetti(document.body);
      return;
    }
    const record = !limited && score > (st.blasterBest || 0);
    if (record) { st.blasterBest = score; save("stats"); }
    overlay.replaceChildren(h("div.bl-card", {},
      h("div.bl-emoji", {}, record ? "🏆" : "💥"),
      h("h2", {}, `${score} очок`),
      h("p", {}, `${right} влучань · ${wrong} промахів` + (record ? " · новий рекорд!" : !limited && st.blasterBest ? ` · рекорд ${st.blasterBest}` : "")),
      h("button.btn.primary.big.wide", { onclick: start }, "Ще раз"),
      limited ? h("button.btn.wide.bl-ghost", { onclick: () => again(did, "blaster", query) }, "Нова добірка") : null,
      h("button.btn.wide.bl-ghost", { onclick: () => go(`#/deck/${did}`, { replace: true }) }, "До колоди"),
    ));
    if (record) confetti(document.body);
  }

  // ------------------------------------------------------------ waves
  function nextWave() {
    if (!running) return;
    if (!queue.length) {
      if (session) return gameOver();
      queue = shuffle(items);
    }
    const item = queue.shift();
    const opts = shuffle([item, ...distractors(item, pool, 3)]);
    promptBox.replaceChildren(rich(item.prompt, "bl-q"));
    audio.play(audio.itemsIn(promptBox));

    const W = field.clientWidth, H = field.clientHeight;
    const cols = W > 520 ? 4 : 2;
    const gap = 10;
    const rw = (W - gap * (cols + 1)) / cols;
    const rh = 78;
    const rocks = opts.map((opt, i) => {
      const col = i % cols, row = Math.floor(i / cols);
      const el = h("button.bl-rock", { style: { width: rw + "px", height: rh + "px" } },
        h("span.bl-key", {}, i + 1),
        /<img/i.test(opt.answer) || !opt.answerText ? rich(opt.answer, "bl-a") : h("div.rich.bl-a", {}, opt.answerText));
      el.style.setProperty("--spin", (Math.random() * 10 - 5).toFixed(1) + "deg");
      const rock = { opt, el, x: gap + col * (rw + gap), dy: -row * (rh + 18), phase: Math.random() * 6.28 };
      el.addEventListener("pointerdown", (e) => { e.preventDefault(); shoot(rock); });
      return rock;
    });
    rocksLayer.replaceChildren(...rocks.map((r) => r.el));
    const rows = Math.ceil(opts.length / cols);
    // seconds to fall: slower for long text, faster on a streak
    const text = item.promptText.length + Math.max(...opts.map((o) => o.answerText.length));
    const secs = clamp(12 + Math.min(text, 160) / 40 - streak * 0.45, 5.5, 16);
    const startY = -rh;
    const endY = H - 86 + (rows - 1) * (rh + 18); // the lowest row reaches the ship
    wave = { item, rocks, y: startY, speed: (endY - startY) / secs, endY, locked: false, rh };
    keyHandler = (e) => { const r = rocks[Number(e.key) - 1]; if (r) shoot(r); };
    place(0);
    hud();
  }

  function place(t) {
    for (const r of wave.rocks) {
      if (r.gone) continue;
      const wob = Math.sin(t / 700 + r.phase) * 6;
      r.y = wave.y + r.dy;
      r.el.style.transform = `translate(${r.x + wob}px, ${r.y}px) rotate(var(--spin))`;
    }
  }

  function loop(now) {
    if (!running) return;
    const dt = Math.min(now - last, 50) / 1000;
    last = now;
    if (wave && !wave.locked) {
      wave.y += wave.speed * dt;
      place(now);
      if (wave.y >= wave.endY) miss();
    }
    raf = requestAnimationFrame(loop);
  }

  // ------------------------------------------------------------ hits
  function shoot(rock) {
    if (!wave || wave.locked || rock.gone) return;
    laser(rock);
    const ok = rock.opt === wave.item;
    if (ok) hit(rock);
    else fail(rock);
  }

  function hit(rock) {
    const w = wave;
    w.locked = true;
    session?.record(w.item, true);
    streak++; right++;
    score += 10 * (streak >= 10 ? 3 : streak >= 5 ? 2 : 1);
    vibrate(12);
    boom(rock, "good");
    for (const r of w.rocks) if (r !== rock) r.el.classList.add("bl-fade");
    hud();
    setTimeout(nextWave, 520);
  }

  function fail(rock) {
    const w = wave;
    w.locked = true;
    vibrate([40, 30, 40]);
    if (rock) boom(rock, "bad");
    else ship.classList.add("bl-hit");
    setTimeout(() => ship.classList.remove("bl-hit"), 500);
    session?.record(w.item, false);
    if (session && !retry.has(w.item)) { retry.add(w.item); queue.push(w.item); }
    streak = 0; wrong++;
    if (!session) lives--;
    const correct = w.rocks.find((r) => r.opt === w.item);
    correct?.el.classList.add("bl-right");
    for (const r of w.rocks) if (r !== rock && r !== correct) r.el.classList.add("bl-fade");
    promptBox.append(h("div.bl-reveal", {}, h("span", {}, "Правильно: "), rich(w.item.answer)));
    hud();
    setTimeout(() => (!session && lives <= 0 ? gameOver() : nextWave()), 1700);
  }

  const miss = () => fail(null);

  // ------------------------------------------------------------ effects
  function center(el) {
    const a = el.getBoundingClientRect(), f = field.getBoundingClientRect();
    return [a.left + a.width / 2 - f.left, a.top + a.height / 2 - f.top];
  }

  function laser(rock) {
    const [sx, sy] = center(ship);
    const [tx, ty] = center(rock.el);
    const len = Math.hypot(tx - sx, ty - sy);
    const ang = Math.atan2(ty - sy, tx - sx);
    ship.style.rotate = `${(ang * 180) / Math.PI + 90}deg`;
    const beam = h("i.bl-laser", { style: { left: sx + "px", top: sy + "px", width: len + "px", transform: `rotate(${ang}rad)` } });
    fxLayer.append(beam);
    setTimeout(() => beam.remove(), 260);
    setTimeout(() => (ship.style.rotate = ""), 300);
  }

  function boom(rock, kind) {
    rock.gone = kind === "good";
    rock.el.classList.add(kind === "good" ? "bl-boom" : "bl-wrong");
    const [x, y] = center(rock.el);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2, d = 40 + Math.random() * 40;
      const p = h("i.bl-spark" + (kind === "bad" ? ".bad" : ""), { style: { left: x + "px", top: y + "px" } });
      p.style.setProperty("--dx", Math.cos(a) * d + "px");
      p.style.setProperty("--dy", Math.sin(a) * d + "px");
      fxLayer.append(p);
      setTimeout(() => p.remove(), 600);
    }
  }

  // ------------------------------------------------------------ boot
  const onKey = (e) => keyHandler?.(e);
  document.addEventListener("keydown", onKey);
  if (!items.length) { overlay.hidden = false; overlay.replaceChildren(h("div.bl-card", {}, nothingDue(did, session))); }
  else if (pool.length < 2) { overlay.hidden = false; overlay.replaceChildren(h("div.bl-card", {}, h("h2", {}, "Замало карток"), h("p", {}, "Для бластера потрібно хоча б 2 картки в колоді."))); }
  else intro();
  hud();
  return () => { running = false; cancelAnimationFrame(raf); document.removeEventListener("keydown", onKey); };
}
