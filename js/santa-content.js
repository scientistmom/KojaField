(function () {
  "use strict";

  const words = (en, hu) => ({ en, hu });
  const chapter = Object.freeze(words("Poinsettia Patch", "Mikulásvirág"));
  const setSize = 8;
  // The mixed round keeps its saved lesson ID and stays at the end of the chapter.
  const lessonOrder = [1, 2, 3, 4, 5, 6, 7, 8, 10, 9];
  const blank = words("", "");
  const colors = {
    red: "#b85962",
    green: "#557f68",
    gold: "#c98a39",
    blue: "#527988",
    ink: "#263e38",
    line: "#b8c5bf",
    pale: "#edf3f0",
    snow: "#fafcfb",
    plum: "#836389"
  };

  function svg(width, height, content, model = "") {
    const marker = model ? ' data-model="' + model + '"' : "";
    return '<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" viewBox="0 0 ' + width + " " + height +
      '" width="' + width + '" height="' + height + '"' + marker + ' style="display:block;max-width:100%;height:auto;margin-inline:auto" ' +
      'font-family="inherit" text-anchor="middle" fill="' + colors.ink + '">' + content + "</svg>";
  }

  function label(x, y, value, size = 22, fill = colors.ink) {
    return '<text x="' + x + '" y="' + y + '" dominant-baseline="central" font-size="' + size +
      '" font-weight="700" fill="' + fill + '">' + value + "</text>";
  }

  function rect(x, y, width, height, fill, stroke = "none", radius = 5) {
    return '<rect x="' + x + '" y="' + y + '" width="' + width + '" height="' + height +
      '" rx="' + radius + '" fill="' + fill + '" stroke="' + stroke + '"/>';
  }

  function drawLine(x1, y1, x2, y2, color = colors.line, weight = 2) {
    return '<path d="M' + x1 + " " + y1 + "L" + x2 + " " + y2 +
      '" fill="none" stroke="' + color + '" stroke-width="' + weight + '" stroke-linecap="round"/>';
  }

  const pictures = {
    gift: {
      name: words("Gift", "Ajándék"),
      paint: color =>
        rect(4, 11, 24, 17, color, "none", 2) +
        rect(2, 9, 28, 6, color, "none", 2) +
        rect(14, 9, 4, 19, "#f7daa1", "none", 1) +
        '<path d="M16 10c-2-6-9-8-9-4 0 2 4 4 9 4 5 0 9-2 9-4 0-4-7-2-9 4" stroke="#e6b96b" stroke-width="2" fill="none"/>'
    },
    boot: {
      paint: color => '<path d="M6 6h14v11c0 2 3 3 6 3 4 0 5 2 5 4 0 3-2 5-6 5H7q-2 0-2-2Z" fill="' +
        color + '" stroke="#3a596a" stroke-width="1.3" stroke-linejoin="round"/>' +
        '<path d="M6 24h8q3 0 5 1h11v2q-1 2-5 2H7q-2 0-2-2Z" fill="#385564"/>' +
        '<path d="M8 12h9m-9 4h9" fill="none" stroke="#a2b8bc" stroke-width="1.6" stroke-linecap="round"/>' +
        rect(4, 4, 17, 6, "#fcf3dd", "#b9aa8e", 2)
    },
    bauble: {
      name: words("Bauble", "Karácsonyfadísz"),
      paint: color =>
        '<circle cx="16" cy="18" r="10" fill="' + color + '"/>' +
        '<path d="M13 8V5h6v3M16 5V2" fill="none" stroke="#a98447" stroke-width="2" stroke-linecap="round"/>' +
        '<path d="M8 16c5 2 11 2 16 0" fill="none" stroke="#f9e7b9" stroke-width="1.8"/>'
    },
    snowflake: {
      name: words("Snowflake", "Hópehely"),
      paint: color =>
        '<path d="M16 3v26M5 9.5l22 13M5 22.5l22-13M12 6l4 4 4-4m-8 20 4-4 4 4M5 14l5-1-1-5m18 10-5 1 1 5M5 18l5 1-1 5m18-10-5-1 1-5" fill="none" stroke="' +
        color + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>'
    },
    tree: {
      name: words("Tree", "Fenyő"),
      paint: color =>
        rect(14, 23, 4, 6, "#ac805d", "none", 1) +
        '<path d="M16 2 24 13h-4l8 12H4l8-12H8z" fill="' + color +
        '"/><circle cx="13" cy="14" r="1.2" fill="#f9e0ab"/><circle cx="20" cy="20" r="1.3" fill="#f9e0ab"/>'
    },
    sack: {
      name: words("Sack", "Zsák"),
      paint: color =>
        '<path d="M11 9 8 3q8-3 16 0l-3 6c5 4 8 10 8 15 0 7-26 7-26 0 0-5 3-11 8-15" fill="' + color +
        '"/><path d="M10 8q6 3 12 0m-6 1 4 4m-4-4-4 4" fill="none" stroke="#f6d237" stroke-width="1.4" stroke-linecap="round"/>'
    }
  };

  const pictureColor = { gift: colors.red, boot: colors.blue, bauble: colors.plum, snowflake: colors.blue, tree: colors.green, sack: "#aa7960" };

  function icon(kind, x = 0, y = 0, size = 32, color = pictureColor[kind]) {
    return '<g transform="translate(' + x + " " + y + ") scale(" + (size / 32) + ')">' +
      pictures[kind].paint(color) + "</g>";
  }

  function iconChoice(kind) {
    return { value: kind, label: pictures[kind].name, visual: svg(32, 32, icon(kind)) };
  }

  function numericChoices(answer, min, max, variation = 0) {
    const preferredStart = answer - (answer + variation) % 3;
    const start = Math.min(Math.max(preferredStart, min), max - 2);
    return [start, start + 1, start + 2].map(value => ({ value, label: words(String(value), String(value)) }));
  }

  function question(answer, hints, options = {}) {
    return { prompt: blank, visual: "", answer, hints, ...options };
  }

  function hint(en, hu, visual = "") {
    return { text: words(en, hu), visual };
  }

  function collection(count, kind, color, x, y, { numbers = false, markFirst = false } = {}) {
    let content = "";
    for (let i = 0; i < count; i++) {
      const px = x + 33 * (i % 5);
      const py = y + (numbers ? 45 : 35) * Math.floor(i / 5);
      if (markFirst && i === 0) {
        content += rect(px, py, 29, 28, colors.pale, colors.green, 6);
      }
      content += icon(kind, px, py, 29, color);
      if (numbers) content += label(px + 14.5, py + 34, i + 1, 13);
    }
    if (!count) {
      content += '<circle cx="' + (x + 20) + '" cy="' + (y + 15) + '" r="13" fill="none" stroke="' +
        colors.line + '" stroke-width="2" stroke-dasharray="4 4"/>';
    }
    return content;
  }

  function collectionCard(count, kind, options = {}) {
    const width = 16 + 33 * Math.max(2, Math.min(count, 5));
    const height = 18 + Math.max(1, Math.ceil(count / 5)) * (options.numbers ? 45 : 35);
    return svg(width, height, rect(1, 1, width - 2, height - 2, colors.snow, colors.line, 9) +
      collection(count, kind, pictureColor[kind], 9, 9, options));
  }

  function giftAddition(a, b, showCounts = false) {
    const firstWidth = 33 * Math.min(a, 5);
    const secondWidth = 33 * Math.min(b, 5);
    const width = firstWidth + secondWidth + 90;
    const height = a > 5 || b > 5 ? 78 : 44;
    const counts = showCounts
      ? label(firstWidth / 2, height + 7, a, 17, colors.red) +
        label(firstWidth + 32 + secondWidth / 2, height + 7, b, 17, colors.blue)
      : "";
    return svg(width, height + (showCounts ? 19 : 0),
      collection(a, "gift", colors.red, 3, 5) +
      label(firstWidth + 17, height / 2, "+") +
      collection(b, "gift", colors.blue, firstWidth + 32, 5) +
      label(firstWidth + secondWidth + 58, height / 2, "= ?", 24) + counts);
  }

  function equation(text, width = 310, size = 24) {
    return svg(width, 52, label(width / 2, 26, text, size));
  }

  function themedEquation(kind, text, width = 300) {
    return svg(width, 48, icon(kind, 2, 5, 37) + label((width + 39) / 2, 25, text, 25));
  }

  function countGifts(count) {
    const first = count ? "Start at the left. Count each gift once." : "Look for a gift in the box.";
    const firstHu = count ? "Kezdd balról! Minden ajándékot egyszer számolj!" : "Keress ajándékot a dobozban!";
    const second = count ? "Follow the numbers under the gifts. The last number tells how many there are." : "The box is empty. Zero means none.";
    const secondHu = count ? "Kövesd a számokat az ajándékok alatt! Az utolsó mutatja, hány ajándék van." : "A doboz üres. A nulla azt jelenti, hogy nincs benne ajándék.";
    return question(count, [
      hint(first, firstHu, collectionCard(count, "gift", { markFirst: true })),
      hint(second, secondHu, collectionCard(count, "gift", { numbers: true }))
    ], {
      visual: collectionCard(count, "gift"),
      visualLabel: words(count === 1 ? "One gift" : count + " gifts", count + " ajándék"),
      choices: numericChoices(count, 0, 10),
    });
  }

  function bootRow(count, pairs = 0) {
    const width = 20 + Math.max(count, 2) * 42;
    const start = (width - 42 * count) / 2;
    let drawings = "";
    for (let index = 0; index < count; index++) {
      const x = start + index * 42;
      const paired = index < pairs;
      if (paired) {
        drawings += rect(x + 1, 4, 40, 82, colors.pale, "#c7d8cb", 7);
        drawings += drawLine(x + 20, 41, x + 20, 53, "#77947c", 2);
        drawings += icon("gift", x + 4, 53, 34);
      }
      drawings += icon("boot", x + 4, 6, 35);
    }
    return svg(width, pairs ? 90 : 46, drawings, "santa-boot-row");
  }

  function giftChoice(count) {
    const columns = Math.min(3, count);
    const rows = Math.ceil(count / 3);
    let drawings = count ? "" : '<circle cx="44" cy="33" r="15" fill="none" stroke="' +
      colors.line + '" stroke-width="2.5" stroke-dasharray="5 4"/>';
    for (let index = 0; index < count; index++) {
      const line = Math.floor(index / 3);
      const width = line === rows - 1 ? count - line * 3 : columns;
      const x = (88 - 27 * width) / 2 + 27 * (index % 3);
      const y = (66 - 28 * rows) / 2 + 28 * line;
      drawings += icon("gift", x, y, 27);
    }
    return {
      value: count,
      label: words(count + (count === 1 ? " gift" : " gifts"), count + " ajándék"),
      visual: svg(88, 66, drawings, "santa-gift-choice"),
    };
  }

  function matchBoots(count, first, second) {
    return question(count, [
      hint("Match one gift to the first little boot.", "Az első kiscsizmához egy ajándék tartozik.", bootRow(count, 1)),
      hint("Make one pair for every boot. Check that no gifts are left over.",
        "Minden kiscsizmához keress egy ajándékot! Ne maradjon ki ajándék!", bootRow(count, count)),
    ], {
      visual: bootRow(count),
      visualLabel: words(count + (count === 1 ? " little boot" : " little boots"), count + " kiscsizma"),
      choices: [count, first, second].sort((a, b) => a - b).map(giftChoice),
    });
  }

  function joinGifts(a, b) {
    const height = a + b > 5 ? 91 : 53;
    return question(a + b, [
      hint("Count the red gifts, then the blue gifts.", "Számold meg a piros, majd a kék ajándékokat!", giftAddition(a, b, true)),
      hint("Count all the gifts together.", "Számold meg együtt az összes ajándékot!", svg(181, height,
        rect(1, 1, 179, height - 2, colors.snow, colors.line, 8) +
        Array.from({ length: a + b }, (_, i) => icon("gift", 9 + (i % 5) * 33, 9 + Math.floor(i / 5) * 37, 29, i < a ? colors.red : colors.blue)).join("")))
    ], {
      visual: giftAddition(a, b),
      visualLabel: words(a + " red and " + b + " blue gifts", a + " piros és " + b + " kék ajándék"),
      choices: numericChoices(a + b, 0, 10, a),
    });
  }

  function sleighPicture(remaining, falling, step = 0) {
    const sleigh = `<g stroke-linecap="round" stroke-linejoin="round">
      <path d="M28 104q5 12 20 12h119q16 0 23-8M54 99l4 16m101-16-6 16" fill="none" stroke="#90684f" stroke-width="4"/>
      <path d="M9 67q-1-6 5-8l9-2q7 30 24 30h137l-6 12q-4 6-12 7H53Q27 106 16 85Z" fill="#b05b66" stroke="#824c56" stroke-width="2"/>
      <path d="M16 63q9 29 29 30h135" fill="none" stroke="#f2d39d" stroke-width="2.6"/>
      <path d="M62 100h98m-105 17h105" fill="none" stroke="#e2b587" stroke-width="1.5"/>
    </g>`;
    const arrow = '<path d="M188 66q20 1 27 19m-9-4 9 4 2-10" fill="none" stroke="' +
      (step === 1 ? colors.blue : "#82999d") + '" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>';
    let load = step === 1 ? rect(24, 12, 160, 75, "#f1f7ef", "none", 9) : "";
    for (let i = 0; i < remaining; i++) {
      const row = Math.floor(i / 5);
      const rowSize = Math.min(5, remaining - row * 5);
      const x = 26 + (5 - rowSize) * 16 + (i % 5) * 32;
      // Fill the lower row first; any extra gifts sit centred above it.
      const y = 51 - row * 36;
      load += '<g data-santa-gift="remaining">' + icon("gift", x, y, 32) + '</g>';
      if (step === 2) load += label(x + 16, y + 32, i + 1, 12);
    }

    let dropped = "";
    for (let i = 0; i < falling; i++) {
      const row = Math.floor(i / 3);
      const rowSize = Math.min(3, falling - row * 3);
      const x = 218 + (3 - rowSize) * 14 + (i % 3) * 28;
      const y = 84 + row * 30 + (i % 2) * 3;
      const tilt = i % 2 ? 9 : -9;
      dropped += '<g data-santa-gift="falling" transform="rotate(' + tilt + " " + (x + 14) + " " + (y + 14) + ')">' +
        icon("gift", x, y, 27, step ? "#b98387" : colors.red) + '</g>';
    }
    return svg(306, 146, load + sleigh + arrow + dropped, "santa-sleigh-subtraction");
  }

  function deliverGifts(a, b, writeSubtraction = false) {
    const remaining = a - b;
    const visual = sleighPicture(remaining, b);
    const visualLabel = words(remaining + (remaining === 1 ? " gift" : " gifts") + " on the sleigh. " +
      b + (b === 1 ? " gift is" : " gifts are") + " falling off.",
      remaining + " ajándék a szánon. " + b + " leesik.");
    if (writeSubtraction) {
      return question(remaining, [
        hint("Count all the gifts, including the ones that fell. Write that number first.",
          "Számold meg az összes ajándékot, a leesőket is! Ez lesz az első szám.", visual),
        hint("Subtract the gifts that fell. Write how many stayed after the equals sign.",
          "Vond ki a leeső ajándékok számát! Az egyenlőségjel után írd be, mennyi maradt!",
          equation(a + " − " + b + " = ?", 210)),
      ], {
        prompt: words("Write the subtraction.", "Írd fel a kivonást!"),
        visual,
        visualLabel,
        subtraction: [a, b, remaining],
      });
    }
    return question(remaining, [
      hint("The arrow points to the gifts that fell. Look at the sleigh.",
        "A nyíl a leeső ajándékok felé mutat. Nézd meg a szánt!", sleighPicture(remaining, b, 1)),
      hint("Count only the gifts on the sleigh.", "Csak a szánon lévő ajándékokat számold!", sleighPicture(remaining, b, 2))
    ], { visual, visualLabel, choices: numericChoices(remaining, 0, 10, a) });
  }

  function ornamentPattern(cycle, full, palette) {
    const visible = Array.from({ length: full }, (_, i) => cycle[i % cycle.length]);
    const answer = cycle[full % cycle.length];
    const width = (full + 1) * 36 + 6;
    const pattern = (outlined, marked) => svg(width, 45,
      (marked ? rect(5 + (full % cycle.length) * 36, 7, 29, 30, "#dcebe2", colors.green, 5) : "") +
      visible.map((kind, i) => icon(kind, 4 + i * 36, 6)).join("") +
      (outlined ? rect(3, 4, cycle.length * 36, 36, "none", colors.green, 6) : "") +
      rect(4 + full * 36, 5, 33, 35, "none", colors.line, 6) +
      label(20 + full * 36, 23, "?", 23));
    const choices = palette.filter(kind => cycle.includes(kind)).concat(palette.filter(kind => !cycle.includes(kind))).slice(0, 3);
    return question(answer, [
      hint("Find the part that repeats.", "Keresd meg az ismétlődő részt!", pattern(true, false)),
      hint("Find the marked picture. The same picture goes where the question mark is.",
        "Nézd meg a kiemelt képet! A kérdőjelhez ugyanez a kép illik.", pattern(true, true))
    ], {
      visual: pattern(false, false),
      visualLabel: words(
        visible.map(kind => pictures[kind].name.en).join(", ") + ", ?",
        visible.map(kind => pictures[kind].name.hu).join(", ") + ", ?",
      ),
      choices: choices.sort((a, b) => palette.indexOf(a) - palette.indexOf(b)).map(iconChoice),
    });
  }

  function compareSacks(a, b) {
    const tensA = Math.floor(a / 10) * 10;
    const tensB = Math.floor(b / 10) * 10;
    const answer = a < b ? "<" : a > b ? ">" : "=";
    const strategy = a === b
      ? words("Both the tens and the ones match.", "A tízesek és az egyesek száma is ugyanannyi.")
      : tensA === tensB
        ? words("The tens match. Compare the ones.", "A tízesek száma egyforma. Hasonlítsd össze az egyeseket!")
        : words("The number with more tens is larger.", "Az a szám nagyobb, amelyikben több tízes van.");
    const parts = (value, tens) => value % 10 ? tens + " + " + value % 10 : tens;
    const sackLabel = (x, number) =>
      icon("sack", x, 3, 76) + rect(x + 13, 33, 50, 26, "#fff9e9", "#d8c3a4", 5) +
      label(x + 38, 46, number, 24);
    return question(answer, [
      hint("Split each label into tens and ones.", "Bontsd fel mindkét számot tízesekre és egyesekre!", svg(275, 53,
        label(61, 26, parts(a, tensA), 21) + label(137, 26, "?") + label(214, 26, parts(b, tensB), 21))),
      hint(strategy.en, strategy.hu, equation((tensA === tensB ? a % 10 : tensA) + "  ?  " + (tensA === tensB ? b % 10 : tensB), 170))
    ], {
      visual: svg(232, 78, sackLabel(8, a) + label(116, 46, "?", 27) + sackLabel(148, b)),
      visualLabel: words(a + " compared with " + b, a + " és " + b + " összehasonlítása"),
      choices: [
        { value: "<", label: words("<", "<") },
        { value: ">", label: words(">", ">") },
        { value: "=", label: words("=", "=") }
      ]
    });
  }

  function missingGifts(loaded, total) {
    const firstStop = Math.ceil(loaded / 10) * 10;
    return question(total - loaded, [
      hint("Start with the gifts already packed. Count up to the total.", "Indulj a felrakott ajándékok számától, és számolj tovább az összesig!",
        equation(loaded + " + ? = " + total)),
      hint("Go up to the next ten, then to the total. Add the two jumps.",
        "Lépj a következő kerek tízesig, aztán a szán teljes kapacitásáig! Add össze a két ugrást!",
        svg(290, 65, label(32, 43, loaded) + label(145, 43, firstStop) + label(258, 43, total) +
          label(89, 19, "+" + (firstStop - loaded), 16) + label(202, 19, "+" + (total - firstStop), 16) +
          label(89, 43, "→", 24) + label(202, 43, "→", 24)))
    ], { prompt: words(loaded + " gifts are on the sleigh. It holds " + total + " in all. How many more fit?",
      "A szánon " + loaded + " ajándék van. Összesen " + total + " fér rá. Hány fér még fel?") });
  }

  function giftGroups(groups, size, showFirst = false) {
    const cols = Math.min(groups, 3);
    const w = 68;
    const h = 66;
    return svg(cols * w, Math.ceil(groups / cols) * h, Array.from({ length: groups }, (_, i) => {
      const x = (i % cols) * w + 4;
      const y = Math.floor(i / cols) * h + 4;
      let group = rect(x, y, 60, 57, i === 0 && showFirst ? colors.pale : colors.snow, i === 0 && showFirst ? colors.green : colors.line, 7);
      const rows = Math.ceil(size / 3);
      for (let j = 0; j < size; j++) {
        const row = Math.floor(j / 3);
        const rowSize = Math.min(3, size - 3 * row);
        group += icon("bauble", x + (60 - 17 * rowSize) / 2 + (j % 3) * 17, y + (57 - 18 * rows) / 2 + row * 18, 17);
      }
      return group;
    }).join(""));
  }

  function groupOrnaments(groups, size) {
    return question(groups * size, [
      hint("Find how many ornaments are in one box. Each box has the same number.", "Számold meg a díszeket az egyik dobozban! Mindegyik dobozban ugyanannyi van!", giftGroups(groups, size, true)),
      hint("Add " + size + " for each box.", "Minden dobozhoz adj hozzá " + size + " díszt!",
        equation(Array(groups).fill(size).join(" + ") + " = ?", 310, 20))
    ], {
      visual: giftGroups(groups, size),
      visualLabel: words(groups + " boxes, " + size + " ornaments in each.", groups + " doboz, mindegyikben " + size + " dísz."),
    });
  }

  function time(minutes) {
    const hour = Math.floor(minutes / 60);
    return hour + ":" + String(minutes % 60).padStart(2, "0");
  }

  function tripTimes(times, jumps) {
    const positions = times.length === 2 ? [48, 256] : [37, 152, 267];
    const faces = times.map((minutes, index) => {
      const x = positions[index];
      const edge = index === 0 ? "#659380" : index === times.length - 1 ? "#879ab2" : "#c3ccb5";
      return rect(x - 34, 30, 68, 34, index === 0 ? "#eaf2e8" : "#fff9eb", edge, 8) +
        label(x, 47, time(minutes), 21);
    }).join("");
    const steps = jumps.map((jump, index) => {
      const start = positions[index] + 39;
      const end = positions[index + 1] - 39;
      return drawLine(start, 47, end, 47, "#709081") +
        drawLine(end - 6, 42, end, 47, "#709081") +
        drawLine(end - 6, 52, end, 47, "#709081") +
        label((start + end) / 2, 20, jump, 16);
    }).join("");
    return svg(304, 70, faces + steps);
  }

  function sleighMinutes(start, end) {
    const nextHour = (Math.floor(start / 60) + 1) * 60;
    const middle = end > nextHour ? nextHour : start + 10;
    return question(end - start, [
      hint("Count forward from departure to arrival. Use jumps of five minutes.", "Az indulástól az érkezésig számolj előre, ötperces lépésekben!",
        tripTimes([start, start + 5, end], ["+5", "…"])),
      hint("Add the minutes in the two jumps.", "Add össze a két nyíl fölött látható perceket!",
        tripTimes([start, middle, end], ["+" + (middle - start), "+" + (end - middle)]))
    ], {
      visual: tripTimes([start, end], ["?"]),
      visualLabel: words("Departs at " + time(start) + ", arrives at " + time(end),
        "Indulás " + time(start) + ", érkezés " + time(end)),
      unit: words("min", "perc"),
      choices: numericChoices((end - start) / 5, 2, 11, start).map(choice => ({ value: choice.value * 5,
        label: words(choice.value * 5 + " min", choice.value * 5 + " perc") }))
    });
  }

  function placeValueTokens(n, x) {
    const places = [
      [Math.floor(n / 100), 100, colors.green],
      [Math.floor(n / 10) % 10, 10, colors.blue],
      [n % 10, 1, colors.red]
    ];
    return places.map(([count, value, color], row) =>
      Array.from({ length: count }, (_, i) => {
        const cx = x + 16 + (i % 5) * 28;
        const cy = 16 + row * 46 + Math.floor(i / 5) * 21;
        return icon("gift", cx - 12, cy - 13, 24, color) +
          rect(cx - 9, cy + 1, 18, 9, "#fff9e9", "none", 2) +
          label(cx, cy + 5.5, value, 8);
      }).join("")).join("");
  }

  function addParcels(a, b) {
    const hundreds = Math.floor(a / 100) * 100 + Math.floor(b / 100) * 100;
    const tens = Math.floor(a / 10) % 10 * 10 + Math.floor(b / 10) % 10 * 10;
    const ones = a % 10 + b % 10;
    const sumParts = (...parts) => parts.filter(Boolean).join(" + ");
    const joined = sumParts(hundreds, tens, ones);
    const regroupedTens = tens + (ones >= 10 ? 10 : 0);
    const regrouped = sumParts(hundreds + Math.floor(regroupedTens / 100) * 100, regroupedTens % 100, ones % 10);
    const exchange = ones >= 10 && regroupedTens >= 100
      ? words("Trade ten ones for one ten, then ten tens for one hundred.",
        "Válts tíz egyest egy tízesre, majd tíz tízest egy százasra!")
      : ones >= 10
        ? words("Trade ten ones for one ten.", "Válts tíz egyest egy tízesre!")
        : regroupedTens >= 100
          ? words("Trade ten tens for one hundred.", "Válts tíz tízest egy százasra!")
          : words("Add the place values together.", "Add össze a kapott részeket!");
    const regrouping = regrouped !== joined
      ? svg(270, 76, label(135, 20, joined, 20) + label(135, 54, "= " + regrouped, 20))
      : equation(joined + " = ?");
    return question(a + b, [
      hint("Put gifts of the same value together.", "Add össze az azonos értékű ajándékokat!",
        svg(321, 139, placeValueTokens(a, 1) + label(161, 66, "+") + placeValueTokens(b, 178))),
      hint(exchange.en, exchange.hu, regrouping)
    ], {
      visual: themedEquation("gift", a + " + " + b + " = ?"),
      visualLabel: words(a + " plus " + b, a + " meg " + b),
    });
  }

  function multiplySacks(size, groups) {
    const tens = Math.floor(size / 10) * 10;
    const ones = size % 10;
    const split = ones ? size + " = " + tens + " + " + ones : size + " = " + tens;
    const product = tens + " × " + groups + (ones ? " + " + ones + " × " + groups : "");
    return question(size * groups, [
      hint("Find the tens and ones in one sack.", "Bontsd fel egy zsák ajándékainak számát tízesekre és egyesekre!",
        equation(split)),
      hint("Multiply each part by the number of sacks.", "Szorozd meg a részeket a zsákok számával, majd add össze!",
        equation(product, 280, 20))
    ], { prompt: words("Each sack holds " + size + " gifts. How many gifts are in " + groups + " sacks?",
      "Egy zsákban " + size + " ajándék van. Hány ajándék van " + groups + " zsákban?") });
  }

  function leftoverOrnaments(total, size) {
    const groups = Math.floor(total / size);
    const packed = groups * size;
    return question(total % size, [
      hint("Start with one full box. Find how many full boxes fit into " + total + " ornaments.",
        "Indulj egy teli dobozzal! Keresd meg, hány teli dobozba elég " + total + " dísz!", svg(size * 21 + 18, 39,
          rect(1, 1, size * 21 + 16, 37, colors.snow, colors.line, 7) +
          Array.from({ length: size }, (_, i) => icon("bauble", 9 + i * 21, 7, 21)).join(""))),
      hint(groups + " full boxes hold " + packed + " ornaments. Subtract those from " + total + ".",
        groups + " teli dobozba " + packed + " dísz fér. Ennyit vonj ki az összesből!",
        equation(total + " − " + packed + " = ?"))
    ], { prompt: words("Pack " + total + " ornaments, " + size + " to a box. How many are left over after filling as many boxes as you can?",
      total + " díszt csomagolsz. Egy dobozba " + size + " dísz fér. Hány dísz marad ki, ha annyi dobozt töltesz meg, amennyit tudsz?") });
  }

  function partsDiagram(whole, denominator, selected, value = "?", selectedLabel = "") {
    const stride = 41;
    const width = denominator * stride + 12;
    let content = whole === "" ? "" : label(width / 2, 11, whole, 16) +
      drawLine(8, 24, width - 8, 24) + drawLine(8, 24, 8, 28) + drawLine(width - 8, 24, width - 8, 28);
    for (let i = 0; i < denominator; i++) {
      content += rect(8 + stride * i, 32, 38, 29, i < selected ? "#dcebe2" : colors.snow, i < selected ? colors.green : colors.line, 4);
      content += label(27 + stride * i, 46, value, 15);
    }
    if (selectedLabel !== "") {
      const end = 8 + selected * stride - 3;
      content += drawLine(8, 66, end, 66, colors.green) + drawLine(8, 63, 8, 66, colors.green) + drawLine(end, 63, end, 66, colors.green) +
        label((8 + end) / 2, 80, selectedLabel, 16, colors.green);
    }
    return svg(width, selectedLabel === "" ? 64 : 91, content);
  }

  function ornamentFraction(part, bottom, perGroup) {
    const total = bottom * perGroup;
    return question(part * perGroup, [
      hint("Split the ornaments into " + bottom + " equal groups.", "Oszd el a díszeket " + bottom + " egyenlő csoportba!", partsDiagram(total, bottom, 0)),
      hint("There are " + perGroup + " ornaments in one group. Count " + part + " of those groups.",
        "Egy csoportban " + perGroup + " dísz van. Számold össze " + part + " csoport díszeit!", partsDiagram(total, bottom, part, perGroup))
    ], { prompt: words("There are " + total + " ornaments. Put " + part + "/" + bottom + " on the tree. How many is that?",
      total + " díszből " + part + "/" + bottom + " részt teszel a fára. Ez hány dísz?") });
  }

  function changeLabels(total, round, difference) {
    const used = round + difference;
    const direction = difference < 0 ? "−" : "+";
    const count = Math.abs(difference);
    const halfway = total - round;
    return question(total - used, [
      hint(used + " is close to " + round + ". Subtract the round number first.",
        "Könnyebb először a hozzá közeli kerek százast kivonni.",
        svg(280, 64, label(140, 18, used + " = " + round + " " + direction + " " + count, 19) +
          label(140, 46, total + " − " + round + " = ?", 21))),
      difference < 0 ?
        hint("You took away " + count + " too many. Add them back.", "A kerek százast kivonva túl sokat vettél el. Add vissza a különbséget!",
          equation(halfway + " + " + count + " = ?")) :
        hint("You still need to take away " + count + " more.", "Kevesebbet vontál ki a kelleténél. Vond ki a különbséget is!",
          equation(halfway + " − " + count + " = ?"))
    ], {
      visual: themedEquation("gift", total + " − " + used + " = ?", 324),
      visualLabel: words(total + " minus " + used, total + " mínusz " + used),
    });
  }

  function rebuildOrnaments(part, bottom, perGroup) {
    const covered = part * perGroup;
    return question(bottom * perGroup, [
      hint(covered + " ornaments fill " + part + " equal parts. Divide by " + part + " to find one part.",
        covered + " dísz jut " + part + " egyenlő részre. Oszd el őket a zöld mezők között!",
        partsDiagram("?", bottom, part, "?", covered)),
      hint("One part has " + perGroup + " ornaments. Count all " + bottom + " parts.",
        "Egy részben " + perGroup + " dísz van. Számold össze mind a " + bottom + " rész díszeit!",
        partsDiagram("?", bottom, part, perGroup, covered))
    ], { prompt: words(covered + " ornaments are ready. That is " + part + "/" + bottom + " of all the ornaments. How many are there in all?",
      covered + " dísz készült el. Ez az összes dísz " + part + "/" + bottom + " része. Hány dísz lesz összesen?") });
  }

  function ribbonLength(metres, centimetres, cut) {
    const length = metres * 100 + centimetres;
    return question(length - cut, [
      hint("A metre is 100 centimetres. Convert the metres first.", "Egy méter 100 centiméter. Először a métereket váltsd át!",
        equation("1 m = 100 cm") + equation(metres + " × 100 + " + centimetres + " = ?")),
      hint("The ribbon was " + length + " cm long. Subtract the part you used.", "A szalag " + length + " cm hosszú volt. Vond ki a felhasznált rész hosszát!",
        equation(length + " − " + cut + " = ?")),
    ], { prompt: words("Your ribbon is " + metres + " m " + centimetres + " cm long. You use " + cut + " cm. How many centimetres are left?",
      "A szalag " + metres + " m " + centimetres + " cm hosszú. Felhasználsz " + cut + " cm-t. Hány centiméter marad?"),
      unit: words("cm", "cm") });
  }

  function yardDiagram(wide, tall, showAll) {
    const scale = Math.min(160 / wide, 88 / tall);
    const width = wide * scale;
    const height = tall * scale;
    const x = 42;
    const y = 27;
    return svg(width + 84, height + 57,
      rect(x, y, width, height, "#edf3ef", colors.green, 1) +
      icon("tree", x + 8, y + 6, Math.min(24, height - 12)) +
      icon("gift", x + width / 2 - 11, y + height / 2 - 11, 22) +
      label(x + width / 2, y - 12, wide + " m", 15) +
      label(x + width + 22, y + height / 2, tall + " m", 15) +
      (showAll ? label(x + width / 2, y + height + 13, wide + " m", 15) +
        label(x - 21, y + height / 2, tall + " m", 15) : ""));
  }

  function yardPerimeter(wide, tall) {
    return question(2 * (wide + tall), [
      hint("Trace all four sides. Opposite sides of a rectangle are the same length.", "Kövesd végig mind a négy oldalt! A téglalap szemközti oldalai egyforma hosszúak!",
        yardDiagram(wide, tall, true)),
      hint("Add one length for each side as you go around.", "Add össze sorban a négy oldal hosszát!",
        equation(wide + " + " + tall + " + " + wide + " + " + tall + " = ?", 290)),
    ], {
      visual: yardDiagram(wide, tall, false),
      visualLabel: words("Rectangle, " + wide + " m by " + tall + " m", "Téglalap, " + wide + " m és " + tall + " m hosszú oldalakkal"),
      unit: words("m", "m"),
    });
  }

  function pool(a, b, accept = () => true) {
    return a.flatMap(first => b.filter(second => accept(first, second)).map(second => [first, second]));
  }

  const range = (from, to) => Array.from({ length: to - from + 1 }, (_, key) => from + key);
  const palette = ["gift", "bauble", "snowflake", "tree"];
  const cyclePool = pool(palette, palette, (a, b) => a !== b).flatMap(([a, b]) => [
    [[a, b], 5, palette], [[a, b], 4, palette], [[a, a, b], 5, palette], [[a, b, b], 5, palette]
  ]).concat([
    [["tree", "gift", "bauble"], 5, palette],
    [["bauble", "snowflake", "gift"], 5, palette],
    [["gift", "tree", "snowflake"], 5, palette],
    [["snowflake", "bauble", "tree"], 5, palette],
  ]);

  function lesson(title, instruction, make, variants, worked, explanation, preview) {
    return { title, instruction, make, variants, worked, explanation, preview };
  }

  const bootQuestions = range(1, 5).flatMap(count => {
    const distractors = range(Math.max(0, count - 2), Math.min(6, count + 2)).filter(value => value !== count);
    return pool(distractors, distractors, (first, second) =>
      first < second && (count !== 3 || first !== 2 || second !== 4))
      .map(([first, second]) => [count, first, second]);
  });

  const bootsLesson = lesson(
    words("A gift for every boot", "Ajándék a kiscsizmákba"),
    words("Which picture has one gift for each boot?", "Melyik képen van pont annyi ajándék, ahány kiscsizma?"),
    matchBoots, bootQuestions, [3, 2, 4],
    words("Match one gift to each boot. Three boots need three gifts.", "Párosítsd őket! Három kiscsizmához három ajándék kell."),
    (count) => bootRow(count, count),
  );

  const mixedLesson = {
    title: words("Winter review", "Téli vegyes gyakorlás"),
    instruction: blank,
    mixed: true,
    preview: svg(132, 43, icon("gift", 4, 4, 34) +
      rect(49, 7, 34, 31, "#fff9eb", colors.line, 4) +
      drawLine(49, 14, 83, 14, colors.line) +
      label(66, 25, "24", 15) + icon("sack", 93, 3, 35)),
  };

  const lessonsByGrade = [
    [
      lesson(words("Gifts to count", "Ajándékszámlálás"), words("How many gifts?", "Hány ajándék van?"),
        countGifts, range(0, 10).filter(n => n !== 4).map(n => [n]), [4],
        words("Count each gift once. There are four.", "Számolj meg minden ajándékot egyszer! Négy van.")),
      lesson(words("Pack the sleigh", "Ajándékok a szánra"), words("How many gifts altogether?", "Hány ajándék van összesen?"),
        joinGifts, pool(range(1, 6), range(1, 5), (a, b) => a + b <= 10 && (a !== 2 || b !== 3)), [2, 3],
        words("Two red gifts and three blue gifts make five gifts.", "Két piros és három kék ajándék együtt öt.")),
      lesson(words("Off the sleigh", "Ajándékosztás"), words("How many gifts stay on the sleigh?", "Hány ajándék marad a szánon?"),
        deliverGifts, pool(range(3, 10), range(1, 5), (a, b) => b <= a && (a !== 5 || b !== 2)), [5, 2, true],
        words("Two of the five gifts fell off. Three are still on the sleigh.", "Öt ajándékból kettő leesett. Három maradt a szánon.")),
      lesson(words("Winter patterns", "Téli minták"), words("Which picture comes next?", "Melyik kép következik?"),
        ornamentPattern, cyclePool, [["gift", "snowflake", "bauble"], 5, palette],
        words("A gift and a snowflake are always followed by a bauble.",
          "Az ajándék és a hópehely után mindig a karácsonyfadísz következik."))
    ],
    [
      lesson(words("Compare sack labels", "Számok a zsákokon"),
        words("Choose the sign between the two numbers.", "Válaszd ki a két szám közé illő jelet!"),
        compareSacks, pool([23, 29, 34, 37, 45, 58, 62, 68, 71, 83, 96], [21, 28, 35, 41, 46, 52, 63, 69, 76, 87, 99])
          .concat([[23, 23], [45, 45], [71, 71]]), [64, 62],
        words("Both numbers have six tens. Four ones are more than two, so 64 > 62.", "Mindkét számban hat tízes van. Négy egyes több, mint kettő, ezért 64 > 62.")),
      lesson(words("Room on the sleigh", "Hely a szánon"), blank,
        missingGifts, pool([23, 27, 34, 46, 48, 53, 58, 64, 65, 74, 76, 87], [40, 50, 60, 70, 80, 90, 100],
          (a, b) => b - a > 10 && b - a < 35), [36, 50],
        words("From 36, add 4 to reach 40, then 10 to reach 50. There is room for 14.", "36-tól 4 lépés a 40-ig, onnan még 10 az 50-ig. Még 14 ajándék fér fel."),
        (loaded, total) => themedEquation("gift", loaded + " + ? = " + total, 220)),
      lesson(words("Boxes of ornaments", "Díszek a dobozokban"), words("How many ornaments altogether?", "Hány dísz van összesen?"),
        groupOrnaments, pool(range(2, 6), range(2, 5), (a, b) => a !== 3 || b !== 4), [3, 4],
        words("There are four ornaments in every box. 4 + 4 + 4 = 12.", "Minden dobozban négy dísz van. 4 + 4 + 4 = 12.")),
      lesson(words("Sleigh travel time", "A szán menetideje"), words("How many minutes does the trip take?", "Hány percig tart az út?"),
        sleighMinutes, pool([380, 415, 435, 470, 495, 515, 535, 550, 575], [15, 20, 25, 30, 35, 40, 45]).map(([start, duration]) => [start, start + duration]),
        [465, 495],
        words("15 minutes to 8:00, then another 15 minutes. The trip takes 30 minutes.", "8:00-ig 15 perc telik el, utána még 15. Az út 30 percig tart."))
    ],
    [
      lesson(words("Add the parcels", "Ajándékok összeadása"), words("Add.", "Add össze!"),
        addParcels, pool([128, 146, 219, 237, 243, 278, 315, 327, 394, 448], [124, 136, 147, 212, 235, 263, 289, 322, 419]),
        [236, 148],
        words("300 + 70 + 14. Exchange ten ones for one ten: 300 + 80 + 4 = 384.",
          "300 + 70 + 14. Válts át tíz egyest egy tízesre: 300 + 80 + 4 = 384.")),
      lesson(words("Santa’s sacks", "A Mikulás zsákjai"), blank,
        multiplySacks, pool([13, 16, 18, 22, 23, 26, 32, 35, 42, 46, 52, 61], range(2, 8)), [24, 3],
        words("In three sacks there are 3 × 20 and 3 × 4 gifts. 60 + 12 = 72.", "Három zsákban 3 × 20 és 3 × 4 ajándék van. 60 + 12 = 72."),
        (size, groups) => themedEquation("sack", groups + " × " + size, 152)),
      lesson(words("Ornaments left over", "Kimaradó díszek"), blank,
        leftoverOrnaments, pool(range(17, 58), range(3, 8), (total, size) => Math.floor(total / size) >= 3 && Math.floor(total / size) <= 9 && (total !== 26 || size !== 6)),
        [26, 6],
        words("Four boxes hold 24 ornaments. 26 − 24 = 2 left over.", "Négy dobozba 24 dísz fér. 26 − 24 = 2, ennyi marad ki."),
        (total, size) => themedEquation("bauble", total + " ÷ " + size, 150)),
      lesson(words("A share for the tree", "Díszek a karácsonyfára"), blank,
        ornamentFraction, [[1, 2], [1, 3], [2, 3], [1, 4], [2, 4], [3, 4], [2, 5], [3, 5], [4, 5]]
          .flatMap(([part, bottom]) => range(4, 10).filter(n => part !== 2 || bottom !== 3 || n !== 8).map(n => [part, bottom, n])),
        [2, 3, 8],
        words("One third of 24 is 8. Two thirds are 8 + 8 = 16.", "24 harmada 8. A kétharmada 8 + 8 = 16."),
        (part, bottom, perGroup) => partsDiagram(bottom * perGroup, bottom, part, ""))
    ],
    [
      lesson(words("Count the remaining parcels", "A megmaradt csomagok"), words("Subtract.", "Vond ki!"),
        changeLabels, [1247, 1342, 1536, 1768, 2035, 2313, 2486, 3214].flatMap(total =>
          pool([300, 400, 600, 700, 900], [-8, -5, -2, 2, 5, 8]).map(([round, diff]) => [total, round, diff])),
        [1245, 400, -2],
        words("Subtracting 400 gives 845. Since you took away 2 too many, add 2 to get 847.",
          "1245 − 400 = 845. Kettővel többet vontál ki, ezért adj vissza kettőt! Az eredmény 847.")),
      lesson(words("Find the whole collection", "Az összes dísz"), blank,
        rebuildOrnaments, [[2, 3], [3, 4], [3, 5], [4, 5], [5, 6]]
          .flatMap(([part, bottom]) => range(3, 10).filter(n => part !== 3 || bottom !== 4 || n !== 5).map(n => [part, bottom, n])),
        [3, 4, 5],
        words("15 ornaments fill three parts, so one part has 5. Four parts have 20.", "Három részben 15 dísz van, így egy részben 5. Négy részben 20 dísz van."),
        (part, bottom, perGroup) => partsDiagram("?", bottom, part, "", perGroup * part)),
      lesson(words("Ribbon for the presents", "Szalag az ajándékokra"), blank,
        ribbonLength, [1, 2, 3, 4].flatMap(metres =>
          pool([15, 25, 35, 45, 55, 70, 85], [40, 50, 65, 80, 95], (cm, cut) => cm !== cut).map(([cm, cut]) => [metres, cm, cut])),
        [2, 30, 65],
        words("2 m 30 cm is 230 cm. After using 65 cm, 165 cm remain.", "2 m 30 cm = 230 cm. Ha 65 cm-t felhasználsz, 165 cm marad."),
        (metres, centimetres) => themedEquation("gift", metres + " m " + centimetres + " cm", 190)),
      lesson(words("Around the snowy yard", "A havas udvar kerülete"), words("What is the perimeter of the yard?", "Mekkora az udvar kerülete?"),
        yardPerimeter, pool(range(6, 14), range(4, 9), (wide, tall) => wide > tall && wide <= 2.4 * tall && (wide !== 8 || tall !== 5)),
        [8, 5],
        words("Walk along all four sides. 8 + 5 + 8 + 5 = 26 m.", "Járd körbe az udvart! 8 + 5 + 8 + 5 = 26 m."))
    ]
  ].map((entries, index) => {
    const grade = index + 1;
    return [
      ...entries,
      grade === 1 ? bootsLesson : window.KojaSantaPlaceValue?.lesson(grade),
      window.KojaSantaCalendar?.lesson(grade),
      window.KojaSantaWeighing?.lesson(grade),
      window.KojaSantaShapes?.lesson(grade),
      mixedLesson,
      window.KojaSantaChimneys?.lesson(grade),
    ];
  });

  function randomFor(seed) {
    let state = 2166136261;
    for (const char of String(seed)) state = Math.imul(state ^ char.charCodeAt(0), 16777619) >>> 0;
    return maximum => {
      state ^= state << 13;
      state ^= state >>> 17;
      state ^= state << 5;
      return (state >>> 0) % maximum;
    };
  }

  function lessons(grade) {
    const ordered = lessonOrder.flatMap(number => {
      const entry = lessonEntry(grade, number);
      return entry ? [{ number, title: entry.title, instruction: entry.instruction, preview: entry.mixed ? entry.preview : undefined }] : [];
    });
    return ordered.map((entry, index) => ({ ...entry, ordinal: index + 1 }));
  }

  function lessonEntry(grade, number) {
    return lessonsByGrade[Number(grade) - 1]?.[Number(number) - 1];
  }

  function questionCount(grade, number) {
    const entry = lessonEntry(grade, number);
    if (!entry) return 0;
    return entry.mixed ? setSize : Math.min(setSize, entry.variants.length);
  }

  function mixedQuestions(grade, random, legacyScale) {
    const entries = lessonsByGrade[Number(grade) - 1].slice(0, setSize);
    if (legacyScale !== undefined && Number(grade) === 4) {
      entries[6] = window.KojaSantaWeighing.legacyGradeFour(legacyScale);
    }
    const pools = entries.filter(entry => entry && !entry.mixed)
      .map(entry => ({ entry, variants: entry.variants.slice() }));
    const plan = pools.slice();
    while (plan.length < setSize) plan.push(pools[random(pools.length)]);
    for (let i = plan.length - 1; i > 0; i--) {
      const pick = random(i + 1);
      [plan[i], plan[pick]] = [plan[pick], plan[i]];
    }
    return plan.map(({ entry, variants }) => {
      const [variant] = variants.splice(random(variants.length), 1);
      const task = entry.make(...variant);
      return { ...task, prompt: task.prompt.en || task.prompt.hu ? task.prompt : entry.instruction };
    });
  }

  function questions(grade, number, seed, { legacyScale } = {}) {
    const entry = legacyScale !== undefined && Number(grade) === 4 && Number(number) === 7
      ? window.KojaSantaWeighing.legacyGradeFour(legacyScale)
      : lessonEntry(grade, number);
    if (!entry) return [];
    const random = randomFor(grade + ":" + number + ":" + seed);
    if (entry.mixed) return mixedQuestions(grade, random, legacyScale);
    const variants = entry.variants.slice();
    const output = [];
    const total = questionCount(grade, number);
    for (let i = 0; i < total; i++) {
      const index = i + random(variants.length - i);
      [variants[i], variants[index]] = [variants[index], variants[i]];
      output.push(entry.make === deliverGifts && i >= total - 3
        ? deliverGifts(...variants[i], true)
        : entry.make(...variants[i]));
    }
    return output;
  }

  function example(grade, number) {
    const entry = lessonEntry(grade, number);
    return entry && !entry.mixed
      ? { ...entry.make(...entry.worked), explanation: entry.explanation, preview: entry.preview?.(...entry.worked) }
      : null;
  }

  window.KojaSantaContent = Object.freeze({ chapter, lessons, questions, questionCount, example });
})();
