(function (root) {
  "use strict";

  const dayMilliseconds = 86_400_000;
  const keepDays = 2;
  const keepSetsPerDay = 2;
  const validSet = (value) =>
    typeof value === "string" && /^[a-z0-9]{1,16}$/.test(value);
  const assignments = new Map();
  const gradeNumber = (value) =>
    Number(/^(?:grade)?([1-4])$/.exec(String(value))?.[1]);
  const scheduleKey = (grade) => `kojagarden.daily.grade${grade}.v1`;
  const workbookPrefix = (grade) => `kojagarden.daily.workbook.grade${grade}.`;
  const validDate = (date) =>
    typeof date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(date);
  const dayIndex = (date) => Date.parse(date + "T00:00:00Z") / dayMilliseconds;
  function validLesson(grade, lesson) {
    if (Number.isInteger(lesson))
      return Boolean(
        root[`TideGrade${grade}Content`]?.levels.some(
          (entry) => entry.number === lesson,
        ),
      );
    if (typeof lesson !== "string" || !/^P[1-8]$/.test(lesson)) return false;
    return Boolean(
      root[`KojaProbabilityGrade${grade}`]?.lessons[
        Number(lesson.slice(1)) - 1
      ],
    );
  }
  const validScore = (result) =>
    Number.isInteger(result?.correct) &&
    Number.isInteger(result.total) &&
    result.total > 0 &&
    result.total <= 40 &&
    result.correct >= 0 &&
    result.correct <= result.total;

  function localDate() {
    const date = new Date();
    return [
      date.getFullYear(),
      String(date.getMonth() + 1).padStart(2, "0"),
      String(date.getDate()).padStart(2, "0"),
    ].join("-");
  }

  function read(key) {
    try {
      return JSON.parse(root.localStorage.getItem(key));
    } catch {
      return null;
    }
  }

  function readSchedule(grade) {
    const schedule = read(scheduleKey(grade));
    const stored =
      schedule && typeof schedule === "object" && !Array.isArray(schedule)
        ? schedule
        : {};
    return { ...stored, ...assignments.get(grade) };
  }

  function savedKeys(value, storage = root.localStorage) {
    const grade = gradeNumber(value);
    if (!grade) return [];
    const keys = [scheduleKey(grade)];
    const prefix = workbookPrefix(grade);
    for (let i = 0; i < storage.length; i++) {
      const key = storage.key(i);
      if (key?.startsWith(prefix)) keys.push(key);
    }
    return keys;
  }

  function retained(date) {
    if (!validDate(date)) return false;
    const age = dayIndex(localDate()) - dayIndex(date);
    return age >= 0 && age < keepDays;
  }

  function writeSchedule(grade, schedule) {
    const retainedSchedule = Object.fromEntries(
      Object.entries(schedule).filter(([date]) => retained(date)),
    );
    try {
      const storage = root.localStorage;
      const prefix = workbookPrefix(grade);
      for (const key of savedKeys(grade, storage)) {
        if (
          key.startsWith(prefix) &&
          !retained(key.slice(prefix.length, prefix.length + 10))
        )
          storage.removeItem(key);
      }
      storage.setItem(scheduleKey(grade), JSON.stringify(retainedSchedule));
      assignments.delete(grade);
    } catch {
      assignments.set(grade, retainedSchedule);
    }
  }

  function pick(grade, date, value) {
    if (!retained(date) || !validLesson(grade, value?.lesson)) return null;
    return {
      grade,
      date,
      lesson: value.lesson,
      result: validScore(value.result)
        ? { correct: value.result.correct, total: value.result.total }
        : null,
    };
  }

  function completedLessons(grade, content, engine, state) {
    const saved = state ? null : read(`tidebound.grade${grade}.v1`);
    if (!state && saved) {
      try {
        state = engine.restore(saved, content);
      } catch {
        state = null;
      }
    }
    const regular = content.levels
      .filter((lesson) => state?.levels?.[lesson.id]?.completed === true)
      .map((lesson) => lesson.number);
    try {
      const bonus =
        root.KojaProbability?.completedLessons?.(grade, state, content) || [];
      return [...regular, ...bonus];
    } catch {
      return regular;
    }
  }

  function today(value, restoredState) {
    const grade = gradeNumber(value);
    if (!grade) return null;
    const date = localDate();
    const schedule = readSchedule(grade);
    const saved = pick(grade, date, schedule[date]);
    if (saved) return saved;

    const content = root[`TideGrade${grade}Content`];
    const engine = root[`TideGrade${grade}Engine`];
    if (!content || !engine) return null;
    const completed = completedLessons(grade, content, engine, restoredState);
    const choice = completed.length
      ? completed[Math.floor(Math.random() * completed.length)]
      : 1;
    const current = readSchedule(grade);
    const existing = pick(grade, date, current[date]);
    if (existing) return existing;
    current[date] = { lesson: choice, result: null };
    writeSchedule(grade, current);
    return pick(grade, date, current[date]);
  }

  function fragment(lesson) {
    return typeof lesson === "number"
      ? `#level-${lesson}`
      : `#probability-${lesson.slice(1)}`;
  }

  function start(assignment) {
    const randomness = root.crypto.getRandomValues(new Uint32Array(2));
    const set = Array.from(randomness, (part) =>
      part.toString(36).padStart(7, "0"),
    ).join("");
    try {
      const storage = root.localStorage;
      const prefix = workbookPrefix(assignment.grade) + assignment.date + ".";
      const existing = savedKeys(assignment.grade, storage).filter((key) =>
        key.startsWith(prefix),
      );
      const excess = Math.max(0, existing.length - keepSetsPerDay + 1);
      for (const key of existing.slice(0, excess)) storage.removeItem(key);
    } catch {}
    return url({ ...assignment, set });
  }

  function active(value) {
    const grade = gradeNumber(value);
    if (!grade) return null;
    const params = new URLSearchParams(root.location.search);
    const date = params.get("daily");
    const set = params.get("set");
    if (set !== null && !validSet(set)) return null;
    if (!retained(date)) return null;
    const assignment =
      pick(grade, date, readSchedule(grade)[date]) ||
      (date === localDate() ? today(grade) : null);
    return assignment && root.location.hash === fragment(assignment.lesson)
      ? { ...assignment, set }
      : null;
  }

  function url({ grade, date, lesson, set }) {
    const page = grade === 1 ? "garden.html" : `grade${grade}.html`;
    const run = set ? `&set=${set}` : "";
    return `${page}?daily=${date}${run}${fragment(lesson)}`;
  }

  function workbookKey({ grade, date, lesson, set }) {
    const run = set ? `.${set}` : "";
    return `${workbookPrefix(grade)}${date}.${lesson}${run}.v1`;
  }

  function seed({ grade, date, lesson, set }) {
    return `daily:${date}:${grade}:${lesson}${set ? ":" + set : ""}`;
  }

  function score(result, missions) {
    if (!missions) return { correct: result.correct, total: result.total };
    const correct = missions.reduce((sum, mission) => sum + mission.best, 0);
    return { correct, total: result.total * missions.length };
  }

  function record(assignment, correct, total) {
    const result = { correct, total };
    if (!assignment || !validScore(result)) return false;
    const { grade, date, lesson } = assignment;
    const schedule = readSchedule(grade);
    const saved = pick(grade, date, schedule[date]);
    if (!saved || saved.lesson !== lesson) return false;
    if (
      !saved.result ||
      correct * saved.result.total > saved.result.correct * total
    ) {
      schedule[date] = { lesson, result };
      writeSchedule(grade, schedule);
      root.dispatchEvent(new Event("kojadailychange"));
    }
    return true;
  }

  root.KojaDailyPractice = Object.freeze({
    today,
    start,
    active,
    url,
    workbookKey,
    seed,
    score,
    record,
    savedKeys,
  });
})(window);
