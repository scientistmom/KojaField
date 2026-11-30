(function (root) {
  "use strict";

  const field = document.querySelector(".garden-room-field");
  const season = root.KojaSantaSeason;
  const theme = root.KojaGardenTheme;
  const content = root.KojaSantaContent;
  const chapter = content?.chapter;
  const art = root.KojaSantaFlower;
  if (!field || !season || !theme || !chapter || !art) return;

  const copy = {
    en: {
      gift: "Open Santa’s gift",
      delivered: "Santa left a gift in your winter garden.",
      grown: "Your poinsettia has sprouted.",
      score: (lesson, open, total) => `Lesson ${lesson}, ${open} of ${total} correct`,
      error: "Could not open the gift. Please try again.",
      moveError: "Could not save the gift’s position. Please try again.",
      giftHelp: "Drag the gift or move it with the arrow keys. Press Enter to open it.",
    },
    hu: {
      gift: "Nyisd ki a Mikulás ajándékát!",
      delivered: "A Mikulás ajándékot hozott a téli kertedbe.",
      grown: "Kihajtott a mikulásvirágod.",
      score: (lesson, open, total) => `${lesson}. lecke, ${total}-ból ${open} helyes válasz`,
      error: "Nem sikerült kinyitni az ajándékot. Próbáld újra!",
      moveError: "Nem sikerült menteni az ajándék helyét. Próbáld újra!",
      giftHelp: "Húzd az ajándékot, vagy mozgasd a nyílbillentyűkkel. Az Enterrel kinyithatod.",
    },
  };
  const giftArt = `<svg class="garden-santa-gift" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 190 145" aria-hidden="true" focusable="false">
    <ellipse cx="95" cy="134" rx="43" ry="6.5" fill="#94b1c7" opacity=".34"/>
    <path d="M51 134q10-9 26-6 14-7 31-1 17-4 30 7-15 7-46 7-26 0-41-7Z" fill="#f9fdff" stroke="#d1e1ec" stroke-width="1.4"/>
    <g class="garden-santa-box">
      <path d="M61 99 96 106l35-12-3 30-31 11-33-7Z" fill="#b95365" stroke="#8c4355" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="m96 106 35-12-3 30-31 11Z" fill="#954257"/>
      <path d="m75 103 11 2 1 27-11-2Zm33-1 8-3-2 29-8 3Z" fill="#ecd49d"/>
      <path d="m66 121 5 1m19 5 4 1m24-5 7-3" fill="none" stroke="#df8690" stroke-width="1.3" stroke-linecap="round"/>
    </g>
    <g class="garden-santa-seed">
      <path d="M86 96q0-10 16-16 2 19-9 23-7 3-7-7Z" fill="#d1a36d" stroke="#8b6652" stroke-width="1.5"/>
      <path d="M87 101q6-3 12-17" fill="none" stroke="#955f4a" stroke-width="1.3" stroke-linecap="round"/>
      <path d="m76 74 2 4 4 1-4 2-1 4-2-4-4-1 4-2Zm36-11 1 4 4 1-4 2-1 4-2-4-4-1 4-2Z" fill="#d19d58"/>
    </g>
    <g class="garden-santa-lid" stroke-linejoin="round">
      <path d="m57 89 36-12 41 7-38 14Z" fill="#d27881" stroke="#8c4355" stroke-width="1.6"/>
      <path d="m57 89 39 9 38-14-1 12-37 13-38-9Z" fill="#bd6370" stroke="#8c4355" stroke-width="1.6"/>
      <path d="m96 98 38-14-1 12-37 13Z" fill="#a85166"/>
      <path d="m72 84 10-4 38 9-10 4Zm24 8-19 7v6l-10-2v-7l18-7Z" fill="#ffe3a9"/>
      <path d="m106 95 10-4-1 11-9 3Z" fill="#edca88"/>
      <path d="M96 86q-26-1-27-11-1-7 8-7 11 1 19 18Zm0 0q5-18 17-21 8-1 7 6-1 10-24 15Z" fill="#f1d397" stroke="#a8795d" stroke-width="1.65"/>
      <path d="M94 85q-7-9-16-10m21 10q5-9 14-13" fill="none" stroke="#bb8b60" stroke-width="1.2" stroke-linecap="round"/>
      <path d="M92 84q3-4 9-2 1 4-2 7-6 0-7-5Z" fill="#ffe6aa" stroke="#a8795d" stroke-width="1.1"/>
    </g>
  </svg>`;

  const plot = document.createElement("div");
  plot.className = "garden-santa-snowbank";
  plot.dataset.noTranslate = "";
  const ground = document.createElement("div");
  ground.className = "garden-santa-ground";
  const patch = document.createElement("div");
  patch.className = "garden-santa-patch";
  ground.append(patch);
  plot.append(ground);
  const live = document.createElement("span");
  live.className = "garden-santa-hidden-copy";
  live.dataset.noTranslate = "";
  live.setAttribute("role", "status");
  field.append(live);

  let grade = field.querySelector(".garden-choice:not([hidden])")?.dataset.grade;
  let rendered = "";
  let previousStatus = "";
  let opening = false;
  const defaultPosition = { x: 0.5, y: 0.25 };
  const directions = {
    ArrowLeft: [-0.1, 0], ArrowRight: [0.1, 0],
    ArrowUp: [0, -0.1], ArrowDown: [0, 0.1],
  };
  let position = defaultPosition;
  let drag = null;

  function words() {
    return copy[document.documentElement.lang] || copy.en;
  }

  function chapterRibbon(label) {
    const ribbon = document.createElement("span");
    ribbon.className = "chapter-name garden-santa-label";
    const text = document.createElement("span");
    text.className = "chapter-title";
    text.textContent = label;
    ribbon.append(text);
    return ribbon;
  }

  function limit(value) {
    return Math.max(0, Math.min(1, value));
  }

  function showPosition(point) {
    position = point;
    patch.style.setProperty("--santa-gift-x", `${point.x * 100}%`);
    patch.style.setProperty("--santa-gift-y", `${point.y * 100}%`);
  }

  function showError(message) {
    const error = patch.querySelector(".garden-santa-error") || document.createElement("p");
    error.className = "save-note garden-santa-error";
    error.setAttribute("aria-hidden", "true");
    error.textContent = live.textContent = message;
    patch.append(error);
  }

  function savePosition() {
    if (season.status(grade) !== "gift") {
      paint();
      return;
    }
    if (season.moveGift?.(grade, position)) {
      const error = patch.querySelector(".garden-santa-error");
      if (error) {
        error.remove();
        live.textContent = "";
      }
      return;
    }
    showPosition(season.position?.(grade) || defaultPosition);
    showError(words().moveError);
  }

  function giftButton() {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "garden-santa-control";
    button.innerHTML = giftArt;
    button.append(chapterRibbon(words().gift));
    const help = document.createElement("span");
    help.id = "garden-santa-gift-help";
    help.className = "garden-santa-hidden-copy";
    help.textContent = words().giftHelp;
    button.setAttribute("aria-describedby", help.id);
    button.setAttribute("aria-keyshortcuts", "ArrowLeft ArrowRight ArrowUp ArrowDown");
    let skipClick = false;

    function finishDrag(commit) {
      const previous = drag;
      if (!previous) return;
      drag = null;
      delete plot.dataset.santaDragging;
      if (!previous.moved) return;
      skipClick = true;
      if (commit) savePosition();
      else showPosition(previous.origin);
    }

    button.addEventListener("pointerdown", (event) => {
      if (!event.isPrimary || event.button !== 0) return;
      skipClick = false;
      const falling = button.querySelector(".garden-santa-box").getAnimations?.().some(animation =>
        animation.pending || animation.playState === "running");
      if (falling) return;
      const bounds = ground.getBoundingClientRect();
      if (!bounds.width || !bounds.height) return;
      drag = { id: event.pointerId, x: event.clientX, y: event.clientY, bounds, origin: position, moved: false };
      button.setPointerCapture?.(event.pointerId);
    });
    button.addEventListener("pointermove", (event) => {
      if (drag?.id !== event.pointerId) return;
      const dx = event.clientX - drag.x;
      const dy = event.clientY - drag.y;
      if (!drag.moved && Math.hypot(dx, dy) < 6) return;
      drag.moved = true;
      plot.dataset.santaDragging = "";
      showPosition({
        x: limit(drag.origin.x + dx / drag.bounds.width),
        y: limit(drag.origin.y + dy / drag.bounds.height),
      });
    });
    button.addEventListener("pointerup", (event) => {
      if (drag?.id === event.pointerId) finishDrag(true);
    });
    for (const name of ["pointercancel", "lostpointercapture"]) {
      button.addEventListener(name, (event) => {
        if (drag?.id === event.pointerId) finishDrag(false);
      });
    }
    button.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && drag) {
        event.preventDefault();
        finishDrag(false);
        return;
      }
      const direction = directions[event.key];
      if (!Array.isArray(direction) || drag) return;
      event.preventDefault();
      const point = { x: limit(position.x + direction[0]), y: limit(position.y + direction[1]) };
      if (point.x === position.x && point.y === position.y) return;
      showPosition(point);
      savePosition();
    });
    button.addEventListener("click", (event) => {
      if (skipClick && event.detail > 0) {
        skipClick = false;
        return;
      }
      opening = true;
      const opened = season.openGift(grade);
      opening = false;
      if (opened) return;
      if (season.status(grade) !== "gift") paint();
      else showError(words().error);
    });
    return [button, help];
  }

  function chapterLink(blooms, growing) {
    const link = document.createElement("a");
    link.className = "garden-santa-control";
    link.href = season.url(grade);
    link.innerHTML = art.plant(blooms);
    if (growing) {
      const germination = document.createElement("span");
      germination.className = "garden-santa-germination";
      germination.setAttribute("aria-hidden", "true");
      germination.innerHTML = giftArt;
      link.append(germination);
    }
    link.append(chapterRibbon(chapter[document.documentElement.lang] || chapter.en));
    const description = document.createElement("span");
    description.id = "garden-santa-progress";
    description.className = "garden-santa-hidden-copy";
    description.textContent = blooms.map(({ ordinal, open, total }) => words().score(ordinal, open, total)).join(". ");
    link.setAttribute("aria-describedby", description.id);
    return [link, description];
  }

  function paint(delivered = false) {
    const room = field.querySelector(`.garden-choice[data-grade="${grade}"]:not([hidden])`);
    if (!room || theme.current() !== "winter") {
      drag = null;
      delete plot.dataset.santaDragging;
      plot.hidden = true;
      patch.replaceChildren();
      rendered = "";
      previousStatus = "";
      live.textContent = "";
      return;
    }

    if (plot.parentElement !== room) {
      drag = null;
      delete plot.dataset.santaDragging;
      room.querySelector(".garden-pick").after(plot);
      previousStatus = "";
      live.textContent = "";
    }
    const status = season.status(grade);
    const savedPosition = season.position?.(grade) || defaultPosition;
    const blooms = status === "grown"
      ? content.lessons(grade).map(({ number, ordinal }) => ({
        ordinal,
        open: season.progress(grade, number).best,
        total: season.total(grade, number),
      }))
      : [];
    const signature = JSON.stringify([grade, status, document.documentElement.lang, blooms]);
    if (signature === rendered) {
      if (!drag) showPosition(savedPosition);
      return;
    }

    const receiving = delivered && status === "gift" && previousStatus === "waiting";
    const growing = opening && status === "grown";
    const focused = patch.contains(document.activeElement);
    drag = null;
    delete plot.dataset.santaDragging;
    showPosition(savedPosition);
    rendered = signature;
    previousStatus = status;
    plot.hidden = false;
    plot.dataset.santaState = status;
    plot.dataset.santaMotion = receiving ? "drop" : growing ? "grow" : "";
    if (status === "gift") patch.replaceChildren(...giftButton());
    else if (status === "grown") patch.replaceChildren(...chapterLink(blooms, growing));
    else patch.replaceChildren();
    if (receiving) {
      const sleigh = field.querySelector(".garden-santa-sleigh")?.getBoundingClientRect();
      const gift = patch.querySelector("svg").getBoundingClientRect();
      if (sleigh?.height && gift.height) {
        const offset = sleigh.y + sleigh.height * 0.53 - gift.y - gift.height * 0.52;
        const fall = offset * 145 / gift.height;
        patch.style.setProperty("--santa-drop", `${Math.min(-25, fall)}px`);
      }
      live.textContent = words().delivered;
    }
    if (growing) live.textContent = words().grown;
    if (focused) patch.querySelector(".garden-santa-control")?.focus({ preventScroll: true });
  }

  root.addEventListener("kojagardenactivate", event => {
    grade = String(event.detail.grade);
    paint();
  });
  root.addEventListener("kojasantaseasonchange", event => {
    if (String(event.detail.grade) === grade) paint(event.detail.status === "gift");
  });
  for (const event of ["kojagardenthemechange", "kojagardenlanguagechange", "pageshow"])
    root.addEventListener(event, () => paint());
  root.addEventListener("storage", event => {
    if (event.key === null || event.key === season.key(grade)) paint();
  });
  paint();
})(window);
