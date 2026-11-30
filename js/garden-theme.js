(function (root) {
  "use strict";

  const key = "kojagarden.theme.v1";
  const page = document.documentElement;
  const select = document.getElementById("garden-theme");
  const label = document.getElementById("garden-theme-label");
  let theme = page.dataset.gardenTheme === "winter" ? "winter" : "garden";

  function paint() {
    page.dataset.gardenTheme = theme;
    const hu = page.lang === "hu";
    if (!select || !label) return;
    label.textContent = hu ? "Kert témája" : "Garden theme";
    select.options[0].textContent = hu ? "Virágoskert" : "Flower garden";
    select.options[1].textContent = hu ? "Téli kert" : "Winter garden";
    select.value = theme;
  }

  function apply(value) {
    if (value === theme) return;
    theme = value;
    paint();
    root.dispatchEvent(
      new CustomEvent("kojagardenthemechange", { detail: { theme } }),
    );
  }

  function set(value) {
    if (value !== "garden" && value !== "winter") return;
    try {
      root.localStorage.setItem(key, value);
    } catch {}
    apply(value);
  }

  function restore() {
    try {
      apply(root.localStorage.getItem(key) === "winter" ? "winter" : "garden");
    } catch {}
  }

  root.KojaGardenTheme = Object.freeze({ current: () => theme, set });
  select?.addEventListener("change", () => set(select.value));
  root.addEventListener("kojagardenlanguagechange", paint);
  root.addEventListener("pageshow", (event) => {
    if (event.persisted) restore();
  });
  root.addEventListener("storage", (event) => {
    if (event.key === null || event.key === key) restore();
  });
  restore();
  paint();
})(window);
