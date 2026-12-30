// All grammar topics, by level.
import a1 from "./a1.js";
import a2 from "./a2.js";
import b1 from "./b1.js";
import b2 from "./b2.js";

export const LEVELS = [
  { id: "A1", name: "Початковий", note: "Речення про себе, теперішній час, артиклі" },
  { id: "A2", name: "Базовий", note: "Минулий час, відмінки, прийменники, підрядні" },
  { id: "B1", name: "Середній", note: "Präteritum, пасив, Konjunktiv II, відносні речення" },
  { id: "B2", name: "Вище середнього", note: "Непряма мова, складний пасив, книжний стиль" },
];

export const TOPICS = [
  ...a1.map((t) => ({ ...t, level: "A1" })),
  ...a2.map((t) => ({ ...t, level: "A2" })),
  ...b1.map((t) => ({ ...t, level: "B1" })),
  ...b2.map((t) => ({ ...t, level: "B2" })),
];
