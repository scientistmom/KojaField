(function (root) {
  "use strict";

  const SVG = "http://www.w3.org/2000/svg";
  const hungarian = () => document.documentElement.lang === "hu";

  function svg(tag, attributes) {
    const node = document.createElementNS(SVG, tag);
    for (const [name, value] of Object.entries(attributes))
      node.setAttribute(name, value);
    return node;
  }

  function element(tag, className) {
    const node = document.createElement(tag);
    node.className = className;
    return node;
  }

  function drawSun(total, correct) {
    const art = svg("svg", {
      class: "daily-sun-art",
      viewBox: "0 0 100 100",
      "aria-hidden": "true",
    });
    for (let index = 0; index < correct; index++) {
      const angle = ((index + 0.5) * Math.PI * 2) / total - Math.PI / 2;
      const dx = Math.cos(angle);
      const dy = Math.sin(angle);
      art.append(
        svg("line", {
          class: "daily-sun-ray",
          x1: 50 + 34 * dx,
          x2: 50 + 45 * dx,
          y1: 50 + 34 * dy,
          y2: 50 + 45 * dy,
        }),
      );
    }
    art.append(
      svg("circle", { class: "daily-sun-halo", cx: 50, cy: 50, r: 33 }),
      svg("circle", { class: "daily-sun-disc", cx: 50, cy: 50, r: 26 }),
      svg("path", { class: "daily-sun-glint", d: "M34 44q5-10 15-11" }),
    );
    return art;
  }

  function scoreLabel(total, correct) {
    return hungarian()
      ? `${total} napsugárból ${correct} ragyog`
      : `${correct} of ${total} sun rays lit`;
  }

  function updateScoreLabel(container, art) {
    const label = scoreLabel(art.dataset.total, art.dataset.correct);
    art.setAttribute("aria-label", label);
    if (container.hasAttribute("aria-label"))
      container.setAttribute("aria-label", label);
  }

  function renderScore(container, { total, correct }) {
    if (!container || !Number.isInteger(total) || total < 1 || total > 40)
      return false;
    const lit = Number.isInteger(correct)
      ? Math.max(0, Math.min(total, correct))
      : 0;
    const art = drawSun(total, lit);
    art.removeAttribute("aria-hidden");
    art.setAttribute("role", "img");
    art.dataset.total = total;
    art.dataset.correct = lit;
    art.dataset.noTranslate = "";
    updateScoreLabel(container, art);
    container.classList.add("daily-sun-score-art");
    container.replaceChildren(art);
    return true;
  }

  root.KojaDailySun = Object.freeze({ renderScore });
  root.addEventListener("kojagardenlanguagechange", () => {
    for (const art of document.querySelectorAll(
      ".daily-sun-score-art > .daily-sun-art",
    ))
      updateScoreLabel(art.parentElement, art);
  });

  const garden = document.querySelector(".garden-room-field");
  const daily = root.KojaDailyPractice;
  if (!garden || !daily) return;

  const sky = element("div", "daily-sun-sky");
  sky.dataset.noTranslate = "";
  sky.hidden = true;
  const clouds = svg("svg", {
    class: "daily-sun-clouds",
    viewBox: "0 0 1000 100",
    preserveAspectRatio: "none",
    "aria-hidden": "true",
  });
  clouds.append(
    svg("path", {
      d: "M469 67q-10-12 16-15 12-10 35-10 19-1 35 8 25-1 27 8 2 12-41 13Z",
      opacity: "0.56",
    }),
    svg("path", {
      d: "M745 28q-13-9 16-15 15-11 45-10 19 0 38 9 42 1 45 11 2 11-42 13Z",
      opacity: "0.44",
    }),
  );

  const link = element("a", "daily-sun-link");
  const copy = element("span", "daily-sun-copy");
  const label = element("strong", "daily-sun-label");
  const name = element("span", "daily-sun-lesson");
  copy.append(label, name);
  link.append(copy);
  sky.append(clouds, link);
  garden.before(sky);

  function initialGrade() {
    const fromHash = /^#garden-([1-4])(?:$|-)/.exec(root.location.hash);
    if (fromHash) return Number(fromHash[1]);
    try {
      const saved = root.localStorage.getItem("kojagarden.activeGarden");
      if (/^[1-4]$/.test(saved)) return Number(saved);
    } catch {}
    return 1;
  }

  let grade = initialGrade();
  let rendered = "";

  function lessonName({ grade: lessonGrade, lesson }) {
    if (typeof lesson === "string") {
      const number = Number(lesson.slice(1));
      const course = root["KojaProbabilityGrade" + lessonGrade];
      return course?.lessons[number - 1]?.name[hungarian() ? 1 : 0] || lesson;
    }
    const content = root["TideGrade" + lessonGrade + "Content"];
    const entry = content?.levels.find((level) => level.number === lesson);
    if (entry)
      return (
        (hungarian() &&
          root["KojaI18nGrade" + lessonGrade]?.levels[entry.id]?.name) ||
        entry.name
      );
    return hungarian() ? `${lesson}. lecke` : `Lesson ${lesson}`;
  }

  function paint() {
    const assignment = daily.today(grade);
    if (!assignment) {
      sky.hidden = true;
      return;
    }
    sky.hidden = false;
    const result = assignment.result;
    const key = JSON.stringify([
      assignment.grade,
      assignment.date,
      assignment.lesson,
      result,
      hungarian(),
    ]);
    if (rendered === key) return;
    rendered = key;
    link.href = daily.url(assignment);
    link.dataset.dailyGrade = assignment.grade;
    link.dataset.dailyDate = assignment.date;
    link.dataset.dailyLesson = assignment.lesson;
    label.textContent = hungarian() ? "Napi lecke" : "Daily lesson";
    name.textContent = lessonName(assignment);
    const aria = [label.textContent, name.textContent];
    if (result) aria.push(scoreLabel(result.total, result.correct));
    link.setAttribute("aria-label", aria.join(". "));
    const art = drawSun(result?.total ?? 0, result?.correct ?? 0);
    if (link.firstElementChild === copy) link.prepend(art);
    else link.firstElementChild.replaceWith(art);
  }

  root.addEventListener("kojagardenactivate", (event) => {
    grade = Number(event.detail.grade);
    paint();
  });
  function freshLink() {
    const assignment = daily.today(grade);
    if (assignment) link.href = daily.start(assignment);
  }

  for (const event of ["click", "auxclick", "contextmenu"])
    link.addEventListener(event, freshLink);

  for (const event of [
    "kojadailychange",
    "kojagardenlanguagechange",
    "pageshow",
    "focus",
  ])
    root.addEventListener(event, paint);
  root.addEventListener("storage", (event) => {
    if (event.key === null || event.key === `kojagarden.daily.grade${grade}.v1`)
      paint();
  });
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) paint();
  });

  function atMidnight() {
    const now = new Date();
    const tomorrow = new Date(now);
    tomorrow.setHours(24, 0, 0, 50);
    root.setTimeout(() => {
      paint();
      atMidnight();
    }, tomorrow - now);
  }

  paint();
  atMidnight();
})(window);
