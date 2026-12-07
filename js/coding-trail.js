(function (root) {
  "use strict";

  const directions = ["N", "E", "S", "W"];
  const steps = [[0, -1], [1, 0], [0, 1], [-1, 0]];
  const shades = ["#d9aa70", "#78a8a4", "#e4bd7b", "#9ebcbe"];
  const gradeNumber = (value) => /^(?:grade)?([1-4])$/.exec(String(value))?.[1];
  const lessons = (grade) => root.KojaCodingLower?.[gradeNumber(grade)] ||
    root.KojaCodingUpper?.[gradeNumber(grade)] || [];
  const key = (grade) => "kojagarden.coding.grade" + gradeNumber(grade) + ".v1";
  const getLesson = (grade, number) => lessons(grade)[number - 1];
  const local = (pair) => pair?.[root.document?.documentElement.lang === "hu" ? 1 : 0];
  const title = ["Coding Trail", "Kódösvény"];
  const gardenUrl = (grade) => "index.html#garden-" + gradeNumber(grade);
  const chapterUrl = (grade) => "coding-trail.html?grade=" + gradeNumber(grade);
  const lessonUrl = (grade, number) => chapterUrl(grade) + "#lesson-" + number;
  const destination = (task) => Array.isArray(task.target);
  const sameCell = (a, b) => a && b && a[0] === b[0] && a[1] === b[1];
  const cellIndex = (board, [x, y]) => y * board.width + x;
  const answer = (task) => destination(task) ? cellIndex(task.boards[0], task.target) : task.answer;
  const optionCount = (task) => destination(task)
    ? task.boards[0].width * task.boards[0].height : task.choices.length;
  const validAnswer = (task, value) => Number.isInteger(value) && value >= 0 && value < optionCount(task);
  const score = (tasks, answers) => tasks.reduce((correct, task, i) => correct + Number(answers[i] === answer(task)), 0);

  function trace(board, program, replacement, walkthrough = false) {
    let [x, y, facing] = board.start;
    let direction = directions.indexOf(facing);
    let remaining = 120;
    const points = [[x, y]];
    const frames = [];
    const gaps = [];
    const ahead = () => [x + steps[direction][0], y + steps[direction][1]];
    const inside = ([column, row]) => column >= 0 && column < board.width && row >= 0 && row < board.height;
    const rock = (cell) => Boolean(board.rocks?.some((point) => sameCell(cell, point)));

    function frame(type, path, detail) {
      return { type, path, cell: [x, y], direction: directions[direction], pointCount: points.length, ...detail };
    }

    function record(type, path, detail) {
      if (walkthrough) frames.push(frame(type, path, detail));
    }

    function run(blocks, parent = []) {
      for (const [index, original] of blocks.entries()) {
        if (--remaining < 0) return false;
        const path = [...parent, index];
        if (walkthrough && original === "?") gaps.push(frame("gap", path));
        const block = original === "?" ? replacement : original;
        if (block === "L" || block === "R") {
          direction = (direction + (block === "L" ? 3 : 1)) % 4;
          record("turn", path, { turn: block });
        } else if (block === "F") {
          const cell = ahead();
          if (!inside(cell) || rock(cell)) return false;
          [x, y] = cell;
          points.push(cell);
          record("forward", path);
        } else if (block?.repeat) {
          for (let i = 0; i < block.repeat; i++) {
            record("repeat", path, { count: block.repeat, round: i + 1 });
            if (!run(block.steps, path)) return false;
          }
        } else if (block?.if === "rock") {
          const next = ahead();
          const active = rock(next);
          record("if", path, { next: inside(next) ? next : null, active });
          if (active && !run(block.steps, path)) return false;
        } else if (block?.while === "clear") {
          let next = ahead();
          let active = inside(next) && !rock(next) && !sameCell(next, board.goal);
          while (active) {
            record("while", path, { next, active: true });
            if (--remaining < 0 || !run(block.steps, path)) return false;
            next = ahead();
            active = inside(next) && !rock(next) && !sameCell(next, board.goal);
          }
          record("while", path, { next: inside(next) ? next : null, active: false, atStar: sameCell(next, board.goal) });
        } else {
          return false;
        }
      }
      return true;
    }

    record("start", []);
    const result = { valid: run(program), cell: [x, y], direction: directions[direction], points };
    return walkthrough ? { ...result, frames, gaps } : result;
  }

  function parse(raw) {
    if (typeof raw !== "string" || raw.length > 200000) return {};
    try {
      const record = JSON.parse(raw);
      return record?.version === 1 && record.lessons && !Array.isArray(record.lessons) &&
        typeof record.lessons === "object" ? record.lessons : {};
    } catch {
      return {};
    }
  }

  function read(grade) {
    try {
      return root.localStorage.getItem(key(grade));
    } catch {
      return null;
    }
  }

  function restore(lesson, record) {
    const tasks = lesson.tasks;
    const answers = tasks.map((task, i) => validAnswer(task, record?.answers?.[i]) ? record.answers[i] : null);
    const complete = answers.every((item) => item !== null);
    let phase = complete && ["review", "result"].includes(record?.phase) ? record.phase : "answer";
    const checked = tasks.map((_, i) => phase === "review" && record?.checked?.[i] === true);
    const rounds = Array.isArray(record?.rounds) ? record.rounds.slice(0, 1000).filter((round) =>
      Array.isArray(round) && round.length === tasks.length && tasks.every((task, i) => validAnswer(task, round[i]))) : [];
    if (phase === "result" && (!rounds.length || !answers.every((item, i) => item === rounds.at(-1)[i]))) {
      phase = "answer";
    }
    return { answers, checked, phase, rounds };
  }

  function save(grade, number, run) {
    const saved = parse(read(grade));
    saved[number] = run;
    try {
      root.localStorage.setItem(key(grade), JSON.stringify({ version: 1, lessons: saved }));
      return true;
    } catch {
      return false;
    }
  }

  function result(lesson, saved) {
    return restore(lesson, saved).rounds.reduce((progress, round, i) => {
      progress.correct = Math.max(progress.correct, score(lesson.tasks, round));
      if (progress.correct === progress.total && !progress.attempt) progress.attempt = i + 1;
      return progress;
    }, { correct: 0, total: lesson.tasks.length, attempt: 0 });
  }

  function status(grade, number, stored = parse(read(grade))) {
    const lesson = getLesson(grade, number);
    if (!lesson) return { correct: 0, total: 0, perfect: false, attempt: 0 };
    const progress = result(lesson, stored[number]);
    return { ...progress, perfect: progress.correct === progress.total };
  }

  function earned(grade, raw) {
    const stored = parse(raw);
    const rewards = root.KojaGardenRewards;
    if (!rewards) return [];
    return lessons(grade).flatMap((lesson, i) => {
      if (!lesson || !stored[i + 1]) return [];
      const { attempt } = result(lesson, stored[i + 1]);
      return attempt ? [{
        key: "coding-" + (i + 1), levelId: "coding-" + (i + 1), kind: "coding",
        attempt, coins: rewards.coinsForAttempt(attempt),
      }] : [];
    });
  }

  function flowerStyle(grade, number) {
    return { species: "cog", color: shades[(Number(gradeNumber(grade)) + Number(number) - 2) % shades.length] };
  }

  function plantMarkup(grade, id, number) {
    const storage = parse(read(grade));
    const plants = lessons(grade).flatMap((lesson, index) => {
      if (!lesson) return [];
      const ordinal = index + 1;
      const progress = status(grade, ordinal, storage);
      return [{
        id: "c" + ordinal, name: local(lesson.title), number: ordinal,
        completed: progress.perfect, progress, ...flowerStyle(grade, ordinal),
      }];
    });
    const first = plants.find((item) => !item.completed);
    if (first) first.current = true;
    return root.TideBush.markup({
      id, seedId: "coding-" + grade, species: "cog", climbing: true, mixed: true, lessons: plants,
      ...(number ? { singleLessonId: "c" + number } : {}),
    });
  }

  root.KojaCodingTrail = Object.freeze({
    title, local, lessons, getLesson, key, read, parse, restore, save, status, earned, trace, score,
    destination, answer, optionCount, validAnswer, flowerStyle, plantMarkup, gardenUrl, chapterUrl, lessonUrl,
  });
})(typeof window !== "undefined" ? window : globalThis);
