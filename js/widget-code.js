import { VERSION } from "./version.js";

// Source of the Scriptable (iOS) widget. Settings fills in the repository and
// key, the user pastes it into Scriptable. It only shows numbers: iOS gives no
// way to open a home-screen web app from a widget.

export function widgetCode(repo, token) {
  return `// Ankivan widget v${VERSION} for Scriptable: streak and cards due.
const REPO = ${JSON.stringify(repo)};
const KEY = ${JSON.stringify(token)};

const BG_TOP = new Color("#2f5bea");
const BG_BOTTOM = new Color("#121624");
const fm = FileManager.local();
const cachePath = fm.joinPath(fm.documentsDirectory(), "ankivan-widget-gh.json");

function summary(x) {
  const t = new Date(Date.now() - x.roll * 3600000);
  const today = Date.UTC(t.getFullYear(), t.getMonth(), t.getDate()) / 86400000;
  const n = (i) => x.heat[today - i] || 0;
  let streak = 0;
  for (let i = n(0) ? 0 : 1; n(i); i++) streak++;
  return { streak, today: n(0), active_today: n(0) > 0, due: x.due[today] || 0,
    week: [0, 1, 2, 3, 4, 5, 6].map(n), updated: x.updated / 1000 };
}

let problem = "Немає інтернету";

async function load() {
  try {
    const req = new Request("https://api.github.com/repos/" + REPO + "/contents/widget.json");
    req.headers = { Authorization: "Bearer " + KEY, Accept: "application/vnd.github.raw" };
    req.timeoutInterval = 10;
    const text = await req.loadString();
    const code = req.response.statusCode;
    if (code === 401) problem = "Ключ неправильний або застарів. Скопіюйте код віджета з Ankivan ще раз.";
    else if (code === 404) problem = "Ще немає даних. Відкрийте Ankivan, щоб він синхронізувався.";
    else if (code !== 200) problem = "GitHub відповів: " + code;
    if (code !== 200) throw new Error(problem);
    const data = JSON.parse(text);
    if (!data.heat || !data.due) throw new Error("no data");
    fm.writeString(cachePath, JSON.stringify(data));
    return summary(data);
  } catch (e) {
    if (!fm.fileExists(cachePath)) return null;
    return { ...summary(JSON.parse(fm.readString(cachePath))), stale: true };
  }
}

function cards(n) {
  const w = days(n);
  return n + (w === "день" ? " картка" : w === "дні" ? " картки" : " карток");
}

function days(n) {
  const m10 = n % 10, m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return "день";
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return "дні";
  return "днів";
}

function ago(ts) {
  const m = Math.round((Date.now() / 1000 - ts) / 60);
  if (m < 60) return m + " хв тому";
  if (m < 1440) return Math.round(m / 60) + " год тому";
  return Math.round(m / 1440) + " дн тому";
}

const d = await load();
const family = config.widgetFamily || "small";
const w = new ListWidget();
w.refreshAfterDate = new Date(Date.now() + 15 * 60 * 1000);

if (family.startsWith("accessory")) {
  // Lock screen
  if (!d) {
    w.addText("Ankivan: немає даних");
  } else if (family === "accessoryInline") {
    w.addText(\`🔥 \${d.streak} · \${cards(d.due)}\`);
  } else if (family === "accessoryCircular") {
    w.addAccessoryWidgetBackground = true;
    const t = w.addText("🔥" + d.streak);
    t.font = Font.boldRoundedSystemFont(16);
    t.centerAlignText();
    const s = w.addText(d.due + " ⏳");
    s.font = Font.systemFont(11);
    s.centerAlignText();
  } else {
    const t = w.addText(\`🔥 \${d.streak} \${days(d.streak)} поспіль\`);
    t.font = Font.boldRoundedSystemFont(15);
    const s = w.addText(d.active_today ? \`✓ сьогодні \${d.today} · чекають \${d.due}\` : \`До повторення: \${cards(d.due)}\`);
    s.font = Font.systemFont(12);
  }
} else {
  const g = new LinearGradient();
  g.colors = [BG_TOP, BG_BOTTOM];
  g.locations = [0, 1];
  w.backgroundGradient = g;
  w.setPadding(14, 14, 12, 14);
  if (!d) {
    const t = w.addText("Ankivan");
    t.font = Font.boldRoundedSystemFont(16);
    t.textColor = Color.white();
    w.addSpacer(6);
    const s = w.addText(problem);
    s.font = Font.systemFont(12);
    s.textColor = Color.white();
  } else {
    const top = w.addStack();
    top.centerAlignContent();
    const flame = top.addText(d.active_today ? "🔥" : "🩶");
    flame.font = Font.systemFont(22);
    top.addSpacer(4);
    const num = top.addText(String(d.streak));
    num.font = Font.heavyRoundedSystemFont(34);
    num.textColor = Color.white();
    const lbl = w.addText(days(d.streak) + " поспіль");
    lbl.font = Font.mediumRoundedSystemFont(13);
    lbl.textColor = new Color("#ffffff", 0.85);
    w.addSpacer();
    const due = w.addText(d.due ? \`\${cards(d.due)} сьогодні\` : "Усе повторено ✓");
    due.font = Font.boldRoundedSystemFont(14);
    due.textColor = Color.white();
    const sub = w.addText(d.active_today ? \`сьогодні: \${d.today}\` : "сьогодні ще не вчились");
    sub.font = Font.systemFont(11);
    sub.textColor = new Color("#ffffff", 0.8);
    if (family !== "small") {
      w.addSpacer(6);
      const week = w.addStack();
      week.spacing = 4;
      const max = Math.max(1, ...d.week);
      for (let i = 6; i >= 0; i--) {
        const bar = week.addStack();
        bar.size = new Size(18, 18);
        bar.cornerRadius = 4;
        const v = d.week[i];
        bar.backgroundColor = new Color("#ffffff", v ? 0.35 + 0.65 * (v / max) : 0.18);
      }
    }
    if (d.stale) {
      w.addSpacer(2);
      const st = w.addText("оновлено " + ago(d.updated));
      st.font = Font.systemFont(9);
      st.textColor = new Color("#ffffff", 0.7);
    }
  }
}

if (config.runsInWidget) {
  Script.setWidget(w);
} else {
  await w.presentSmall();
}
Script.complete();
`;
}
