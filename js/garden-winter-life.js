(function (root) {
  "use strict";

  const life = root.KojaGardenLife;
  const doc = root.document;
  if (!life?.route || !doc) return;

  const animals = new Set(["winter-fox", "winter-hare"]);
  const props = new Set([
    "snowballs",
    "lantern",
    "sled",
    "snowman",
    "tree",
    "robin",
    "pond",
    "slide",
    "cabin",
  ]);
  const dimLanterns = new Set();
  const media = root.matchMedia("(prefers-reduced-motion: reduce)");
  const scenes = new Map();
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  const distance = (a, b, ratio) => Math.hypot(a.x - b.x, (a.y - b.y) / ratio);
  const canWalk = (entry) =>
    animals.has(entry.kind) &&
    typeof entry.node.animate === "function" &&
    !entry.node.classList.contains("is-moving");
  const canWander = (entry) =>
    canWalk(entry) && entry.node.getAttribute("aria-pressed") !== "true";

  function bounds(point, size, ratio) {
    return {
      x: clamp(point.x, size / 2 + 0.012, 1 - size / 2 - 0.012),
      y: clamp(
        point.y,
        size * ratio * 0.87 + 0.025,
        1 - size * ratio * 0.08 - 0.015,
      ),
    };
  }

  function stateOf(node) {
    return {
      node,
      kind: node.dataset.itemId,
      x: parseFloat(node.style.left) / 100,
      y: parseFloat(node.style.top) / 100,
      size: parseFloat(node.style.width) / 100,
    };
  }

  function footway(from, to, scene) {
    const { ratio, places } = scene;
    const target = bounds(to, from.size, ratio);
    if (distance(from, target, ratio) < 0.023) return null;
    const solid = places
      .filter(
        (place) =>
          !animals.has(place.kind) && place.kind !== "winter-snowballs",
      )
      .map(({ kind, x, y, size }) => ({ kind, x, y, size }))
      .sort((a, b) => distance(a, target, ratio) - distance(b, target, ratio))
      .slice(0, 14);
    const path = life.route(from, target, from.size, ratio, solid);
    return distance(path.at(-1), target, ratio) < 0.001 ? path : null;
  }

  function doorway(place, ratio) {
    const marker = place.node.querySelector('[data-winter-spot="door"]');
    const x = Number(
      marker?.dataset.winterX ?? marker?.getAttribute("cx") ?? 99,
    );
    const y = Number(
      marker?.dataset.winterY ?? marker?.getAttribute("cy") ?? 132,
    );
    return {
      x: place.x + place.size * (x / 160 - 0.5),
      y: place.y + place.size * ratio * (y / 160 - 0.8625),
    };
  }

  function outing(animal, scene) {
    const fox = animal.kind === "winter-fox";
    const wanted = fox ? "winter-cabin" : "winter-tree";
    const { ratio, places } = scene;
    const nearby = places
      .filter(
        (place) =>
          place.kind === wanted && !place.node.classList.contains("is-moving"),
      )
      .sort((a, b) => distance(a, animal, ratio) - distance(b, animal, ratio));
    for (const target of nearby) {
      const base = fox ? doorway(target, ratio) : target;
      const preferred = animal.x <= base.x ? 1 : -1;
      for (const heading of [preferred, -preferred]) {
        const free = (fox ? 0.16 : 0.31) * target.size + 0.32 * animal.size;
        const stop = {
          x: base.x - heading * free,
          y: Math.max(base.y, target.y) + ratio * (target.size * 0.044 + 0.006),
        };
        const path = footway(animal, stop, scene);
        if (path) return { path, target, heading };
      }
    }

    const direction = animal.x > 0.58 ? -1 : 1;
    const drift = (Math.random() - 0.35) * 0.078 * ratio;
    const offsets = [
      [direction * 0.112, drift],
      [-direction * 0.112, drift],
      [direction * 0.055, ratio * 0.105],
      [direction * 0.055, ratio * -0.105],
    ];
    for (const [dx, dy] of offsets) {
      const stop = { x: animal.x + dx, y: animal.y + dy };
      const path = footway(animal, stop, scene);
      if (path)
        return {
          path,
          target: null,
          heading: path.at(-1).x < animal.x ? -1 : 1,
        };
    }
    return null;
  }

  function direction(node, heading) {
    node.style.setProperty("--winter-heading", heading < 0 ? "-1" : "1");
  }

  function clearTrip(scene) {
    const trip = scene.trip;
    if (!trip) return;
    scene.trip = null;
    trip.animation?.cancel();
    const { node } = trip.animal;
    node.style.translate = "";
    node.style.zIndex = String(Math.round(parseFloat(node.style.top) * 10));
    node.style.removeProperty("--winter-heading");
    delete node.dataset.winterActivity;
    delete node.dataset.winterTarget;
    if (trip.target) delete trip.target.node.dataset.winterCompany;
  }

  function pausePointer(scene) {
    const trip = scene.trip;
    const animation = trip?.animation;
    if (!animation) return;
    const focused = !trip.manual && trip.animal.node.matches(":focus-visible");
    if (scene.pointer !== null || focused) animation.pause();
    else if (animation.playState === "paused") animation.play();
  }

  function travel(scene, trip, points, returning = false) {
    const { node, x, y, kind } = trip.animal;
    const { width, height, ratio } = scene;
    const lengths = points
      .slice(1)
      .map((point, index) => distance(points[index], point, ratio));
    const length = lengths.reduce((sum, next) => sum + next, 0);
    let travelled = 0;
    const keyframes = points.map((point, index) => {
      travelled += lengths[index - 1] || 0;
      return {
        offset: travelled / length,
        translate: `${(point.x - x) * width}px ${(point.y - y) * height}px`,
        zIndex: String(Math.round(point.y * 1000)),
      };
    });
    const duration = clamp(
      (length / (kind === "winter-hare" ? 0.067 : 0.047)) * 1000,
      1100,
      13000,
    );
    const movement = node.animate(keyframes, { duration, fill: "forwards" });
    trip.animation = movement;
    node.dataset.winterActivity = kind === "winter-fox" ? "walking" : "hopping";
    direction(node, points.at(-1).x >= points[0].x ? 1 : -1);
    pausePointer(scene);
    movement.finished
      .then(() => {
        if (scene.trip !== trip) return;
        if (returning) {
          clearTrip(scene);
          schedule(scene);
          return;
        }
        node.dataset.winterActivity = trip.target ? "visiting" : "looking";
        direction(node, trip.heading);
        if (trip.target) trip.target.node.dataset.winterCompany = "true";
        scene.timer = root.setTimeout(
          () => {
            scene.timer = 0;
            if (scene.trip !== trip) return;
            movement.cancel();
            if (trip.target) delete trip.target.node.dataset.winterCompany;
            travel(scene, trip, points.slice().reverse(), true);
          },
          trip.target ? 4300 : 2400,
        );
      })
      .catch(() => {});
  }

  function beginTrip(scene, animal, manual = false) {
    if (scene.trip?.animal.node === animal.node) {
      if (manual) scene.trip.manual = true;
      pausePointer(scene);
      return true;
    }
    const plan = outing(animal, scene);
    if (!plan) return false;
    stop(scene);
    const trip = { animal, ...plan, manual };
    scene.started = true;
    scene.trip = trip;
    if (trip.target)
      animal.node.dataset.winterTarget = trip.target.node.dataset.decorId;
    travel(scene, trip, trip.path);
    return true;
  }

  function schedule(scene) {
    if (
      !scene.running ||
      scene.timer ||
      scene.trip ||
      !scene.places.some(canWander)
    )
      return;
    const delay = scene.started
      ? 8500 + Math.random() * 12000
      : 4800 + Math.random() * 3600;
    scene.timer = root.setTimeout(() => {
      scene.timer = 0;
      if (!scene.running || scene.pointer !== null) return;
      const available = scene.places.filter(canWander);
      if (!available.length) return;
      const animal = available[scene.turn++ % available.length];
      if (!animal.node.matches(":focus-visible") && beginTrip(scene, animal))
        return;
      schedule(scene);
    }, delay);
  }

  function stop(scene) {
    root.clearTimeout(scene.timer);
    scene.timer = 0;
    clearTrip(scene);
  }

  function clearReaction(scene, node) {
    root.clearTimeout(scene.reactions.get(node));
    scene.reactions.delete(node);
    delete node.dataset.winterPlay;
  }

  function react(scene, node, prop) {
    if (scene.reactions.has(node)) {
      clearReaction(scene, node);
      // Flush the reset so tapping the same prop can replay its CSS animation.
      void node.offsetWidth;
    }
    node.dataset.winterPlay = prop;
    const timer = root.setTimeout(() => clearReaction(scene, node), 2600);
    scene.reactions.set(node, timer);
  }

  function helpSled(scene, entry) {
    const hills = scene.places
      .filter(
        ({ kind, node }) =>
          kind === "winter-slide" && !node.classList.contains("is-moving"),
      )
      .sort(
        (a, b) =>
          distance(entry, a, scene.ratio) - distance(entry, b, scene.ratio),
      );
    if (hills.length && distance(entry, hills[0], scene.ratio) <= 0.28)
      react(scene, hills[0].node, "slide");
  }

  function interact(node) {
    const lawn = node?.closest(".decor-lawn");
    const scene = scenes.get(lawn);
    const entry = scene?.places.find((place) => place.node === node);
    if (
      !entry ||
      !lawn.isConnected ||
      lawn.closest("[hidden]") ||
      lawn.dataset.placing === "true" ||
      lawn.dataset.dragging === "true" ||
      node.classList.contains("is-moving") ||
      root.KojaGardenTheme?.current() !== "winter"
    )
      return false;

    const prop = entry.kind.slice("winter-".length);
    if (animals.has(entry.kind)) {
      if (!scene.running || !canWalk(entry) || !beginTrip(scene, entry, true))
        react(scene, node, prop);
      return true;
    }
    if (!props.has(prop)) return false;
    if (prop === "lantern") {
      const id = node.dataset.decorId;
      if (!dimLanterns.delete(id)) dimLanterns.add(id);
      node.dataset.winterLantern = dimLanterns.has(id) ? "dim" : "lit";
    }
    react(scene, node, prop);
    if (prop === "sled") helpSled(scene, entry);
    return true;
  }

  function remove(scene) {
    stop(scene);
    for (const node of scene.reactions.keys()) clearReaction(scene, node);
    observer?.unobserve(scene.lawn);
    scene.events.abort();
    delete scene.lawn.dataset.winterLife;
    scenes.delete(scene.lawn);
  }

  function refresh() {
    const winter = root.KojaGardenTheme?.current() === "winter";
    const allowMotion =
      winter &&
      !media.matches &&
      !doc.hidden &&
      !doc.querySelector("dialog[open]");
    for (const scene of scenes.values()) {
      const { lawn } = scene;
      if (!winter || !lawn.isConnected) {
        remove(scene);
        continue;
      }
      const running =
        allowMotion &&
        scene.visible &&
        !lawn.closest("[hidden]") &&
        lawn.dataset.placing !== "true" &&
        lawn.dataset.dragging !== "true";
      scene.running = running;
      lawn.dataset.winterLife = running ? "running" : "paused";
      if (running) schedule(scene);
      else stop(scene);
    }
  }

  function wire(scene) {
    const { lawn } = scene;
    const options = { capture: true, signal: scene.events.signal };
    lawn.addEventListener(
      "pointerdown",
      (event) => {
        if (!event.target.closest?.(".placed-decor")) return;
        scene.pointer = event.pointerId;
        pausePointer(scene);
      },
      options,
    );
    for (const type of ["pointerup", "pointercancel"]) {
      root.addEventListener(
        type,
        (event) => {
          if (scene.pointer !== event.pointerId) return;
          scene.pointer = null;
          pausePointer(scene);
          schedule(scene);
        },
        options,
      );
    }
    for (const type of ["focus", "blur"])
      lawn.addEventListener(
        type,
        () => queueMicrotask(() => pausePointer(scene)),
        options,
      );
  }

  function sync(lawn) {
    const nodes =
      root.KojaGardenTheme?.current() === "winter"
        ? [...lawn.querySelectorAll('.placed-decor[data-item-id^="winter-"]')]
        : [];
    let scene = scenes.get(lawn);
    if (!nodes.length) {
      if (scene) remove(scene);
      return;
    }
    if (!scene) {
      scene = {
        lawn,
        events: new AbortController(),
        reactions: new Map(),
        visible: !observer,
        turn: 0,
        pointer: null,
      };
      scenes.set(lawn, scene);
      wire(scene);
      observer?.observe(lawn);
    }

    for (const node of scene.reactions.keys()) {
      if (!nodes.includes(node)) clearReaction(scene, node);
    }
    for (const node of nodes) {
      if (node.dataset.itemId === "winter-lantern")
        node.dataset.winterLantern = dimLanterns.has(node.dataset.decorId)
          ? "dim"
          : "lit";
    }
    const box = lawn.getBoundingClientRect();
    const placements = nodes
      .map(stateOf)
      .filter(({ x, y, size }) => [x, y, size].every(Number.isFinite));
    const changed =
      scene.width !== box.width ||
      scene.height !== box.height ||
      placements.length !== scene.places?.length ||
      placements.some(({ node, x, y, size }, index) => {
        const old = scene.places?.[index];
        return (
          !old ||
          old.node !== node ||
          old.x !== x ||
          old.y !== y ||
          old.size !== size
        );
      });
    const trip = scene.trip;
    if (
      changed ||
      (trip && !(trip.manual ? canWalk(trip.animal) : canWander(trip.animal)))
    )
      stop(scene);
    scene.places = placements;
    scene.width = box.width;
    scene.height = box.height;
    scene.ratio = box.width / (box.height || 1);
    refresh();
  }

  const observer =
    typeof root.IntersectionObserver === "function"
      ? new root.IntersectionObserver(
          (entries) => {
            for (const entry of entries) {
              const scene = scenes.get(entry.target);
              if (scene)
                scene.visible =
                  entry.isIntersecting && entry.intersectionRatio >= 0.06;
            }
            refresh();
          },
          { threshold: [0, 0.06] },
        )
      : null;
  const modal = new MutationObserver((changes) => {
    if (changes.some(({ target }) => target.localName === "dialog")) refresh();
  });
  modal.observe(doc.documentElement, {
    subtree: true,
    attributes: true,
    attributeFilter: ["open"],
  });
  for (const type of [
    "kojagardenthemechange",
    "kojagardenactivate",
    "pageshow",
  ])
    root.addEventListener(type, refresh);
  root.addEventListener("resize", () => {
    for (const scene of scenes.values()) sync(scene.lawn);
  });
  root.addEventListener("blur", () => {
    for (const scene of scenes.values()) {
      if (scene.pointer === null) continue;
      scene.pointer = null;
      pausePointer(scene);
      schedule(scene);
    }
  });
  doc.addEventListener("visibilitychange", refresh);
  media.addEventListener("change", refresh);
  root.KojaWinterLife = Object.freeze({ sync, refresh, interact });
})(window);
