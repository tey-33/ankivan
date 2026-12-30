// Inline SVG icons (stroke = currentColor).
const s = (d, extra = "") =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ${extra}>${d}</svg>`;

export const icons = {
  back: s('<path d="M15 5l-7 7 7 7"/>'),
  close: s('<path d="M6 6l12 12M18 6L6 18"/>'),
  sync: s('<path d="M20 11a8 8 0 0 0-14.6-4.5M4 4v3.5h3.5M4 13a8 8 0 0 0 14.6 4.5M20 20v-3.5h-3.5"/>'),
  gear: s('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>'),
  undo: s('<path d="M9 14L4 9l5-5M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>'),
  shuffle: s('<path d="M16 3h5v5M4 20L21 3M21 16v5h-5M15 15l6 6M4 4l5 5"/>'),
  swap: s('<path d="M7 4L3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7"/>'),
  book: s('<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2V5z"/><path d="M4 19a2 2 0 0 1 2-2h13M9 7h6M9 11h4"/>'),
  check: s('<path d="M5 12.5l4.5 4.5L19 7"/>'),
  lock: s('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'),
  cards: s('<rect x="3" y="6" width="14" height="14" rx="2"/><path d="M7 2h12a2 2 0 0 1 2 2v12"/>'),
  learn: s('<path d="M12 3l9 5-9 5-9-5 9-5z"/><path d="M7 10.5V16c0 1.5 2.5 3 5 3s5-1.5 5-3v-5.5"/>'),
  test: s('<path d="M9 4h6a2 2 0 0 1 2 2v14H7V6a2 2 0 0 1 2-2z"/><path d="M10 10l1.5 1.5L14 9M10 15h4"/>'),
  match: s('<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>'),
  bolt: s('<path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z"/>'),
  brain: s('<path d="M12 5a3 3 0 0 0-5.9-.7A3 3 0 0 0 4 9a3 3 0 0 0 .6 5.4A3.5 3.5 0 0 0 9 19a3 3 0 0 0 3-1.5M12 5a3 3 0 0 1 5.9-.7A3 3 0 0 1 20 9a3 3 0 0 1-.6 5.4A3.5 3.5 0 0 1 15 19a3 3 0 0 1-3-1.5M12 5v12.5"/>'),
  check: s('<path d="M5 12l5 5 9-10"/>'),
  x: s('<path d="M6 6l12 12M18 6L6 18"/>'),
  chevron: s('<path d="M9 5l7 7-7 7"/>'),
  rocket: s('<path d="M12 2c3 2.5 4.5 6 4.5 10.5L18 15v3l-3-1.5H9L6 18v-3l1.5-2.5C7.5 8 9 4.5 12 2z"/><circle cx="12" cy="10" r="1.8"/><path d="M10 19.5l2 2.5 2-2.5"/>'),
  review: s('<path d="M4 12a8 8 0 1 0 2.3-5.6"/><path d="M4 4v4h4"/><path d="M12 8v4l3 2"/>'),
  play: s('<path d="M8 5v14l11-7z" fill="currentColor"/>'),
};

const PALETTE = ["#10b48c", "#3d8bfd", "#ff7a59", "#a46bff", "#f5a524", "#e5508a", "#14a3c7", "#6b7cff"];
export function deckColor(id) {
  let x = Number(id) % 2147483647;
  x = (x * 48271) % 2147483647;
  return PALETTE[x % PALETTE.length];
}
