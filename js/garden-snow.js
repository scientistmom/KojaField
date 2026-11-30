(function (root) {
  "use strict";

  const garden = document.querySelector(".garden-room-field");
  const theme = root.KojaGardenTheme;
  if (!garden || !theme) return;

  const reduceMotion = root.matchMedia("(prefers-reduced-motion: reduce)");
  const narrow = root.matchMedia("(max-width: 600px)");
  const bands = new Map();
  const regions = [garden, document.querySelector(".daily-sun-sky")]
    .filter(Boolean)
    .map((host) => {
      const layer = document.createElement("div");
      layer.className = "garden-snowfall";
      layer.setAttribute("aria-hidden", "true");
      layer.hidden = true;
      host.prepend(layer);
      return { host, layer, sky: host !== garden };
    });

  function draw(band, count) {
    const flakes = document.createDocumentFragment();
    for (let index = 0; index < count; index++) {
      const flake = document.createElement("span");
      const duration = (band.sky ? 7 : 12) + Math.random() * 6;
      const drift = (Math.random() - 0.5) * 36;
      const side = (index + 0.2 + Math.random() * 0.6) / count;
      const phase = Math.random();
      flake.className = "garden-snowfall-flake";
      flake.style.left = `${side * 100}%`;
      flake.style.setProperty("--snow-size", `${2 + Math.random() * 2.8}px`);
      flake.style.setProperty("--snow-drift", `${drift}px`);
      flake.style.setProperty("--snow-turn", `${-drift * 0.36}px`);
      flake.style.animationDuration = `${duration}s`;
      flake.style.animationDelay = `${-duration * phase}s`;
      flakes.append(flake);
    }
    band.node.replaceChildren(flakes);
    band.count = count;
  }

  function paint(band) {
    const running =
      band.visible && !band.node.parentElement.hidden && !document.hidden;
    band.node.toggleAttribute("data-snow-running", running);
    if (!running) return;

    const count = band.sky ? (narrow.matches ? 4 : 6) : narrow.matches ? 7 : 11;
    if (band.count !== count) draw(band, count);
  }

  const observer =
    typeof root.IntersectionObserver === "function"
      ? new root.IntersectionObserver((entries) => {
          for (const entry of entries) {
            const band = bands.get(entry.target);
            if (!band) continue;
            band.visible = entry.isIntersecting && entry.intersectionRatio > 0;
            paint(band);
          }
        }, { threshold: [0, 0.01] })
      : null;

  function arrange({ host, layer, sky }) {
    if (layer.hidden) return;
    const height = host.clientHeight;
    if (height === 0) return;
    // A tall field is split into strips so only the snow near the viewer moves.
    const stripHeight = Math.min(510, Math.max(230, root.innerHeight * 0.58));
    const count = sky ? 1 : Math.ceil(height / stripHeight);
    layer.style.setProperty("--snow-bands", count);
    layer.style.setProperty("--snow-fall", `${height / count + 42}px`);

    while (layer.children.length > count) {
      const node = layer.lastElementChild;
      observer?.unobserve(node);
      bands.delete(node);
      node.remove();
    }
    while (layer.children.length < count) {
      const node = document.createElement("div");
      node.className = "garden-snowfall-band";
      bands.set(node, { node, sky, visible: !observer, count: 0 });
      layer.append(node);
      observer?.observe(node);
    }
  }

  function refresh() {
    const visible = theme.current() === "winter" && !reduceMotion.matches;
    for (const region of regions) {
      region.layer.hidden = !visible;
      arrange(region);
    }
    for (const band of bands.values()) paint(band);
  }

  if (typeof root.ResizeObserver === "function") {
    const size = new root.ResizeObserver(refresh);
    for (const region of regions) size.observe(region.host);
  }
  root.addEventListener("resize", refresh);
  root.addEventListener("pageshow", refresh);
  root.addEventListener("kojagardenthemechange", refresh);
  document.addEventListener("visibilitychange", refresh);
  if (reduceMotion.addEventListener)
    reduceMotion.addEventListener("change", refresh);
  else reduceMotion.addListener(refresh);
  refresh();
})(window);
