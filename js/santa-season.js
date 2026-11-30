(function (root) {
  "use strict";

  const storagePrefix = "kojagarden.santa.grade";
  const scaleSaveFields = { scaleVersion: 2 };
  let lastSeed;

  function gradeNumber(grade) {
    return /^[1-4]$/.test(String(grade)) ? Number(grade) : 0;
  }

  function lessonNumber(number) {
    const value = Number(number);
    return Number.isSafeInteger(value) && value > 0 ? value : 0;
  }

  function key(grade) {
    const number = gradeNumber(grade);
    return number ? storagePrefix + number + ".v1" : null;
  }

  function read(raw) {
    try {
      const save = JSON.parse(raw);
      if (save?.version === 1 && ["gift", "grown"].includes(save.status)) {
        const lessons = save.lessons && typeof save.lessons === "object" && !Array.isArray(save.lessons)
          ? save.lessons
          : {};
        return { version: 1, status: save.status, lessons, position: cleanPosition(save.position) };
      }
    } catch {}
    return { version: 1, status: "waiting", lessons: {}, position: null };
  }

  function cleanPosition(point) {
    if (!Number.isFinite(point?.x) || !Number.isFinite(point?.y)) return null;
    return {
      x: Math.min(1, Math.max(0, point.x)),
      y: Math.min(1, Math.max(0, point.y)),
    };
  }

  function stored(grade) {
    const storageKey = key(grade);
    try {
      return read(storageKey ? root.localStorage.getItem(storageKey) : null);
    } catch {
      return read(null);
    }
  }

  function write(grade, save) {
    try {
      root.localStorage.setItem(key(grade), JSON.stringify(save));
    } catch {
      return false;
    }
    root.dispatchEvent(new CustomEvent("kojasantaseasonchange", {
      detail: { grade: gradeNumber(grade), status: save.status },
    }));
    return true;
  }

  function changeStatus(grade, before, after) {
    const save = stored(grade);
    if (!gradeNumber(grade) || save.status !== before) return false;
    return write(grade, { ...save, status: after });
  }

  function moveGift(grade, point) {
    const save = stored(grade);
    const position = cleanPosition(point);
    if (save.status !== "gift" || !position) return false;
    return write(grade, { ...save, position });
  }

  function validSeed(seed) {
    return Number.isInteger(seed) && seed >= 0 && seed <= 0xffffffff;
  }

  function freshSeed(previous) {
    const random = new Uint32Array(1);
    if (root.crypto?.getRandomValues) root.crypto.getRandomValues(random);
    else random[0] = Math.floor(Math.random() * 0x100000000);
    while (random[0] === previous || random[0] === lastSeed) random[0] += 1;
    lastSeed = random[0];
    return lastSeed;
  }

  function questions(grade, number, seed, options) {
    return root.KojaSantaContent.questions(gradeNumber(grade), lessonNumber(number), seed, options);
  }

  function usesVersionedScale(grade, number) {
    return gradeNumber(grade) === 4 && [7, 9].includes(lessonNumber(number));
  }

  function legacyQuestions(grade, number, savedRun) {
    const { scaleVersion = 0 } = savedRun;
    return usesVersionedScale(grade, number) && (scaleVersion === 0 || scaleVersion === 1)
      ? questions(grade, number, savedRun.seed, { legacyScale: scaleVersion })
      : null;
  }

  function total(grade, number) {
    const content = root.KojaSantaContent;
    return content?.questionCount?.(gradeNumber(grade), lessonNumber(number))
      ?? content?.questions(gradeNumber(grade), lessonNumber(number), 0).length
      ?? 0;
  }

  function readWeightAnswer(question, answer) {
    const maximums = question?.buildWeight?.maximums;
    if (maximums?.length !== 2 || typeof answer !== "string" || !/^\d+:\d+$/.test(answer)) return null;
    const counts = answer.split(":").map(Number);
    return counts.every((count, index) => Number.isSafeInteger(count) && count <= maximums[index]) ? counts : null;
  }

  function readSubtractionAnswer(answer) {
    if (typeof answer !== "string" || !/^[0-9]{0,2}:[0-9]{0,2}:[0-9]{0,2}$/.test(answer)) return null;
    return answer.split(":");
  }

  function tidySubtractionAnswer(answer, [start, falling]) {
    if (readSubtractionAnswer(answer)) return answer;
    if (!/^[+-]?[0-9]+$/.test(answer)) return "";
    const result = Number(answer);
    return result >= 0 && result <= 99 ? `${start}:${falling}:${result}` : "";
  }

  function chimneySelection({ exits, pick }, answer) {
    if (!answer) return [];
    const selected = answer.split(",");
    if (selected.length > pick || new Set(selected).size !== selected.length
      || selected.some(value => !exits.some(exit => exit.value === value))) return [];
    return selected.sort();
  }

  function hasAnswer(question, value) {
    if (typeof value !== "string" && !Number.isSafeInteger(value)) return false;
    const answer = String(value).trim();
    if (!answer) return false;
    if (question.chimneys) return chimneySelection(question.chimneys, answer).length === question.chimneys.pick;
    if (question.subtraction) return Boolean(readSubtractionAnswer(answer)?.every(Boolean));
    if (question.choices) return question.choices.some(choice => String(choice.value) === answer);
    return typeof question.answer !== "number" || (/^[+-]?\d+$/.test(answer) && Number.isSafeInteger(Number(answer)));
  }

  function tidyAnswers(answers, set, legacySet) {
    return set.map((question, index) => {
      const value = answers?.[index];
      const answer = (typeof value === "string" || Number.isSafeInteger(value))
        ? String(value).trim().slice(0, 80)
        : "";
      if (question.chimneys) return chimneySelection(question.chimneys, answer).join(",");
      if (question.subtraction) return tidySubtractionAnswer(answer, question.subtraction);
      if (question.sackReading && legacySet) {
        const previousQuestion = legacySet[index];
        return previousQuestion && isCorrect(previousQuestion, answer) ? String(question.answer) : "";
      }
      return answer;
    });
  }

  function isCorrect(question, answer) {
    if (!answer) return false;
    if (question.chimneys) {
      const selection = chimneySelection(question.chimneys, answer);
      return selection.length === question.chimneys.pick && selection.join(",") === String(question.answer);
    }
    if (question.subtraction) {
      const fields = readSubtractionAnswer(answer);
      return Boolean(fields?.every((value, index) => value !== "" && Number(value) === question.subtraction[index]));
    }
    if (question.buildWeight) {
      const counts = readWeightAnswer(question, answer);
      return Boolean(counts && counts[0] * 500 + counts[1] * 100 === question.answer);
    }
    return typeof question.answer === "number" && !question.choices
      ? /^[+-]?\d+$/.test(answer) && Number(answer) === question.answer
      : answer === String(question.answer);
  }

  function score(set, answers) {
    return set.reduce((count, question, index) => count + Number(isCorrect(question, answers[index])), 0);
  }

  function attemptCount(value) {
    return Number.isSafeInteger(value) && value > 0 ? Math.min(value, 1_000_000) : 0;
  }

  function coinsForAttempt(attempt) {
    return Math.max(6, 36 - attempt * 6);
  }

  function bestRecord(grade, number, lesson) {
    const record = lesson?.bestRecord;
    const attempt = attemptCount(record?.attempt);
    if (!validSeed(record?.seed) || !Array.isArray(record.answers) || !attempt) return null;
    const set = legacyQuestions(grade, number, record) || questions(grade, number, record.seed);
    const correct = score(set, tidyAnswers(record.answers, set));
    return { seed: record.seed, attempt, correct, total: set.length };
  }

  function progressFor(grade, number, lesson) {
    const record = bestRecord(grade, number, lesson);
    return {
      best: record?.correct || 0,
      coins: record && record.total > 0 && record.correct === record.total ? coinsForAttempt(record.attempt) : 0,
      attempts: attemptCount(lesson?.attempts),
    };
  }

  function progress(grade, number) {
    if (!total(grade, number)) return { best: 0, coins: 0, attempts: 0 };
    const save = stored(grade);
    return progressFor(grade, number, save.status === "grown" ? save.lessons[number] : null);
  }

  function submittedAnswers(draft) {
    if (Array.isArray(draft.lastSubmission)) return draft.lastSubmission;
    return draft.phase === "result" && Array.isArray(draft.answers) ? draft.answers : null;
  }

  function visibleRun(grade, number, lesson) {
    const draft = lesson?.draft;
    if (!validSeed(draft?.seed)) return null;
    const set = questions(grade, number, draft.seed);
    const legacySet = legacyQuestions(grade, number, draft);
    const answers = tidyAnswers(draft.answers, set, legacySet);
    const submission = submittedAnswers(draft);
    const lastScore = submission ? score(set, tidyAnswers(submission, set, legacySet)) : null;
    const savedPhase = ["answer", "review", "result"].includes(draft.phase) ? draft.phase : "answer";
    const reopenPartial = savedPhase === "result" && lastScore !== set.length;
    return {
      seed: draft.seed,
      answers,
      checked: answers.map((answer, index) => !reopenPartial && hasAnswer(set[index], answer) && draft.checked?.[index] === true),
      phase: reopenPartial ? "review" : savedPhase,
      lastScore,
      ...progressFor(grade, number, lesson),
    };
  }

  function blankLesson(grade, number, save) {
    const lesson = save.lessons[number];
    const seed = freshSeed(lesson?.draft?.seed);
    const total = questions(grade, number, seed).length;
    save.lessons[number] = {
      ...lesson,
      draft: {
        seed,
        answers: Array(total).fill(""),
        checked: Array(total).fill(false),
        phase: "answer",
        ...(usesVersionedScale(grade, number) && scaleSaveFields),
      },
    };
    return write(grade, save) ? visibleRun(grade, number, save.lessons[number]) : null;
  }

  function getLesson(grade, number) {
    if (!total(grade, number)) return null;
    const save = stored(grade);
    if (save.status !== "grown") return null;
    return visibleRun(grade, number, save.lessons[number]) || blankLesson(grade, number, save);
  }

  function newLesson(grade, number) {
    if (!total(grade, number)) return null;
    const save = stored(grade);
    return save.status === "grown" ? blankLesson(grade, number, save) : null;
  }

  function update(grade, number, run, submit) {
    if (!total(grade, number)) return null;
    const save = stored(grade);
    if (save.status !== "grown") return null;
    const lesson = save.lessons[number];
    const previous = visibleRun(grade, number, lesson);
    if (!previous || previous.seed !== run?.seed) return null;

    const set = questions(grade, number, run.seed);
    const answers = tidyAnswers(run.answers, set);
    const checked = answers.map((answer, index) => hasAnswer(set[index], answer) && run.checked?.[index] === true);
    let phase = run.phase === "review" ? "review" : "answer";
    const previousSubmission = submittedAnswers(lesson.draft);
    const version = usesVersionedScale(grade, number) ? scaleSaveFields : {};
    let lastSubmission = previousSubmission
      ? tidyAnswers(previousSubmission, set, legacyQuestions(grade, number, lesson.draft))
      : null;
    if (submit) {
      if (previous.phase !== "review" || !set.length || !checked.every(Boolean)) return null;
      lesson.attempts = attemptCount(previous.attempts + 1);
      const correct = score(set, answers);
      phase = correct === set.length ? "result" : "review";
      if (phase === "review") checked.fill(false);
      lastSubmission = answers;
      if (correct > previous.best) {
        lesson.bestRecord = { seed: run.seed, answers, attempt: lesson.attempts, ...version };
      }
    }
    lesson.draft = { seed: run.seed, answers, checked, phase, lastSubmission, ...version };
    return write(grade, save) ? visibleRun(grade, number, lesson) : null;
  }

  function earned(grade, raw) {
    const save = read(raw);
    if (!gradeNumber(grade) || save.status !== "grown") return [];
    const lessons = root.KojaSantaContent.lessons(gradeNumber(grade));
    return lessons.flatMap(({ number }) => {
      const record = bestRecord(grade, number, save.lessons[number]);
      const levelId = "santa-" + number;
      if (!record?.total || record.correct !== record.total) return [];
      const { seed, attempt } = record;
      return [{ key: levelId, levelId, token: levelId + ":" + seed, kind: "mastery", seed, attempt, coins: coinsForAttempt(attempt) }];
    });
  }

  root.KojaSantaSeason = Object.freeze({
    key,
    earned,
    hasAnswer,
    readSubtractionAnswer,
    status: (grade) => stored(grade).status,
    deliver: (grade) => changeStatus(grade, "waiting", "gift"),
    openGift: (grade) => changeStatus(grade, "gift", "grown"),
    position: (grade) => stored(grade).position,
    moveGift,
    progress,
    total,
    getLesson,
    newLesson,
    saveLesson: (grade, number, run) => update(grade, number, run, false),
    submit: (grade, number, run) => update(grade, number, run, true),
    url: (grade, number) => "santa.html?grade=" + (gradeNumber(grade) || 1)
      + (total(grade, number) ? "&lesson=" + lessonNumber(number) : "") + "&v=19",
  });
})(window);
