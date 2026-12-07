(function (root) {
  "use strict";

  const enHu = (en, hu) => [en, hu];
  const directions = ["E", "S", "W", "N"];
  const vectors = [[1, 0], [0, 1], [-1, 0], [0, -1]];
  const steps = (count) => Array(count).fill("F");
  const repeat = (count, body = ["F"]) => ({ repeat: count, steps: body });
  const ifRock = (body) => ({ if: "rock", steps: body });
  const whileClear = (body) => ({ while: "clear", steps: body });
  const moves = ["F", "L", "R"];
  const turns = ["L", "R"];
  const repeatCounts = [2, 3, 4].map((count) => repeat(count));
  const otherTurn = (turn) => turn === "L" ? "R" : "L";

  const prompts = {
    firstStep: enHu("Where will Koja the ladybug stop?", "Hol áll meg Koja, a katica?"),
    fill: enHu("Pick the missing block.", "Válaszd ki a hiányzó lapkát!"),
    turn: enHu("Pick the missing turn.", "Válaszd ki a hiányzó fordulást!"),
    repair: enHu("Replace the crossed-out block.", "Cseréld ki az áthúzott lapkát!"),
    finish: enHu("Where will Koja stop?", "Hol áll meg Koja?"),
    trace: enHu("Where will Koja stop? Use Koja’s left and right.", "Hol áll meg Koja? Koja bal és jobb oldalát figyeld!"),
    pair: enHu("Which block works on both maps?", "Melyik lapka működik mindkét térképen?"),
    repeat: enHu("Pick the block that reaches the star.", "Melyik lapkával érsz a csillaghoz?"),
  };

  const hints = {
    step: [
      enHu("Look at Koja’s antennae to see which way Koja is facing.", "Koja csápjai mutatják, merre néz."),
      enHu("For ↑, move one square from Koja’s starting square in that direction.", "A ↑ egy lépést jelent. Lépj Koja mezőjéről a csápjai felé!"),
    ],
    firstTurn: [
      enHu("Look at Koja’s antennae and the first square on the path.", "Nézd meg Koja csápjait és az ösvény első mezőjét!"),
      enHu("Turn on the starting square. Which arrow turns Koja toward the path?", "Koja a kezdőmezőn fordul. Melyik nyíllal néz majd az ösvény felé?"),
    ],
    turn: [
      enHu("Follow the blocks up to the blank. Keep track of which way Koja faces.", "Kövesd a lapkákat az üres helyig! Figyeld meg, merre néz ott Koja!"),
      enHu("At that square, which turn points Koja along the next stretch?", "Azon a mezőn fordul Koja. Merre forduljon, hogy tovább tudjon menni az ösvényen?"),
    ],
    trace: [
      enHu("Start by facing the same way as Koja. A turn changes Koja’s direction on the same square.", "Induláskor nézz arra, amerre Koja néz! Forduláskor Koja ugyanazon a mezőn marad."),
      enHu("The map shows Koja just after the first turn. Follow the remaining blocks from there.", "Az ábra az első fordulás után mutatja Koját. Innen kövesd a maradék lapkákat!"),
    ],
    gap: [
      enHu("Follow the blocks before the blank. Stop as soon as you reach it.", "Kövesd a lapkákat az üres helyig! Ott állj meg!"),
      enHu("Look at the next square on the route. Can you step onto it now, or do you need to turn first?", "Nézd meg az ösvény következő mezőjét! Rá tudsz most lépni, vagy előbb fordulnod kell?"),
    ],
    repair: [
      enHu("Trace the program only up to the crossed-out block.", "Kövesd a lapkákat az áthúzott lapkáig!"),
      enHu("Try the remaining choices from that square. Check where the blocks after the replacement take you.", "Azon a mezőn próbáld ki a többi lapkát! Utána nézd meg, hová visz a sor többi utasítása!"),
    ],
    count: [
      enHu("Find the straight stretch from the start to the star.", "Keresd meg a kezdettől a csillagig tartó egyenes szakaszt!"),
      enHu("Count the squares you step onto. The square where you start does not count as a step.", "Számold meg, hány mezőre lépsz rá! A kezdőmező még nem lépés."),
    ],
    countToBend: [
      enHu("Follow the first straight stretch. Stop counting at the first corner.", "Kövesd az első egyenes szakaszt! Az első kanyarnál hagyd abba a számolást!"),
      enHu("Count one ↑ per square you enter. The turn and the last ↑ come after the repeat.", "Minden mező, amelyre belépsz, egy ↑. A fordulás és az utolsó ↑ az ismétlés után következik."),
    ],
    group: [
      enHu("Trace the blocks inside ×2 once. Stop at the missing turn.", "Kövesd egyszer a ×2 keretében lévő lapkákat! A hiányzó fordulásnál állj meg!"),
      enHu("Which turn follows the path? That same turn happens at this point on the second pass too.", "Melyik fordulás visz tovább az ösvényen? Másodszor is ugyanígy kell fordulnod, amikor ehhez a lapkához érsz."),
    ],
    endOfGroup: [
      enHu("Trace the first pass through the ×2 box up to its last slot.", "Kövesd egyszer a ×2 keretében lévő lapkákat az utolsó üres helyig!"),
      enHu("The next pass begins with another ↑. Choose the turn that points Koja along that next straight stretch.", "A második kört egy ↑ kezdi. Azt a fordulást válaszd, amellyel Koja a következő egyenes szakasz felé néz!"),
    ],
    after: [
      enHu("Follow the blocks before and inside the repeat box.", "Kövesd az ismétlés előtti és az ismétlésen belüli lapkákat!"),
      enHu("After the last repeated step, find the next square on the route. The missing turn happens just once.", "Az utolsó ismételt lépés után keresd meg az ösvény következő mezőjét! A hiányzó fordulást csak egyszer végzed el."),
    ],
    ifRock: [
      enHu("Follow any blocks before If rock ahead. Then look at the square immediately in front of the antennae.", "Kövesd az utasításokat a „Ha kő van előtte” lapkáig! Ott a csápok előtti mezőt figyeld!"),
      enHu("A rock there triggers the turn. Otherwise skip it. The ↑ after the box still happens.", "Ha ott kő van, fordulj a lapka szerint! Különben hagyd ki a fordulást! A keret utáni ↑ mindkét esetben következik."),
    ],
    two: [
      enHu("On each map, trace the blocks up to the rock check. Look at the square just ahead.", "Mindkét térképen kövesd a lapkákat addig, amíg Koja megnézi az előtte lévő mezőt!"),
      enHu("Only the map with a rock directly ahead needs a turn. Find the turn that stays on the marked route, then check it on both maps.", "Csak azon a térképen kell fordulni, ahol közvetlenül elöl kő van. Keresd meg a fordulás irányát, majd próbáld ki a választásodat mindkét térképen!"),
    ],
    clearAhead: [
      enHu("Follow the first ↑ on both maps. Which square is directly ahead now?", "Kövesd az első ↑ utasítást mindkét térképen! Melyik mező van most közvetlenül elöl?"),
      enHu("A rock beside the path does not trigger a turn. Check how many ↑ steps you still need to reach the star.", "Az ösvény melletti kő miatt Koja nem fordul. Nézd meg, hány ↑ kell még a csillagig!"),
    ],
    while: [
      enHu("Leave the last ↑ for the step onto the star. How long is the stretch before it on each map?", "Az utolsó ↑ visz a csillagra. Milyen hosszú az előtte lévő szakasz a két térképen?"),
      enHu("A numbered repeat always takes the same number of steps. Look for a block that checks the square ahead after each step.", "A számmal megadott ismétlés mindig ugyanannyit lép. Keress olyan lapkát, amely minden lépés után újra megnézi az előtte lévő mezőt!"),
    ],
    fixedStretch: [
      enHu("Find the bend marked on each map. Count the steps from the start to that bend.", "Keresd meg a kanyart mindkét térképen! Számold meg, hány lépés vezet oda a kezdőmezőről!"),
      enHu("There are empty squares straight ahead past the bend. While empty ahead would keep going, so choose an exact step count.", "A kanyaron túl, egyenesen előre még van üres mező. Az Amíg üres előtte lapka tovább léptetne. Válassz pontos lépésszámot!"),
    ],
    nested: [
      enHu("Find the first straight stretch before the first turn.", "Keresd meg az első kanyarig tartó egyenes szakaszt!"),
      enHu("The inner block makes just that straight stretch. Count its steps once. The outside ×2 repeats the whole pattern.", "A belső lapka csak az egyenes szakaszon léptet. Ezt a szakaszt egyszer számold meg! A külső ×2 ismétli az egész mintát."),
    ],
  };

  // Rotate a handmade, east-facing board. Rotating the board and its
  // starting direction together leaves the program's relative turns intact.
  function rotate(board, turnsClockwise) {
    for (let turn = 0; turn < turnsClockwise; turn++) {
      const { width, height, start, goal, rocks } = board;
      const point = ([x, y]) => [height - 1 - y, x];
      board = {
        width: height,
        height: width,
        start: [...point(start), directions[(directions.indexOf(start[2]) + 1) % 4]],
        ...(goal ? { goal: point(goal) } : {}),
        ...(rocks?.length ? { rocks: rocks.map(point) } : {}),
      };
    }
    return board;
  }

  // Convert the intended route into a compact board. The visual renderer
  // uses the program's actual blocks, including the blank, to show the task.
  function routeBoard(walk, index, { rock, showGoal = true, extraWidth = 0, extraHeight = 0, roomAhead = false, rotation = index % 4 } = {}) {
    let x = 0;
    let y = 0;
    let direction = 0;
    const visited = [[x, y]];
    for (const move of walk) {
      if (move === "F") {
        x += vectors[direction][0];
        y += vectors[direction][1];
        visited.push([x, y]);
      } else {
        direction = (direction + (move === "L" ? 3 : 1)) % 4;
      }
    }

    const points = rock ? [...visited, rock] : visited;
    const minX = Math.min(...points.map(([column]) => column));
    const maxX = Math.max(...points.map(([column]) => column));
    const minY = Math.min(...points.map(([, row]) => row));
    const maxY = Math.max(...points.map(([, row]) => row));
    const width = Math.max(3, maxX - minX + 1 + extraWidth);
    const height = Math.max(3, maxY - minY + 1 + extraHeight);
    const offsetX = !roomAhead && index % 3 === 0 ? width - (maxX - minX + 1) : 0;
    const offsetY = index % 3 === 1 ? height - (maxY - minY + 1) : 0;
    const movePoint = ([column, row]) => [column - minX + offsetX, row - minY + offsetY];
    const unturned = {
      width, height,
      start: [...movePoint([0, 0]), "E"],
      goal: movePoint([x, y]),
      ...(rock ? { rocks: [movePoint(rock)] } : {}),
    };
    const board = rotate(unturned, rotation);
    if (showGoal) return board;
    const { goal: target, ...boardWithoutStar } = board;
    return { board: boardWithoutStar, target };
  }

  // Keep the start and all shared squares aligned in comparison pairs.
  function alignedRoutes(routes, index, options = {}) {
    const boards = routes.map(({ walk, rock }) => routeBoard(walk, index, { ...options, rock, rotation: 0 }));
    const startX = Math.max(...boards.map((board) => board.start[0]));
    const startY = Math.max(...boards.map((board) => board.start[1]));
    const width = startX + Math.max(...boards.map((board) => board.width - board.start[0]));
    const height = startY + Math.max(...boards.map((board) => board.height - board.start[1]));
    return boards.map((board) => {
      const matchStart = ([x, y]) => [x - board.start[0] + startX, y - board.start[1] + startY];
      return rotate({
        width, height,
        start: [startX, startY, "E"],
        goal: matchStart(board.goal),
        ...(board.rocks ? { rocks: board.rocks.map(matchStart) } : {}),
      }, index % 4);
    });
  }

  function gapWalk(walk, blank, choices, index, tip, options) {
    const program = walk.slice();
    program[blank] = "?";
    return fill([routeBoard(walk, index, options)], program, choices, choices.indexOf(walk[blank]), tip);
  }

  const hasBlank = (block) => block === "?" || block?.steps?.some(hasBlank);

  function fill(boards, program, choices, answer, tip, focusBlock = program.findIndex(hasBlank)) {
    return { boards, program, choices, answer, focusBlock, hint: tip[0], hint2: tip[1] };
  }

  function finish(walk, program, index, tip, options) {
    const { board, target } = routeBoard(walk, index, { ...options, showGoal: false });
    const firstTurn = program.findIndex((block) => turns.includes(block) || block?.if);
    return { boards: [board], program, target, focusBlock: Math.max(0, firstTurn), hint: tip[0], hint2: tip[1] };
  }

  function repeatWalk(walk, count) {
    return Array.from({ length: count }, () => walk).flat();
  }

  function turnFor(index) {
    return index % 4 < 2 ? "L" : "R";
  }

  function firstStep(index, gradeFour = false) {
    return finish(["F"], ["F"], index + (gradeFour ? 1 : 0), hints.step, {
      extraWidth: index % 3 === 0 || gradeFour ? 2 : 0,
      extraHeight: index % 3 === 2 ? 2 : 0,
    });
  }

  function afterTurn(index) {
    const walk = [turnFor(index), ...steps(index % 3 === 0 ? 2 : 1)];
    return gapWalk(walk, 0, turns, index, hints.firstTurn, { extraHeight: index % 4 === 3 ? 1 : 0 });
  }

  function readRoute(index) {
    const turn = turnFor(index);
    const walk = [
      ...steps(index % 3 === 0 ? 2 : 1), turn, "F",
      ...(index % 2 === 0 ? [otherTurn(turn), "F"] : []),
    ];
    return {
      ...finish(walk, walk, index, hints.trace, { extraWidth: index % 3 === 0 ? 1 : 0 }),
      hintThroughTurn: true,
    };
  }

  function readRouteExample() {
    return {
      boards: [{ width: 3, height: 3, start: [1, 1, "S"] }],
      program: ["F", "L", "F"],
      target: [2, 2],
      focusBlock: 1,
      hint: hints.trace[0],
      hint2: hints.trace[1],
    };
  }

  function missingMove(index, long = false) {
    const turn = turnFor(index);
    const walk = [
      ...steps(index % 3 === 2 ? 2 : 1), turn, ...steps(index % 3 === 1 ? 2 : 1),
      ...(long || index % 2 === 0 ? [otherTurn(turn), "F"] : []),
    ];
    const positions = [0, walk.indexOf(turn), walk.length - 1, walk.length - 2];
    return gapWalk(walk, positions[index % positions.length], moves, index, hints.gap, { extraHeight: long ? 1 : 0 });
  }

  function repairRoute(index) {
    const task = missingMove(index, true);
    return {
      ...task,
      previous: moves[(task.answer + 1 + index % 2) % moves.length],
      hint: hints.repair[0],
      hint2: hints.repair[1],
    };
  }

  function repairExample() {
    const task = gapWalk(["F", "L", "F"], 1, moves, 1, hints.repair);
    return { ...task, previous: "R" };
  }

  function countRepeat(index, turnAtEnd = false) {
    const amount = 2 + index % 3;
    const tail = turnAtEnd ? [turnFor(index), "F"] : [];
    return fill(
      [routeBoard([...steps(amount), ...tail], index, { extraHeight: index % 4 === 2 ? 1 : 0 })],
      ["?", ...tail],
      repeatCounts, amount - 2, turnAtEnd ? hints.countToBend : hints.count,
    );
  }

  function groupRepeat(index, varyBlank = false) {
    const turn = turnFor(index);
    const other = otherTurn(turn);
    const pattern = [...steps(1 + Math.floor(index / 4) % 2), turn, "F", other];
    const blockCount = 2;
    const gap = varyBlank && index % 3 === 1 ? pattern.length - 1 : pattern.indexOf(turn);
    const cutPattern = pattern.slice();
    cutPattern[gap] = "?";
    const tail = index % 3 === 0 ? ["F"] : [];
    const movesToStar = [...repeatWalk(pattern, blockCount), ...tail];
    return fill(
      [routeBoard(movesToStar, index)],
      [repeat(blockCount, cutPattern), ...tail],
      turns, turns.indexOf(pattern[gap]), gap === pattern.length - 1 ? hints.endOfGroup : hints.group,
    );
  }

  function afterRepeat(index) {
    const amount = 2 + index % 2;
    const turn = turnFor(index);
    const tail = steps(index % 3 === 0 ? 2 : 1);
    const prefix = index % 4 === 3 ? ["R", "F", "L"] : [];
    return fill(
      [routeBoard([...prefix, ...steps(amount), turn, ...tail], index)],
      [...prefix, repeat(amount), "?", ...tail],
      turns, turns.indexOf(turn), hints.after, prefix.length,
    );
  }

  function readRock(index, advanced = false) {
    const lead = advanced && index % 3 === 0 ? ["F"] : [];
    const turn = turnFor(index);
    const tail = steps(index % 3 === 1 ? 2 : 1);
    const hasRock = index % 3 !== 2;
    const rock = hasRock ? [lead.length + 1, 0] : undefined;
    const walk = [...lead, ...(hasRock ? [turn] : []), ...tail];
    return finish(walk, [...lead, ifRock([turn]), ...tail], index, hints.ifRock, { rock, extraWidth: index % 2 });
  }

  function sameRule(index, advanced = false) {
    const lead = advanced || index % 4 > 1 ? ["F"] : [];
    const turn = turnFor(index);
    const tail = steps(index % 3 === 0 ? 2 : 1);
    const rock = [lead.length + 1, 0];
    if (advanced && index % 5 === 1) {
      const walk = [...lead, "F", ...tail];
      const sideRocks = [1, -1].map((row) => ({ walk, rock: [lead.length + 1, row] }));
      return fill(
        alignedRoutes(sideRocks, index), [...lead, "?", ...tail],
        ["F", ifRock(["L"]), ifRock(["R"])], 0, hints.clearAhead,
      );
    }

    const routes = [{ walk: [...lead, ...tail] }, { walk: [...lead, turn, ...tail], rock }];
    const boards = alignedRoutes(index % 2 === 0 ? routes : routes.slice().reverse(), index, { extraWidth: 1 });
    if (advanced) {
      return fill(boards, [...lead, "?", ...tail], ["F", ifRock(["L"]), ifRock(["R"])], 1 + turns.indexOf(turn), hints.two);
    }

    return fill(boards, [...lead, ifRock(["?"]), ...tail], turns, turns.indexOf(turn), hints.two);
  }

  function stopWhile(index) {
    const choices = [repeat(2), repeat(3), whileClear(["F"])];
    if (index % 5 >= 2) {
      const amount = index % 5 === 2 || index % 5 === 4 ? 2 : 3;
      const turn = turnFor(index);
      const walk = [...steps(amount), turn, "F"];
      const boards = alignedRoutes([{ walk }, { walk, rock: [amount + 2, 0] }], index, {
        extraWidth: 1, roomAhead: true,
      });
      return fill(boards, ["?", turn, "F"], choices, amount - 2, hints.fixedStretch);
    }

    const lengths = index % 2 === 0 ? [2, 4] : [3, 2];
    const routes = lengths.map((length, part) => ({
      walk: steps(length), rock: [part, part === 0 ? 1 : -1],
    }));
    const boards = alignedRoutes(routes, index, { extraWidth: Math.floor(index / 5) % 2 });
    return fill(boards, ["?", "F"], choices, 2, hints.while);
  }

  function nestedRepeat(index) {
    const distance = index % 3 === 0 ? 3 : 2;
    const turn = turnFor(index);
    const other = otherTurn(turn);
    const stair = [...steps(distance), turn, "F", other];
    const tail = index % 3 === 2 ? [turn, "F"] : [];
    return fill(
      [routeBoard([...repeatWalk(stair, 2), ...tail], index)],
      [repeat(2, ["?", turn, "F", other]), ...tail],
      ["F", repeat(2), repeat(3)], distance - 1, hints.nested,
    );
  }

  const moveNames = {
    F: enHu("a forward step", "előrelépés"),
    L: enHu("a left turn", "balra fordulás"),
    R: enHu("a right turn", "jobbra fordulás"),
  };

  const examples = {
    step: enHu(
      "With ↑, Koja moves one square in the direction the antennae point. The star shows where Koja stops.",
      "A ↑ egy mezővel lépteti Koját a csápjai irányába. A csillag jelzi, hol áll meg.",
    ),
    firstTurn: (task) => {
      const [en, hu] = moveNames[task.choices[task.answer]];
      return enHu(
        "The first block is " + en + ". Koja stays on the same square until ↑ moves Koja along the path.",
        "Az első utasítás " + hu + ". Koja ugyanazon a mezőn marad, amíg a ↑ tovább nem lépteti.",
      );
    },
    turn: (task) => {
      const [en, hu] = moveNames[task.choices[task.answer]];
      return enHu(
        "Follow the first ↑ to the bend. The missing block is " + en + ". The next ↑ moves Koja along the new stretch.",
        "Az első ↑ a kanyarig visz. A hiányzó lapka " + hu + ". A következő ↑ már az új irányba lépteti Koját.",
      );
    },
    trace: enHu(
      "Koja faces down. With ↶, Koja turns to the left, toward the right edge of the board. The last ↑ moves Koja off that square.",
      "Koja lefelé néz. A ↶ után a saját bal oldala felé fordul, így a tábla jobb széle felé néz. Az utolsó ↑ viszi tovább a mezőről.",
    ),
    gap: enHu(
      "Read the tiles up to the blank. Koja already faces the star, one square away. Fill the blank with ↑.",
      "Olvasd el a lapkákat az üres helyig! Koja már a csillag felé néz, és egy mezőnyire van tőle. Az üres helyre ↑ kerül.",
    ),
    repair: (task) => {
      const [oldEn, oldHu] = moveNames[task.previous];
      const [newEn, newHu] = moveNames[task.choices[task.answer]];
      return enHu(
        "At the bend, " + oldEn + " would send Koja away from the star. Replace that turn with " + newEn + ". The two ↑ blocks stay the same.",
        "A kanyarban a téves lapka (" + oldHu + ") eltérítené Koját a csillagtól. A helyes fordulás: " + newHu + ". A két ↑ lapka a helyén marad.",
      );
    },
    count: (task) => {
      const count = task.choices[task.answer].repeat;
      return enHu(
        "Count " + count + " squares from the starting square to the star. ×" + count + " with ↑ inside makes those " + count + " steps.",
        "A kezdőmezőről " + count + " lépés vezet a csillagig. A ×" + count + " keretében a ↑ pontosan ennyiszer hajtódik végre.",
      );
    },
    countToBend: (task) => {
      const count = task.choices[task.answer].repeat;
      return enHu(
        "The bend is " + count + " steps from the start. ×" + count + " repeats ↑ to the bend. The turn and the last step each happen once.",
        "A kanyar " + count + " lépésre van a kezdőmezőtől. A ×" + count + " ennyiszer ismétli a ↑ lapkát. Koja csak egyszer fordul és teszi meg az utolsó lépést.",
      );
    },
    group: enHu(
      "Go through the whole box once: step, turn, step, and turn to face the original direction. ×2 starts those blocks again. Any ↑ outside the box happens only once.",
      "A keretben Koja lép, fordul, újra lép, majd az eredeti irányába fordul. A ×2 ezt az egész lapkasort újra elvégzi. A kereten kívüli ↑ csak egyszer következik.",
    ),
    after: (task) => {
      const count = task.program.find((block) => block?.repeat).repeat;
      return enHu(
        "×" + count + " makes the straight part of the route. Next Koja turns once and follows the rest of the path.",
        "A ×" + count + " az ösvény egyenes szakaszán léptet. Utána Koja egyszer fordul, majd továbbmegy az ösvényen.",
      );
    },
    ifRock: (task) => {
      const turn = task.program.find((block) => block?.if).steps[0];
      const [en, hu] = moveNames[turn];
      return enHu(
        "When Koja reads If rock ahead, a rock is directly ahead. Koja makes " + en + " and then follows the ↑ blocks outside the box.",
        "A „Ha kő van előtte” lapkánál Koja előtt közvetlenül egy kő van. Koja ekkor fordul (" + hu + "), majd követi a kereten kívüli ↑ utasításokat.",
      );
    },
    two: enHu(
      "Koja takes the first step on both maps. On A, Koja skips the turn. On B, the rock ahead makes Koja turn. Then the final ↑ runs on both maps.",
      "Az első lépés ugyanaz mindkét térképen. Az A térképen Koja kihagyja a fordulást. A B térképen elöl kő van, ezért fordul. Végül mindkét térképen végrehajtja az utolsó ↑ lapkát.",
    ),
    timed: enHu(
      "The first ↑ happens on both maps. Check the square ahead after that step. Only the map with a rock directly ahead needs the turn.",
      "Az első ↑ mindkét térképen megtörténik. Csak ezután nézd meg a Koja előtti mezőt! Akkor kell fordulni, ha közvetlenül előtte kő van.",
    ),
    while: enHu(
      "The stars are different distances away. While empty ahead uses as many ↑ steps as each map needs to stop one square before the star. The last ↑ lands on it.",
      "A két csillag eltérő távolságra van. Az Amíg üres előtte lapka addig léptet, amíg Koja közvetlenül a csillag elé ér. Az utolsó ↑ viszi rá a csillagra.",
    ),
    nested: (task) => {
      const count = task.choices[task.answer].repeat;
      return enHu(
        "Inner ×" + count + " makes " + count + " steps before a turn. Outer ×2 repeats the whole staircase section, including that straight part.",
        "A belső ×" + count + " " + count + " lépést ad a kanyarig. A külső ×2 az egész lépcsőfokot kétszer járja végig, benne az egyenes szakasszal.",
      );
    },
  };

  function lesson(title, prompt, taskAt, exampleCopy, exampleAt = () => taskAt(10)) {
    const example = exampleCopy ? exampleAt() : null;
    if (example) example.explanation = typeof exampleCopy === "function" ? exampleCopy(example) : exampleCopy;
    return {
      title, prompt, example,
      tasks: Array.from({ length: 10 }, (_, index) => taskAt(index)),
    };
  }

  function mixedThree(index) {
    switch (index % 4) {
      case 0: return missingMove(index + 12);
      case 1: return countRepeat(index + 12, true);
      case 2: return groupRepeat(index + 12);
      default: return sameRule(index + 12);
    }
  }

  function mixedFour(index) {
    switch (index % 5) {
      case 0: return missingMove(index + 13, true);
      case 1: return groupRepeat(index + 13, true);
      case 2: return sameRule(index + 13, true);
      case 3: return stopWhile(index + 13);
      default: return nestedRepeat(index + 13);
    }
  }

  root.KojaCodingUpper = {
    3: [
      lesson(enHu("One step forward", "Egy lépés előre"), prompts.firstStep, firstStep, examples.step),
      lesson(enHu("Turn, then step", "Fordulj, aztán lépj!"), prompts.turn, afterTurn, examples.firstTurn),
      lesson(enHu("Read the route", "Olvasd le az útvonalat!"), prompts.trace, readRoute, examples.trace, readRouteExample),
      lesson(enHu("The missing move", "A hiányzó lépés"), prompts.fill, missingMove, examples.gap),
      lesson(enHu("Count the repeats", "Hány ismétlés kell?"), prompts.repeat, countRepeat, examples.count),
      lesson(enHu("Repeat a pattern", "Ismételd a mintát!"), prompts.turn, groupRepeat, examples.group, () => groupRepeat(18)),
      lesson(enHu("After the repeat", "Az ismétlés után"), prompts.turn, afterRepeat, examples.after),
      lesson(enHu("If there is a rock", "Ha kő van előtted"), prompts.finish, readRock, examples.ifRock),
      lesson(enHu("One rule, two maps", "Egy szabály, két térkép"), prompts.pair, sameRule, examples.two),
      lesson(enHu("The garden detour", "Kerülő a kertben"), prompts.fill, mixedThree, null),
    ],
    4: [
      lesson(enHu("A single step", "Az első lépés"), prompts.firstStep, (index) => firstStep(index, true), examples.step),
      lesson(enHu("Steps and turns", "Lépések és fordulások"), prompts.turn, (index) => {
        if (index < 3) return afterTurn(index);
        const turn = turnFor(index);
        const walk = ["F", turn, ...steps(index % 3 === 0 ? 2 : 1), otherTurn(turn), "F"];
        return gapWalk(walk, index % 2 === 0 ? 1 : walk.length - 2, turns, index, hints.turn);
      }, examples.turn),
      lesson(enHu("Fix the route", "Javítsd ki az útvonalat!"), prompts.repair, repairRoute, examples.repair, repairExample),
      lesson(enHu("A counted repeat", "Ismétlés megadott számmal"), prompts.repeat, (index) => countRepeat(index, true), examples.countToBend),
      lesson(enHu("Repeat the whole pattern", "Ismételd az egész mintát!"), prompts.turn, (index) => groupRepeat(index, true), examples.group),
      lesson(enHu("Check for a rock", "Nézd meg, van-e kő elöl!"), prompts.finish, (index) => readRock(index, true), examples.ifRock),
      lesson(enHu("Check at the right moment", "Nézz előre a megfelelő pillanatban!"), prompts.pair, (index) => sameRule(index, true), examples.timed),
      lesson(enHu("While the path is clear", "Amíg üres a következő mező"), prompts.pair, stopWhile, examples.while),
      lesson(enHu("A repeat inside a repeat", "Ismétlés az ismétlésben"), prompts.fill, nestedRepeat, examples.nested),
      lesson(enHu("The gardener’s challenge", "A kertész kihívása"), prompts.fill, mixedFour, null),
    ],
  };
})(window);
