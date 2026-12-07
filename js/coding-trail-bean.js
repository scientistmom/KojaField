(function (root) {
  "use strict";

  const TARGET = 20;
  const gradeNumber = (grade) => /^(?:grade)?([1-4])$/.exec(String(grade))?.[1] || null;
  const key = (grade) => gradeNumber(grade) && `kojagarden.coding.bean.grade${gradeNumber(grade)}.v1`;
  const courseKey = (grade) => `tidebound.grade${grade}.v1`;
  const trail = () => root.KojaCodingTrail;
  const motion = () => root.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth";
  const directions = {
    ArrowLeft: [-0.045, 0], ArrowRight: [0.045, 0],
    ArrowUp: [0, -0.045], ArrowDown: [0, 0.045],
  };
  const names = { en: "Coding Trail", hu: "Kódösvény" };
  const words = {
    en: {
      earn: "You earned a coding bean!", plant: "Plant the coding bean", spot: "Pick a spot in your garden.",
      cancel: "Cancel", confirm: "Plant here", planted: "Your Coding Trail has sprouted!",
      saveError: "Could not save this spot. Try again.", keyboard: "Use the arrow keys to move the plant.",
      flowerHelp: "Select to focus the chapter. Double-click or press Shift+Enter to start the lesson.",
      lessons: "Lessons 1–10",
    },
    hu: {
      earn: "Kaptál egy kódbabot!", plant: "Ültesd el a kódbabot!", spot: "Válassz helyet a kertedben!",
      cancel: "Mégse", confirm: "Ide ültetem", planted: "Kihajtott a Kódösvényed!",
      saveError: "Nem sikerült elmenteni a helyet. Próbáld újra!",
      keyboard: "A nyílbillentyűkkel mozgathatod a növényt.",
      flowerHelp: "Kattints a fejezet kiválasztásához! A lecke dupla kattintással vagy Shift+Enterrel indul.",
      lessons: "1–10. lecke",
    },
  };
  const language = () => document.documentElement.lang === "hu" ? "hu" : "en";
  const copy = () => words[language()];
  const chapterName = () => names[language()];
  const limit = (value) => Math.min(1, Math.max(0, value));
  const read = (name) => {
    try { return JSON.parse(root.localStorage.getItem(name)); } catch { return null; }
  };

  const savedSpot = (grade) => key(grade) ? cleanSpot(read(key(grade))) : null;

  function cleanSpot(value) {
    if (!value || !["bed", "grass"].includes(value.area) ||
        !Number.isFinite(value.x) || !Number.isFinite(value.y) ||
        value.x < 0 || value.x > 1 || value.y < 0 || value.y > 1) return null;
    return { x: value.x, y: value.y, area: value.area };
  }

  function write(grade, point) {
    const place = cleanSpot(point);
    if (!key(grade) || !place) return false;
    try {
      root.localStorage.setItem(key(grade), JSON.stringify(place));
      return true;
    } catch { return false; }
  }

  function status(value, state, content) {
    const grade = gradeNumber(value);
    const rewards = root.KojaGardenRewards;
    if (!grade || !rewards) return { count: 0, earned: false, spot: null };
    content ??= root[`TideGrade${grade}Content`];
    if (state === undefined && content) {
      try { state = root[`TideGrade${grade}Engine`]?.restore(read(courseKey(grade)), content); }
      catch { state = null; }
    }
    const perfect = new Set();
    if (state?.levels && (!state.course || state.course === `grade${grade}`) &&
        Number(content?.grade) === Number(grade) && Array.isArray(content.levels)) {
      for (const level of content.levels) {
        if (!Number.isSafeInteger(level.number) || level.number < 1 ||
            !state.levels[level.id]?.history?.length) continue;
        const { correct, total } = rewards.lessonProgress(grade, state, content, level.id);
        if (total > 0 && correct === total) perfect.add(level.id);
        if (perfect.size >= TARGET) break;
      }
    }
    const earned = perfect.size >= TARGET;
    return { count: perfect.size, earned, spot: earned ? savedSpot(grade) : null };
  }

  function element(tag, classes, text) {
    const node = document.createElement(tag);
    if (classes) node.className = classes;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function button(classes, label) {
    const control = element("button", classes, label);
    control.type = "button";
    return control;
  }

  function seedIcon() {
    const icon = element("span", "coding-seed-icon");
    icon.setAttribute("aria-hidden", "true");
    icon.innerHTML = `<svg viewBox="0 0 42 42" xmlns="http://www.w3.org/2000/svg">
      <path d="M29 9c-7-5-17 1-21 8-7 12 4 22 14 15 5-4 3-10 7-14 3-3 3-6 0-9Z"
        fill="#90aea2" stroke="#486c60" stroke-width="1.7"/>
      <path d="M11 23q1-9 12-13" fill="none" stroke="#d6e5cb" stroke-width="2.1" stroke-linecap="round"/>
      <circle cx="19" cy="24" r="3.3" fill="#ecd49c" stroke="#698973" stroke-width="1"/>
      <path d="m31 8 3-3m1 9 4-1" fill="none" stroke="#ae8549" stroke-width="1.5" stroke-linecap="round"/>
    </svg>`;
    return icon;
  }

  function announce(message) {
    const output = document.getElementById("room-status");
    if (output) output.textContent = message;
  }

  function gardenUrl(grade) {
    return `index.html?plant-coding=${grade}#garden-${grade}`;
  }

  function paintLessonReward(grade, zone, state, content, passed) {
    zone.querySelector(".coding-bean-invitation")?.remove();
    if (!passed || !trail()?.lessons(grade)?.length) return;
    const bean = status(grade, state, content);
    if (!bean.earned || bean.spot) return;
    const invitation = element("div", "coding-bean-guide coding-bean-invitation");
    invitation.dataset.noTranslate = "";
    const link = element("a", "button primary", copy().plant);
    link.href = gardenUrl(grade);
    invitation.append(seedIcon(), element("strong", "", copy().earn), link);
    zone.querySelector(".garden-reward")?.after(invitation);
    if (!invitation.isConnected) zone.append(invitation);
  }

  function classify(art, x, y) {
    const outline = art.querySelector("[data-bed-outline]");
    const matrix = outline?.getScreenCTM();
    if (matrix && typeof outline.isPointInFill === "function") {
      const point = new DOMPoint(x, y).matrixTransform(matrix.inverse());
      return outline.isPointInFill(point) || outline.isPointInStroke?.(point) ? "bed" : "grass";
    }
    const area = outline?.getBoundingClientRect();
    return area && x >= area.left && x <= area.right && y >= area.top && y <= area.bottom ? "bed" : "grass";
  }

  function position(node, point) {
    node.style.setProperty("--coding-x", `${limit(point.x) * 100}%`);
    node.style.setProperty("--coding-y", `${limit(point.y) * 100}%`);
  }

  function mapPoint(art, clientX, clientY) {
    const box = art.getBoundingClientRect();
    if (!box.width || !box.height) return null;
    return {
      x: limit((clientX - box.left) / box.width),
      y: limit((clientY - box.top) / box.height),
      area: classify(art, clientX, clientY),
    };
  }

  function anchor(art, plot) {
    const box = plot.getBoundingClientRect();
    return mapPoint(art, box.left + box.width / 2, box.bottom);
  }

  function paintArt(grade, parent, suffix) {
    parent.innerHTML = trail().plantMarkup(grade, `coding-${grade}-${suffix}`);
    const svg = parent.querySelector("svg");
    // Reserve room for the open plant even when the flower heads are still buds.
    const { width, height } = svg?.viewBox?.baseVal ?? {};
    if (width > 0 && height > 0) {
      parent.closest(".coding-trail-position")?.style.setProperty("--coding-ratio", height / width);
    }
    return svg;
  }

  const sessions = new Map();

  function paintGarden(value, art, bean = status(value), { growing = false } = {}) {
    const grade = gradeNumber(value);
    const choice = art?.closest(".garden-choice");
    if (!grade || !choice || !art.querySelector(".chapter-garden")) return;
    const reminder = choice.querySelector(".coding-bean-reminder");
    const previous = art.querySelector(".coding-trail-plant");
    const session = sessions.get(grade);
    if (session?.overlay.isConnected && bean.earned && !bean.spot) {
      session.localize();
      return;
    }
    session?.close();
    previous?.remove();
    if (!bean.earned || !trail()?.lessons(grade)?.length) {
      reminder?.remove();
      return;
    }
    if (!bean.spot) {
      if (reminder) {
        reminder.lastElementChild.textContent = copy().plant;
      } else {
        const control = button("button quiet coding-bean-reminder");
        control.dataset.noTranslate = "";
        control.append(seedIcon(), element("span", "", copy().plant));
        control.addEventListener("click", () => openPlanting(grade, art));
        art.before(control);
      }
      return;
    }
    reminder?.remove();

    const plot = element("div", "coding-trail-position coding-trail-plant");
    plot.dataset.noTranslate = "";
    plot.dataset.area = bean.spot.area;
    if (growing) plot.dataset.growing = "";
    const artLayer = element("div", "coding-trail-art");
    const ribbon = element("a", "chapter-name coding-trail-ribbon");
    ribbon.href = trail().chapterUrl(grade);
    ribbon.draggable = false;
    ribbon.setAttribute("aria-description", copy().keyboard);
    ribbon.setAttribute("aria-keyshortcuts", "ArrowLeft ArrowRight ArrowUp ArrowDown");
    ribbon.append(element("span", "chapter-number", "+2"), element("span", "chapter-title", chapterName()));
    const tooltip = element("span", "coding-trail-tooltip");
    tooltip.hidden = true;
    tooltip.setAttribute("role", "tooltip");
    plot.append(artLayer, ribbon, tooltip);
    art.append(plot);
    position(plot, bean.spot);
    const svg = paintArt(grade, artLayer, "garden");
    svg?.setAttribute("role", "group");
    svg?.setAttribute("aria-label", chapterName());

    for (const head of artLayer.querySelectorAll(".bush-flower")) {
      const circle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
      circle.setAttribute("r", "22");
      circle.setAttribute("fill", "transparent");
      head.prepend(circle);
      head.setAttribute("role", "button");
      head.setAttribute("tabindex", "0");
      head.setAttribute("aria-description", copy().flowerHelp);
      const lesson = Number(head.dataset.lessonNumber);
      const open = () => { root.location.href = trail().lessonUrl(grade, lesson); };
      const focusRibbon = () => ribbon.focus({ preventScroll: true });
      const show = () => {
        if (plot.hasAttribute("data-dragging")) return;
        tooltip.hidden = false;
        tooltip.textContent = head.dataset.lessonName;
      };
      const hide = () => { tooltip.hidden = true; };
      head.addEventListener("pointerenter", (event) => { if (event.pointerType !== "touch") show(); });
      head.addEventListener("pointerleave", hide);
      head.addEventListener("focus", show);
      head.addEventListener("blur", hide);
      head.addEventListener("click", focusRibbon);
      head.addEventListener("dblclick", open);
      head.addEventListener("keydown", (event) => {
        if (!["Enter", " "].includes(event.key)) return;
        event.preventDefault();
        if (event.shiftKey || event.ctrlKey) open();
        else focusRibbon();
      });
    }
    enableDrag(grade, art, plot, ribbon, tooltip, bean.spot);
    return plot;
  }

  function enableDrag(grade, art, plot, ribbon, tooltip, savedSpot) {
    let drag;
    let suppressClick = false;
    function commit() {
      const next = anchor(art, plot);
      if (next && write(grade, next)) {
        savedSpot = next;
        plot.dataset.area = next.area;
      } else if (next) announce(copy().saveError);
      position(plot, savedSpot);
    }
    function finish(save) {
      if (!drag) return;
      const previous = drag;
      drag = null;
      previous.listener.abort();
      delete plot.dataset.dragging;
      if (plot.hasPointerCapture(previous.id)) plot.releasePointerCapture(previous.id);
      if (!previous.moved) return;
      if (save && plot.isConnected) commit();
      else position(plot, savedSpot);
    }
    function intercept(event) {
      if (!suppressClick || !event.detail) return;
      event.preventDefault();
      event.stopImmediatePropagation();
    }
    plot.addEventListener("click", intercept, true);
    plot.addEventListener("dblclick", intercept, true);
    plot.addEventListener("dragstart", (event) => event.preventDefault());
    plot.addEventListener("pointerdown", (event) => {
      if (drag || !event.isPrimary || event.button !== 0) return;
      const box = plot.getBoundingClientRect();
      suppressClick = false;
      const listener = new AbortController();
      const options = { signal: listener.signal };
      const { pointerId: id, clientX: x, clientY: y } = event;
      drag = { id, listener, moved: false };
      const offsetX = box.left + box.width / 2 - x;
      const offsetY = box.bottom - y;
      function move(next) {
        if (next.pointerId !== id) return;
        if (!drag.moved && Math.hypot(next.clientX - x, next.clientY - y) < 7) return;
        if (!drag.moved) {
          drag.moved = true;
          suppressClick = true;
          plot.dataset.dragging = "";
          tooltip.hidden = true;
          plot.setPointerCapture(id);
        }
        const point = mapPoint(art, next.clientX + offsetX, next.clientY + offsetY);
        if (point) position(plot, point);
        next.preventDefault();
      }
      root.addEventListener("pointermove", move, { ...options, passive: false });
      root.addEventListener("pointerup", (next) => {
        if (next.pointerId !== id) return;
        if (drag?.moved) move(next);
        finish(true);
      }, options);
      root.addEventListener("pointercancel", (next) => { if (next.pointerId === id) finish(false); }, options);
      root.addEventListener("blur", () => finish(false), options);
      root.addEventListener("keydown", (next) => { if (next.key === "Escape") finish(false); }, options);
      plot.addEventListener("lostpointercapture", () => finish(false), options);
      root.addEventListener("kojagardenactivate", () => finish(false), options);
    });
    ribbon.addEventListener("keydown", (event) => {
      const direction = directions[event.key];
      if (!direction) return;
      event.preventDefault();
      const base = anchor(art, plot) || savedSpot;
      position(plot, { x: base.x + direction[0], y: base.y + direction[1] });
      commit();
    });
  }

  function openPlanting(grade, art) {
    if (sessions.has(grade) || art.classList.contains("is-planting-bean")) return;
    const bean = status(grade);
    if (!bean.earned || bean.spot || !art.querySelector(".chapter-garden")) return;
    for (const session of sessions.values()) session.close();
    const reminder = art.parentElement.querySelector(".coding-bean-reminder");
    const guide = element("div", "coding-bean-guide");
    guide.dataset.noTranslate = "";
    const words = element("span", "coding-bean-copy");
    const title = element("strong");
    const prompt = element("small");
    words.append(title, prompt);
    const cancel = button("button quiet coding-bean-cancel");
    const overlay = button("coding-trail-overlay");
    const plot = element("div", "coding-trail-position coding-trail-pin");
    plot.dataset.noTranslate = "";
    plot.hidden = true;
    const artLayer = element("div", "coding-trail-art");
    const marker = element("span", "coding-trail-marker");
    marker.append(seedIcon());
    const confirm = button("button primary coding-trail-confirm");
    plot.append(artLayer, marker, confirm);
    guide.append(seedIcon(), words, cancel);
    const listener = new AbortController();
    const options = { signal: listener.signal };

    function close(focus = false) {
      listener.abort();
      guide.remove();
      overlay.remove();
      plot.remove();
      delete art.dataset.codingPlanting;
      sessions.delete(grade);
      if (reminder) reminder.hidden = false;
      if (focus) reminder?.focus({ preventScroll: true });
    }
    function localize() {
      title.textContent = copy().earn;
      prompt.textContent = copy().spot;
      cancel.textContent = copy().cancel;
      confirm.textContent = copy().confirm;
      overlay.setAttribute("aria-label", copy().spot);
      if (reminder) reminder.lastElementChild.textContent = copy().plant;
    }
    function choose(point) {
      plot.hidden = false;
      position(plot, point);
    }
    overlay.addEventListener("click", (event) => {
      event.stopPropagation();
      if (!event.detail) {
        if (plot.hidden) choose({ x: 0.5, y: 0.64 });
        confirm.focus({ preventScroll: true });
        return;
      }
      const point = mapPoint(art, event.clientX, event.clientY);
      if (point) choose(point);
    });
    overlay.addEventListener("keydown", (event) => {
      const delta = directions[event.key];
      if (!delta) return;
      event.preventDefault();
      const current = plot.hidden ? { x: 0.5, y: 0.64 } : anchor(art, plot);
      if (current) choose({ x: current.x + delta[0], y: current.y + delta[1] });
    });
    confirm.addEventListener("click", (event) => {
      event.stopPropagation();
      const latest = status(grade);
      const spot = anchor(art, plot);
      if (!latest.earned || latest.spot || !spot) return;
      if (!write(grade, spot)) {
        prompt.textContent = copy().saveError;
        return;
      }
      close();
      const plant = paintGarden(grade, art, { ...latest, spot }, { growing: true });
      const ribbon = plant?.querySelector(".coding-trail-ribbon");
      ribbon?.scrollIntoView({ block: "nearest", behavior: motion() });
      ribbon?.focus({ preventScroll: true });
      announce(copy().planted);
    });
    cancel.addEventListener("click", () => close(true));
    root.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        close(true);
      }
    }, options);
    document.addEventListener("click", (event) => {
      if (event.target.closest(".prob-bean-reminder")) close();
    }, options);
    art.before(guide);
    art.dataset.codingPlanting = "";
    art.append(overlay, plot);
    if (reminder) reminder.hidden = true;
    paintArt(grade, artLayer, "planting")?.setAttribute("aria-hidden", "true");
    sessions.set(grade, { overlay, close, localize });
    localize();
    guide.scrollIntoView({ block: "nearest" });
    overlay.focus({ preventScroll: true });
  }

  function clearGarden(grade, art) {
    sessions.get(grade)?.close();
    art?.parentElement.querySelector(".coding-bean-reminder")?.remove();
    art?.querySelector(".coding-trail-plant")?.remove();
  }

  function paintTab(value, tabs, state, content) {
    const grade = gradeNumber(value);
    const existing = tabs?.querySelector(".coding-trail-tab");
    if (!grade || !tabs || !trail()?.lessons(grade)?.length || !savedSpot(grade) ||
        !status(grade, state, content).earned) {
      existing?.remove();
      return;
    }
    const lessons = trail().lessons(grade);
    const count = lessons.filter((_, index) => trail().status(grade, index + 1).perfect).length;
    const label = `${chapterName()} · ${count} / ${lessons.length}`;
    if (existing?.getAttribute("aria-label") === label) return;
    existing?.remove();
    const control = button(`world-tab coding-trail-tab${grade === "1" ? " g1-world" : ""}`);
    control.dataset.world = "coding-trail";
    control.dataset.noTranslate = "";
    control.setAttribute("aria-label", label);
    control.addEventListener("click", () => { root.location.href = trail().chapterUrl(grade); });
    const visuals = element("span", "chapter-tab-visuals");
    visuals.setAttribute("aria-hidden", "true");
    const plant = element("span", `world-symbol${grade === "1" ? " g1-world-art" : ""}`);
    paintArt(grade, plant, "tab");
    visuals.append(plant);
    const preview = root.KojaCodingTrailVisuals?.preview(grade);
    if (preview instanceof Node) {
      const sample = element("span", "chapter-tab-example");
      sample.append(preview);
      visuals.append(sample);
    }
    const details = element("span", "chapter-tab-details");
    details.append(element("small", "chapter-tab-range", copy().lessons),
      element("small", "", `${count} / ${lessons.length}`));
    control.append(element("span", "chapter-tab-number", "+2"), visuals, element("strong", "", chapterName()), details);
    tabs.append(control);
  }

  root.KojaCodingTrailBean = Object.freeze({ TARGET, key, savedSpot, status, paintGarden, clearGarden, paintTab, paintLessonReward });
  if (typeof document === "undefined") return;
  const tabs = document.getElementById("g1-worlds") || document.getElementById("g3-worlds");
  if (tabs) {
    const route = root.location.pathname.split("/").pop();
    const grade = route === "garden.html" ? "1" : /^grade([234])\.html$/.exec(route)?.[1];
    if (grade) {
      let scheduled = false;
      function refreshTab(force = false) {
        if (force) tabs.querySelector(".coding-trail-tab")?.remove();
        if (scheduled) return;
        scheduled = true;
        queueMicrotask(() => { scheduled = false; paintTab(grade, tabs); });
      }
      new MutationObserver(() => {
        if (!tabs.querySelector(".coding-trail-tab")) refreshTab();
      }).observe(tabs, { childList: true });
      root.addEventListener("kojagardenlanguagechange", () => refreshTab(true));
      root.addEventListener("pageshow", () => refreshTab(true));
      root.addEventListener("storage", (event) => {
        if (!event.key || event.key === key(grade) || event.key === courseKey(grade) ||
            event.key.startsWith(`kojagarden.coding.grade${grade}.`)) refreshTab(true);
      });
      refreshTab();
    }
  }

  function refreshGarden() {
    const art = document.querySelector(".garden-room-field .garden-choice:not([hidden]) > .garden-art");
    const grade = art?.closest(".garden-choice")?.dataset.grade;
    if (grade && art) paintGarden(grade, art);
  }
  root.addEventListener("kojagardenlanguagechange", () => {
    refreshGarden();
    for (const invitation of document.querySelectorAll(".coding-bean-invitation")) {
      invitation.querySelector("strong").textContent = copy().earn;
      invitation.querySelector("a").textContent = copy().plant;
    }
  });
  root.addEventListener("pageshow", (event) => { if (event.persisted) refreshGarden(); });
  root.addEventListener("storage", (event) => {
    if (!event.key || /^(kojagarden\.coding\.)/.test(event.key)) refreshGarden();
  });
  root.addEventListener("kojagardenactivate", (event) => {
    const grade = String(event.detail.grade);
    const query = new URLSearchParams(root.location.search);
    if (query.get("plant-coding") !== grade) return;
    const art = document.getElementById(`grade${grade}-art`);
    function openWhenReady() {
      if (!art?.querySelector(".chapter-garden") || art.closest(".garden-choice")?.hidden) return;
      const url = new URL(root.location.href);
      url.searchParams.delete("plant-coding");
      root.history.replaceState(null, "", url);
      openPlanting(grade, art);
    }
    const page = document.documentElement;
    if (!page.hasAttribute("data-game-starting")) {
      queueMicrotask(openWhenReady);
      return;
    }
    const wait = new MutationObserver(() => {
      if (page.hasAttribute("data-game-starting")) return;
      wait.disconnect();
      openWhenReady();
    });
    wait.observe(page, { attributes: true, attributeFilter: ["data-game-starting"] });
  });
})(typeof window !== "undefined" ? window : globalThis);
