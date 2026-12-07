(function (root) {
  "use strict";

  const directions = ["N", "E", "S", "W"];
  const offsets = [[0, -1], [1, 0], [0, 1], [-1, 0]];
  const moves = ["F", "L", "R"];
  const turns = ["L", "R"];
  const step = (count) => Array(count).fill("F");
  const repeat = (count, steps = ["F"]) => ({ repeat: count, steps });
  const directionAfter = (direction, turn) =>
    directions[(directions.indexOf(direction) + (turn === "L" ? 3 : 1)) % 4];

  const text = {
    firstStep: ["Which block takes Koja the ladybug to the star?", "Melyik lapkával jut el a csillaghoz Koja, a katica?"],
    block: ["Pick the missing block.", "Válaszd ki a hiányzó lapkát!"],
    turn: ["Pick the missing turn.", "Melyik fordulás hiányzik?"],
    finish: ["Tap the square where Koja stops.", "Koppints arra a mezőre, ahol Koja megáll!"],
    count: ["Pick the repeat that fits the path.", "Válaszd ki, hányszor ismételjen Koja!"],
    fix: ["Replace the wrong block.", "Cseréld ki a hibás lapkát!"],
  };

  const hints = {
    start: [
      ["Look at Koja's head. It shows where Koja is facing.", "Nézd meg, merre mutat Koja feje!"],
      ["↑ moves Koja one square that way. A curved arrow turns Koja in place.", "Az ↑ egy mezőt léptet arra. Az íves nyílnál Koja csak elfordul."],
    ],
    face: [
      ["Look where Koja is facing. Where is the star?", "Nézd meg, merre néz Koja! Hol van a csillag?"],
      ["Turn Koja toward the star without changing squares. Then ↑ can take Koja there.", "Fordítsd Koját a csillag felé ugyanazon a mezőn! Utána az ↑ odalépteti."],
    ],
    predict: [
      ["Put your finger on Koja's starting square.", "Tedd az ujjad Koja kezdőmezőjére!"],
      ["At every ↑, move one square in the direction Koja faces. Tap the last square.", "Minden ↑-nál lépj egy mezőt arra, amerre Koja néz! Koppints arra a mezőre, ahová eljutottál!"],
    ],
    predictTurn: [
      ["Read the tiles from left to right. Start on Koja's square.", "Balról jobbra haladj a lapkákon! Koja mezőjéről indulj!"],
      ["At a curved arrow, change direction on the same square. Take a step only at ↑.", "Az íves nyílnál ugyanazon a mezőn fordulj! Csak az ↑-nál lépj egyet!"],
    ],
    gap: [
      ["Follow the filled blocks until the empty tile.", "Kövesd a kirakott lapkákat az üres helyig!"],
      ["Is the next square straight ahead? Then step. If the path bends, turn first.", "A következő mező egyenesen előtted van? Akkor lépj! Ha kanyarodik az ösvény, előbb fordulj el!"],
    ],
    repair: [
      ["Follow the blocks up to the crossed-out tile.", "Kövesd a lapkákat az áthúzott lapkáig!"],
      ["Try that old move on the map with your finger. Which block would keep Koja on the path?", "Próbáld ki az áthúzott mozdulatot az ujjaddal! Melyik lapkával maradna Koja az ösvényen?"],
    ],
    twoTurns: [
      ["Follow the tiles before the gap, using any turn already shown.", "Kövesd az üres hely előtti lapkákat! Ha ott fordulás van, azt is végezd el!"],
      ["At this corner, point the way Koja is facing. Then turn to follow the next part.", "A kanyarnál mutass arra, amerre Koja néz! Aztán fordulj az ösvény következő szakasza felé!"],
    ],
    repeat: [
      ["Count the steps from Koja to the star. Leave Koja's square out of the count.", "Számold meg a lépéseket Kojától a csillagig! Koja kezdőmezőjét ne számold bele!"],
      ["↑ makes one step. ×2 uses that arrow twice and makes two steps.", "Az ↑ egy lépés. A ×2 kétszer használja ezt a nyilat, így két lépés lesz."],
    ],
    count: [
      ["Count the squares from the first step through the star's square.", "Számold meg a mezőket az első lépéstől a csillag mezőjéig!"],
      ["There is one ↑ inside the box. Pick the number that repeats it once for each step.", "A keretben egy ↑ van. Olyan számot válassz, amennyi lépést Kojának meg kell tennie!"],
    ],
    afterRepeat: [
      ["Follow the straight part for as many steps as the repeat number says.", "Haladj egyenesen annyi lépést, amennyit az ismétlőlapka száma mutat!"],
      ["The gap is outside the repeat box. At the end of the repeated steps, find the turn Koja makes once.", "Az üres hely a kereten kívül van. A megismételt lépések után Koja egyszer fordul el. Melyik irányba?"],
    ],
    insideRepeat: [
      ["Find the first bend in the path. Start with the moves in the first copy of the box.", "Keresd meg az első kanyart az ösvényen! Kezdd a keret mozdulatainak első körével!"],
      ["Work out the turn at that first bend. Koja uses the same turn the next time through the box.", "Keresd meg az első kanyarhoz illő fordulást! A keret következő körében Koja ugyanígy fordul."],
    ],
    turn: [
      ["Follow the straight arrows until Koja reaches the corner.", "Kövesd az egyenes nyilakat, amíg Koja a kanyarhoz ér!"],
      ["Point the way Koja is facing at the corner. Now turn toward the next square.", "A kanyarnál mutass arra, amerre Koja néz! Most fordulj a következő mező felé!"],
    ],
  };

  function route(direction, stretches, width = 3, height = width) {
    const points = [[0, 0]];
    let facing = direction;
    for (const stretch of stretches) {
      if (typeof stretch === "string") {
        facing = directionAfter(facing, stretch);
      } else {
        const [dx, dy] = offsets[directions.indexOf(facing)];
        for (let i = 0; i < stretch; i++) {
          const [x, y] = points.at(-1);
          points.push([x + dx, y + dy]);
        }
      }
    }
    const xs = points.map(([x]) => x);
    const ys = points.map(([, y]) => y);
    const minX = Math.min(...xs);
    const minY = Math.min(...ys);
    const left = -minX + Math.floor((width - 1 - Math.max(...xs) + minX) / 2);
    const top = -minY + Math.floor((height - 1 - Math.max(...ys) + minY) / 2);
    const [x, y] = points.at(-1);
    return { width, height, start: [left, top, direction], goal: [left + x, top + y] };
  }

  function corner(direction, first, turn, second, width = 3, height = width) {
    const board = route(direction, [first, turn, second], width, height);
    const program = [...step(first), turn, ...step(second)];
    return { board, program };
  }

  const withHints = (task, [hint, hint2]) => ({ ...task, hint, hint2 });
  const worked = (task, en, hu) => ({ ...task, explanation: [en, hu] });

  function missing({ board, program }, index, choices, help) {
    const answer = choices.indexOf(program[index]);
    return withHints({
      boards: [board],
      program: program.map((block, position) => position === index ? "?" : block),
      choices,
      answer,
    }, help);
  }

  function missingTurn(direction, first, turn, second, width, height) {
    return missing(corner(direction, first, turn, second, width, height), first, turns, hints.turn);
  }

  const roundTheCorner = {
    title: ["Round the corner", "Kanyar az ösvényen"],
    prompt: text.turn,
    example: worked(missingTurn("N", 1, "R", 1),
      "Koja steps to the corner. ↷ turns Koja toward the star. Then ↑ takes Koja there.",
      "Koja a kanyarhoz lép. A ↷ a csillag felé fordítja, aztán az ↑ odalépteti."),
    tasks: [
      [1, "L", 1, 1],
      [2, "L", 1, 1],
      [1, "R", 1, 1],
      [2, "R", 1, 1],
      [1, "L", 2, 2],
      [1, "R", 2, 0],
    ].map(([stepsBefore, turn, stepsAfter, row]) => {
      const task = missingTurn("E", stepsBefore, turn, stepsAfter);
      const [board] = task.boards;
      board.start = [0, row, "E"];
      board.goal = [stepsBefore, row + (turn === "L" ? -stepsAfter : stepsAfter)];
      return task;
    }),
  };

  function straight(direction, distance, width = 3, height = width) {
    return { board: route(direction, [distance], width, height), program: step(distance) };
  }

  function firstStep(direction, width = 3, height = width) {
    return missing(straight(direction, 1, width, height), 0, moves, hints.start);
  }

  function predict({ board, program }, help) {
    const { goal, ...blank } = board;
    return withHints({ boards: [blank], program, target: goal }, help);
  }

  function chooseTurn(direction, turn, width, height) {
    return missing(corner(direction, 0, turn, 1, width, height), 0, turns, hints.face);
  }

  function gap(direction, first, turn, second, index, width = 3, height = width) {
    return missing(corner(direction, first, turn, second, width, height), index, moves, hints.gap);
  }

  function repair(direction, first, turn, second, index, previous, choices = moves, width) {
    return {
      ...missing(corner(direction, first, turn, second, width), index, choices, hints.repair),
      previous,
    };
  }

  function twoCorners(direction, first, second, index, width = 3, height = width) {
    return missing({
      board: route(direction, [1, first, 1, second, 1], width, height),
      program: ["F", first, "F", second, "F"],
    }, index, turns, hints.twoTurns);
  }

  const oneOrTwo = ["F", repeat(2)];
  const repeatChoices = [repeat(2), repeat(3), repeat(4)];
  const useRepeat = (direction, distance, choices, width, height, help) => missing({
    board: route(direction, [distance], width, height),
    program: [choices.find((block) => distance === (block === "F" ? 1 : block.repeat))],
  }, 0, choices, help);

  const shortRepeat = (direction, distance, width = 3, height = width) =>
    useRepeat(direction, distance, oneOrTwo, width, height, hints.repeat);

  const numberedRepeat = (direction, distance, width = 5, height = width) =>
    useRepeat(direction, distance, repeatChoices, width, height, hints.count);

  function turnAfterRepeat(direction, distance, turn, width = 5, height = width) {
    return {
      ...missing({
        board: route(direction, [distance, turn, 1], width, height),
        program: [repeat(distance), turn, "F"],
      }, 1, turns, hints.afterRepeat),
      focusBlock: 0,
    };
  }

  function repeatingBends(direction, turn, lane, width = 5, height = width) {
    const otherTurn = turn === "L" ? "R" : "L";
    const board = route(direction, [lane, turn, 1, otherTurn, lane, turn, 1, otherTurn], width, height);
    return withHints({
      boards: [board],
      program: [repeat(2, [...step(lane), "?", "F", otherTurn])],
      choices: turns,
      answer: turns.indexOf(turn),
      focusBlock: 0,
    }, hints.insideRepeat);
  }

  function lesson(en, hu, prompt, example, tasks) {
    return { title: [en, hu], prompt, example, tasks };
  }

  const grade1 = [
    lesson("One step", "Egy lépés", text.firstStep, worked(firstStep("E"),
      "Koja faces the star. ↑ moves Koja one square toward it.",
      "Koja a csillag felé néz. Az ↑ egy mezőt léptet arra."), [
      firstStep("E", 4), firstStep("N"), firstStep("S"), firstStep("W"),
      firstStep("N", 3, 4), firstStep("W", 4, 3),
    ]),
    lesson("Count the steps", "Számold a lépéseket!", text.finish,
      worked(predict(straight("E", 2), hints.predict),
        "The first ↑ moves Koja one square to the right. The next ↑ moves Koja one more square.",
        "Az első ↑ egy mezővel jobbra lépteti Koját. A második ↑ még egy mezővel továbbviszi."), [
        ["E", 1, 3], ["W", 2, 3], ["S", 1, 3], ["N", 2, 3], ["N", 3, 4], ["E", 3, 4],
      ].map((details) => predict(straight(...details), hints.predict))),
    lesson("Turn on the spot", "Fordulj a helyeden!", text.turn, worked(chooseTurn("E", "L"),
      "↶ turns Koja left to face the star. Koja stays on the same square until ↑.",
      "A ↶ balra, a csillag felé fordítja Koját. Az ↑ a fordulás után lépteti egy mezővel előre."), [
      ["E", "R"], ["N", "L"], ["N", "R"], ["W", "L"], ["S", "R"], ["S", "L"],
    ].map((details) => chooseTurn(...details))),
    lesson("Turn, then step", "Fordulj, aztán lépj!", text.finish,
      worked(predict(corner("E", 0, "R", 1), hints.predictTurn),
        "↷ turns Koja to face down. ↑ takes Koja one square down.",
        "A ↷ után Koja lefelé néz. Az ↑ egy mezővel lejjebb viszi."), [
        ["E", 0, "L", 1], ["N", 0, "R", 1], ["N", 0, "L", 1],
        ["W", 0, "L", 1], ["S", 0, "R", 1], ["E", 0, "R", 2],
      ].map((details) => predict(corner(...details), hints.predictTurn))),
    roundTheCorner,
    lesson("Fill the gap", "Hiányzó lapka", text.block, worked(gap("E", 1, "R", 1, 0),
      "Koja needs to reach the corner before turning. Put ↑ in the first spot.",
      "Kojának előbb a kanyarhoz kell lépnie. Az első helyre ↑ kerül."), [
      ["N", 1, "R", 1, 1], ["N", 1, "L", 1, 0], ["W", 1, "R", 1, 2],
      ["S", 1, "L", 1, 1], ["S", 2, "R", 1, 1], ["W", 1, "L", 2, 3],
    ].map((details) => gap(...details))),
    lesson("Fix the turn", "Javítsd a fordulást!", text.fix,
      worked(repair("E", 1, "L", 1, 1, "F", turns),
        "At the corner, ↑ would go straight past the path. Change it to ↶ to follow the bend.",
        "A kanyarnál az ↑ egyenesen továbbvinné Koját az ösvény mellett. A ↶ balra fordítja, hogy az ösvényen maradjon."), [
        ["E", 1, "R", 1], ["N", 2, "L", 1], ["S", 1, "L", 1],
        ["W", 1, "R", 2], ["W", 2, "L", 1], ["S", 1, "R", 2],
      ].map(([direction, first, turn, second]) =>
        repair(direction, first, turn, second, first, "F", turns))),
    lesson("Two corners", "Két kanyar", text.turn, worked(twoCorners("E", "L", "R", 3),
      "Koja turns left at the first corner. At the second corner, ↷ turns Koja toward the star.",
      "Koja az első kanyarnál balra fordul. A másodiknál a ↷ a csillag felé fordítja."), [
      ["E", "R", "L", 1], ["E", "L", "R", 1], ["S", "R", "L", 3],
      ["N", "L", "R", 3], ["W", "L", "R", 1], ["W", "R", "L", 3],
    ].map((details) => twoCorners(...details))),
    lesson("Do it twice", "Kétszer egymás után", text.block, worked(shortRepeat("E", 2),
      "The ×2 box uses ↑ twice. Two steps take Koja to the star.",
      "A ×2 keret kétszer használja az ↑ lapkát. Koja két lépéssel ér a csillaghoz."), [
      ["E", 1], ["S", 2], ["W", 1], ["W", 2], ["N", 2], ["S", 1],
    ].map((details) => shortRepeat(...details))),
    lesson("The garden trail", "Kerti ösvény", text.block, null, [
      gap("S", 1, "L", 1, 0), missingTurn("W", 2, "R", 1), shortRepeat("N", 1, 4, 3),
      twoCorners("S", "L", "R", 1), gap("N", 2, "R", 1, 3), shortRepeat("E", 2, 4, 3),
    ]),
  ];

  const grade2 = [
    lesson("First steps", "Első lépések", text.firstStep, worked(firstStep("E"),
      "↑ moves Koja one square in the direction Koja faces. Here that is right, where the star is.",
      "Az ↑ arra lépteti Koját, amerre néz. Itt ez jobbra van, éppen a csillag felé."), [
      firstStep("S"), firstStep("N", 3, 4), firstStep("W"), firstStep("E", 4, 3),
      ...[
        ["E", 2, 3], ["S", 2, 3], ["N", 2, 3], ["W", 3, 4], ["N", 3, 4], ["E", 3, 4],
      ].map((details) => missing(straight(...details), 0, moves, hints.start)),
    ]),
    lesson("Follow the arrow", "Kövesd a nyilat!", text.finish,
      worked(predict(straight("S", 2, 5), hints.predict),
        "Koja faces down. The two ↑ blocks move Koja two squares down.",
        "Koja lefelé néz. A két ↑ lapkával két mezővel lejjebb jut."), [
        ["E", 2, 4], ["N", 1, 4], ["S", 1, 4], ["W", 2, 4], ["N", 2, 4],
        ["W", 3, 4], ["S", 3, 4], ["E", 4, 5], ["N", 4, 5], ["E", 1, 4],
      ].map((details) => predict(straight(...details), hints.predict))),
    lesson("Round the bend", "Az ösvény kanyarja", text.turn, worked(missingTurn("E", 1, "L", 1, 4),
      "After one step Koja reaches the bend. ↶ turns Koja left. The last ↑ reaches the star.",
      "Koja egy lépéssel ér a kanyarhoz. A ↶ balra fordítja. Az utolsó ↑ a csillaghoz lépteti."), [
      ["E", 2, "R", 1, 4], ["W", 1, "R", 2, 4], ["N", 1, "R", 1, 4], ["S", 2, "L", 2, 4],
      ["E", 1, "L", 3, 4], ["N", 3, "L", 1, 4], ["W", 2, "L", 1, 4], ["S", 3, "R", 2, 4],
      ["N", 2, "R", 1, 4], ["E", 3, "R", 2, 4],
    ].map((details) => missingTurn(...details))),
    lesson("Where does Koja stop?", "Hol áll meg Koja?", text.finish,
      worked(predict(corner("N", 1, "R", 1, 4), hints.predictTurn),
        "Koja steps up, turns right on the same square, then steps right. Only the two straight arrows change squares.",
        "Koja egyet lép felfelé, egy helyben jobbra fordul, aztán jobbra lép. Csak a két egyenes nyílnál vált mezőt."), [
        ["E", 1, "L", 2, 4], ["S", 1, "L", 1, 4], ["W", 2, "R", 2, 4], ["N", 2, "L", 1, 4],
        ["E", 2, "R", 2, 4], ["W", 1, "L", 1, 4], ["S", 2, "R", 2, 4], ["N", 1, "R", 2, 4],
        ["S", 3, "L", 1, 4], ["W", 3, "R", 1, 4],
      ].map((details) => predict(corner(...details), hints.predictTurn))),
    lesson("Fix the route", "Javítsd az útvonalat!", text.fix, worked(repair("N", 1, "R", 2, 1, "L"),
      "A left turn would send Koja off the path. Use ↷ at the bend, then take the last two steps.",
      "Balra fordulva Koja letérne az ösvényről. A kanyarnál ↷ kell, utána jön az utolsó két lépés."), [
      ["E", 1, "L", 1, 1, "F"], ["S", 1, "L", 2, 1, "R"], ["W", 1, "L", 2, 2, "R"],
      ["N", 2, "L", 1, 0, "R"], ["S", 2, "R", 1, 2, "L"], ["N", 1, "R", 2, 3, "L"],
      ["E", 2, "L", 1, 2, "R"], ["W", 2, "R", 2, 0, "L"], ["N", 1, "L", 2, 1, "F"],
      ["W", 2, "R", 1, 1, "L"],
    ].map((details) => repair(...details))),
    lesson("Repeat a step", "Ismételt lépés", text.block, worked(shortRepeat("E", 2),
      "Koja must take two steps. The ×2 box runs the one ↑ inside it two times.",
      "Kojának két lépést kell tennie. A ×2 keret kétszer használja az ↑ lapkát."), [
      ["N", 2, 3], ["W", 1, 3], ["S", 2, 3], ["W", 2, 4], ["N", 1, 3],
      ["E", 2, 4], ["E", 1, 4], ["S", 2, 4], ["S", 1, 3], ["W", 2, 3],
    ].map((details) => shortRepeat(...details))),
    lesson("How many repeats?", "Hány lépés kell?", text.count, worked(numberedRepeat("E", 3),
      "There are three steps to the star. ×3 uses the ↑ once for each step.",
      "Három lépés van a csillagig. A ×3 háromszor használja az ↑ lapkát."), [
      ["E", 4, 5], ["W", 3, 5], ["S", 2, 4], ["N", 3, 4], ["S", 4, 5],
      ["E", 2, 4], ["W", 2, 4], ["S", 3, 5], ["N", 4, 5], ["N", 2, 5],
    ].map((details) => numberedRepeat(...details))),
    lesson("After the repeat", "Az ismétlés után", text.turn, worked(turnAfterRepeat("E", 3, "R"),
      "×3 takes Koja to the bend. The ↷ is outside the box, so Koja turns once, then takes the final step.",
      "A ×3 a kanyarhoz viszi Koját. A ↷ a kereten kívül van, ezért Koja egyszer fordul, majd megteszi az utolsó lépést."), [
      ["E", 2, "L", 4], ["N", 3, "R", 4], ["W", 3, "L", 4], ["S", 2, "R", 4],
      ["E", 3, "L", 4], ["W", 2, "R", 4], ["N", 2, "L", 4], ["S", 3, "R", 4],
      ["N", 4, "R", 5], ["W", 4, "L", 5],
    ].map((details) => turnAfterRepeat(...details))),
    lesson("Repeat a bend", "Ismétlődő kanyar", text.turn, worked(repeatingBends("E", "L", 1, 4),
      "The box makes one stair step. The first turn is ↶. Koja does the whole box twice to reach the star.",
      "A keret egy lépcsőfoknyi mozgást ad. Először ↶ kell. Koja kétszer végzi el a keret lapkáit, és eléri a csillagot."), [
      ["E", "R", 1, 4], ["N", "L", 1, 4], ["S", "L", 1, 4], ["W", "R", 1, 4],
      ["S", "R", 1, 4], ["N", "R", 1, 4], ["W", "L", 1, 4], ["E", "L", 1, 3],
      ["E", "L", 2, 5], ["N", "R", 2, 5],
    ].map((details) => repeatingBends(...details))),
    lesson("The pattern trail", "Minták ösvénye", text.block, null, [
      gap("S", 2, "R", 1, 3, 4), missingTurn("W", 3, "R", 1, 4), numberedRepeat("S", 3, 4),
      gap("W", 1, "L", 1, 2, 4), turnAfterRepeat("E", 4, "R", 5),
      repeatingBends("W", "L", 2, 5), missingTurn("E", 2, "L", 2, 4),
      shortRepeat("N", 1, 4), turnAfterRepeat("S", 2, "L", 4), repeatingBends("S", "L", 1, 5),
    ]),
  ];

  root.KojaCodingLower = { 1: grade1, 2: grade2 };
})(window);
