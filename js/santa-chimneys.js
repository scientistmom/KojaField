(function (root) {
  "use strict";

  const words = (en, hu) => ({ en, hu });
  const blank = words("", "");
  const width = 330;
  const height = 207;
  const entryY = 26;
  const jointY = 137;
  const hearthTop = 150;
  const fireplaceY = 175;
  const bootColors = [
    { body: "#ce747a", edge: "#814751" },
    { body: "#77a8bd", edge: "#466570" },
    { body: "#a3ad73", edge: "#546343" },
  ];
  const ink = "#39564b";
  const trail = "#5b8183";
  const activeTrail = "#a77136";

  function svg(w, h, drawing, model) {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"
      data-model="${model}" aria-hidden="true" style="display:block;max-width:100%;height:auto;margin-inline:auto"
      font-family="inherit">${drawing}</svg>`;
  }

  function text(x, y, value, size = 12, fill = ink) {
    return `<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="central"
      font-size="${size}" font-weight="700" fill="${fill}">${value}</text>`;
  }

  function bootDrawing(number) {
    const { body, edge } = bootColors[number - 1] || bootColors[0];
    const profile = "M17 9h15l1 11q2 5 0 10-2 7-11 7H10q-6 0-6-5t6-6h3q4 0 4-5z";
    return `<path d="${profile}" fill="${body}" stroke="#fff7e4" stroke-width="5.2" stroke-linejoin="round"/>
      <rect x="14" y="4" width="22" height="11" rx="3.7" fill="#fff7e4" stroke="#fff7e4" stroke-width="2.8"/>
      <path d="${profile}" fill="${body}" stroke="${edge}" stroke-width="1.7" stroke-linejoin="round"/>
      <path d="M5 32q7 2 14 1 8 0 14-5v3q-2 6-11 6H10q-6 0-5-5z" fill="${edge}"/>
      <path d="M20 23q3 3 1 7" fill="none" stroke="${edge}" stroke-width="1.3" stroke-linecap="round"/>
      <rect x="14" y="4" width="22" height="11" rx="3.7" fill="#fff5df" stroke="${edge}" stroke-width="1.3"/>`;
  }

  function fireplaceDrawing(number, placed) {
    return `<ellipse cx="31" cy="48" rx="29" ry="3.3" fill="#91846f" opacity=".2"/>
      <rect x="6" y="10" width="50" height="36" rx="3.4" fill="#fbfaf5" stroke="#8e877d" stroke-width="1.5"/>
      <path d="M6 20h10m30 0h10M6 31h9m32 0h9M12 11v9m39 0v11M13 31v13m38-13v13"
        fill="none" stroke="#d7d0c6" stroke-width="1.3"/>
      <path d="M16 44V30a15 12 0 0 1 30 0v14z" fill="#473d39" stroke="#d7d0c6" stroke-width="2.7"/>
      <path d="M19 43V31a12 9 0 0 1 24 0v12" fill="none" stroke="#675049" stroke-width="1.4"/>
      <rect x="3" y="6" width="56" height="7" rx="2.4" fill="#fffefa" stroke="#8e877d" stroke-width="1.3"/>
      <path d="M5 11h52" fill="none" stroke="#b5aea4" stroke-width="1.3"/>
      <rect x="23.5" y="4" width="15" height="13" rx="3.2" fill="#fbedd0" stroke="#976b44" stroke-width="1.2"/>
      ${text(31, 10.4, number, 11.5, "#6f533f")}
      <path d="M6 44h50l4 5H2z" fill="#ece9e2" stroke="#8e877d" stroke-width="1.3" stroke-linejoin="round"/>
      <path d="M5 48.7h52" stroke="#fffefa" stroke-width="1.2" stroke-linecap="round"/>
      ${placed ? `<ellipse cx="26" cy="51" rx="17" ry="2" fill="#68594d" opacity=".25"/>
        <g transform="translate(7 15) scale(.97)">${bootDrawing(number)}</g>` : ""}`;
  }

  function fireplaceIcon(value, { placed = false } = {}) {
    return svg(62, 54, fireplaceDrawing(Number(value), placed), "santa-chimney-fireplace-icon");
  }

  function giftIcon() {
    return `<g stroke="#804953" stroke-width="1.2" stroke-linejoin="round">
      <rect x="-6" y="-3" width="12" height="10" rx="1.5" fill="#b96c71"/>
      <rect x="-7" y="-5" width="14" height="4.2" rx="1.3" fill="#cc8585"/>
      <path d="M0 7V-5m0 0c-2-4-6-4-5-1q2 2 5 1m0 0c2-4 6-4 5-1q-2 2-5 1"
        fill="none" stroke="#f2d897" stroke-width="1.7" stroke-linecap="round"/>
    </g>`;
  }

  function santa() {
    return `<g transform="translate(28 43)" data-santa-chimney-santa="" data-x="28" data-y="43"
      stroke-linecap="round" stroke-linejoin="round">
      <ellipse cx="0" cy=".5" rx="12" ry="2.3" fill="#ad887d" opacity=".3"/>
      <path d="M-6-17q-5-8-13-5l-3 5q-4 5-1 9 3 3 10 1l7-7z" fill="#9c9c73" stroke="#6b765a" stroke-width="1.4"/>
      <path d="M-18-21l-4-3 1.9-2.3 5.1 2.7m-3 3.8q3 1 5.6-.5" fill="none" stroke="#7a7351" stroke-width="1.2"/>
      <path d="M-8-7l2 5h4l.5-6m4 .2L4-2h5l-.6-7" fill="#9b4e56" stroke="#754349" stroke-width="1.4"/>
      <path d="M-7-3h4l1 3H-10l1-2m13-1h4l3 2v1H3z" fill="#544944" stroke="#51433e" stroke-width="1.1"/>
      <path d="M-7-20q6-4 13 0L9-8q-7 4-18 .5z" fill="#b25963" stroke="#804750" stroke-width="1.5"/>
      <path d="M-8-9q9 3 16-.8" fill="none" stroke="#fff3de" stroke-width="2.5"/>
      <path d="M-8-12.1q9 2.7 16-.8" fill="none" stroke="#634944" stroke-width="1.5"/>
      <rect x="-.7" y="-13" width="3.3" height="2.7" rx=".55" fill="#eac17d"/>
      <path d="M5-20q4 4 7 4l3-1.6 1.3 3q-4 3-8 .5l-4-3.2" fill="#bd6570" stroke="#804750" stroke-width="1.2"/>
      <path d="M13-17l1.5 3" stroke="#fff3de" stroke-width="2.1"/>
      <circle cx="16" cy="-15.5" r="1.9" fill="#836159"/>
      <path d="M-4-29q5-4 10 .2l2 4-1 3-11-.3z" fill="#efbf9f" stroke="#a97662" stroke-width="1.1"/>
      <path d="M-4-25q3 3 6 .7l2 1.6 2-.7q.7 5-3 6.9-4-.3-7-4z" fill="#fff5e2" stroke="#d8c8af" stroke-width="1.1"/>
      <path d="M-5-29q.7-7 5-9 3-1 7 5l1 4z" fill="#c06a73" stroke="#804750" stroke-width="1.3"/>
      <path d="M-5-29q7-2 13-.6" stroke="#fff3df" stroke-width="2.7"/>
      <circle cx="-2.5" cy="-36.4" r="2.7" fill="#fff3df" stroke="#cfb8a3" stroke-width="1.1"/>
      <circle cx="4.8" cy="-26.6" r=".7" fill="#51423b"/>
      <circle cx="7.4" cy="-24.9" r="1" fill="#dfa489"/>
      <g transform="translate(18 -17) scale(.74)" data-santa-chimney-hand-gift="">${giftIcon()}</g>
    </g>`;
  }

  function model(counts, bend) {
    const positions = counts.length === 2 ? [92, 238] : [55, 165, 275];
    const exits = positions.map((px, index) => {
      const value = String(index + 1);
      return {
        value,
        label: words("Fireplace " + value, value + ". kandalló"),
        x: 100 * px / width,
        y: 100 * fireplaceY / height,
      };
    });
    const destinations = counts.flatMap((count, exit) => Array(count).fill(exit));
    const step = destinations.length === 2 ? 72 + (bend % 3) * 16 : Math.min(77, 225 / (destinations.length - 1));
    const routes = destinations.map((exit, index) => {
      const x = 177 + (index - (destinations.length - 1) / 2) * step;
      const destination = positions[exit];
      const stem = 70 + 2 * bend;
      const curve = `M${x} ${entryY}V${stem}C${x} ${stem + 18} ${destination} ${115 + bend} ${destination} ${jointY}`;
      return { index, exit, x, curve };
    });
    return { counts, exits, positions, routes };
  }

  function house() {
    return `<g data-santa-chimney-house="">
      <rect x="10" y="59" width="310" height="140" rx="9" fill="#f7ecda" stroke="#cdb599" stroke-width="1.7"/>
      <rect x="18" y="70" width="294" height="116" rx="5" fill="#fcf8ed"/>
      <path d="M11 82h26m-26 25h17m-17 31h27m-20-31v31m3-55v23M292 79h27m-18 28h18m-31 29h31m-8-28v28m-4-56v27
        M97 146h17m-7 0v10m109-12h19m-9 0v11" fill="none" stroke="#e8dac2" stroke-width="1.5" stroke-linecap="round"/>
      <path d="M12 189h306v5q0 5-7 5H19q-7 0-7-5z" fill="#ead6bc"/>
      <path d="M13 191h304" fill="none" stroke="#dcc0a4" stroke-width="1.4"/>
    </g>`;
  }

  function roof() {
    return `<g data-santa-chimney-roof="" stroke-linejoin="round">
      <path d="M22 43H308l18 22H4z" fill="#ab625e" stroke="#8c5350" stroke-width="1.7"/>
      <path d="M15 52h300M10 58h311M38 52l-6 6m35-6-4 6m33-6-3 6m34-6-1 6m34-6v6m33-6 1 6m34-6 2 6m31-6 4 6m30-6 6 6
        M22 58l-6 7m35-7-5 7m35-7-4 7m35-7-2 7m35-7-1 7m35-7 1 7m33-7 2 7m33-7 4 7m32-7 5 7m30-7 6 7"
        fill="none" stroke="#c78576" stroke-width="1.3" stroke-linecap="round"/>
      <path d="M23 43h284l9 6q-9 4-17 1-9-4-19-1-10 5-20 1-10-4-21-1-10 4-20 1-10-4-22-1-10 4-21 1-10-4-20-1
        -11 4-21 1-10-4-20-1-10 4-20 1-10-3-21-1-12 4-21 1-12-4-21-1-11 4-22 0z" fill="#f6eee2"/>
      <path d="M5 64h320l1 2q0 3-4 3H8q-4 0-4-3z" fill="#9e5854" stroke="#8c5350" stroke-width="1.3"/>
    </g>`;
  }

  function chimneyStack(x) {
    return `<g stroke-linejoin="round">
      <rect x="${x - 12}" y="26" width="24" height="39" rx="1.6" fill="#bf7b69" stroke="#905c51" stroke-width="1.6"/>
      <path d="M${x - 11} 36h22m-22 8h22m-22 8h22m-22 8h22m-16-24v8m10 0v8m-10 0v8"
        fill="none" stroke="#e6ab94" stroke-width="1.25"/>
      <path d="M${x + 8} 29h3v35h-3z" fill="#9a6053" opacity=".35"/>
    </g>`;
  }

  function chimneyMouth(index, x, accent) {
    return `<g data-santa-chimney-entrance="${index + 1}" data-x="${x}" data-y="${entryY}">
      <rect x="${x - 15}" y="21" width="30" height="9" rx="2.6" fill="${accent ? "#f1d49d" : "#dca28c"}"
        stroke="${accent ? activeTrail : "#905c51"}" stroke-width="1.5"/>
      <ellipse cx="${x}" cy="${entryY}" rx="7.8" ry="3.1" fill="${accent ? "#98612e" : "#514a41"}"/>
      <path d="M${x - 12} 22.3h24" stroke="${accent ? "#fae9c4" : "#f1c3ac"}" stroke-width="1.25" stroke-linecap="round"/>
    </g>`;
  }

  function diagram(board, {
    marked = [], highlight = [], showTotals = false, markEntrances = false,
  } = {}) {
    const { counts, positions, routes } = board;
    const emphasis = new Set(highlight);
    const activeExits = new Set(routes.filter(route => emphasis.has(route.index)).map(route => route.exit));
    const outlet = (x, i) => `M${x} ${counts[i] ? jointY - 2 : jointY + 3}V${hearthTop}`;
    const channel = (d, attributes) => `<path d="${d}" ${attributes}/>`;
    const base = `<g fill="none" stroke-linecap="round" stroke-linejoin="round">
      <g stroke="#acbab0" stroke-width="12">
        ${routes.map(route => channel(route.curve, "")).join("")}
        ${positions.map((x, i) => channel(outlet(x, i), "")).join("")}
      </g>
      <g stroke="#edf2e8" stroke-width="8">
        ${routes.map(route => channel(route.curve, "")).join("")}
        ${positions.map((x, i) => channel(outlet(x, i), "")).join("")}
      </g>
      <g stroke="${trail}" stroke-width="2.5">
        ${routes.map(route => channel(route.curve, "")).join("")}
        ${positions.map((x, i) => counts[i] ? channel(outlet(x, i), "") : "").join("")}
      </g>
      <g stroke="${activeTrail}" stroke-width="3.8">
        ${routes.filter(route => emphasis.has(route.index)).map(route => channel(route.curve, "")).join("")}
        ${positions.map((x, i) => activeExits.has(i) ? channel(outlet(x, i), "") : "").join("")}
      </g>
      ${positions.map((x, i) => counts[i] ? "" : `<path d="M${x - 7} ${jointY + 3}h14" stroke="#a8957f" stroke-width="3"/>`).join("")}
    </g>`;
    const stacks = routes.map(route => chimneyStack(route.x)).join("");
    const entrances = routes.map(({ index, x }) => chimneyMouth(index, x, emphasis.has(index) || markEntrances)).join("");
    const fireplaces = positions.map((x, i) => {
      const placed = marked.includes(i);
      const ring = placed ? `<rect x="${x - 33}" y="148" width="66" height="54" rx="10" fill="#faebbe"
        stroke="${activeTrail}" stroke-width="2.3"/>` : "";
      const token = `<g data-santa-chimney-fireplace="${i + 1}"
        transform="translate(${x - 31} ${fireplaceY - 27})">${fireplaceDrawing(i + 1, placed)}</g>`;
      const count = showTotals ? `<circle cx="${x + 36}" cy="166" r="10" fill="#f7efda" stroke="#bba889"/>
        ${text(x + 36, 166, counts[i], 14)}` : "";
      return ring + token + count;
    }).join("");
    const motion = routes.map(({ index, exit, curve }) =>
      channel(`${curve}V${fireplaceY}`, `fill="none" stroke="none" data-santa-chimney-route="${index + 1}"
        data-santa-chimney-destination="${exit + 1}"`)).join("");
    return svg(width, height, house() + roof() + stacks + base + entrances + fireplaces + santa() + motion, "santa-chimneys");
  }

  function describe(board, marked) {
    const routes = board.routes.map(route => route.exit + 1).join(", ");
    const targets = marked.map(exit => exit + 1).join(", ");
    return words(
      `From left to right, the chimneys lead to these fireplaces: ${routes}.${targets ? " Marked fireplaces: " + targets + "." : ""}`,
      `A kémények balról jobbra ezekhez a kandallókhoz vezetnek: ${routes}.${targets ? " Megjelölt kandallók: " + targets + "." : ""}`,
    );
  }

  function pairs(exits) {
    return exits.flatMap((first, i) => exits.slice(i + 1).map(second => ({
      value: first.value + "," + second.value,
      label: words(`Fireplaces ${first.value} and ${second.value}`, `${first.value}. és ${second.value}. kandalló`),
    })));
  }

  function fractionChoices(numerator, denominator) {
    const first = Math.min(denominator - 2, Math.max(0, numerator - 1));
    return [first, first + 1, first + 2].map(number => {
      const value = `${number}/${denominator}`;
      return { value, label: words(value, value) };
    });
  }

  const firstRoute = words("Follow the highlighted path from the chimney to the fireplace.",
    "Kövesd a kiemelt utat a kéménytől a kandallóig!");
  const secondHelp = [
    words("Follow the second path too. Where do the two paths meet?", "Kövesd a másik utat is! Hol találkozik a két út?"),
    words("Follow the other paths. Place boots at both fireplaces that the gift can reach.",
      "Kövesd a többi utat is! Tegyél csizmát mindkét kandallóhoz, ahová ajándék érkezhet!"),
    words("Count the chimneys that lead to each fireplace. Compare the three counts.",
      "Számold meg, hány kémény vezet az egyes kandallókhoz! Hasonlítsd össze a három számot!"),
    words("Count the highlighted paths. Put that number above the total number of chimneys in the fraction.",
      "Számold meg a kiemelt utakat! A tört aljára az összes kémény száma kerül, a tetejére a kiemelt utak száma."),
  ];

  function make(grade, counts, targets = [], bend = 0, worked = false) {
    const board = model(counts, bend);
    const { exits, routes } = board;
    const possible = counts.flatMap((count, i) => count ? [i] : []);
    const targetRoutes = routes.filter(route => targets.includes(route.exit)).map(route => route.index);
    const maximum = counts.indexOf(Math.max(...counts));
    const answer = grade === 4 ? `${targetRoutes.length}/${routes.length}`
      : grade === 2 ? possible.map(i => i + 1).join(",") : exits[maximum].value;
    const choices = grade === 4 ? fractionChoices(targetRoutes.length, routes.length)
      : grade === 2 ? pairs(exits) : exits.map(({ label, value }) => ({ label, value }));
    const marked = grade === 4 ? targets : worked ? (grade === 2 ? possible : [maximum]) : [];
    const visual = diagram(board, { marked });
    const highlighted = grade === 4 ? targetRoutes : routes.map(route => route.index);
    const firstHelp = grade === 4
      ? words("Each chimney is equally likely. Count all the chimneys on the roof.",
        "A Mikulás mindegyik kéménybe ugyanakkora eséllyel dobja az ajándékot. Számold meg az összes kéményt!")
      : firstRoute;
    const exercise = {
      prompt: blank,
      visual,
      visualLabel: describe(board, marked),
      answer,
      choices,
      hints: [
        { text: firstHelp, visual: diagram(board, { marked, highlight: grade === 4 ? [] : [0], markEntrances: grade === 4 }) },
        { text: secondHelp[grade - 1], visual: diagram(board, { marked, highlight: highlighted, showTotals: grade === 3 }) },
      ],
    };
    if (grade < 4) exercise.chimneys = { exits, pick: grade === 2 ? 2 : 1 };
    if (worked) exercise.chimneyDemo = routes.map(route => String(route.index + 1));
    return exercise;
  }

  const gradeOne = Array.from({ length: 12 }, (_, i) => [i % 2 ? [0, 2] : [2, 0], [], 1 + Math.floor(i / 2)]);
  const gradeTwo = [
    [0, 2, 2], [2, 2, 0], [0, 1, 3], [0, 3, 1], [1, 0, 3], [3, 0, 1], [1, 3, 0], [3, 1, 0],
    [0, 1, 2], [1, 0, 2], [3, 2, 0], [2, 0, 3],
  ].map(counts => [counts]);
  const gradeThree = [
    [3, 1, 2], [2, 3, 1], [2, 1, 3], [1, 2, 3], [1, 3, 2], [4, 1, 1], [1, 4, 1], [1, 1, 4],
  ].map(counts => [counts]).concat([
    [[3, 2, 1], [], 2], [[2, 3, 1], [], 3], [[1, 2, 3], [], 2], [[1, 4, 1], [], 3],
  ]);

  function chimneyInstruction(en, hu) {
    return words(`Santa is equally likely to put the gift in any chimney. ${en}`,
      `A Mikulás mindegyik kéménybe ugyanakkora eséllyel dobja az ajándékot. ${hu}`);
  }

  const lessons = [
    {
      title: words("Where does the gift land?", "Hová érkezik az ajándék?"),
      instruction: chimneyInstruction("Which fireplace should you put the boot by?", "Melyik kandallóhoz tedd a csizmát?"),
      variants: gradeOne,
      worked: [[2, 0], [], 0, true],
      explanation: words("Both chimneys lead to fireplace 1. Put the boot there to catch the gift every time.",
        "Mindkét kémény az 1. kandallóhoz vezet. Ha oda teszed a csizmát, biztosan elkapod az ajándékot."),
    },
    {
      title: words("Two boots for the gift", "Két csizma az ajándéknak"),
      instruction: chimneyInstruction("Which two fireplaces need boots to catch it every time?",
        "Melyik két kandallóhoz tegyél csizmát, hogy biztosan elkapd az ajándékot?"),
      variants: gradeTwo,
      worked: [[2, 0, 2], [], 0, true],
      explanation: words("The chimneys lead to fireplaces 1 and 3. Put a boot by each. No route leads to fireplace 2.",
        "A kémények az 1. és a 3. kandallóhoz vezetnek. Tegyél mindkettőhöz csizmát! A 2. kandallóhoz nem vezet út."),
    },
    {
      title: words("Which fireplace is most likely?", "Melyik kandalló a legesélyesebb?"),
      instruction: chimneyInstruction("With one boot, which fireplace gives you the best chance to catch it?",
        "Melyik kandallóhoz tedd az egyetlen csizmát, hogy a legnagyobb eséllyel kapd el az ajándékot?"),
      variants: gradeThree,
      worked: [[3, 2, 1], [], 0, true],
      explanation: words("Three chimneys lead to fireplace 1, two to fireplace 2, and one to fireplace 3. Put the boot at fireplace 1.",
        "Az 1. kandallóhoz három kémény vezet, a 2. kandallóhoz kettő, a 3. kandallóhoz egy. Az 1. kandallóhoz tedd a csizmát."),
    },
    {
      title: words("Write the chance as a fraction", "Esélyek törttel"),
      instruction: chimneyInstruction("What is the chance the gift lands in the boot?",
        "Mekkora az esélye, hogy az ajándék a csizmába esik?"),
      variants: [
        [[2, 1, 1], [0]], [[1, 2, 1], [1]], [[1, 3], [1]],
        [[2, 2, 1], [1]], [[3, 1, 1], [0]], [[4, 1], [0]],
        [[2, 3, 1], [2]], [[1, 3, 2], [1]], [[1, 1, 4], [2]], [[5, 1], [0]],
      ],
      worked: [[3, 2, 1], [0], 0, true],
      explanation: words("Three of the six equally likely chimneys lead to the boot. The chance is 3/6, or one half.",
        "A hat egyformán esélyes kémény közül három vezet a csizmához. Az esély 3/6, vagyis 1/2."),
    },
  ].map((lesson, index) => ({ ...lesson, make: (...parameters) => make(index + 1, ...parameters) }));

  root.KojaSantaChimneys = Object.freeze({
    lesson: grade => lessons[Number(grade) - 1] || null,
    fireplaceIcon,
    giftIcon,
  });
})(window);
