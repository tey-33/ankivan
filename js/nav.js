// Bottom tab bar for the top-level screens.
import { h } from "./util.js";
import { icons } from "./icons.js";

const TABS = [
  ["cards", "#/", "Картки", "cards"],
  ["grammar", "#/grammar", "Граматика", "book"],
  ["settings", "#/settings", "Налаштування", "gear"],
];

/** Adds the tab bar to a view root; `active` is one of cards/grammar/settings. */
export function withTabs(root, active) {
  root.classList.add("has-tabs");
  root.append(h("nav.tabbar", { "aria-label": "Розділи" },
    TABS.map(([key, href, label, icon]) => h("a" + (key === active ? ".on" : ""),
      { href, "aria-current": key === active ? "page" : null, onclick: (e) => { e.preventDefault(); import("./main.js").then((m) => m.go(href, { replace: true })); } },
      h("span", { html: icons[icon] }), label))));
}

export function brand(title) {
  return h("div.brand", {}, h("h1", {}, title), h("div.stripe", {}, h("i"), h("i"), h("i")));
}
