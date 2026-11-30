(() => {
  'use strict';

  const content = window.KojaSantaContent;
  const season = window.KojaSantaSeason;
  const artwork = window.KojaSantaFlower;
  const main = document.getElementById('main');
  const languagePicker = document.getElementById('santa-language');
  const languageKey = 'kojagarden.language';

  const copy = {
    en: {
      brand: 'KojaField',
      chapter: 'Poinsettia',
      grade: (grade) => 'Grade ' + grade,
      lesson: (number) => 'Lesson ' + number,
      garden: 'Gardens',
      map: 'Map',
      bonus: 'Bonus chapter',
      backToGarden: 'Garden →',
      skip: 'Skip to content',
      language: 'Language',
      navigation: 'Navigation',
      start: 'Start',
      next: 'Next level →',
      example: 'Show an example',
      exampleAnswer: 'Answer',
      playChimneys: 'Watch Santa deliver the gift',
      showRoutes: 'Show the paths',
      subtractionFields: ['Gifts at the start', 'Gifts that fell', 'Gifts left on the sleigh'],
      ready: 'Look for Santa’s gift in the winter garden.',
      plant: 'Open Santa’s gift in the garden to plant your seed.',
      unavailable: 'The chapter could not open. Try reloading the page.',
      unsaved: 'This browser could not save your answers.',
      failed: 'The answers could not be checked. Try again.',
      answerAll: (count) => 'Answer all ' + count + ' questions.',
      reviewAll: 'Check each answer, then tap ✓.',
      currentSet: 'This set',
      best: 'Best result',
      review: 'Check my work',
      submit: 'Submit',
      resubmit: 'Check again',
      reviewAnswers: 'Review answers',
      fresh: 'Fresh questions',
      freshPictures: 'Fresh pictures',
      complete: 'In bloom',
      incomplete: 'Keep growing',
      correct: (count, total) => count + ' of ' + total + ' correct.',
      checkedSet: 'You checked your whole set.',
      gardenGrew: 'Careful checking helped your garden grow.',
      checkAgain: 'Check the same answers again. Tap ✓ for each, then Check again.',
      checkedCount: (count, total) => count + ' / ' + total + ' checked',
      attempts: (count) => count === 1 ? '1 try' : count + ' tries',
      coinsEarned: 'coins earned',
      question: (number) => 'Question ' + number,
      answer: (number) => 'Answer for question ' + number,
      checked: (number) => 'I checked answer ' + number,
      help: (number) => 'Hint for question ' + number,
      hintSteps: ['Look', 'Try'],
      nextHint: 'Next hint',
    },
    hu: {
      brand: 'KojaMező',
      chapter: 'Mikulásvirág',
      grade: (grade) => grade + '. osztály',
      lesson: (number) => number + '. lecke',
      garden: 'Kertek',
      map: 'Térkép',
      bonus: 'Bónuszfejezet',
      backToGarden: 'Kert →',
      skip: 'Ugrás a tartalomhoz',
      language: 'Nyelv',
      navigation: 'Navigáció',
      start: 'Kezdés',
      next: 'Következő lecke →',
      example: 'Mutass egy példát',
      exampleAnswer: 'Megoldás',
      playChimneys: 'Mutasd, ahogy a Mikulás bedobja!',
      showRoutes: 'Mutasd az útvonalakat!',
      subtractionFields: ['Ajándékok induláskor', 'Leesett ajándékok', 'A szánon maradt ajándékok'],
      ready: 'Keresd a Mikulás ajándékát a téli kertben!',
      plant: 'Nyisd ki a Mikulás ajándékát a kertben, és ültesd el a magot!',
      unavailable: 'A fejezet nem nyílt meg. Próbáld újratölteni az oldalt!',
      unsaved: 'Ebben a böngészőben nem sikerült menteni a válaszaidat.',
      failed: 'Az ellenőrzés nem sikerült. Próbáld újra!',
      answerAll: (count) => 'Oldd meg mind a ' + count + ' feladatot.',
      reviewAll: 'Nézd át a válaszokat, majd érintsd meg a ✓ jeleket.',
      currentSet: 'Ez a feladatsor',
      best: 'Legjobb eredmény',
      review: 'Átnézem',
      submit: 'Beadás',
      resubmit: 'Újra ellenőrzöm',
      reviewAnswers: 'Válaszok átnézése',
      fresh: 'Új feladatok',
      freshPictures: 'Új képek',
      complete: 'Kivirágozott!',
      incomplete: 'Gondozd tovább!',
      correct: (count, total) => total + ' feladatból ' + count + ' jó.',
      checkedSet: 'Átnézted az egész feladatsort.',
      gardenGrew: 'A figyelmes átnézéstől szebb lett a kerted.',
      checkAgain: 'Nézd át újra ugyanezeket a válaszokat. Minden feladatnál érintsd meg a ✓ jelet, majd ellenőrizd újra.',
      checkedCount: (count, total) => count + ' / ' + total + ' átnézve',
      attempts: (count) => count + ' próbálkozás',
      coinsEarned: 'érmét kaptál',
      question: (number) => number + '. feladat',
      answer: (number) => number + '. feladat válasza',
      checked: (number) => number + '. válasz átnézve',
      help: (number) => number + '. feladat segítsége',
      hintSteps: ['Nézd meg', 'Próbáld ki'],
      nextHint: 'Következő segítség',
    },
  };
  const params = new URLSearchParams(location.search);
  const gradeValue = Number(params.get('grade'));
  const grade = [1, 2, 3, 4].includes(gradeValue) ? gradeValue : 1;
  const settings = content?.lessons(grade) || [];
  const number = Number(params.get('lesson'));
  const lesson = settings.find((setting) => setting.number === number);
  const gardenUrl = 'index.html#garden-' + grade;
  const hints = new Map();
  let language = document.documentElement.lang === 'hu' ? 'hu' : 'en';
  let words = copy[language];
  let run;
  let questionSeed;
  let questions = [];
  let exampleOpen = false;
  let chapterMap;

  function local(value) {
    return value?.[language] ?? value?.en ?? '';
  }

  function element(tag, className, label) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (label) node.textContent = label;
    return node;
  }

  function link(label, href, className) {
    const node = element('a', className, label);
    node.href = href;
    return node;
  }

  function button(label, className, click) {
    const node = element('button', className, label);
    node.type = 'button';
    if (click) node.addEventListener('click', click);
    return node;
  }

  function art(markup, className, hidden = false) {
    const node = element(className === 'santa-choice-art' ? 'span' : 'div', className);
    node.innerHTML = markup;
    if (hidden) node.setAttribute('aria-hidden', 'true');
    return node;
  }

  function fillPlant(node, total, open) {
    node.innerHTML = '<svg class="santa-plant" viewBox="0 0 120 135" aria-hidden="true">' +
      '<ellipse cx="60" cy="124" rx="23" ry="3" fill="#688250" opacity=".13"/>' +
      window.TideBush.beanSprig({ x: 60, y: 47, scale: 1.75 }) +
      artwork.flower({ total, open }) + '</svg>';
    const head = node.querySelector('.santa-flower');
    head.setAttribute('x', '25');
    head.setAttribute('y', '4');
    head.setAttribute('width', '70');
    head.setAttribute('height', '70');
  }

  function lessonUrl(number) {
    return season?.url(grade, number) || 'santa.html?grade=' + grade;
  }

  function heading(backLabel, backHref, title, locationLabel) {
    const area = element('header');
    const top = element('div', 'play-top');
    top.append(
      link('← ' + backLabel, backHref, 'back-button santa-back'),
      element('span', 'level-skill lesson-location', locationLabel)
    );
    const titleRow = element('div', 'play-heading');
    titleRow.append(element('h1', '', title));
    area.append(top, titleRow);
    return area;
  }

  function render() {
    words = copy[language];
    const title = local(content?.chapter) || words.chapter;
    document.documentElement.lang = language;
    document.title = words.brand + ' · ' + (lesson ? local(lesson.title) : title);
    languagePicker.value = language;
    document.getElementById('santa-brand').textContent = words.brand;
    const brand = document.getElementById('santa-home');
    brand.href = gardenUrl;
    brand.setAttribute('aria-label', words.garden);
    const gardenLink = document.getElementById('santa-garden-link');
    gardenLink.href = gardenUrl;
    gardenLink.textContent = '← ' + words.garden;
    const mapLink = document.getElementById('santa-map-link');
    mapLink.href = lessonUrl();
    mapLink.textContent = words.map;
    const nav = document.getElementById('santa-nav');
    nav.setAttribute('aria-label', words.navigation);
    nav.hidden = false;
    document.getElementById('santa-language-label').textContent = words.language;
    const skip = document.getElementById('santa-skip');
    skip.textContent = words.skip;
    skip.hidden = false;
    main.replaceChildren();
    chapterMap = null;
    const status = season?.status(grade);
    if (!content || !season || (!status && !settings.length)) {
      renderMessage(title, words.unavailable);
    } else if (status !== 'grown') {
      renderMessage(title, status === 'gift' ? words.plant : words.ready);
    } else if (lesson) {
      if (!run) run = season.getLesson(grade, number);
      if (run) renderWorkbook(title);
      else renderMessage(title, words.unavailable);
    } else {
      renderChapter(title);
    }
  }

  function renderMessage(title, message) {
    main.append(
      heading(words.garden, gardenUrl, title, words.grade(grade)),
      element('p', 'santa-message', message)
    );
  }

  function renderChapter(title) {
    const rows = settings.map((setting) => {
      const progress = season.progress(grade, setting.number);
      const total = season.total(grade, setting.number);
      return { ...setting, best: progress.best, total, completed: progress.best === total };
    });
    const next = rows.find((row) => !row.completed);
    const view = element('section', 'prob-view santa-chapter-view');
    view.dataset.grade = String(grade);
    const heading = element('div', 'journey-heading');
    heading.append(
      element('h1', '', words.grade(grade)),
      element('span', 'field-count', rows.filter((row) => row.completed).length + ' / ' + rows.length)
    );
    const panel = element('section', 'world-panel santa-world');
    const panelHeader = element('div', 'world-heading');
    const panelTitle = element('div');
    panelTitle.append(element('span', 'world-kicker', words.bonus), element('h2', '', title));
    panelHeader.append(panelTitle);
    const field = element('div', 'world-map');
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    path.setAttribute('aria-hidden', 'true');
    const grid = element('div', 'g3-stops prob-chapter-stops santa-chapter-grid');
    grid.style.setProperty('--prob-stop-count', rows.length > 6 ? Math.ceil(rows.length / 2) : rows.length);
    grid.style.setProperty('--prob-compact-stop-count', Math.min(3, Math.ceil(rows.length / 2)));

    for (const row of rows) {
      const stop = element('article', 'g3-level-stop');
      stop.dataset.completed = String(row.completed);
      stop.dataset.current = String(row === next);
      stop.dataset.upcoming = String(!row.completed && row !== next);
      const tile = link('', lessonUrl(row.number), 'g3-level santa-chapter-card');
      const title = local(row.title);
      tile.setAttribute('aria-label', words.lesson(row.ordinal) + ' · ' + title + ' · ' + row.best + ' / ' + row.total);

      const flower = element('span', 'g3-level-art santa-bloom');
      flower.setAttribute('aria-hidden', 'true');
      fillPlant(flower, row.total, row.best);

      const info = element('span', 'g3-level-info');
      const example = content.example(grade, row.number);
      const preview = element('span', 'g3-preview santa-chapter-preview');
      preview.setAttribute('aria-hidden', 'true');
      const sample = element('span', 'lesson-example');
      const previewArt = example?.preview || example?.visual || row.preview;
      if (previewArt) sample.innerHTML = previewArt;
      else sample.textContent = local(example?.prompt);
      preview.append(sample);
      info.append(
        element('span', 'g3-level-number', String(row.ordinal)),
        element('strong', '', title),
        preview,
        element('span', 'g3-level-status', row.completed ? '✓' : row === next ? '↗' : '→')
      );
      tile.append(flower, info);
      if (row === next) tile.append(element('span', 'button primary g3-level-start', words.start + ' →'));
      stop.append(tile);
      grid.append(stop);
    }
    field.append(path, grid);
    panel.append(panelHeader, field);
    view.append(panel);
    main.append(heading, view);
    chapterMap = { field, grid, path };
    requestAnimationFrame(drawChapterPath);
  }

  function drawChapterPath() {
    if (!chapterMap) return;
    const { field, grid, path } = chapterMap;
    window.TideBush.drawPath(field, grid, path);
  }

  function currentQuestions() {
    if (questionSeed !== run.seed) {
      questionSeed = run.seed;
      questions = content.questions(grade, number, run.seed);
    }
    return questions;
  }

  function showExample() {
    const question = content.example(grade, number);
    if (!question) return null;
    const details = element('details', 'learn-panel santa-example');
    details.open = exampleOpen;
    details.addEventListener('toggle', () => { exampleOpen = details.open; });
    details.append(element('summary', '', words.example));
    const example = element('div', 'learn-content prob-example santa-example-body');
    if (question.examplePanels) {
      const panels = element('div', 'santa-example-panels');
      for (const panel of question.examplePanels) {
        const figure = element('figure', 'santa-example-panel');
        figure.append(art(panel.visual, 'santa-task-art'), element('figcaption', '', local(panel.label)));
        panels.append(figure);
      }
      example.append(panels);
    } else {
      const drawing = addQuestion(example, question);
      if (drawing && question.chimneyDemo?.length) addChimneyPlayback(example, drawing, question.chimneyDemo);
    }
    if (question.explanation && local(question.explanation)) {
      example.append(element('p', 'santa-example-explanation', local(question.explanation)));
    }
    if (!question.chimneys && !question.examplePanels) {
      const matching = question.choices?.find((choice) => String(choice.value) === String(question.answer));
      const answer = element('div', 'santa-example-answer');
      const subtraction = question.subtraction;
      const answerText = subtraction
        ? subtraction[0] + ' − ' + subtraction[1] + ' = ' + subtraction[2]
        : local(matching?.label) || String(question.answer);
      answer.append(element('span', '', words.exampleAnswer));
      if (matching?.visual) {
        const picture = art(matching.visual, 'santa-choice-art', true);
        answer.append(element('span', 'sr-only', answerText), picture);
      } else {
        const unit = matching ? '' : local(question.unit);
        answer.append(element('strong', '', unit ? answerText + ' ' + unit : answerText));
      }
      example.append(answer);
    }
    details.append(example);
    return details;
  }

  function addQuestion(node, question) {
    const prompt = local(question.prompt);
    if (prompt) node.append(element('p', 'g3-task-question santa-task-prompt', prompt));
    if (question.visual) {
      const drawing = art(question.visual, 'santa-task-art');
      const label = local(question.visualLabel);
      if (label) {
        drawing.setAttribute('role', 'img');
        drawing.setAttribute('aria-label', label);
      }
      node.append(drawing);
      return drawing;
    }
    return null;
  }

  function addChimneyPlayback(example, drawing, routeIds) {
    const svg = drawing.querySelector('svg');
    const paths = routeIds.map(id => svg?.querySelector('[data-santa-chimney-route="' + id + '"]')).filter(Boolean);
    if (!paths.length) return;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const santa = svg.querySelector('[data-santa-chimney-santa]');
    const handGift = santa?.querySelector('[data-santa-chimney-hand-gift]');
    const roofY = Number(santa?.dataset.y);
    let santaX = Number(santa?.dataset.x);
    const player = button(motion.matches ? words.showRoutes : words.playChimneys, 'button quiet santa-chimney-play', () => {
      if (motion.matches) {
        const active = player.getAttribute('aria-pressed') !== 'true';
        player.setAttribute('aria-pressed', String(active));
        for (const path of paths) path.classList.toggle('santa-chimney-running', active);
        return;
      }

      const marker = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      marker.setAttribute('aria-hidden', 'true');
      marker.setAttribute('data-santa-chimney-marker', '');
      marker.innerHTML = window.KojaSantaChimneys.giftIcon();
      player.disabled = true;
      let index = 0;
      let start;
      let route = nextRoute();

      function nextRoute() {
        const path = paths[index];
        const [from, to] = [santaX, path.getPointAtLength(0).x - 18];
        const steps = Math.max(2, Math.round(Math.abs(to - from) / 19));
        const walk = santa ? Math.min(690, 160 + steps * 75) : 0;
        return { path, from, to, walk, steps, length: path.getTotalLength() };
      }

      function walkSanta(progress) {
        if (!santa) return;
        const x = route.from + (route.to - route.from) * progress;
        const step = Math.abs(Math.sin(progress * Math.PI * route.steps)) * 1.3;
        const facing = progress < 1 && route.to < route.from ? -1 : 1;
        santa.setAttribute('transform', 'translate(' + x + ' ' + (roofY - step) + ') scale(' + facing + ' 1)');
      }

      function frame(time) {
        if (!svg.isConnected) return;
        start ??= time;
        const elapsed = time - start;
        if (elapsed < route.walk) {
          walkSanta(elapsed / route.walk);
        } else {
          if (!marker.parentNode) {
            walkSanta(1);
            santaX = route.to;
            route.path.classList.add('santa-chimney-running');
            handGift?.setAttribute('visibility', 'hidden');
            svg.append(marker);
          }
          const slide = 710;
          const travel = elapsed - route.walk;
          const point = route.path.getPointAtLength(route.length * Math.min(1, travel / slide));
          marker.setAttribute('transform', 'translate(' + point.x + ' ' + point.y + ')');
          if (travel >= slide + 150) {
            route.path.classList.remove('santa-chimney-running');
            marker.remove();
            handGift?.removeAttribute('visibility');
            if (++index === paths.length) {
              player.disabled = false;
              return;
            }
            start = time;
            route = nextRoute();
          }
        }
        requestAnimationFrame(frame);
      }
      requestAnimationFrame(frame);
    });
    if (motion.matches) player.setAttribute('aria-pressed', 'false');
    example.append(player);
  }

  function addChimneyControls(drawing, question, isResult, setAnswer) {
    const { exits, pick } = question.chimneys;
    const svg = drawing.querySelector('svg');
    const figure = element('div', 'santa-chimney-figure');
    const label = drawing.getAttribute('aria-label');
    drawing.removeAttribute('role');
    drawing.removeAttribute('aria-label');
    if (label) {
      svg.removeAttribute('aria-hidden');
      svg.setAttribute('role', 'img');
      svg.setAttribute('aria-label', label);
    }
    svg.querySelectorAll('[data-santa-chimney-fireplace]').forEach(node => node.remove());
    figure.append(svg);
    drawing.append(figure);

    let selected = [];
    const controls = exits.map(({ value, label, x, y }) => {
      const slot = button('', 'santa-chimney-slot', () => {
        const next = selected.includes(value) ? selected.filter(item => item !== value)
          : pick === 1 ? [value] : [...selected, value];
        if (next.length <= pick) setAnswer(next.sort().join(','));
      });
      slot.setAttribute('aria-label', local(label));
      slot.style.left = x + '%';
      slot.style.top = y + '%';
      slot.value = value;
      slot.setAttribute('aria-pressed', 'false');
      slot.innerHTML = window.KojaSantaChimneys.fireplaceIcon(value);
      const iconWidth = slot.querySelector('svg').viewBox.baseVal.width;
      slot.style.width = (100 * iconWidth / svg.viewBox.baseVal.width) + '%';
      figure.append(slot);
      return slot;
    });
    return answer => {
      selected = answer ? answer.split(',') : [];
      for (const slot of controls) {
        const placed = selected.includes(slot.value);
        if (slot.getAttribute('aria-pressed') !== String(placed)) {
          slot.setAttribute('aria-pressed', String(placed));
          slot.innerHTML = window.KojaSantaChimneys.fireplaceIcon(slot.value, { placed });
        }
        slot.disabled = isResult || (pick > 1 && selected.length === pick && !placed);
      }
    };
  }

  function addSubtractionFields(body, isResult, setAnswer) {
    const calculation = element('div', 'g3-field santa-subtraction-fields');
    const fields = words.subtractionFields.map(label => {
      const field = element('input', 'santa-answer-input');
      field.type = 'text';
      field.inputMode = 'numeric';
      field.maxLength = 2;
      field.autocomplete = 'off';
      field.readOnly = isResult;
      field.setAttribute('aria-label', label);
      field.addEventListener('input', () => {
        field.value = field.value.replace(/[^0-9]/g, '').slice(0, 2);
        setAnswer(fields.map(input => input.value).join(':'));
      });
      return field;
    });
    calculation.append(fields[0], element('span', '', '−'), fields[1], element('span', '', '='), fields[2]);
    body.append(calculation);
    return answer => {
      const parts = season.readSubtractionAnswer(answer) || ['', '', ''];
      fields.forEach((field, index) => {
        if (field.value !== parts[index]) field.value = parts[index];
      });
    };
  }

  function hintControl(question, index) {
    const state = hints.get(index) || { visible: false, depth: 1 };
    hints.set(index, state);

    const toggle = button('?', 'prob-hint-button santa-hint-toggle');
    toggle.setAttribute('aria-label', words.help(index + 1));
    const panel = element('div', 'g3-hint santa-hint-panel');
    panel.id = 'santa-hint-' + (index + 1);
    toggle.setAttribute('aria-controls', panel.id);
    const steps = question.hints.map((hint, i) => {
      const step = element('div', 'santa-hint-step');
      if (local(hint.text)) {
        const text = element('p', 'help-step');
        text.append(element('strong', '', words.hintSteps[i]), element('span', '', local(hint.text)));
        step.append(text);
      }
      if (hint.visual) step.append(art(hint.visual, 'santa-task-art'));
      return step;
    });
    const next = button(words.nextHint + ' →', 'next-hint button quiet santa-hint-next', () => {
      state.depth++;
      refresh();
      if (next.hidden) panel.focus({ preventScroll: true });
    });
    panel.tabIndex = -1;
    function refresh() {
      toggle.setAttribute('aria-expanded', String(state.visible));
      panel.hidden = !state.visible;
      steps.forEach((step, i) => { step.hidden = i >= state.depth; });
      next.hidden = state.depth >= steps.length;
    }

    toggle.addEventListener('click', () => {
      state.visible = !state.visible;
      refresh();
    });
    panel.append(...steps, next);
    refresh();
    return { toggle, panel };
  }

  function resultReward() {
    let award;
    try {
      award = season.earned(grade, localStorage.getItem(season.key(grade)))
        .find((item) => item.levelId === 'santa-' + number && item.seed === run.seed && item.attempt === run.attempts);
    } catch {
      return null;
    }
    if (!award) return null;

    const reward = element('div', 'garden-reward santa-coins');
    const icon = element('span', 'garden-reward-icon');
    icon.setAttribute('aria-hidden', 'true');
    icon.innerHTML = '<svg viewBox="0 0 32 32" aria-hidden="true">' +
      '<circle cx="16" cy="17" r="13" fill="#b68c3e"/>' +
      '<circle cx="16" cy="15" r="13" fill="#e6bd5f" stroke="#ba9142" stroke-width="1.2"/>' +
      '<circle cx="16" cy="15" r="9.5" fill="#efd184" stroke="#cea34e"/>' +
      '<path d="M16 22V10M16 17Q8 17 9 10Q16 10 16 17M16 15Q23 15 23 8Q16 8 16 15" fill="#ae8e45"/>' +
      '<path d="M6 10Q9 4 16 4" fill="none" stroke="#fff0b7" stroke-width="2" stroke-linecap="round"/></svg>';
    reward.append(icon, element('strong', '', '+' + award.coins),
      element('span', '', words.coinsEarned), link(words.backToGarden, gardenUrl));
    return reward;
  }

  function renderResult(total, perfect, openReview, startFresh) {
    const firstGrade = grade === 1;
    const result = element('section', (firstGrade ? 'g1-result' : 'g3-result') + ' santa-result');
    result.setAttribute('role', 'status');
    const marker = firstGrade ? (perfect ? '✿ ' : '↺ ') : '';
    const title = element('h2', '', marker + (perfect ? words.complete : words.incomplete));
    title.tabIndex = -1;
    title.id = 'santa-result-title';
    const score = firstGrade ? run.lastScore + ' / ' + total + '.' : words.correct(run.lastScore, total);
    const feedback = perfect ? (firstGrade ? words.checkedSet : words.gardenGrew) : words.checkAgain;
    result.append(title, element('p', '', score + ' ' + feedback));
    if (perfect && run.phase === 'result') {
      const reward = resultReward();
      if (reward) result.append(reward);
    }

    const actions = element('div', firstGrade ? 'g1-result-actions' : 'result-actions');
    actions.append(button((firstGrade ? '◉ ' : '') + words.reviewAnswers,
      'button ' + (perfect ? 'quiet' : 'primary'), openReview));
    if (perfect) {
      const nextLesson = settings[settings.indexOf(lesson) + 1];
      const nextLabel = nextLesson ? words.next : (firstGrade ? '✿ ' : '') + words.backToGarden;
      actions.append(link(nextLabel, nextLesson ? lessonUrl(nextLesson.number) : gardenUrl, 'button primary'));
    } else {
      const freshLabel = firstGrade ? '↺ ' + words.freshPictures : words.fresh;
      actions.append(button(freshLabel + ' →', 'button quiet', startFresh));
    }
    actions.append(link((firstGrade ? '← ' : '') + words.map, lessonUrl(), 'button quiet'));
    result.append(actions);
    return result;
  }

  function renderWorkbook(title) {
    const tasks = currentQuestions();
    const isReview = run.phase === 'review';
    const isResult = run.phase === 'result';
    const total = tasks.length;
    const hasScore = Number.isInteger(run.lastScore);
    const perfect = run.lastScore === total;

    const view = element('section', 'prob-view santa-lesson-view');
    view.dataset.grade = String(grade);
    const lessonHeading = heading(words.map, lessonUrl(), local(lesson.title),
      [words.grade(grade), words.lesson(lesson.ordinal), title].join(' · '));
    if (perfect) {
      lessonHeading.querySelector('.play-top').append(button(words.fresh, 'button quiet prob-fresh', startFresh));
    }
    view.append(lessonHeading);
    const example = showExample();
    if (example) view.append(example);

    const layout = element('div', 'g3-play-layout prob-standard-layout');
    const workbook = element('section', 'g3-workbook santa-workbook');
    const form = element('form', 'prob-form');
    form.noValidate = true;
    const aside = element('aside', 'g3-flower-panel prob-flower-panel');
    const flowerHeading = element('div', 'flower-heading');
    const shownScore = hasScore ? run.lastScore : run.best;
    const score = element('output', 'santa-score', hasScore || shownScore ? shownScore + ' / ' + total : '—');
    flowerHeading.append(element('span', '', !hasScore && shownScore ? words.best : words.currentSet), score);
    const flower = element('div', 'prob-result-flower santa-bloom');
    flower.setAttribute('aria-hidden', 'true');
    fillPlant(flower, total, shownScore);
    aside.append(flowerHeading, flower);
    if (run.attempts > 0) aside.append(element('p', 'g3-record santa-attempts', words.attempts(run.attempts)));

    const header = element('div', 'workbook-heading santa-workbook-heading');
    const tally = element('output', 'answer-counter');
    if (isResult) header.append(button(words.reviewAnswers, 'button quiet', openReview));
    else header.append(element('p', '', isReview ? words.reviewAll : words.answerAll(total)));
    header.append(tally);

    const grid = element('div', 'g3-question-grid prob-grid santa-question-grid');
    const footer = element('div', 'workbook-footer');
    const error = element('p', 'save-note');
    error.setAttribute('role', 'status');
    const action = isReview ? (hasScore ? words.resubmit : words.submit) : words.review;
    const checkButton = element('button', 'button primary', action + (isReview ? ' ↑' : ' →'));
    checkButton.type = 'submit';
    let answered = 0;
    let checked = 0;

    function update() {
      answered = tasks.filter((question, i) => season.hasAnswer(question, run.answers[i])).length;
      checked = tasks.filter((question, i) => run.checked[i] && season.hasAnswer(question, run.answers[i])).length;
      tally.textContent = isReview ? words.checkedCount(checked, total) : answered + ' / ' + total;
      checkButton.disabled = isReview ? checked !== total : answered !== total;
    }

    function save() {
      const saved = season.saveLesson(grade, number, run);
      if (saved) run = saved;
      error.textContent = saved ? '' : words.unsaved;
      return Boolean(saved);
    }

    if (isReview) {
      function checkAll() {
        if (answered !== total || checked === total) return;
        const previous = run;
        run = { ...run, checked: tasks.map(() => true) };
        if (save()) render();
        else run = previous;
      }

      let lastTap;
      tally.addEventListener('dblclick', checkAll);
      tally.addEventListener('touchend', (event) => {
        if (event.touches.length || event.changedTouches.length !== 1) return;
        const { clientX: x, clientY: y } = event.changedTouches[0];
        const time = performance.now();
        if (lastTap && time - lastTap.time <= 350 && Math.hypot(x - lastTap.x, y - lastTap.y) <= 20) {
          event.preventDefault();
          lastTap = undefined;
          checkAll();
        } else {
          lastTap = { x, y, time };
        }
      }, { passive: false });
    }

    function openReview() {
      if (!isReview) {
        const previous = run;
        run = { ...run, phase: 'review', checked: [] };
        if (!save()) {
          run = previous;
          return;
        }
        render();
      }
      if (hasScore) main.querySelector('.santa-question-grid')?.scrollIntoView({ block: 'start', behavior: 'instant' });
      main.querySelector('.santa-answer-check')?.focus({ preventScroll: hasScore });
    }

    function startFresh() {
      const fresh = season.newLesson(grade, number);
      if (!fresh) {
        error.textContent = words.unsaved;
        return;
      }
      run = fresh;
      exampleOpen = false;
      hints.clear();
      render();
      main.querySelector('.santa-workbook-heading')?.scrollIntoView({ block: 'center' });
    }

    function renderTask(question, i) {
      const task = element('section', 'g3-question prob-task santa-task');
      if (grade === 1) task.classList.add('g1-simple-card');
      const label = element('span', 'g3-q-number', String(i + 1).padStart(2, '0'));
      label.id = 'santa-question-' + (i + 1);
      label.setAttribute('aria-label', words.question(i + 1));
      task.setAttribute('aria-labelledby', label.id);
      const body = element('div', 'santa-task-body');
      const controls = element('div', 'g3-question-tools');
      const drawing = addQuestion(body, question);
      const review = button('✓', 'santa-answer-check', () => {
        if (!season.hasAnswer(question, run.answers[i])) return;
        run.checked[i] = !run.checked[i];
        save();
        synchronize();
      });
      review.setAttribute('aria-label', words.checked(i + 1));
      review.hidden = !isReview && !isResult;
      controls.append(review);

      let selection = [];
      let field;
      let paintAnswer;
      if (question.chimneys) {
        paintAnswer = addChimneyControls(drawing, question, isResult, setAnswer);
      } else if (question.subtraction) {
        paintAnswer = addSubtractionFields(body, isResult, setAnswer);
      } else if (question.choices) {
        const firstGrade = grade === 1;
        const choiceGrid = ['g1-choice-grid', 'g2-choice-grid', 'prob-board', 'g2-choice-grid'][grade - 1];
        const choiceStyle = ['g1-choice', 'g2-choice', 'button quiet', 'g2-choice'][grade - 1];
        const choices = element('div', choiceGrid + ' santa-choices');
        choices.dataset.count = String(question.choices.length);
        if (firstGrade) choices.classList.add('g1-count-choices');
        choices.setAttribute('role', 'group');
        choices.setAttribute('aria-label', words.answer(i + 1));
        selection = question.choices.map((choice) => {
          const label = local(choice.label) || String(choice.value);
          const option = button(choice.visual || firstGrade ? '' : label, choiceStyle + ' santa-choice',
            () => setAnswer(String(choice.value)));
          if (!firstGrade) {
            option.classList.add('prob-answer');
            if (/^-?\d+$/.test(label)) option.classList.add('prob-answer-number');
          }
          option.value = String(choice.value);
          option.disabled = isResult;
          if (choice.visual) {
            option.append(art(choice.visual, 'santa-choice-art', true));
            option.setAttribute('aria-label', label);
          } else if (firstGrade) {
            option.append(element('span', 'g1-choice-text', label));
          }
          if (firstGrade) {
            const item = element('span', 'g1-choice-item');
            item.append(option);
            choices.append(item);
          } else {
            choices.append(option);
          }
          return option;
        });
        body.append(choices);
      } else {
        field = element('input', 'santa-answer-input');
        field.type = 'text';
        field.inputMode = typeof question.answer === 'number' ? 'numeric' : 'text';
        field.maxLength = 30;
        field.autocomplete = 'off';
        field.spellcheck = false;
        field.value = run.answers[i] ?? '';
        field.readOnly = isResult;
        field.setAttribute('aria-label', words.answer(i + 1));
        field.addEventListener('input', () => setAnswer(field.value));
        const answerArea = element('div', 'g3-field santa-answer-field');
        answerArea.append(field);
        if (local(question.unit)) answerArea.append(element('span', '', local(question.unit)));
        body.append(answerArea);
      }

      const hint = question.hints?.length ? hintControl(question, i) : null;
      if (hint) controls.prepend(hint.toggle);
      task.append(label, body, controls);
      if (hint) task.append(hint.panel);

      function synchronize() {
        task.classList.toggle('reviewed', Boolean(run.checked[i]));
        paintAnswer?.(run.answers[i]);
        selection.forEach((choice) => {
          choice.setAttribute('aria-pressed', String(choice.value === String(run.answers[i])));
        });
        review.setAttribute('aria-pressed', String(Boolean(run.checked[i])));
        review.disabled = isResult || !season.hasAnswer(question, run.answers[i]);
        update();
      }

      function setAnswer(answer) {
        if (isResult || String(run.answers[i]) === answer) return;
        run.answers[i] = answer;
        run.checked[i] = false;
        save();
        synchronize();
      }

      synchronize();
      return task;
    }

    tasks.forEach((question, index) => grid.append(renderTask(question, index)));
    form.append(grid);
    if (!isResult) {
      footer.append(checkButton);
      form.append(footer);
    }
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      if (isResult || answered !== total || (isReview && checked !== total)) return;
      if (!isReview) {
        openReview();
        return;
      }
      const result = season.submit(grade, number, run);
      if (!result) {
        error.textContent = words.failed;
        return;
      }
      run = result;
      render();
      const resultTitle = document.getElementById('santa-result-title');
      resultTitle?.parentElement.scrollIntoView({ block: 'center', behavior: 'instant' });
      resultTitle?.focus({ preventScroll: true });
    });

    workbook.append(header);
    if (local(lesson.instruction)) workbook.append(element('h2', 'g3-set-prompt', local(lesson.instruction)));
    workbook.append(form);
    if (hasScore) workbook.append(renderResult(total, perfect, openReview, startFresh));
    workbook.append(error);
    layout.append(workbook, aside);
    view.append(layout);
    main.append(view);
    update();
  }

  languagePicker.addEventListener('change', () => {
    language = languagePicker.value === 'hu' ? 'hu' : 'en';
    try {
      localStorage.setItem(languageKey, language);
    } catch {}
    render();
  });
  window.addEventListener('resize', drawChapterPath);
  render();
  document.body.dataset.santaReady = 'true';
})();
