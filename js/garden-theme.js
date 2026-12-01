(function (root) {
  "use strict";

  const key = "kojagarden.theme.v2";
  const page = document.documentElement;
  let select;
  let label;
  let theme = readTheme();
  page.dataset.gardenTheme = theme;

  function season() {
    const now = new Date();
    const defaultTheme = now.getMonth() === 11 ? "winter" : "garden";
    return { id: now.getFullYear() + ":" + defaultTheme, defaultTheme };
  }

  function isTheme(value) {
    return value === "garden" || value === "winter";
  }

  function readTheme() {
    const { id, defaultTheme } = season();
    try {
      const preference = JSON.parse(root.localStorage.getItem(key));
      if (preference?.season === id && isTheme(preference.theme)) {
        return preference.theme;
      }
    } catch {}
    return defaultTheme;
  }

  function paintPicker() {
    if (!select || !label) return;
    const hu = page.lang === "hu";
    label.textContent = hu ? "Kert témája" : "Garden theme";
    select.options[0].textContent = hu ? "Virágoskert" : "Flower garden";
    select.options[1].textContent = hu ? "Téli kert" : "Winter garden";
    select.value = theme;
  }

  function apply(value) {
    if (value === theme) return;
    theme = value;
    page.dataset.gardenTheme = theme;
    paintPicker();
    root.dispatchEvent(
      new CustomEvent("kojagardenthemechange", { detail: { theme } }),
    );
  }

  function set(value) {
    if (!isTheme(value)) return;
    try {
      root.localStorage.setItem(key, JSON.stringify({ season: season().id, theme: value }));
    } catch {}
    apply(value);
  }

  function restore() {
    apply(readTheme());
  }

  function bindPicker() {
    select = document.getElementById("garden-theme");
    label = document.getElementById("garden-theme-label");
    select?.addEventListener("change", () => set(select.value));
    paintPicker();
  }

  root.KojaGardenTheme = Object.freeze({ current: () => theme, set });
  document.addEventListener("DOMContentLoaded", bindPicker, { once: true });
  root.addEventListener("kojagardenlanguagechange", paintPicker);
  root.addEventListener("pageshow", (event) => {
    if (event.persisted) restore();
  });
  root.addEventListener("storage", (event) => {
    if (event.key === null || event.key === key) restore();
  });
})(window);
