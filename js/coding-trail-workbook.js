(function (root) {
  "use strict";

  const model = root.KojaCodingTrail;
  const { element, renderTask, preview, showBlockText } = root.KojaCodingTrailVisuals;
  const { local } = model;
  const params = new URLSearchParams(location.search);
  const grade = /^[1-4]$/.test(params.get("grade")) ? Number(params.get("grade")) : 1;
  const demo = params.get("preview") === "1" && ["localhost", "127.0.0.1", "[::1]"].includes(location.hostname);
  const chapter = model.lessons(grade);
  const gardenHref = model.gardenUrl(grade);
  const main = document.querySelector("main");
  const language = document.getElementById("coding-language");
  const words = {
    example: ["Show me an example", "Mutass egy példát"],
    map: ["Map", "Térkép"],
    garden: ["Garden", "Kert"],
    gardens: ["Gardens", "Kertek"],
    start: ["Start", "Indítás"],
    currentSet: ["This set", "Ez a feladatsor"],
    reviewSet: ["Check each answer, then hand in the whole set.", "Nézd át az összes válaszodat, majd add be a feladatsort!"],
    review: ["Review answers", "Válaszok átnézése"],
    check: ["Check my work →", "Átnézem a válaszaimat →"],
    handIn: ["✓ Hand in ↑", "✓ Beadom ↑"],
    again: ["✓ Check again ↑", "✓ Újra beadom ↑"],
    retry: ["Start over", "Újrakezdem a feladatsort"],
    next: ["Next lesson →", "Következő lecke →"],
    complete: ["✿ In bloom!", "✿ Kivirágozott!"],
    checked: ["You checked your whole set.", "Átnézted az egész feladatsort."],
    keep: ["Keep growing", "Növekszik!"],
    fix: ["Review your answers and try again.", "Nézd át a válaszaidat, és próbáld újra!"],
    hint: ["Hint", "Segítség"],
    look: ["Look", "Nézd meg"],
    try: ["Try", "Próbáld ki"],
    more: ["Next hint →", "Következő segítség →"],
    unsaved: ["Could not save in this browser.", "Ebben a böngészőben nem sikerült menteni."],
    coin: ["coins earned", "érmét kaptál"],
    skip: ["Skip to content", "Ugrás a tartalomra"],
    navigation: ["Navigation", "Navigáció"],
    follow: ["Follow the blocks", "Kövesd a lapkákat"],
    backStep: ["Previous step", "Előző lépés"],
    nextStep: ["Next step", "Következő lépés"],
    replay: ["From the start", "Az elejéről"],
    fullRoute: ["Full route", "Teljes útvonal"],
    board: ["Board", "Tábla"],
    locked: ["Open 20 perfect flowers in this grade, then plant the second magic bean.", "Nyisd ki teljesen 20 lecke virágát ebben az osztályban, majd ültesd el a második varázsbabot!"],
  };
  const hints = new Map();
  let exampleOpen = false;
  let exampleStep = null;
  let exampleBoard = 0;
  let number = 0;
  let run;
  let chapterPath;
  let saved = true;

  const label = (name) => local(words[name]);
  const gradeLabel = () => document.documentElement.lang === "hu" ? grade + ". osztály" : "Grade " + grade;
  const lessonLabel = (index) => document.documentElement.lang === "hu" ? index + ". lecke" : "Lesson " + index;
  const trailUrl = (index) => index ? model.lessonUrl(grade, index) : model.chapterUrl(grade);
  const href = (index) => demo ? trailUrl(index).replace("?", "?preview=1&") : trailUrl(index);
  const chapterTitle = () => local(model.title);

  function link(text, target, classes) {
    const node = element("a", classes, text);
    node.href = target;
    return node;
  }

  function button(text, classes, action) {
    const node = element("button", classes, text);
    node.type = "button";
    if (action) node.addEventListener("click", action);
    return node;
  }

  function titleBlock(title) {
    const top = element("div", "play-top");
    top.append(link("← " + (number ? label("map") : label("garden")), number ? href() : gardenHref, "back-button"));
    const breadcrumb = number ? [gradeLabel(), lessonLabel(number), chapterTitle()].join(" · ") : gradeLabel();
    top.append(element("span", "lesson-meta", breadcrumb));
    const text = element("div", "play-heading");
    text.append(element("h1", "coding-title", title));
    const section = element("div", "coding-heading");
    section.append(top, text);
    return section;
  }

  function save() {
    saved = demo || model.save(grade, number, run);
    const note = document.querySelector(".coding-save-note");
    if (note) note.textContent = saved ? "" : label("unsaved");
  }

  function keepScroll(update) {
    const x = window.scrollX;
    const y = window.scrollY;
    update();
    if (window.scrollX !== x || window.scrollY !== y) window.scrollTo({ left: x, top: y, behavior: "instant" });
  }

  function flower(index, correct, total, id) {
    const { species, color } = model.flowerStyle(grade, index);
    const node = element("div", "coding-flower");
    node.setAttribute("aria-hidden", "true");
    node.innerHTML = '<svg class="flower-scene" data-species="' + species + '" data-open-count="' + correct +
      '" viewBox="0 0 110 140" xmlns="http://www.w3.org/2000/svg"><ellipse cx="55" cy="126" rx="33" ry="5" fill="#80936b" opacity=".14"/>' +
      '<path d="M56 126Q54 105 56 93T54 37" fill="none" stroke="#688755" stroke-width="3.3" stroke-linecap="round"/>' +
      '<path d="M56 103Q36 100 32 84Q49 87 56 103M56 91Q63 76 81 73Q76 88 56 91" fill="#89a776" stroke="#6b8c5c" stroke-width=".8"/>' +
      '<path d="m36 88 17 12m6-11 17-11" stroke="#d4deb0" fill="none" stroke-width=".8"/>' +
      '<g transform="translate(54 36) scale(1.48)">' +
      root.TideBush.headMarkup({ id, species, color, open: correct, petalCount: total }) + "</g></svg>";
    return node;
  }

  function renderChapter() {
    main.append(titleBlock(chapterTitle()));
    const view = element("section", "prob-view coding-chapter-view");
    const panel = element("section", "world-panel");
    const heading = element("div", "world-heading");
    heading.append(element("div", "world-kicker", local(["Chapter +2 · C1–C10", "Fejezet +2 · C1–C10"])));
    panel.append(heading);
    const field = element("div", "world-map");
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("aria-hidden", "true");
    const rows = chapter.flatMap((lesson, index) => lesson ? [{ lesson, index: index + 1 }] : []);
    const grid = element("div", "g3-stops prob-chapter-stops coding-chapter-grid");
    grid.style.setProperty("--prob-stop-count", Math.min(5, rows.length));
    grid.style.setProperty("--prob-compact-stop-count", 2);
    const stored = model.parse(model.read(grade));
    const next = rows.find(({ index }) => !model.status(grade, index, stored).perfect)?.index;
    for (const { lesson, index } of rows) {
      const status = model.status(grade, index, stored);
      const stop = element("article", "g3-level-stop");
      stop.dataset.completed = String(status.perfect);
      stop.dataset.current = String(index === next);
      stop.dataset.upcoming = String(!status.perfect && index !== next);
      stop.dataset.selected = "false";
      const choice = button("", "g3-level", () => {
        for (const item of grid.children) {
          const selected = item === stop;
          item.dataset.selected = String(selected);
          item.firstChild.setAttribute("aria-pressed", String(selected));
          item.firstChild.setAttribute("aria-expanded", String(selected));
          item.lastChild.hidden = !selected;
        }
        requestAnimationFrame(drawPath);
      });
      choice.setAttribute("aria-label", lessonLabel(index) + " · " + local(lesson.title) + " · " + status.correct + " / " + status.total);
      choice.setAttribute("aria-pressed", "false");
      choice.setAttribute("aria-expanded", "false");
      const art = element("span", "g3-level-art");
      art.innerHTML = model.plantMarkup(grade, "coding-card-" + grade + "-" + index, index);
      const info = element("span", "g3-level-info");
      info.append(element("span", "g3-level-number", "C" + index), element("strong", "", local(lesson.title)),
        preview(grade, index), element("span", "g3-level-status", status.perfect ? "✓" : index === next ? "↗" : "→"));
      choice.append(art, info);
      choice.addEventListener("dblclick", () => { location.href = href(index); });
      const launch = link(label("start") + " →", href(index), "button primary g3-level-start");
      launch.id = "coding-start-" + index;
      choice.setAttribute("aria-controls", launch.id);
      launch.hidden = true;
      stop.append(choice, launch);
      grid.append(stop);
    }
    field.append(svg, grid);
    panel.append(field);
    view.append(panel);
    main.append(view);
    chapterPath = { field, grid, svg };
    requestAnimationFrame(drawPath);
  }

  function drawPath() {
    if (chapterPath?.grid.isConnected) {
      const { field, grid, svg } = chapterPath;
      root.TideBush.drawPath(field, grid, svg);
    }
  }

  function showExample(task) {
    const details = element("details", "learn-panel coding-example");
    details.open = exampleOpen;
    details.addEventListener("toggle", () => { exampleOpen = details.open; });
    const panel = element("div", "learn-content prob-example coding-example-panel");
    const diagram = element("div", "coding-example-diagram");
    const lesson = element("div", "coding-example-notes");
    const caption = element("p", "coding-example-caption");
    caption.setAttribute("aria-live", "polite");
    const traces = task.boards.map((board) => model.trace(board, task.program, task.choices?.[task.answer], true));
    const boards = element("div", "coding-example-boards");
    boards.setAttribute("role", "group");
    boards.setAttribute("aria-label", label("board"));
    for (const [index] of task.boards.entries()) {
      const pick = button(index ? "B" : "A", "button quiet coding-example-board", () => {
        exampleBoard = index;
        exampleStep = 0;
        keepScroll(refresh);
      });
      pick.setAttribute("aria-label", label("board") + " " + pick.textContent);
      boards.append(pick);
    }

    const tools = element("div", "coding-example-tools");
    const previous = button("←", "button quiet coding-example-previous", () => {
      exampleStep--;
      keepScroll(refresh);
    });
    previous.setAttribute("aria-label", label("backStep"));
    const next = button("", "button primary coding-example-next", () => {
      const last = traces[exampleBoard].frames.length - 1;
      exampleStep = exampleStep === null || exampleStep === last ? 0 : exampleStep + 1;
      keepScroll(refresh);
    });
    const full = button(label("fullRoute"), "button quiet coding-example-full", () => {
      exampleStep = null;
      keepScroll(refresh);
      next.focus({ preventScroll: true });
    });
    tools.append(previous, next, full);
    lesson.append(caption, boards, tools);
    panel.append(diagram, lesson);
    details.append(element("summary", "", label("example")), panel);
    refresh();
    return details;

    function refresh() {
      const trace = traces[exampleBoard];
      const frame = exampleStep === null ? null : trace.frames[exampleStep];
      const end = exampleStep === trace.frames.length - 1;
      const walkthrough = frame ? { board: exampleBoard, trace, frame } : null;
      diagram.replaceChildren(renderTask(task, { example: true, locked: true, walkthrough }));
      showBlockText(caption, frame ? stepCaption(frame, end) : local(task.explanation || task.hint2));
      previous.hidden = !frame;
      previous.disabled = exampleStep === 0;
      full.hidden = !frame;
      boards.hidden = !frame || traces.length < 2;
      for (const [index, control] of [...boards.children].entries()) {
        control.setAttribute("aria-pressed", String(exampleBoard === index));
      }
      next.textContent = frame ? end ? "↺ " + label("replay") : label("nextStep") + " →" : label("follow") + " →";
    }
  }

  function stepCaption(frame, end) {
    if (end && frame.type === "forward") {
      return local(["One square forward. Koja stops here.", "Egy mező előre. Koja itt áll meg."]);
    }
    if (end) return local(["Koja stops here.", "Koja itt áll meg."]);
    switch (frame.type) {
      case "start": return local(["Start with the first block.", "Kezdd az első lapkával!"]);
      case "forward": return local(["One square the way Koja is facing.", "Egy mező arra, amerre Koja néz."]);
      case "turn": return local(frame.turn === "L" ? ["Turn left on the same square.", "Fordulj balra ugyanazon a mezőn!"]
        : ["Turn right on the same square.", "Fordulj jobbra ugyanazon a mezőn!"]);
      case "repeat": return local(["Do the blocks inside. Round ", "Kövesd a belső lapkákat! Kör "]) + frame.round + " / " + frame.count;
      case "if": return local(frame.active ? ["There’s a rock ahead. Do the blocks inside.", "Kő van előtte. Kövesd a belső lapkákat!"]
        : ["There’s no rock ahead. Skip the blocks inside.", "Nincs előtte kő. Ugord át a belső lapkákat!"]);
      case "while":
        if (frame.active) return local(["The next square is empty. Do the blocks inside again.", "A következő mező üres. Ismételd meg a belső lapkákat!"]);
        return local(frame.atStar ? ["The star is ahead. Leave the repeat.", "Előtted a csillag. Lépj ki az ismétlésből!"]
          : ["The next square is blocked. Leave the repeat.", "Nem szabad a következő mező. Lépj ki az ismétlésből!"]);
      default: return "";
    }
  }

  function showResult(lesson, total, last, openReview, restart) {
    const perfect = last === total;
    const panel = element("section", "g3-result coding-result");
    const heading = element("h2", "", label(perfect ? "complete" : "keep"));
    heading.tabIndex = -1;
    panel.id = "coding-result";
    panel.setAttribute("role", "status");
    panel.append(heading, element("p", "", last + " / " + total + ". " + label(perfect ? "checked" : "fix")));
    const firstPerfect = run.rounds.findIndex((round) => model.score(lesson.tasks, round) === total);
    if (perfect && !demo && saved && firstPerfect === run.rounds.length - 1) {
      const reward = element("div", "garden-reward");
      const coins = root.KojaGardenRewards.coinsForAttempt(firstPerfect + 1);
      root.KojaGardenWallet.renderChapterReward(reward, grade, coins, (text) =>
        text === "coins earned" ? label("coin") : label("garden") + " →");
      panel.append(reward);
    }
    const actions = element("div", "result-actions");
    actions.append(button("◉ " + label("review"), "button " + (perfect ? "quiet" : "primary"), openReview));
    if (perfect && chapter[number]) actions.append(link(label("next"), href(number + 1), "button primary"));
    else if (perfect) actions.append(link(label("garden") + " →", gardenHref, "button primary"));
    else actions.append(button(label("retry"), "button quiet", restart));
    actions.append(link("← " + label("map"), href(), "button quiet"));
    panel.append(actions);
    return panel;
  }

  function renderWorkbook(lesson) {
    const { tasks } = lesson;
    const locked = run.phase === "result";
    const reviewing = run.phase === "review";
    const total = tasks.length;
    const last = run.rounds.length ? model.score(tasks, run.rounds.at(-1)) : 0;
    const view = element("section", "prob-view coding-lesson");
    view.dataset.grade = String(grade);
    const heading = titleBlock(local(lesson.title));
    view.append(heading);
    if (lesson.example) view.append(showExample(lesson.example));

    const layout = element("div", "g3-play-layout prob-standard-layout");
    const workbook = element("section", "g3-workbook coding-workbook");
    const form = element("form", "prob-form");
    const aside = element("aside", "g3-flower-panel prob-flower-panel coding-flower-panel");
    const flowerHeading = element("div", "flower-heading");
    flowerHeading.append(element("span", "", label("currentSet")), element("output", "", last + " / " + total));
    aside.append(flowerHeading, flower(number, last, total, "coding-score-" + grade + "-" + number));

    const bar = element("div", "workbook-heading coding-workbook-heading");
    const tally = element("output", "answer-counter");
    const grid = element("div", "g3-question-grid prob-grid coding-question-grid");
    const footer = element("div", "workbook-footer");
    const submit = element("button", "button primary", label(reviewing ? run.rounds.length ? "again" : "handIn" : "check"));
    submit.type = "submit";
    const note = element("p", "save-note coding-save-note", saved ? "" : label("unsaved"));
    note.setAttribute("role", "status");

    function progress() {
      const answered = run.answers.filter((value) => value !== null).length;
      const checked = run.checked.filter(Boolean).length;
      tally.textContent = (reviewing ? checked : answered) + " / " + total;
      if (reviewing) tally.textContent += local([" checked", " átnézve"]);
      submit.disabled = answered !== total || reviewing && checked !== total;
    }

    function review() {
      run.phase = "review";
      run.checked.fill(false);
      save();
      keepScroll(render);
      const firstCheck = document.querySelector(".coding-review-check");
      firstCheck?.closest(".coding-task")?.scrollIntoView({ block: "start", behavior: "instant" });
      if (firstCheck?.getBoundingClientRect().bottom > window.innerHeight) {
        firstCheck.scrollIntoView({ block: "center", behavior: "instant" });
      }
      firstCheck?.focus({ preventScroll: true });
    }

    function restart() {
      run.phase = "answer";
      run.answers.fill(null);
      run.checked.fill(false);
      hints.clear();
      exampleOpen = false;
      exampleStep = null;
      exampleBoard = 0;
      save();
      render();
      document.querySelector(".coding-workbook-heading")?.scrollIntoView({ block: "start", behavior: "instant" });
    }

    function markAll() {
      if (!reviewing) return;
      run.checked = run.answers.map((value) => value !== null);
      save();
      for (const [i, card] of [...grid.children].entries()) updateCheck(card, i);
      progress();
    }

    function updateCheck(card, i) {
      const checked = run.checked[i];
      card.classList.toggle("reviewed", checked);
      card.querySelector(".coding-review-check")?.setAttribute("aria-pressed", String(checked));
    }

    function renderCard(card, task, i) {
      const stage = hints.get(i) || 0;
      card.replaceChildren(element("span", "g3-q-number", String(i + 1).padStart(2, "0")));
      card.append(renderTask(task, {
        selected: run.answers[i], stage, locked,
        onPick(value) {
          if (locked) return;
          const controls = [...card.querySelectorAll("button")];
          const focused = controls.indexOf(document.activeElement);
          run.answers[i] = value;
          run.checked[i] = false;
          save();
          keepScroll(() => renderCard(card, task, i));
          if (focused >= 0) card.querySelectorAll("button")[focused]?.focus({ preventScroll: true });
          progress();
        },
      }));
      const tools = element("div", "g3-question-tools");
      const toggle = button("?", "prob-hint-button", () => {
        if (stage) hints.delete(i);
        else hints.set(i, 1);
        updateHints();
      });
      toggle.setAttribute("aria-label", label("hint") + " " + (i + 1));
      toggle.setAttribute("aria-expanded", String(stage > 0));
      tools.append(toggle);
      if (reviewing) {
        const tick = button("✓", "g3-check coding-review-check", () => {
          run.checked[i] = !run.checked[i];
          updateCheck(card, i);
          progress();
          save();
        });
        tick.setAttribute("aria-label", label("review") + " " + (i + 1));
        tick.disabled = run.answers[i] === null;
        tools.append(tick);
      }
      card.append(tools);
      updateCheck(card, i);
      if (stage) {
        const help = element("div", "g3-hint");
        const entries = [[label("look"), local(task.hint)], [label("try"), local(task.hint2)]];
        for (const [title, body] of entries.slice(0, stage)) {
          if (!body) continue;
          const step = element("div", "help-step");
          const instructions = element("span");
          showBlockText(instructions, body);
          step.append(element("strong", "", title), instructions);
          help.append(step);
        }
        if (stage === 1 && task.hint2) {
          help.append(button(label("more"), "button quiet next-hint", () => {
            hints.set(i, 2);
            updateHints();
          }));
        }
        card.append(help);
      }

      function updateHints() {
        if (reviewing) {
          run.checked[i] = false;
          save();
          progress();
        }
        keepScroll(() => renderCard(card, task, i));
        card.querySelector(".prob-hint-button")?.focus({ preventScroll: true });
      }
    }

    if (locked) bar.append(button(label("review"), "button quiet", review));
    else if (reviewing) bar.append(element("p", "", label("reviewSet")));
    else bar.append(element("h2", "prob-set-prompt", local(lesson.prompt)));
    bar.append(tally);
    tally.addEventListener("dblclick", markAll);
    let touchTime = null;
    tally.addEventListener("touchend", (event) => {
      const now = performance.now();
      if (touchTime !== null && now - touchTime < 350) {
        event.preventDefault();
        markAll();
        touchTime = null;
      } else {
        touchTime = now;
      }
    }, { passive: false });

    for (const [i, task] of tasks.entries()) {
      const card = element("section", "g3-question prob-task coding-task");
      renderCard(card, task, i);
      grid.append(card);
    }
    form.append(bar);
    if (reviewing || locked) form.append(element("h2", "prob-set-prompt", local(lesson.prompt)));
    form.append(grid);
    footer.append(submit);
    if (!locked) form.append(footer);
    form.append(note);
    if (locked) form.append(showResult(lesson, total, last, review, restart));
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      if (locked || submit.disabled) return;
      if (!reviewing) {
        review();
        return;
      }
      if (run.rounds.length >= 100) {
        const best = run.rounds.reduce((a, b) => model.score(tasks, a) >= model.score(tasks, b) ? a : b);
        run.rounds = [...run.rounds.slice(0, 5), best];
      }
      run.rounds.push(run.answers.slice());
      run.phase = "result";
      save();
      render();
      const result = document.getElementById("coding-result");
      result?.scrollIntoView({ block: "nearest", behavior: "instant" });
      result?.querySelector("h2").focus({ preventScroll: true });
    });
    progress();
    workbook.append(form);
    layout.append(workbook, aside);
    view.append(layout);
    main.append(view);
  }

  function render() {
    main.replaceChildren();
    chapterPath = null;
    const hu = document.documentElement.lang === "hu";
    document.getElementById("coding-brand").textContent = hu ? "KojaMező" : "KojaField";
    document.getElementById("coding-gardens").textContent = "← " + label("gardens");
    document.getElementById("coding-gardens").href = gardenHref;
    document.getElementById("coding-map").textContent = label("map");
    document.getElementById("coding-map").href = href();
    document.getElementById("coding-language-label").textContent = hu ? "Nyelv" : "Language";
    document.querySelector(".skip-link").textContent = label("skip");
    document.querySelector(".site-header nav").setAttribute("aria-label", label("navigation"));
    document.title = chapterTitle() + " · " + (hu ? "KojaMező" : "KojaField");
    if (!demo && !root.KojaCodingTrailBean?.savedSpot(grade)) {
      main.append(titleBlock(chapterTitle()), element("p", "coding-locked", label("locked")));
    } else if (number) {
      renderWorkbook(model.getLesson(grade, number));
    } else {
      renderChapter();
    }
  }

  function route() {
    const index = Number(/^#lesson-(\d+)$/.exec(location.hash)?.[1]);
    number = model.getLesson(grade, index) ? index : 0;
    run = number ? model.restore(model.getLesson(grade, number), demo ? null : model.parse(model.read(grade))[number]) : null;
    exampleOpen = false;
    exampleStep = null;
    exampleBoard = 0;
    hints.clear();
    render();
  }

  language.value = document.documentElement.lang;
  language.addEventListener("change", () => {
    document.documentElement.lang = language.value;
    try { localStorage.setItem("kojagarden.language", language.value); } catch {}
    keepScroll(render);
  });
  root.addEventListener("hashchange", route);
  root.addEventListener("resize", drawPath);
  root.addEventListener("pageshow", (event) => {
    if (event.persisted && !demo) route();
  });
  root.addEventListener("storage", (event) => {
    if (event.key === "kojagarden.language") {
      document.documentElement.lang = event.newValue === "hu" ? "hu" : "en";
      language.value = document.documentElement.lang;
      keepScroll(render);
    }
    if (event.key === null || event.key === model.key(grade) || event.key === root.KojaCodingTrailBean?.key(grade)) route();
  });
  route();
})(window);
