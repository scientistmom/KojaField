(function (root) {
  "use strict";

  const words = (en, hu) => ({ en, hu });
  const holidays = {
    6: words("St Nicholas Day", "Mikulásig"),
    24: words("Christmas Eve", "karácsonyig"),
  };
  const dateEndings = [
    "je", "a", "a", "e", "e", "a", "e", "a", "e", "e",
    "e", "e", "a", "e", "e", "a", "e", "a", "e", "a",
    "e", "e", "a", "e", "e", "a", "e", "a", "e", "a",
  ];
  const title = words("Counting down on the calendar", "Visszaszámlálás a naptárban");
  const colors = {
    ink: "#41684f", line: "#a7b38e", paper: "#fffdf5",
    start: "#f2e4b9", startEdge: "#bb9b4c",
    step: "#d5e6d0", dot: "#6c9fa8",
    holiday: "#f9eadc", holidayEdge: "#a66a63",
  };
  const cellWidth = 38, cellHeight = 36, columnPitch = 42, rowPitch = 41;
  const boots = '<path d="M1 1h6v6h3q2 0 2 2v2H1z" fill="#ad565e"/>' +
    '<path d="M1 2h6M1 10h10" fill="none" stroke="#f5dc9c" stroke-width="1.4"/>';
  const tree = '<path d="M6 0 1 6h3l-4 4h12L8 6h3z" fill="#4c815d"/>' +
    '<path d="M6 10v2" stroke="#8e604b" stroke-width="2"/>';

  function range(first, last) {
    return Array.from({ length: last - first + 1 }, (_, index) => first + index);
  }

  function dayOfMonth(day) {
    return day <= 0 ? day + 30 : day;
  }

  function dateLabel(day) {
    const date = dayOfMonth(day);
    return day <= 0
      ? words("November " + date, "november " + date + "-" + dateEndings[date - 1])
      : words("December " + date, "december " + date + "-" + dateEndings[date - 1]);
  }

  function svg(width, height, drawing) {
    return '<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" ' +
      'font-family="inherit" text-anchor="middle" data-model="santa-calendar" width="' + width + '" height="' + height +
      '" viewBox="0 0 ' + width + ' ' + height + '" style="display:block;max-width:100%;max-height:none;height:auto;margin-inline:auto">' +
      drawing + "</svg>";
  }

  function text(x, y, value, size = 19, weight = 500) {
    return `<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" fill="${colors.ink}">${value}</text>`;
  }

  function tile(x, y, day, start, finish, step) {
    const isToday = day === start;
    const isHoliday = day === finish;
    const isCounted = step === 1 && day === start + 1 || step === 2 && day > start && day <= finish;
    const fill = isCounted ? colors.step : isHoliday ? colors.holiday : colors.paper;
    const edge = isHoliday ? colors.holidayEdge : colors.line;
    const circle = isToday ? `<circle cx="19" cy="18" r="15" fill="${colors.start}" stroke="${colors.startEdge}" stroke-width="2"/>` : "";
    const picture = isHoliday ? '<g transform="translate(25 3) scale(.78)">' + (finish === 6 ? boots : tree) + "</g>" : "";
    const dot = isCounted ? `<circle cx="32" cy="30" r="3" fill="${colors.dot}" data-calendar-step="${day - start}"/>` : "";
    return '<g transform="translate(' + x + ' ' + y + ')" data-santa-day="' + day +
      '" data-santa-date-state="' + (isToday ? "today" : isHoliday ? "holiday" : "day") + '">' +
      `<rect width="${cellWidth}" height="${cellHeight}" rx="7" fill="${fill}" stroke="${edge}" stroke-width="${isHoliday ? 2 : 1}"/>` +
      circle + text(19, 25, dayOfMonth(day), 19, isToday || isHoliday ? 700 : 500) +
      picture + dot + "</g>";
  }

  function detailLine(start, finish) {
    return start <= 0
      ? "(30 − " + dayOfMonth(start) + ") + " + finish + " = ?"
      : finish + " − " + start + " = ?";
  }

  function monthGrid(width, top, month, days, columns, start, finish, step) {
    const left = (width - (columns - 1) * columnPitch - cellWidth) / 2;
    const label = text(width / 2, top + 18, month, 17, 650);
    const cells = days.map((day, index) => tile(
      left + index % columns * columnPitch,
      top + 28 + Math.floor(index / columns) * rowPitch,
      day, start, finish, step,
    ));
    return {
      height: 28 + Math.ceil(days.length / columns) * rowPitch,
      drawing: label + cells.join(""),
    };
  }

  function calendar(grade, start, finish, step = 0) {
    const width = 320;
    const days = grade === 1 ? range(start, finish) : range(1, start <= 0 ? Math.ceil(finish / 7) * 7 : 31);
    const columns = grade === 1 && days.length > 7 ? 4 : Math.min(days.length, 7);
    const november = start <= 0 ? monthGrid(width, 0, "Nov.", range(-6, 0), 7, start, finish, step) : null;
    const spacing = november ? 6 : 0;
    const december = monthGrid(width, (november?.height ?? 0) + spacing, "Dec.", days, columns, start, finish, step);
    const height = (november?.height ?? 0) + spacing + december.height;
    const showEquation = step === 2 && grade >= 3 && start !== 0;
    const equation = showEquation ? text(width / 2, height + 21, detailLine(start, finish), 19, 650) : "";
    return svg(width, height + (showEquation ? 34 : 0), (november?.drawing ?? "") + december.drawing + equation);
  }

  function preview(start, finish) {
    return svg(116, 42, tile(2, 3, start, start, finish, 0) +
      text(58, 28, "→", 20, 650) + tile(76, 3, finish, start, finish, 0));
  }

  function choices(answer, start, finish) {
    const first = Math.max(0, answer - (Math.abs(start) + finish) % 3);
    return range(first, first + 2).map(value => ({ value, label: words(String(value), String(value)) }));
  }

  const firstHint = words(
    "Start at the circled date. The next square is one sleep away.",
    "A mai napot bekarikáztuk. Holnapig egyet kell aludni."
  );

  function secondHint(grade, start) {
    if (start === 0) {
      return words(
        "Start at December 1. Count the green squares through the holiday.",
        "Számolj december 1-jétől az ünnepig! Minden zöld mező egy alvás."
      );
    }
    if (start <= 0) {
      return words(
        "Count the green squares in November and in December. Add the two counts.",
        "Számold meg külön a két hónap zöld mezőit! Add össze a két számot!"
      );
    }
    if (grade >= 3) {
      return words(
        "Both dates are in December. Subtract today's date from the holiday date.",
        "Mindkét dátum decemberben van. Az ünnep dátumából vond ki a mai dátumot!"
      );
    }
    return words(
      "Count the green squares, including the holiday square.",
      "Számold meg a zöld mezőket! Az ünnep mezője is számít."
    );
  }

  function question(grade, start, finish, worked) {
    const today = dateLabel(start);
    const holiday = holidays[finish];
    const answer = finish - start;
    return {
      prompt: words(
        "Today is " + today.en + ". How many sleeps until " + holiday.en + "?",
        "Ma " + today.hu + " van. Hányat kell aludni " + holiday.hu + "?"
      ),
      visual: calendar(grade, start, finish, worked ? 2 : 0),
      answer,
      choices: grade <= 2 ? choices(answer, start, finish) : undefined,
      hints: [
        { text: firstHint, visual: calendar(grade, start, finish, 1) },
        { text: secondHint(grade, start), visual: calendar(grade, start, finish, 2) },
      ],
    };
  }

  const configurations = [
    {
      nicholas: range(1, 5),
      christmas: range(17, 23),
      worked: [20, 24],
      explanation: words(
        "Count the green squares for December 21, 22, 23 and 24. Four sleeps until Christmas Eve.",
        "Számold meg a zöld mezőket 21-től 24-ig! Négyet kell aludni karácsonyig."
      ),
    },
    {
      nicholas: range(1, 5),
      christmas: [10, 12, 15, 17, 19, 21, 23],
      worked: [3, 6],
      explanation: words(
        "Count December 4, 5 and 6. Three sleeps until St Nicholas Day.",
        "Számold meg a zöld mezőket 4-től 6-ig! Hármat kell aludni Mikulásig."
      ),
    },
    {
      nicholas: range(1, 5),
      christmas: [1, 4, 7, 12, 15, 19, 23],
      worked: [9, 24],
      explanation: words(
        "The tree marks December 24. From December 9 to Christmas Eve, 24 − 9 = 15 sleeps.",
        "A fa december 24-ét jelöli. 24 − 9 = 15, tehát tizenötöt kell aludni karácsonyig."
      ),
    },
    {
      nicholas: range(-6, 0),
      christmas: [-6, -4, -2, 0, 1, 7, 12],
      worked: [-1, 6],
      explanation: words(
        "One green square in November and six in December. 1 + 6 = 7 sleeps until St Nicholas Day.",
        "Novemberben egy, decemberben hat zöld mező van. 1 + 6 = 7, tehát hetet kell aludni Mikulásig."
      ),
    },
  ];

  function lesson(grade) {
    const number = Number(grade);
    const setting = configurations[number - 1];
    if (!setting) return null;
    const { nicholas, christmas, worked, explanation } = setting;
    const variants = [...nicholas.map(day => [day, 6]), ...christmas.map(day => [day, 24])]
      .filter(([from, to]) => from !== worked[0] || to !== worked[1]);
    return {
      title, instruction: words("", ""), variants, worked, explanation, preview,
      make: (start, finish) => question(number, start, finish, start === worked[0] && finish === worked[1]),
    };
  }

  root.KojaSantaCalendar = Object.freeze({ lesson });
})(window);
